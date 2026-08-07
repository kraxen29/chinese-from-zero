const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");

const root = path.join(__dirname, "..");
const dataRoot = path.join(root, "data");
const revision = "hsk-2015-aligned-v2";
const migrationId = "official-hsk-2015-hsk2-6-v2";
const completeVocabularyPath = path.join(
  process.env.TEMP || process.env.TMP || "",
  "complete-hsk-vocabulary.json"
);
const cedictPath = path.join(
  process.env.TEMP || process.env.TMP || "",
  "cedict_1_0_ts_utf-8_mdbg.txt.gz"
);
const manifestPath = path.join(dataRoot, "hsk-source-manifest.json");
const examplesPath = path.join(dataRoot, "editorial-examples.json");
const pilotPath = path.join(dataRoot, "hsk3-pilot.json");
const migrationMapPath = path.join(
  dataRoot,
  "hsk-official-migration-map.json"
);
const lexicalSourcesPath = path.join(dataRoot, "hsk-lexical-sources.json");
const levelStarts = [0, 150, 300, 600, 1200, 2500];
const expectedCounts = [150, 150, 300, 600, 1300, 2500];

const manifest = readJson(manifestPath);
const curricula = new Map();
const officialLevels = new Map();

for (let level = 1; level <= 6; level += 1) {
  const levelKey = `hsk${level}`;
  curricula.set(level, readJson(path.join(dataRoot, `${levelKey}.json`)));
  officialLevels.set(
    level,
    readJson(path.join(dataRoot, `official-${levelKey}-2015.json`))
  );
}

if (
  [2, 3, 4, 5, 6].every(function (level) {
    return curricula.get(level).curriculumRevision === revision;
  })
) {
  validateAllCurricula(curricula, officialLevels);
  console.log(
    "HSK 2–6 are already aligned to the official 2015 list; the migration is idempotent."
  );
  process.exit(0);
}

assert(
  fs.existsSync(completeVocabularyPath),
  "The MIT HSK lexical dataset is missing from the verified temporary source cache."
);
assert(
  fs.existsSync(cedictPath),
  "The CC-CEDICT archive is missing from the verified temporary source cache."
);

const completeVocabulary = readJson(completeVocabularyPath);
const completeBySimplified = new Map(
  completeVocabulary.map(function (entry) {
    return [entry.simplified, entry];
  })
);
const cedictBySimplified = buildCedictIndex(cedictPath);
const currentWords = [];
const officialTargets = [];

for (let level = 1; level <= 6; level += 1) {
  const curriculum = curricula.get(level);
  curriculum.units.forEach(function (unit) {
    unit.words.forEach(function (word, slotIndex) {
      currentWords.push({
        ...word,
        currentLevel: level,
        currentUnitId: unit.id,
        currentSlotIndex: slotIndex
      });
    });
  });
  officialLevels.get(level).words.forEach(function (hanzi, index) {
    officialTargets.push({
      hanzi,
      level,
      officialOrder: levelStarts[level - 1] + index + 1
    });
  });
}

const currentById = new Map(
  currentWords.map(function (word) {
    return [word.id, word];
  })
);
const currentByExact = groupBy(currentWords, "hanzi");
const explicitCurrentIds = {
  "长（形容词）": "hsk2-159",
  "得（助词）": "hsk2-171",
  "等（动词）": "hsk2-172",
  "过（助词）": "hsk2-188",
  "还（副词）": "hsk2-195",
  "只（量词）": "hsk4-1163",
  "地（助词）": "hsk3-353",
  "过（动词）": "hsk4-762",
  "花（名词）": "hsk3-398",
  "还（动词）": "hsk3-402",
  "长（动词）": "hsk3-333",
  "只（副词）": "hsk3-585",
  "种（量词）": "hsk3-588",
  "得（助动词）": "hsk4-682",
  "等（助词）": "hsk4-683"
};
const explicitLexicalEntries = {
  "虽然……但是……": {
    pinyin: "suīrán……dànshì……",
    meaning: "although...; but...",
    sourceId: "cfz-grammar-editorial"
  },
  "因为……所以……": {
    pinyin: "yīnwèi……suǒyǐ……",
    meaning: "because...; therefore...",
    sourceId: "cfz-grammar-editorial"
  },
  "不但……而且……": {
    pinyin: "bùdàn……érqiě……",
    meaning: "not only...; but also...",
    sourceId: "cfz-grammar-editorial"
  },
  "只有……才……": {
    pinyin: "zhǐyǒu……cái……",
    meaning: "only if...; then...",
    sourceId: "cfz-grammar-editorial"
  },
  "花（动词）": {
    pinyin: "huā",
    meaning: "to spend; to cost",
    sourceId: "cc-cedict"
  },
  "喂（动词）": {
    pinyin: "wèi",
    meaning: "to feed",
    sourceId: "cc-cedict"
  }
};
const usedCurrentIds = new Set();
const targetRecords = new Map();

