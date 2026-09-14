"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const progressMigration = require("./public/progress-migration");
const { enrichCurriculum } = require("./lesson-engine");

const root = __dirname;
const manifest = readJson("data/hsk-source-manifest.json");
const migrationMap = readJson("data/hsk-official-migration-map.json");
const pilot = readJson("data/hsk3-pilot.json");
const failures = [];
const expectedCounts = [150, 150, 300, 600, 1300, 2500];

for (let level = 2; level <= 6; level += 1) {
  const levelId = `hsk${level}`;
  const curriculum = readJson(`data/${levelId}.json`);
  const official = readJson(`data/official-${levelId}-2015.json`);
  const words = curriculum.units
    .flatMap(function (unit) {
      return unit.words || [];
    })
    .sort(function (left, right) {
      return left.officialOrder - right.officialOrder;
    });

  assert(
    curriculum.curriculumRevision === "hsk-2015-aligned-v2",
    `${levelId} does not record the aligned curriculum revision.`
  );
  assert(
    curriculum.source.alignmentStatus === "aligned",
    `${levelId} is not marked aligned.`
  );
  assert(
    words.length === expectedCounts[level - 1],
    `${levelId} has ${words.length} words.`
  );
  assert(
    words.every(function (word, index) {
      return (
        word.officialOrder ===
          manifest.levels[levelId].officialOrderStart + index &&
        word.hanzi === official.words[index]
      );
    }),
    `${levelId} does not match every official position.`
  );
  assert(
    orderedHash(words) === manifest.levels[levelId].officialOrderedSha256,
    `${levelId} ordered hash differs from the official manifest.`
  );
}

const oldKeys = new Set();
migrationMap.mappings.forEach(function (mapping) {
  const key = `${mapping.oldLevel}:${mapping.oldId}`;
  assert(!oldKeys.has(key), `Duplicate migration source ${key}.`);
  oldKeys.add(key);
});
migrationMap.retired.forEach(function (word) {
  const key = `${word.level}:${word.id}`;
  assert(!oldKeys.has(key), `Retired source ${key} is also mapped.`);
  oldKeys.add(key);
});
assert(
  migrationMap.mappings.length + migrationMap.retired.length === 4850,
  "Every legacy HSK 2–6 word must be mapped or retired exactly once."
);

const hsk2 = readJson("data/hsk2.json");
const sameLevelMapping = migrationMap.mappings.find(function (mapping) {
  return (
    mapping.oldLevel === "hsk2" &&
    mapping.newLevel === "hsk2" &&
    mapping.oldId !== mapping.newId
  );
});
const movedMapping = migrationMap.mappings.find(function (mapping) {
  return mapping.oldLevel === "hsk2" && mapping.newLevel !== "hsk2";
});
const retiredWord = migrationMap.retired.find(function (word) {
  return word.level === "hsk2";
});
assert(sameLevelMapping, "No changed same-level HSK 2 fixture was found.");
assert(movedMapping, "No cross-level HSK 2 fixture was found.");
assert(retiredWord, "No retired HSK 2 fixture was found.");

const progressResult = progressMigration.migrateProgress(
  {
    curriculumRevision: "legacy-generated-v1",
    seenWords: [
      sameLevelMapping.oldId,
      movedMapping.oldId,
      retiredWord.id
    ],
    mistakes: {
      [sameLevelMapping.oldId]: 2,
      [movedMapping.oldId]: 3,
      [retiredWord.id]: 4
    },
    wordMastery: {
      [sameLevelMapping.oldId]: { attempts: 2 },
      [movedMapping.oldId]: { attempts: 3 },
      [retiredWord.id]: { attempts: 4 }
    }
  },
  hsk2
);
assert(progressResult.changed, "Legacy browser progress was not migrated.");
assert(
  progressResult.progress.seenWords.includes(sameLevelMapping.newId),
  "Same-level seen-word evidence was not remapped."
);
assert(
  !progressResult.progress.seenWords.includes(movedMapping.oldId) &&
    !progressResult.progress.seenWords.includes(retiredWord.id),
  "Moved or retired evidence was attached to a replacement slot."
);
assert(
  progressResult.progress.retiredWordEvidence.some(function (record) {
    return (
      record.legacyId === movedMapping.oldId &&
      record.movedToId === movedMapping.newId &&
      record.evidence.mistakes === 3
    );
  }),
  "Cross-level word evidence was not archived with its destination."
);
assert(
  progressResult.progress.retiredWordEvidence.some(function (record) {
    return (
      record.legacyId === retiredWord.id &&
      record.status === "retired-from-official-curriculum" &&
      record.evidence.wordMastery.attempts === 4
    );
  }),
  "Retired word evidence was not preserved in the archive."
);

const migratedEvents = progressMigration.migrateEvents(
  [
    {
      level: movedMapping.oldLevel,
      itemId: movedMapping.oldId
    },
    {
      level: retiredWord.level,
      itemId: retiredWord.id
    }
  ],
  progressResult.globalIdMap,
  progressResult.retiredMap
);
assert(
  migratedEvents[0].level === movedMapping.newLevel &&
    migratedEvents[0].itemId === movedMapping.newId,
  "Cross-level learning-event evidence was not remapped."
);
assert(
  migratedEvents[1].itemId ===
    `retired:${retiredWord.level}:${retiredWord.id}`,
  "Retired learning-event evidence was not isolated from a reused ID."
);

