const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const revision = "hsk-2015-aligned-v1";
const curriculumPath = path.join(root, "data", "hsk1.json");
const pilotPath = path.join(root, "data", "hsk1-pilot.json");
const examplesPath = path.join(root, "data", "editorial-examples.json");
const foundationsPath = path.join(root, "data", "foundations.json");
const officialPath = path.join(root, "data", "official-hsk1-2015.json");
const manifestPath = path.join(root, "data", "hsk-source-manifest.json");

const curriculum = readJson(curriculumPath);
const pilot = readJson(pilotPath);
const examples = readJson(examplesPath);
const foundations = readJson(foundationsPath);
const official = readJson(officialPath);
const manifest = readJson(manifestPath);
const officialHash = hashWords(official.words);

assert(official.words.length === 150, "The official HSK 1 source must contain 150 words.");
assert(new Set(official.words).size === 150, "The official HSK 1 source contains duplicates.");
assert(
  officialHash === manifest.levels.hsk1.officialOrderedSha256,
  "The extracted HSK 1 source does not match the recorded official workbook hash."
);

if (curriculum.curriculumRevision === revision) {
  validateAlignedCurriculum(curriculum, official.words);
  const alignedIdMap = buildLegacyIdMap(curriculum);
  migrateFoundationKeys(foundations, curriculum, alignedIdMap);
  writeJson(foundationsPath, foundations);
  console.log(
    "HSK 1 is already aligned to the official 2015 list; dependent Foundation IDs were verified and migrated."
  );
  process.exit(0);
}

const substitutions = {
  饭馆: {
    hanzi: "饭店",
    pinyin: "fàndiàn",
    meaning: "restaurant; hotel"
  },
  火车站: {
    hanzi: "哪儿",
    pinyin: "nǎr",
    meaning: "where"
  },
  零: {
    hanzi: "一点儿",
    pinyin: "yìdiǎnr",
    meaning: "a little; a bit"
  },
  没: {
    hanzi: "没有",
    pinyin: "méiyǒu",
    meaning: "not have; there is not"
  },
  日: {
    hanzi: "号",
    pinyin: "hào",
    meaning: "date; number"
  },
  说话: {
    hanzi: "说",
    pinyin: "shuō",
    meaning: "to speak; to say"
  }
};
const labelCorrections = {
  "哪（哪儿）": {
    hanzi: "哪",
    pinyin: "nǎ",
    meaning: "which"
  },
  "那（那儿）": {
    hanzi: "那",
    pinyin: "nà",
    meaning: "that"
  },
  "这（这儿）": {
    hanzi: "这",
    pinyin: "zhè",
    meaning: "this"
  },
  喂: {
    hanzi: "喂（叹词）",
    pinyin: "wèi / wéi",
    meaning: "hello (on the phone); hey"
  }
};
const officialOrderByWord = new Map(
  official.words.map(function (word, index) {
    return [word, index + 1];
  })
);
const legacyToOfficialId = new Map();

curriculum.units.forEach(function (unit) {
  unit.words = unit.words.map(function (word) {
    const oldId = word.id;
    const correction = substitutions[word.hanzi] || labelCorrections[word.hanzi];
    const correctedWord = correction ? { ...word, ...correction } : { ...word };
    const officialOrder = officialOrderByWord.get(correctedWord.hanzi);

    assert(
      Number.isInteger(officialOrder),
      `No official HSK 1 order was found for ${correctedWord.hanzi}.`
    );

    const id = `hsk1-${String(officialOrder).padStart(3, "0")}`;
    const legacyIds = Array.from(
      new Set([...(word.legacyIds || []), ...(oldId === id ? [] : [oldId])])
    );

    legacyToOfficialId.set(oldId, id);

    return {
      ...correctedWord,
      id,
      officialOrder,
      ...(legacyIds.length ? { legacyIds } : {})
    };
  });
});

repairAffectedUnits(curriculum);
migratePilotKeys(pilot, legacyToOfficialId);
migrateExampleKeys(examples, legacyToOfficialId);
migrateFoundationKeys(foundations, curriculum, legacyToOfficialId);