officialTargets.forEach(function (target) {
  const explicitCurrentId = explicitCurrentIds[target.hanzi];
  const exactCandidates = currentByExact.get(target.hanzi) || [];
  const candidate = explicitCurrentId
    ? currentById.get(explicitCurrentId)
    : exactCandidates.find(function (word) {
        return !usedCurrentIds.has(word.id);
      });

  if (candidate) {
    usedCurrentIds.add(candidate.id);
    targetRecords.set(target.officialOrder, {
      target,
      sourceType: "current",
      candidate
    });
    return;
  }

  targetRecords.set(target.officialOrder, {
    target,
    sourceType: "lexical",
    lexical: createLexicalRecord(
      target,
      explicitLexicalEntries,
      completeBySimplified,
      cedictBySimplified
    )
  });
});

assert(
  targetRecords.size === 5000,
  `Expected 5,000 official target records; received ${targetRecords.size}.`
);

const mappedByCurrentId = new Map();
targetRecords.forEach(function (record) {
  if (record.sourceType === "current") {
    mappedByCurrentId.set(record.candidate.id, record.target);
  }
});
const retiredWords = currentWords.filter(function (word) {
  return word.currentLevel > 1 && !usedCurrentIds.has(word.id);
});
const globalMappings = [];
const curriculaAfter = new Map([[1, curricula.get(1)]]);

