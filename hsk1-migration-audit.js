const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const progressMigration = require("./public/progress-migration");

const root = __dirname;
const curriculum = readJson("data/hsk1.json");
const official = readJson("data/official-hsk1-2015.json");
const manifest = readJson("data/hsk-source-manifest.json");
const pilot = readJson("data/hsk1-pilot.json");
const examples = readJson("data/editorial-examples.json");
const foundations = readJson("data/foundations.json");
const indexSource = fs.readFileSync(path.join(root, "public", "index.html"), "utf8");
const serviceWorkerSource = fs.readFileSync(path.join(root, "public", "sw.js"), "utf8");
const failures = [];
const words = curriculum.units
  .flatMap(function (unit) {
    return unit.words;
  })
  .sort(function (left, right) {
    return left.officialOrder - right.officialOrder;
  });

assert(curriculum.curriculumRevision === "hsk-2015-aligned-v1", "HSK 1 revision is missing.");
assert(curriculum.source.alignmentStatus === "aligned", "HSK 1 source is not marked aligned.");
assert(words.length === 150, "HSK 1 must contain exactly 150 words.");
assert(new Set(words.map((word) => word.id)).size === 150, "HSK 1 IDs are not unique.");

words.forEach(function (word, index) {
  const order = index + 1;
  assert(word.officialOrder === order, `officialOrder ${order} is missing.`);
  assert(word.id === `hsk1-${String(order).padStart(3, "0")}`, `ID ${order} is invalid.`);
  assert(word.hanzi === official.words[index], `Official word ${order} does not match.`);
});

const currentHash = crypto
  .createHash("sha256")
  .update(words.map((word) => word.hanzi).join("\n"), "utf8")
  .digest("hex");
assert(
  currentHash === manifest.levels.hsk1.officialOrderedSha256,
  "HSK 1 does not match the official ordered hash."
);
assert(
  manifest.levels.hsk1.alignmentStatus === "aligned",
  "The source manifest does not mark HSK 1 aligned."
);
assert(
  manifest.levels.hsk1.normalizedMissingCount === 0 &&
    manifest.levels.hsk1.normalizedExtraCount === 0,
  "The source manifest still records HSK 1 membership differences."
);

const wordIds = new Set(words.map((word) => word.id));
Object.values(pilot.units).forEach(function (unit) {
  Object.keys(unit.words || {}).forEach(function (wordId) {
    assert(wordIds.has(wordId), `Pilot contains obsolete ID ${wordId}.`);
  });
});
Object.keys(examples.examples)
  .filter(function (wordId) {
    return wordId.startsWith("hsk1-");
  })
  .forEach(function (wordId) {
    assert(wordIds.has(wordId), `Examples contain obsolete ID ${wordId}.`);
  });

assert(
  foundations.curriculumRevision === curriculum.curriculumRevision,
  "Mandarin Foundations does not record the aligned HSK 1 revision."
);
foundations.lessons.forEach(function (lesson) {
  lesson.words.forEach(function (word) {
    const curriculumWord = words.find(function (candidate) {
      return candidate.id === word.id;
    });
    assert(
      curriculumWord &&
        curriculumWord.hanzi === word.hanzi &&
        curriculumWord.pinyin === word.pinyin &&
        curriculumWord.meaning === word.meaning &&
        lesson.wordIds.includes(word.id),
      `${lesson.id} contains an obsolete HSK 1 word reference.`
    );
  });
});

const idMap = progressMigration.buildWordIdMap(curriculum);
const migrationResult = progressMigration.migrateProgress(
  {
    seenWords: ["hsk1-074", "hsk1-059"],
    mistakes: {
      "hsk1-074": 2,
      "hsk1-059": 1
    },
    wordMastery: {
      "hsk1-074": { attempts: 4 },
      "hsk1-059": { attempts: 2 }
    }
  },
  curriculum
);
assert(migrationResult.changed, "Legacy progress was not migrated.");
assert(
  migrationResult.progress.seenWords.includes("hsk1-073") &&
    migrationResult.progress.seenWords.includes("hsk1-131"),
  "Seen-word IDs were not preserved through migration."
);
assert(
  migrationResult.progress.mistakes["hsk1-073"] === 2 &&
    migrationResult.progress.mistakes["hsk1-131"] === 1,
  "Mistake counts were not preserved through migration."
);
assert(
  migrationResult.progress.wordMastery["hsk1-073"].attempts === 4 &&
    migrationResult.progress.wordMastery["hsk1-131"].attempts === 2,
  "Spaced-repetition mastery was not preserved through migration."
);

const migratedEvents = progressMigration.migrateEvents(
  [
    { level: "hsk1", itemId: "hsk1-074" },
    { level: "hsk2", itemId: "hsk1-074" }
  ],
  idMap
);
assert(
  migratedEvents[0].itemId === "hsk1-073" &&
    migratedEvents[1].itemId === "hsk1-074",
  "Learning-event IDs were not migrated safely by level."
);

const migratedLibrary = progressMigration.migrateStudyLibrary(
  [{ concepts: [{ id: "hsk1-059" }] }],
  idMap
);
assert(
  migratedLibrary[0].concepts[0].id === "hsk1-131",
  "Study Library IDs were not migrated."
);

const unit3 = curriculum.units.find((unit) => unit.id === "unit-03");
const unit4 = curriculum.units.find((unit) => unit.id === "unit-04");
const unit7 = curriculum.units.find((unit) => unit.id === "unit-07");
assert(unit3.title === "Numbers and Small Amounts", "Unit 3 was not repaired.");
assert(
  JSON.stringify(unit3.lesson).includes("一点儿") &&
    !JSON.stringify(unit3.lesson).includes("number-match"),
  "Unit 3 still uses the obsolete zero-only lesson."
);
assert(
  JSON.stringify(unit4.lesson).includes("五月八号") &&
    unit4.lesson.produce.requiredText.includes("号"),
  "Unit 4 does not teach spoken dates with 号."
);
assert(
  JSON.stringify(unit7.lesson).includes("去哪儿") &&
    !JSON.stringify(unit7.lesson).includes("火车站"),
  "Unit 7 was not repaired for 哪儿."
);
assert(
  indexSource.includes("progress-migration.js?v=0.73.0") &&
    indexSource.includes("script.js?v=0.93.0") &&
    indexSource.indexOf("progress-migration.js?v=0.73.0") <
      indexSource.indexOf("script.js?v=0.93.0"),
  "The browser migration script is not loaded before the app."
);
assert(
  serviceWorkerSource.includes('const CACHE_VERSION = "cfz-shell-v93-0"') &&
    serviceWorkerSource.includes("/progress-migration.js?v=0.73.0") &&
    serviceWorkerSource.includes("/script.js?v=0.93.0"),
  "The offline shell does not contain the migration update."
);

if (failures.length) {
  console.error("HSK 1 migration audit failed:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log(
    "HSK 1 migration audit passed: 150 official words, repaired lessons, migrated editorial references, and preserved learner word evidence."
  );
}

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), "utf8"));
}

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}