curriculum.curriculumRevision = revision;
curriculum.source = {
  ...curriculum.source,
  alignmentStatus: "aligned",
  note:
    "HSK 1 membership and official order match the recorded 2015 workbook. Themed units are preserved and changed IDs retain legacy aliases."
};
pilot.version = "hsk1-pilot-2";
pilot.curriculumRevision = revision;
pilot.provenance =
  "Chinese From Zero HSK 1 Units 1–5 editorial pilot aligned to the official 2015 HSK 1 membership; requires independent qualified-teacher review";
examples.version = 2;
examples.curriculumRevision = revision;

manifest.levels.hsk1 = {
  ...manifest.levels.hsk1,
  alignmentStatus: "aligned",
  currentSnapshotSha256: officialHash,
  exactMissingCount: 0,
  exactExtraCount: 0,
  normalizedMissingCount: 0,
  normalizedExtraCount: 0,
  missingSample: [],
  extraSample: []
};
manifest.alignment.exactPositionMatches = 482;
manifest.alignment.positionalMismatchCount = 4518;
manifest.alignment.alignedLevels = ["hsk1"];

validateAlignedCurriculum(curriculum, official.words);
validateReferenceKeys(curriculum, pilot, examples);

writeJson(curriculumPath, curriculum);
writeJson(pilotPath, pilot);
writeJson(examplesPath, examples);
writeJson(foundationsPath, foundations);
writeJson(manifestPath, manifest);

console.log(
  `Migrated HSK 1 to ${revision}: 150 official words, ${legacyToOfficialId.size} legacy ID mappings, and repaired affected lessons.`
);