for (let level = 2; level <= 6; level += 1) {
  const sourceCurriculum = curricula.get(level);
  const slotWords = sourceCurriculum.units.flatMap(function (unit) {
    return unit.words.map(function (word, slotIndex) {
      return {
        word,
        unitId: unit.id,
        slotIndex
      };
    });
  });
  const fixedOrders = new Set();
  const vacantSlots = [];

  slotWords.forEach(function (slot) {
    const target = mappedByCurrentId.get(slot.word.id);
    if (target && target.level === level) {
      fixedOrders.add(target.officialOrder);
    } else {
      vacantSlots.push(slot);
    }
  });

  const missingTargets = officialTargets.filter(function (target) {
    return target.level === level && !fixedOrders.has(target.officialOrder);
  });
  assert(
    missingTargets.length === vacantSlots.length,
    `HSK ${level} has ${missingTargets.length} missing targets for ${vacantSlots.length} vacant slots.`
  );

  const assignments = assignVacantSlots(
    level,
    vacantSlots,
    missingTargets
  );
  const assignmentByOldId = new Map(
    assignments.map(function (assignment) {
      return [assignment.slot.word.id, assignment.target];
    })
  );
  const newWordsByUnit = new Map(
    sourceCurriculum.units.map(function (unit) {
      return [unit.id, []];
    })
  );

  slotWords.forEach(function (slot) {
    const target =
      assignmentByOldId.get(slot.word.id) ||
      mappedByCurrentId.get(slot.word.id);
    assert(target && target.level === level, `No HSK ${level} target for ${slot.word.id}.`);
    const record = targetRecords.get(target.officialOrder);
    const migratedWord = buildMigratedWord(record);
    newWordsByUnit.get(slot.unitId).push(migratedWord);
  });

  const oldLevelWords = currentWords.filter(function (word) {
    return word.currentLevel === level;
  });
  const levelGlobalMappings = [];
  const sameLevelIdMap = {};
  const globalIdMap = {};
  const movedLegacyWords = [];
  const retiredLegacyWords = [];

  oldLevelWords.forEach(function (word) {
    const target = mappedByCurrentId.get(word.id);
    if (!target) {
      retiredLegacyWords.push(toLegacyMetadata(word, null));
      return;
    }

    const newId = officialId(target.level, target.officialOrder);
    const mapping = {
      oldLevel: `hsk${level}`,
      oldId: word.id,
      oldHanzi: word.hanzi,
      newLevel: `hsk${target.level}`,
      newId,
      newHanzi: target.hanzi
    };
    globalMappings.push(mapping);
    levelGlobalMappings.push(mapping);
    globalIdMap[word.id] = {
      id: newId,
      level: `hsk${target.level}`,
      hanzi: target.hanzi
    };

    if (target.level === level) {
      if (word.id !== newId) {
        sameLevelIdMap[word.id] = newId;
      }
    } else {
      movedLegacyWords.push(toLegacyMetadata(word, mapping));
    }
  });

  const changedUnitIds = new Set(
    assignments.map(function (assignment) {
      return assignment.slot.unitId;
    })
  );
  const migratedUnits = sourceCurriculum.units.map(function (unit) {
    const words = newWordsByUnit.get(unit.id);
    const genericTitle = level >= 5;
    return {
      ...unit,
      title: genericTitle
        ? `${stripOfficialLabel(words[0].hanzi)} → ${stripOfficialLabel(
            words.at(-1).hanzi
          )}`
        : unit.title,
      words,
      ...(changedUnitIds.has(unit.id)
        ? {
            migrationReview: {
              status: "qualified-review-required",
              migrationId,
              note:
                "The official vocabulary membership changed in this unit. Existing lesson context remains available but must be checked against the new target-word set."
            }
          }
        : {})
    };
  });
  const migratedCurriculum = {
    ...sourceCurriculum,
    curriculumRevision: revision,
    source: {
      ...sourceCurriculum.source,
      alignmentStatus: "aligned",
      note:
        "Membership and official order match the recorded 2015 HSK workbook. Dictionary-derived fields and affected lessons require qualified-teacher review."
    },
    lexicalSources: ["official-hsk-2015", "complete-hsk-vocabulary", "cc-cedict"],
    legacyMigration: {
      migrationId,
      fromRevision: "legacy-pre-official-alignment",
      toRevision: revision,
      sameLevelIdMap,
      globalIdMap,
      movedLegacyWords,
      retiredLegacyWords,
      mappingCount: levelGlobalMappings.length
    },
    units: migratedUnits
  };

  curriculaAfter.set(level, migratedCurriculum);
}

const examples = migrateEditorialExamples(
  readJson(examplesPath),
  globalMappings,
  retiredWords
);
const hsk3Pilot = migrateHsk3Pilot(
  readJson(pilotPath),
  curriculaAfter.get(3),
  globalMappings,
  examples
);

for (let level = 2; level <= 6; level += 1) {
  const officialHash = hashWords(officialLevels.get(level).words);
  manifest.levels[`hsk${level}`] = {
    ...manifest.levels[`hsk${level}`],
    alignmentStatus: "aligned",
    currentSnapshotSha256: officialHash,
    exactMissingCount: 0,
    exactExtraCount: 0,
    normalizedMissingCount: 0,
    normalizedExtraCount: 0,
    missingSample: [],
    extraSample: []
  };
}
manifest.alignment = {
  ...manifest.alignment,
  status: "aligned",
  exactPositionMatches: 5000,
  positionalMismatchCount: 0,
  alignedLevels: ["hsk1", "hsk2", "hsk3", "hsk4", "hsk5", "hsk6"]
};
manifest.migration = {
  id: migrationId,
  revision,
  migratedAt: new Date().toISOString().slice(0, 10),
  retiredLegacyWordCount: retiredWords.length,
  mappedLegacyWordCount: globalMappings.length,
  humanReviewRequired: true
};