const migratedLibrary = progressMigration.migrateStudyLibrary(
  [
    {
      concepts: [
        { id: movedMapping.oldId },
        { id: retiredWord.id }
      ]
    }
  ],
  progressResult.globalIdMap,
  progressResult.retiredMap
);
assert(
  migratedLibrary[0].concepts[0].id === movedMapping.newId &&
    migratedLibrary[0].concepts[0].level === movedMapping.newLevel,
  "Study Library cross-level concepts were not remapped."
);
assert(
  migratedLibrary[0].concepts[1].legacyId === retiredWord.id,
  "Study Library retired concepts were not archived."
);

const hsk3 = readJson("data/hsk3.json");
hsk3.units.slice(0, 6).forEach(function (unit) {
  const guidance = pilot.units[unit.id] && pilot.units[unit.id].words;
  assert(
    guidance &&
      unit.words.every(function (word) {
        return guidance[word.id];
      }),
    `${unit.id} does not have migration-review guidance for every word.`
  );
});

for (const levelId of ["hsk3", "hsk4", "hsk5", "hsk6"]) {
  const enriched = enrichCurriculum(
    levelId,
    readJson(`data/${levelId}.json`)
  );
  const generated = enriched.units.filter(function (unit) {
    return unit.lesson.generatedBy !== "editorial-pilot";
  });
  assert(
    generated.every(function (unit) {
      return [
        "unit-vocabulary-and-topic",
        "editorial-unit-alignment",
        "balanced-level-rotation"
      ].includes(unit.lesson.alignment.method);
    }),
    `${levelId} contains a grammar lesson with no declared selection method.`
  );
  assert(
    generated.every(function (unit, index) {
      return (
        index === 0 ||
        unit.lesson.blueprint !== generated[index - 1].lesson.blueprint
      );
    }),
    `${levelId} repeats a grammar blueprint in consecutive generated lessons.`
  );
  const blueprintCounts = generated.reduce(function (counts, unit) {
    counts[unit.lesson.blueprint] =
      (counts[unit.lesson.blueprint] || 0) + 1;
    return counts;
  }, {});
  assert(
    Math.max(...Object.values(blueprintCounts)) <=
      Math.ceil(generated.length * 0.25),
    `${levelId} overuses one grammar blueprint in more than 25% of generated lessons.`
  );
  assert(
    new Set(
      enriched.units.map(function (unit) {
        return (
          unit.lesson.blueprint ||
          `editorial:${unit.lesson.pattern.formula}`
        );
      })
    ).size >= 12,
    `${levelId} does not expose at least 12 grammar relationships.`
  );
}

auditSqliteMigration(movedMapping, retiredWord);

if (failures.length) {
  console.error("HSK 2–6 migration audit failed:");
  failures.forEach(function (failure) {
    console.error(`- ${failure}`);
  });
  process.exitCode = 1;
} else {
  console.log(
    "HSK 2–6 migration audit passed: 4,850 official positions, browser evidence preservation, cross-level mapping, retired-word isolation, lesson alignment, and SQLite migration."
  );
}

function auditSqliteMigration(mapped, retired) {
  const tempRoot = fs.mkdtempSync(
    path.join(os.tmpdir(), "cfz-hsk-migration-audit-")
  );
  const databasePath = path.join(tempRoot, "progress.db");
  const seed = new DatabaseSync(databasePath);
  seed.exec(`
    CREATE TABLE learning_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      learner_id TEXT NOT NULL,
      client_event_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      skill TEXT NOT NULL,
      level TEXT NOT NULL,
      item_id TEXT,
      correct INTEGER NOT NULL,
      response_time_ms INTEGER,
      source TEXT NOT NULL,
      mode TEXT,
      mistake_type TEXT,
      occurred_at TEXT NOT NULL,
      UNIQUE (learner_id, client_event_id)
    );
  `);
  const insert = seed.prepare(`
    INSERT INTO learning_events (
      learner_id, client_event_id, event_type, skill, level, item_id,
      correct, response_time_ms, source, mode, mistake_type, occurred_at
    ) VALUES (?, ?, 'answer', 'vocabulary', ?, ?, 1, 500, 'audit', 'quiz', NULL, ?)
  `);
  insert.run(
    "migration-audit",
    "mapped-event",
    mapped.oldLevel,
    mapped.oldId,
    new Date().toISOString()
  );
  insert.run(
    "migration-audit",
    "retired-event",
    retired.level,
    retired.id,
    new Date().toISOString()
  );
  seed.close();

  process.env.DATABASE_PATH = databasePath;
  const databaseApi = require("./database");
  const events = databaseApi.listLearningEvents(
    "migration-audit",
    10
  );
  const mappedEvent = events.find(function (event) {
    return event.clientEventId === "mapped-event";
  });
  const retiredEvent = events.find(function (event) {
    return event.clientEventId === "retired-event";
  });
  assert(
    mappedEvent &&
      mappedEvent.level === mapped.newLevel &&
      mappedEvent.itemId === mapped.newId,
    "SQLite did not migrate the cross-level learning event."
  );
  assert(
    retiredEvent &&
      retiredEvent.itemId === `retired:${retired.level}:${retired.id}`,
    "SQLite did not isolate the retired learning event."
  );

  const check = new DatabaseSync(databasePath, { readOnly: true });
  const applied = check
    .prepare("SELECT id FROM schema_migrations WHERE id = ?")
    .get(migrationMap.migrationId);
  check.close();
  assert(applied, "SQLite did not record the migration transaction.");
}

function orderedHash(words) {
  return crypto
    .createHash("sha256")
    .update(
      words
        .map(function (word) {
          return word.hanzi;
        })
        .join("\n")
    )
    .digest("hex");
}

function readJson(relativePath) {
  return JSON.parse(
    fs.readFileSync(path.join(root, relativePath), "utf8")
  );
}

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}