function repairAffectedUnits(data) {
  const unit3 = getUnit(data, "unit-03");
  unit3.title = "Numbers and Small Amounts";
  unit3.description =
    "Use the numbers one through nine and describe a small amount with 一点儿.";
  unit3.lesson.listen = {
    title: "Hear numbers and a small amount",
    instruction:
      "Listen to the number sequences, then notice how 一点儿 describes a small amount.",
    phrases: [
      {
        id: "number-sequence-one-three",
        hanzi: "一、二、三。",
        pinyin: "Yī, èr, sān.",
        meaning: "One, two, three."
      },
      {
        id: "number-sequence-four-nine",
        hanzi: "四、五、六、七、八、九。",
        pinyin: "Sì, wǔ, liù, qī, bā, jiǔ.",
        meaning: "Four, five, six, seven, eight, nine."
      },
      {
        id: "small-amount-water",
        hanzi: "我喝一点儿水。",
        pinyin: "Wǒ hē yìdiǎnr shuǐ.",
        meaning: "I drink a little water."
      }
    ]
  };
  unit3.lesson.words = {
    title: "Build a number-and-amount toolkit",
    instruction:
      "Connect the nine number characters to their sounds, then use 一点儿 before an uncounted amount."
  };
  unit3.lesson.pattern = {
    title: "Use 一点儿 for a small amount",
    instruction:
      "Place 一点儿 before the thing when you mean a little or a small amount.",
    activityType: "small-amount-pattern",
    formula: "action + 一点儿 + thing",
    explanation:
      "一点儿 means “a little.” It commonly follows a verb and comes before the thing being requested, eaten, drunk, or understood.",
    confirmation: "I can use 一点儿 to describe a small amount",
    examples: [
      {
        hanzi: "我喝一点儿水。",
        pinyin: "Wǒ hē yìdiǎnr shuǐ.",
        meaning: "I drink a little water."
      },
      {
        hanzi: "我吃一点儿米饭。",
        pinyin: "Wǒ chī yìdiǎnr mǐfàn.",
        meaning: "I eat a little rice."
      },
      {
        hanzi: "我会说一点儿汉语。",
        pinyin: "Wǒ huì shuō yìdiǎnr Hànyǔ.",
        meaning: "I can speak a little Chinese."
      }
    ]
  };
  unit3.lesson.dialogue = {
    title: "Ask for a small amount",
    instruction:
      "Choose the reply that uses 一点儿 naturally before the thing requested.",
    settingLabel: "TEA HOUSE ROLEPLAY",
    settingSeal: "点",
    scenario: "A server asks whether you would like some water.",
    lines: [
      {
        speaker: "Server",
        hanzi: "你喝水吗？",
        pinyin: "Nǐ hē shuǐ ma?",
        meaning: "Would you like water?"
      },
      {
        speaker: "You",
        hanzi: "我喝一点儿水。",
        pinyin: "Wǒ hē yìdiǎnr shuǐ.",
        meaning: "I will drink a little water."
      }
    ],
    question: "Which reply asks for a small amount naturally?",
    options: [
      "我喝一点儿水。",
      "我一点儿喝水。",
      "一点儿我水喝。",
      "我喝水一点儿吗。"
    ],
    answer: "我喝一点儿水。",
    explanation:
      "一点儿 follows 喝 and comes before 水, so it describes a small amount of water.",
    retryHint: "Use person → action → 一点儿 → thing."
  };
  unit3.lesson.produce = {
    title: "Use a number and a small amount",
    prompt:
      "Write one sentence with a number and one sentence using 一点儿, then read both aloud.",
    frame: "我有____个____。我喝 / 吃一点儿____。",
    model: "我有三个苹果。我喝一点儿水。",
    inputLabel: "Write your number and amount sentences",
    placeholder: "我有……个……。我喝一点儿……。",
    requiredText: ["一点儿"],
    requiredGroups: [
      ["一", "二", "三", "四", "五", "六", "七", "八", "九"],
      ["水", "茶", "米饭", "水果"]
    ],
    minimumLength: 10,
    readinessHint:
      "Use one Chinese number, use 一点儿 before a thing, and complete both speaking checks.",
    readyMessage:
      "Your two sentences are ready. The checkpoint will test number recognition and small amounts.",
    checklist: [
      "I used a Chinese number before a counted item.",
      "I placed 一点儿 before the thing and read both sentences aloud."
    ]
  };

  const unit4 = getUnit(data, "unit-04");
  unit4.lesson.listen.phrases[2] = {
    id: "date-may-eight",
    hanzi: "二零二六年五月八号。",
    pinyin: "Èr líng èr liù nián wǔ yuè bā hào.",
    meaning: "May 8, 2026."
  };
  unit4.lesson.pattern.examples[2] = {
    hanzi: "五月八号",
    pinyin: "wǔ yuè bā hào",
    meaning: "May 8"
  };
  unit4.lesson.build.exercises[1] = {
    id: "build-date-may-eight",
    meaning: "May 8, 2026",
    tokens: ["八号", "五月", "二零二六年"],
    answer: ["二零二六年", "五月", "八号"],
    sentence: "二零二六年五月八号",
    emptyPrompt: "Arrange the date from largest unit to smallest.",
    checkLabel: "Check date",
    successTitle: "Date complete ✓",
    success: "二零二六年五月八号 — year, then month, then spoken date.",
    hint: "Spoken Chinese dates use 年 first, 月 second, and 号 last."
  };
  unit4.lesson.produce = {
    ...unit4.lesson.produce,
    frame: "____年____月____号，____点____分。",
    model: "二零二六年五月八号，三点十分。",
    placeholder: "二零二六年五月八号，三点十分。",
    requiredText: ["年", "月", "号", "点", "分"],
    readinessHint:
      "Include 年, 月, 号, 点, and 分, then complete both speaking checks.",
    checklist: [
      "I wrote the spoken date in 年 → 月 → 号 order.",
      "I read the date and time aloud without changing the order."
    ]
  };

  const unit6 = getUnit(data, "unit-06");
  unit6.lesson.dialogue.options = unit6.lesson.dialogue.options.map(function (option) {
    return option.replaceAll("饭馆", "饭店");
  });

  const unit7 = getUnit(data, "unit-07");
  unit7.title = "Places, Travel, and Where";
  unit7.description =
    "Name useful places, describe a journey, and ask where someone lives or is going.";
  unit7.lesson.listen.phrases[2] = {
    id: "route-ask-destination",
    hanzi: "我们坐出租车去哪儿？",
    pinyin: "Wǒmen zuò chūzūchē qù nǎr?",
    meaning: "Where are we taking a taxi?"
  };
  unit7.lesson.pattern.pairs[3] = {
    routeId: "route-where",
    seal: "哪",
    clueTitle: "Ask for the destination",
    clueText: "Which word replaces an unknown place?",
    target: "哪儿",
    targetPinyin: "nǎr",
    meaning: "where",
    kind: "QUESTION"
  };
  unit7.lesson.pattern.targetOptions = unit7.lesson.pattern.targetOptions.map(
    function (option) {
      return option === "火车站" ? "哪儿" : option;
    }
  );
  unit7.lesson.pattern.examples[2] = {
    hanzi: "我们坐出租车去哪儿？",
    pinyin: "Wǒmen zuò chūzūchē qù nǎr?",
    meaning: "Where are we taking a taxi?"
  };
  unit7.lesson.build.exercises[1] = {
    id: "build-ask-destination",
    meaning: "Where are we taking a taxi?",
    tokens: ["出租车", "去", "我们", "？", "哪儿", "坐"],
    answer: ["我们", "坐", "出租车", "去", "哪儿", "？"],
    sentence: "我们坐出租车去哪儿？",
    hint: "Use person → 坐 → transport → 去 → 哪儿."
  };
  unit7.lesson.produce = {
    ...unit7.lesson.produce,
    title: "Ask and answer a Jade Route question",
    prompt:
      "Ask where someone lives, answer with a place, then describe one journey.",
    frame: "你住在哪儿？我住在____。我坐____去____。",
    model: "你住在哪儿？我住在北京。我坐出租车去学校。",
    inputLabel: "Write your where question and journey",
    placeholder: "你住在哪儿？我住在……。我坐……去……。",
    requiredText: ["哪儿", "住在", "坐", "去"],
    requiredGroups: [
      ["北京", "中国", "家", "学校", "医院", "商店"],
      ["飞机", "出租车"]
    ],
    minimumLength: 14,
    readinessHint:
      "Use 哪儿 in the question, answer with a place, add a journey, and complete both speaking checks.",
    checklist: [
      "I used 哪儿 to ask for an unknown place.",
      "I answered with a place and read the complete journey aloud."
    ]
  };

  const unit9 = getUnit(data, "unit-09");
  unit9.lesson.produce.requiredGroups =
    unit9.lesson.produce.requiredGroups.map(function (group) {
      return group.map(function (word) {
        return word === "说话" ? "说" : word;
      });
    });

  const unit10 = getUnit(data, "unit-10");
  unit10.lesson.produce.requiredGroups =
    unit10.lesson.produce.requiredGroups.map(function (group) {
      return group.map(function (word) {
        return word === "火车站" ? "北京" : word;
      });
    });
}