const migrationMap = {
  schemaVersion: 1,
  migrationId,
  revision,
  source: {
    officialWorkbook: manifest.officialSource.url,
    officialWorkbookSha256: manifest.officialSource.sha256,
    completeVocabulary:
      "https://github.com/drkameleon/complete-hsk-vocabulary",
    ccCedict: "https://www.mdbg.net/chinese/dictionary"
  },
  mappings: globalMappings,
  retired: retiredWords.map(function (word) {
    return {
      level: `hsk${word.currentLevel}`,
      id: word.id,
      hanzi: word.hanzi,
      pinyin: word.pinyin,
      meaning: word.meaning
    };
  })
};
const lexicalSources = {
  schemaVersion: 1,
  officialMembership: {
    id: "official-hsk-2015",
    name: manifest.officialSource.name,
    url: manifest.officialSource.url,
    workbookSha256: manifest.officialSource.sha256,
    use:
      "Authoritative HSK 2.0 level membership and official order. It does not supply English definitions or lesson content."
  },
  lexicalEnrichment: [
    {
      id: "complete-hsk-vocabulary",
      name: "Complete HSK Vocabulary",
      url: "https://github.com/drkameleon/complete-hsk-vocabulary",
      license: "MIT",
      use: "Tone-mark pinyin and cleaned CC-CEDICT-derived meanings."
    },
    {
      id: "cc-cedict",
      name: "CC-CEDICT",
      url: "https://www.mdbg.net/chinese/dictionary",
      download:
        "https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz",
      license: "Creative Commons Attribution-ShareAlike 4.0",
      use: "Pinyin and English glosses when the complete HSK dataset had no entry."
    },
    {
      id: "cfz-grammar-editorial",
      name: "Chinese From Zero grammar labels",
      use:
        "Minimal pinyin and relationship labels for four official paired grammar patterns; qualified-teacher review required."
    }
  ],
  reviewBoundary:
    "Only membership and order are official-source verified. Pinyin, English meanings, examples, teaching notes, and lessons remain editorial or dictionary-derived until qualified-teacher review."
};

validateAllCurricula(curriculaAfter, officialLevels);
validateMigrationMap(migrationMap);

for (let level = 2; level <= 6; level += 1) {
  writeJson(path.join(dataRoot, `hsk${level}.json`), curriculaAfter.get(level));
}
writeJson(examplesPath, examples);
writeJson(pilotPath, hsk3Pilot);
writeJson(manifestPath, manifest);
writeJson(migrationMapPath, migrationMap);
writeJson(lexicalSourcesPath, lexicalSources);

console.log(
  `Migrated HSK 2–6 to ${revision}: 4,850 official positions, ${globalMappings.length} mapped legacy words, ${retiredWords.length} retired legacy entries, and 5 level-specific progress migrations.`
);

function assignVacantSlots(level, vacantSlots, missingTargets) {
  const manualAssignments = {
    2: {
      "hsk2-163": "火车站",
      "hsk2-169": "虽然……但是……",
      "hsk2-185": "零",
      "hsk2-191": "日",
      "hsk2-194": "宾馆",
      "hsk2-196": "铅笔",
      "hsk2-226": "男",
      "hsk2-229": "女",
      "hsk2-248": "因为……所以……",
      "hsk2-263": "往",
      "hsk2-279": "面条",
      "hsk2-284": "一下",
      "hsk2-289": "只（量词）",
      "hsk2-297": "说话"
    },
    3: {
      "hsk3-322": "欢迎",
      "hsk3-323": "举行",
      "hsk3-325": "尝",
      "hsk3-327": "不但……而且……",
      "hsk3-339": "黄河",
      "hsk3-341": "笔记本",
      "hsk3-343": "词典",
      "hsk3-352": "船"
    }
  };
  const manual = manualAssignments[level] || {};
  const targetByHanzi = new Map(
    missingTargets.map(function (target) {
      return [target.hanzi, target];
    })
  );
  const usedOrders = new Set();
  const assignedSlots = new Set();
  const assignments = [];

  Object.entries(manual).forEach(function ([oldId, hanzi]) {
    const slot = vacantSlots.find(function (candidate) {
      return candidate.word.id === oldId;
    });
    const target = targetByHanzi.get(hanzi);
    if (!slot || !target) {
      return;
    }
    assignments.push({ slot, target });
    assignedSlots.add(oldId);
    usedOrders.add(target.officialOrder);
  });

  const remainingSlots = vacantSlots.filter(function (slot) {
    return !assignedSlots.has(slot.word.id);
  });
  const remainingTargets = missingTargets.filter(function (target) {
    return !usedOrders.has(target.officialOrder);
  });
  assert(
    remainingSlots.length === remainingTargets.length,
    `HSK ${level} manual assignments left mismatched slots and targets.`
  );
  remainingSlots.forEach(function (slot, index) {
    assignments.push({ slot, target: remainingTargets[index] });
  });
  return assignments;
}

