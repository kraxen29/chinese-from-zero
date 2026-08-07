"use strict";

const { enrichCurriculum } = require("./lesson-engine");
const curriculum = require("./data/hsk3.json");
const pilot = require("./data/hsk3-pilot.json");

const enriched = enrichCurriculum("hsk3", curriculum);
const unit = enriched.units.find(function (candidate) {
  return candidate.id === "hsk3-unit-06";
});
const expectedStageOrder = [
  "listen",
  "words",
  "pattern",
  "build",
  "dialogue",
  "produce",
  "checkpoint"
];

const checks = [
  ["pilot version is hsk3-pilot-3", pilot.version === "hsk3-pilot-3"],
  ["six editorial units are present", Object.keys(pilot.units).length === 6],
  ["HSK 3 Unit 6 is available", Boolean(unit)],
  [
    "Unit 6 preserves ten curriculum words",
    unit && Array.isArray(unit.words) && unit.words.length === 10
  ],
  [
    "every Unit 6 word has practical editorial guidance",
    unit &&
      unit.words.every(function (word) {
        return (
          word.collocation &&
          word.usageNote &&
          word.register &&
          word.confusedWith &&
          word.example &&
          word.example.hanzi &&
          word.example.pinyin &&
          word.example.meaning &&
          ["editorial", "migration-review"].includes(
            word.example.reviewStatus
          )
        );
      })
  ],
  [
    "电梯 is distinguished from escalator",
    unit &&
      unit.words.some(function (word) {
        return (
          word.hanzi === "电梯" &&
          word.meaning === "elevator; lift" &&
          word.confusedWith.includes("扶梯")
        );
      })
  ],
  [
    "the unit follows the seven-stage editorial loop",
    unit &&
      unit.lesson.generatedBy === "editorial-pilot" &&
      unit.lesson.reviewStatus === "editorial" &&
      unit.lesson.stageOrder.join(",") === expectedStageOrder.join(",")
  ],
  [
    "listening uses three complete route phrases",
    unit &&
      unit.lesson.listen.phrases.length === 3 &&
      unit.lesson.listen.phrases.every(function (phrase) {
        return phrase.id && phrase.hanzi && phrase.pinyin && phrase.meaning;
      })
  ],
  [
    "the 地 lesson explicitly prevents a false grammar interpretation",
    unit &&
      unit.lesson.pattern.formula === "description + 地 + action" &&
      unit.lesson.checkpoint.contrast.includes("地图里的地")
  ],
  [
    "production requires grammar and multiple route-word groups",
    unit &&
      unit.lesson.produce.requiredText.includes("慢慢地") &&
      unit.lesson.produce.requiredGroups.length >= 2 &&
      unit.lesson.produce.unitWordMinimum >= 2
  ],
  [
    "the checkpoint has one valid answer",
    unit &&
      unit.lesson.checkpoint.options.length === 4 &&
      new Set(unit.lesson.checkpoint.options).size === 4 &&
      unit.lesson.checkpoint.options.filter(function (option) {
        return option === unit.lesson.checkpoint.answer;
      }).length === 1
  ]
];

const failures = checks.filter(function (check) {
  return !check[1];
});

if (failures.length) {
  console.error("HSK 3 editorial pilot audit failed:");
  failures.forEach(function (failure) {
    console.error("- " + failure[0]);
  });
  process.exitCode = 1;
} else {
  console.log(
    "HSK 3 editorial pilot audit passed: Units 1–6 are present and Unit 6 meets the seven-stage content standard."
  );
}