function migratePilotKeys(data, idMap) {
  Object.values(data.units).forEach(function (unit) {
    const migratedWords = {};
    Object.entries(unit.words || {}).forEach(function ([oldId, guidance]) {
      migratedWords[idMap.get(oldId) || oldId] = guidance;
    });
    unit.words = migratedWords;
  });

  data.units["unit-03"].words["hsk1-131"] = {
    collocation: "一点儿水",
    usageNote:
      "Use 一点儿 before an uncounted thing to mean a little or a small amount.",
    register: "everyday",
    confusedWith:
      "一点儿 describes a small amount; 一 is the number one and normally needs a measure word before a noun."
  };
  data.units["unit-04"].words["hsk1-037"] = {
    collocation: "五月八号",
    usageNote:
      "Use 号 after the day number in ordinary spoken dates.",
    register: "everyday spoken",
    confusedWith:
      "号 is common in conversation; 日 is more formal and appears more often in written dates."
  };
}

function migrateExampleKeys(data, idMap) {
  const migratedExamples = {};
  Object.entries(data.examples).forEach(function ([oldId, example]) {
    migratedExamples[idMap.get(oldId) || oldId] = example;
  });
  data.examples = migratedExamples;

  Object.assign(data.examples, {
    "hsk1-028": {
      hanzi: "我在饭店吃米饭。",
      pinyin: "Wǒ zài fàndiàn chī mǐfàn.",
      meaning: "I eat rice at the restaurant."
    },
    "hsk1-037": {
      hanzi: "今天是五月八号。",
      pinyin: "Jīntiān shì wǔ yuè bā hào.",
      meaning: "Today is May 8."
    },
    "hsk1-064": {
      hanzi: "我没有钱。",
      pinyin: "Wǒ méiyǒu qián.",
      meaning: "I do not have money."
    },
    "hsk1-069": {
      hanzi: "你住在哪儿？",
      pinyin: "Nǐ zhù zài nǎr?",
      meaning: "Where do you live?"
    },
    "hsk1-101": {
      hanzi: "老师说汉语。",
      pinyin: "Lǎoshī shuō Hànyǔ.",
      meaning: "The teacher speaks Chinese."
    },
    "hsk1-131": {
      hanzi: "我喝一点儿水。",
      pinyin: "Wǒ hē yìdiǎnr shuǐ.",
      meaning: "I drink a little water."
    }
  });
}