function buildMigratedWord(record) {
  const target = record.target;
  const id = officialId(target.level, target.officialOrder);

  if (record.sourceType === "current") {
    const candidate = record.candidate;
    const legacyIds = Array.from(
      new Set([
        ...(candidate.legacyIds || []),
        ...(candidate.id === id ? [] : [candidate.id])
      ])
    );
    return {
      ...stripMigrationFields(candidate),
      id,
      officialOrder: target.officialOrder,
      hanzi: target.hanzi,
      ...(legacyIds.length ? { legacyIds } : {})
    };
  }

  return {
    id,
    officialOrder: target.officialOrder,
    hanzi: target.hanzi,
    pinyin: record.lexical.pinyin,
    meaning: record.lexical.meaning,
    lexicalSource: record.lexical.sourceId,
    reviewStatus: "dictionary-derived",
    reviewNote:
      "Official membership is verified; pinyin, meaning, examples, and pedagogy require qualified-teacher review."
  };
}

function stripMigrationFields(word) {
  const {
    currentLevel,
    currentUnitId,
    currentSlotIndex,
    ...cleanWord
  } = word;
  return cleanWord;
}

function createLexicalRecord(
  target,
  explicitEntries,
  completeIndex,
  cedictIndex
) {
  if (explicitEntries[target.hanzi]) {
    return explicitEntries[target.hanzi];
  }

  const base = stripOfficialLabel(target.hanzi);
  const completeEntry =
    completeIndex.get(target.hanzi) || completeIndex.get(base);
  if (completeEntry) {
    const forms = completeEntry.forms || [];
    const form =
      forms.find(function (candidateForm) {
        return (candidateForm.meanings || []).some(function (meaning) {
          return !/^(?:surname|(?:old )?variant of)\b/i.test(
            String(meaning).trim()
          );
        });
      }) || forms[0];
    assert(form, `Complete HSK entry ${target.hanzi} has no lexical form.`);
    return {
      pinyin: form.transcriptions.pinyin,
      meaning: sanitizeMeanings(form.meanings, target.hanzi),
      sourceId: "complete-hsk-vocabulary"
    };
  }

  const cedictEntries =
    cedictIndex.get(target.hanzi) || cedictIndex.get(base) || [];
  assert(
    cedictEntries.length,
    `No traceable lexical entry was found for official word ${target.hanzi}.`
  );
  const cedictEntry =
    cedictEntries.find(function (entry) {
      return (
        entry.traditional === target.hanzi &&
        !entry.meanings.some(function (meaning) {
          return /^(?:old )?variant of\b/i.test(meaning);
        })
      );
    }) ||
    cedictEntries.find(function (entry) {
      return !entry.meanings.some(function (meaning) {
        return /^(?:surname|(?:old )?variant of)\b/i.test(meaning);
      });
    }) || cedictEntries[0];
  return {
    pinyin: numericPinyinToToneMarks(cedictEntry.numericPinyin),
    meaning: sanitizeMeanings(cedictEntry.meanings, target.hanzi),
    sourceId: "cc-cedict"
  };
}

