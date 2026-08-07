"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { enrichCurriculum } = require("./lesson-engine");

const projectRoot = __dirname;
const curriculum = enrichCurriculum(
  "hsk1",
  JSON.parse(
    fs.readFileSync(path.join(projectRoot, "data", "hsk1.json"), "utf8")
  )
);
const pilotUnits = curriculum.units.slice(0, 5);
const failures = [];
let wordChecks = 0;
let lessonChecks = 0;

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

function useful(value) {
  return typeof value === "string" && value.trim().length > 1;
}

assert(pilotUnits.length === 5, "The HSK 1 pilot must contain five units");

pilotUnits.forEach(function (unit, unitIndex) {
  const label = "HSK 1 Unit " + (unitIndex + 1);
  const lesson = unit.lesson || {};

  assert(
    unit.contentVersion === "hsk1-pilot-2",
    label + " is missing the editorial pilot version"
  );
  assert(
    unit.reviewStatus === "editorial" && useful(unit.provenance),
    label + " is missing transparent editorial provenance"
  );
  assert(useful(unit.scenario), label + " needs a practical scenario");
  assert(
    Array.isArray(unit.learningObjectives) &&
      unit.learningObjectives.length === 3 &&
      unit.learningObjectives.every(useful),
    label + " needs three clear learning objectives"
  );
  assert(
    Array.isArray(unit.words) && unit.words.length === 10,
    label + " must retain ten vocabulary targets"
  );

  (unit.words || []).forEach(function (word) {
    wordChecks += 1;
    assert(useful(word.collocation), word.id + " needs a useful word combination");
    assert(useful(word.usageNote), word.id + " needs a usage note");
    assert(useful(word.register), word.id + " needs a register label");
    assert(useful(word.confusedWith), word.id + " needs a clear contrast");
    assert(
      word.example &&
        useful(word.example.hanzi) &&
        useful(word.example.pinyin) &&
        useful(word.example.meaning) &&
        word.example.reviewStatus === "editorial",
      word.id + " needs a complete editorial example"
    );
  });

  assert(
    Array.isArray(lesson.stageOrder) &&
      lesson.stageOrder.join(",") ===
        "listen,words,pattern,build,dialogue,produce",
    label + " must retain the complete six-stage learning loop"
  );
  assert(
    lesson.reviewStatus === "editorial" && useful(lesson.provenance),
    label + " lesson needs editorial status and provenance"
  );
  assert(
    lesson.listen &&
      Array.isArray(lesson.listen.phrases) &&
      lesson.listen.phrases.length === 3,
    label + " needs three listening phrases"
  );
  assert(
    lesson.build &&
      Array.isArray(lesson.build.exercises) &&
      lesson.build.exercises.length >= 2,
    label + " needs at least two sentence-building tasks"
  );
  assert(
    lesson.dialogue &&
      Array.isArray(lesson.dialogue.options) &&
      lesson.dialogue.options.length === 4 &&
      new Set(lesson.dialogue.options).size === 4 &&
      lesson.dialogue.options.includes(lesson.dialogue.answer),
    label + " dialogue needs four unique options and one valid answer"
  );
  assert(
    lesson.produce &&
      Array.isArray(lesson.produce.unitVocabulary) &&
      lesson.produce.unitVocabulary.length === 10,
    label + " production must stay connected to all ten unit words"
  );
  lessonChecks += 1;
});

if (failures.length) {
  console.error("HSK 1 editorial pilot audit failed:");
  failures.forEach(function (failure) {
    console.error("- " + failure);
  });
  process.exitCode = 1;
} else {
  console.log("HSK 1 editorial pilot audit passed.");
  console.log(
    JSON.stringify(
      {
        units: pilotUnits.length,
        lessons: lessonChecks,
        vocabularyEntries: wordChecks,
        learningObjectives: pilotUnits.length * 3,
        reviewStatus: "editorial",
        teacherVerificationRequired: true
      },
      null,
      2
    )
  );
}