function migrateFoundationKeys(data, curriculumData, idMap) {
  const officialWordsById = new Map(
    curriculumData.units.flatMap(function (unit) {
      return unit.words;
    }).map(function (word) {
      return [word.id, word];
    })
  );

  data.curriculumRevision = revision;
  data.lessons.forEach(function (lesson) {
    lesson.wordIds = lesson.wordIds.map(function (oldId) {
      return idMap.get(oldId) || oldId;
    });
    lesson.words = lesson.words.map(function (word) {
      const id = idMap.get(word.id) || word.id;
      const officialWord = officialWordsById.get(id);
      assert(officialWord, `Foundation word ${word.id} has no official HSK 1 mapping.`);
      return {
        ...word,
        id,
        hanzi: officialWord.hanzi,
        pinyin: officialWord.pinyin,
        meaning: officialWord.meaning
      };
    });
  });
}

function validateAlignedCurriculum(data, officialWords) {
  const words = data.units
    .flatMap(function (unit) {
      return unit.words;
    })
    .sort(function (left, right) {
      return left.officialOrder - right.officialOrder;
    });

  assert(words.length === officialWords.length, "Aligned HSK 1 must contain 150 words.");
  assert(new Set(words.map((word) => word.id)).size === 150, "Aligned HSK 1 IDs must be unique.");
  words.forEach(function (word, index) {
    const expectedOrder = index + 1;
    assert(word.officialOrder === expectedOrder, `Missing officialOrder ${expectedOrder}.`);
    assert(word.id === `hsk1-${String(expectedOrder).padStart(3, "0")}`, `Invalid ID at ${expectedOrder}.`);
    assert(word.hanzi === officialWords[index], `HSK 1 position ${expectedOrder} does not match the official source.`);
  });
}

function validateReferenceKeys(data, pilotData, exampleData) {
  const ids = new Set(
    data.units.flatMap(function (unit) {
      return unit.words.map(function (word) {
        return word.id;
      });
    })
  );

  Object.values(pilotData.units).forEach(function (unit) {
    Object.keys(unit.words || {}).forEach(function (id) {
      assert(ids.has(id), `Pilot guidance points to an unknown ID: ${id}.`);
    });
  });
  Object.keys(exampleData.examples)
    .filter(function (id) {
      return id.startsWith("hsk1-");
    })
    .forEach(function (id) {
      assert(ids.has(id), `Editorial example points to an unknown HSK 1 ID: ${id}.`);
    });
}

function buildLegacyIdMap(data) {
  const idMap = new Map();
  data.units.forEach(function (unit) {
    unit.words.forEach(function (word) {
      (word.legacyIds || []).forEach(function (legacyId) {
        idMap.set(legacyId, word.id);
      });
    });
  });
  return idMap;
}

function getUnit(data, unitId) {
  const unit = data.units.find(function (candidate) {
    return candidate.id === unitId;
  });
  assert(unit, `Could not find ${unitId}.`);
  return unit;
}

function hashWords(words) {
  return crypto.createHash("sha256").update(words.join("\n"), "utf8").digest("hex");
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