function migrateEditorialExamples(data, mappings, retired) {
  const mappingByOldId = new Map(
    mappings.map(function (mapping) {
      return [mapping.oldId, mapping.newId];
    })
  );
  const retiredIds = new Set(
    retired.map(function (word) {
      return word.id;
    })
  );
  const migrated = {};

  Object.entries(data.examples || {}).forEach(function ([oldId, example]) {
    if (retiredIds.has(oldId)) {
      return;
    }
    migrated[mappingByOldId.get(oldId) || oldId] = example;
  });
  Object.assign(migrated, buildHsk2OfficialExamples());

  return {
    ...data,
    version: 3,
    curriculumRevision: revision,
    provenance:
      "Chinese From Zero editorial examples migrated to official HSK 2015 IDs; dictionary-derived additions require qualified-teacher review",
    examples: migrated
  };
}

function buildHsk2OfficialExamples() {
  return {
    "hsk2-158": {
      hanzi: "我们住在宾馆。",
      pinyin: "Wǒmen zhù zài bīnguǎn.",
      meaning: "We are staying at a hotel."
    },
    "hsk2-191": {
      hanzi: "我们坐车去火车站。",
      pinyin: "Wǒmen zuò chē qù huǒchēzhàn.",
      meaning: "We are taking a vehicle to the train station."
    },
    "hsk2-213": {
      hanzi: "现在是八点零五分。",
      pinyin: "Xiànzài shì bā diǎn líng wǔ fēn.",
      meaning: "It is 8:05 now."
    },
    "hsk2-222": {
      hanzi: "我想吃一碗面条。",
      pinyin: "Wǒ xiǎng chī yì wǎn miàntiáo.",
      meaning: "I would like to eat a bowl of noodles."
    },
    "hsk2-223": {
      hanzi: "那个男孩子是我弟弟。",
      pinyin: "Nàge nán háizi shì wǒ dìdi.",
      meaning: "That boy is my younger brother."
    },
    "hsk2-226": {
      hanzi: "那个女孩子是我妹妹。",
      pinyin: "Nàge nǚ háizi shì wǒ mèimei.",
      meaning: "That girl is my younger sister."
    },
    "hsk2-234": {
      hanzi: "我用铅笔写字。",
      pinyin: "Wǒ yòng qiānbǐ xiězì.",
      meaning: "I write with a pencil."
    },
    "hsk2-238": {
      hanzi: "今天是五月八日。",
      pinyin: "Jīntiān shì wǔ yuè bā rì.",
      meaning: "Today is May 8."
    },
    "hsk2-247": {
      hanzi: "上课的时候请不要说话。",
      pinyin: "Shàngkè de shíhou qǐng bú yào shuōhuà.",
      meaning: "Please do not talk during class."
    },
    "hsk2-249": {
      hanzi: "虽然今天下雨，但是我们还是去上课。",
      pinyin: "Suīrán jīntiān xiàyǔ, dànshì wǒmen háishi qù shàngkè.",
      meaning: "Although it is raining today, we are still going to class."
    },
    "hsk2-258": {
      hanzi: "一直往前走。",
      pinyin: "Yìzhí wǎng qián zǒu.",
      meaning: "Keep walking straight ahead."
    },
    "hsk2-278": {
      hanzi: "请等一下。",
      pinyin: "Qǐng děng yíxià.",
      meaning: "Please wait a moment."
    },
    "hsk2-281": {
      hanzi: "因为他生病了，所以今天没来。",
      pinyin: "Yīnwèi tā shēngbìng le, suǒyǐ jīntiān méi lái.",
      meaning: "Because he is sick, he did not come today."
    },
    "hsk2-295": {
      hanzi: "我家有一只猫。",
      pinyin: "Wǒ jiā yǒu yì zhī māo.",
      meaning: "My family has a cat."
    }
  };
}

function migrateHsk3Pilot(data, curriculum, mappings, examples) {
  const mappingByOldId = new Map(
    mappings.map(function (mapping) {
      return [mapping.oldId, mapping.newId];
    })
  );
  const unitsById = new Map(
    curriculum.units.map(function (unit) {
      return [unit.id, unit];
    })
  );

  Object.entries(data.units).forEach(function ([unitId, pilotUnit]) {
    const unit = unitsById.get(unitId);
    assert(unit, `HSK 3 pilot unit ${unitId} is missing after migration.`);
    const officialIds = new Set(
      unit.words.map(function (word) {
        return word.id;
      })
    );
    const migratedGuidance = {};

    Object.entries(pilotUnit.words || {}).forEach(function ([oldId, guidance]) {
      const newId = mappingByOldId.get(oldId) || oldId;
      if (officialIds.has(newId)) {
        migratedGuidance[newId] = guidance;
      }
    });

    unit.words.forEach(function (word) {
      if (migratedGuidance[word.id]) {
        return;
      }
      const example =
        examples.examples[word.id] ||
        word.example ||
        buildReviewPlaceholderExample(word);
      migratedGuidance[word.id] = {
        meaning: word.meaning,
        collocation: stripOfficialLabel(word.hanzi),
        usageNote:
          `Use ${stripOfficialLabel(word.hanzi)} for “${word.meaning}.” This migrated teaching note requires qualified-teacher review.`,
        register: "pending qualified review",
        confusedWith:
          "Official membership is verified; natural usage and contrast guidance are not yet teacher-certified.",
        example
      };
    });
    pilotUnit.words = migratedGuidance;
    pilotUnit.migrationReview = {
      status: "qualified-review-required",
      migrationId,
      note:
        "The authored lesson may contain supporting vocabulary from the previous unit membership. Review target-word alignment before release."
    };
  });

  return {
    ...data,
    version: "hsk3-pilot-3",
    curriculumRevision: revision,
    reviewStatus: "migration-review",
    provenance:
      "Chinese From Zero HSK 3 editorial pilot migrated to official 2015 IDs; affected unit vocabulary and lesson context require independent qualified-teacher review"
  };
}

function buildReviewPlaceholderExample(word) {
  return {
    hanzi: `请读这个词：“${stripOfficialLabel(word.hanzi)}”。`,
    pinyin: `Qǐng dú zhège cí: “${word.pinyin}”.`,
    meaning: `Please read this vocabulary item: “${word.meaning}.”`,
    provenance: "migration-review-placeholder",
    reviewStatus: "migration-review"
  };
}

function validateAllCurricula(curriculumMap, officialMap) {
  for (let level = 1; level <= 6; level += 1) {
    const curriculum = curriculumMap.get(level);
    const official = officialMap.get(level);
    const words = curriculum.units
      .flatMap(function (unit) {
        return unit.words;
      })
      .sort(function (left, right) {
        return left.officialOrder - right.officialOrder;
      });
    assert(
      words.length === expectedCounts[level - 1],
      `HSK ${level} has ${words.length} words after migration.`
    );
    assert(
      new Set(words.map(function (word) {
        return word.id;
      })).size === words.length,
      `HSK ${level} has duplicate IDs after migration.`
    );
    words.forEach(function (word, index) {
      const order = levelStarts[level - 1] + index + 1;
      assert(
        word.officialOrder === order,
        `HSK ${level} is missing official order ${order}.`
      );
      assert(
        word.id === officialId(level, order),
        `HSK ${level} has an invalid ID at official order ${order}.`
      );
      assert(
        word.hanzi === official.words[index],
        `HSK ${level} position ${order} differs from the official source.`
      );
      assert(word.pinyin, `HSK ${level} ${word.hanzi} has no pinyin.`);
      assert(word.meaning, `HSK ${level} ${word.hanzi} has no meaning.`);
    });
  }
}

function validateMigrationMap(data) {
  const oldKeys = new Set();
  data.mappings.forEach(function (mapping) {
    const key = `${mapping.oldLevel}:${mapping.oldId}`;
    assert(!oldKeys.has(key), `Duplicate legacy mapping ${key}.`);
    oldKeys.add(key);
  });
  data.retired.forEach(function (word) {
    const key = `${word.level}:${word.id}`;
    assert(!oldKeys.has(key), `Retired word ${key} is also mapped.`);
    oldKeys.add(key);
  });
  assert(
    data.mappings.length + data.retired.length === 4850,
    "Every legacy HSK 2–6 word must be mapped or retired exactly once."
  );
}

function toLegacyMetadata(word, mapping) {
  return {
    id: word.id,
    hanzi: word.hanzi,
    pinyin: word.pinyin,
    meaning: word.meaning,
    ...(mapping
      ? {
          movedToLevel: mapping.newLevel,
          movedToId: mapping.newId,
          movedToHanzi: mapping.newHanzi
        }
      : {})
  };
}

function buildCedictIndex(filePath) {
  const text = zlib.gunzipSync(fs.readFileSync(filePath)).toString("utf8");
  const index = new Map();
  text.split(/\r?\n/).forEach(function (line) {
    if (!line || line.startsWith("#")) {
      return;
    }
    const match = line.match(/^(\S+)\s+(\S+)\s+\[([^\]]+)\]\s+\/(.+)\/$/);
    if (!match) {
      return;
    }
    const entry = {
      traditional: match[1],
      simplified: match[2],
      numericPinyin: match[3],
      meanings: match[4].split("/").filter(Boolean)
    };
    if (!index.has(entry.simplified)) {
      index.set(entry.simplified, []);
    }
    index.get(entry.simplified).push(entry);
  });
  return index;
}

function numericPinyinToToneMarks(value) {
  return String(value || "")
    .split(/\s+/)
    .map(function (syllable) {
      const match = syllable.match(/^(.+?)([1-5])$/);
      if (!match) {
        return syllable.replaceAll("u:", "ü").replaceAll("v", "ü");
      }
      const tone = Number(match[2]);
      let base = match[1].replaceAll("u:", "ü").replaceAll("v", "ü");
      if (tone === 5) {
        return base;
      }
      const lower = base.toLowerCase();
      let vowelIndex = lower.indexOf("a");
      if (vowelIndex < 0) {
        vowelIndex = lower.indexOf("e");
      }
      if (vowelIndex < 0 && lower.includes("ou")) {
        vowelIndex = lower.indexOf("o");
      }
      if (vowelIndex < 0) {
        for (let index = base.length - 1; index >= 0; index -= 1) {
          if ("aeiouüAEIOUÜ".includes(base[index])) {
            vowelIndex = index;
            break;
          }
        }
      }
      if (vowelIndex < 0) {
        return base;
      }
      const marked = markVowel(base[vowelIndex], tone);
      return `${base.slice(0, vowelIndex)}${marked}${base.slice(
        vowelIndex + 1
      )}`;
    })
    .join(" ");
}

function markVowel(vowel, tone) {
  const lower = vowel.toLowerCase();
  const marks = {
    a: ["ā", "á", "ǎ", "à"],
    e: ["ē", "é", "ě", "è"],
    i: ["ī", "í", "ǐ", "ì"],
    o: ["ō", "ó", "ǒ", "ò"],
    u: ["ū", "ú", "ǔ", "ù"],
    ü: ["ǖ", "ǘ", "ǚ", "ǜ"]
  };
  const marked = marks[lower][tone - 1];
  return vowel === lower ? marked : marked.toUpperCase();
}

function sanitizeMeanings(meanings, hanzi) {
  const cleaned = (meanings || [])
    .map(function (meaning) {
      return String(meaning)
        .replace(/\([^)]*classifier[^)]*\)/gi, "")
        .replace(/\bCL:[^;]+;?/gi, "")
        .replace(/\s+/g, " ")
        .trim();
    })
    .filter(Boolean)
    .filter(function (meaning) {
      return !/^surname\b/i.test(meaning);
    })
    .slice(0, 2);
  assert(
    cleaned.length,
    `The lexical entry for ${hanzi || "an unknown word"} has no usable English meaning.`
  );
  return cleaned.join("; ");
}

function stripOfficialLabel(value) {
  return String(value || "").replace(/（[^）]+）/g, "");
}

function officialId(level, order) {
  return `hsk${level}-${String(order).padStart(3, "0")}`;
}

function groupBy(items, key) {
  return items.reduce(function (groups, item) {
    const value = item[key];
    if (!groups.has(value)) {
      groups.set(value, []);
    }
    groups.get(value).push(item);
    return groups;
  }, new Map());
}

function hashWords(words) {
  return crypto
    .createHash("sha256")
    .update(words.join("\n"), "utf8")
    .digest("hex");
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function writeJson(filePath, value) {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}
