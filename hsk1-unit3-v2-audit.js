"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { enrichCurriculum } = require("./lesson-engine");

const projectRoot = __dirname;
const read = function (filePath) {
  return fs.readFileSync(path.join(projectRoot, filePath), "utf8");
};
const rawCurriculum = JSON.parse(read("data/hsk1.json"));
const curriculum = enrichCurriculum("hsk1", rawCurriculum);
const unit = curriculum.units.find(function (candidate) {
  return candidate.id === "unit-03";
});
const lesson = unit && unit.lesson;
const script = read("public/script.js");
const css = read("public/gold-unit-three-v2.css");
const index = read("public/index.html");
const serviceWorker = read("public/sw.js");
const failures = [];

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

function includesAll(source, values) {
  return values.every(function (value) {
    return source.includes(value);
  });
}

const expectedWordIds = [
  "hsk1-131",
  "hsk1-130",
  "hsk1-027",
  "hsk1-087",
  "hsk1-102",
  "hsk1-113",
  "hsk1-058",
  "hsk1-079",
  "hsk1-002",
  "hsk1-048"
];
const expectedReviewedExamples = [
  "一、二、三。",
  "四、五、六、七、八、九。",
  "我喝一点儿水。",
  "我吃一点儿米饭。",
  "我会说一点儿汉语。",
  "三个苹果",
  "喝一点儿水",
  "吃一点儿米饭",
  "说一点儿汉语",
  "一二三四五",
  "九八七六五",
  "你喝水吗？",
  "我一点儿喝水。",
  "一点儿我水喝。",
  "我喝水一点儿吗。",
  "我有三个苹果。我喝一点儿水。",
  "我有三个杯子。我喝一点儿茶。",
  "我有五个苹果。我吃一点儿水果。",
  "我有四个碗。我吃一点儿米饭。",
  "我有九本书。我会说一点儿汉语。"
];

assert(unit && lesson, "HSK 1 Unit 3 and its lesson must exist");
assert(
  unit.words.map(function (word) {
    return word.id;
  }).join(",") === expectedWordIds.join(","),
  "Unit 3 must retain the approved ten-word source order"
);
assert(
  lesson.version === "gold-standard-2" &&
    lesson.stageOrder.join(",") === "listen,words,pattern,build,dialogue,produce",
  "Unit 3 must use the v2 six-stage lesson contract"
);
assert(
  lesson.listen.phrases.length === 3 &&
    lesson.listen.phrases.every(function (phrase) {
      return (
        Array.isArray(phrase.chunks) &&
        phrase.chunks.length >= 1 &&
        typeof phrase.listeningFocus === "string" &&
        phrase.listeningFocus.length > 10
      );
    }),
  "Every Unit 3 listening model must teach phrase grouping and a listening focus"
);
assert(
  lesson.pattern.activityType === "quantity-forge" &&
    lesson.pattern.pairs.length === 3 &&
    lesson.pattern.hanziOptions.length === 3 &&
    lesson.pattern.amountPairs.length === 3 &&
    lesson.pattern.amountOptions.length === 3 &&
    lesson.pattern.usageNotes.length === 2 &&
    lesson.pattern.amountPairs.every(function (pair) {
      return lesson.pattern.amountOptions.includes(pair.target);
    }),
  "The Quantity Forge must include three exact values, three small amounts, and two usage notes"
);
assert(
  lesson.dialogue.roleRounds.length === 2 &&
    lesson.dialogue.options.includes(lesson.dialogue.answer),
  "The tea-house roleplay must include both response and offer roles"
);
assert(
  lesson.produce.quantityChoices.length === 4 &&
    lesson.produce.quantityChoices.every(function (choice) {
      return choice.sentence.includes("一点儿");
    }),
  "Unit 3 production must provide four number-and-amount starting points"
);
assert(
  unit.contentReview &&
    unit.contentReview.status === "editorial" &&
    unit.contentReview.teacherVerificationRequired === true &&
    /measure-word guidance, and naturalness remain pending/i.test(
      unit.contentReview.boundary
    ),
  "Review metadata must disclose the tone, measure-word, and naturalness boundary"
);
assert(
  unit.exampleReviews.length === expectedReviewedExamples.length &&
    expectedReviewedExamples.every(function (text) {
      return unit.exampleReviews.some(function (review) {
        return review.text === text && review.status === "editorial";
      });
    }),
  "Every authored Unit 3 model and deliberate distractor must have an editorial review record"
);

assert(
  includesAll(script, [
    "numberMatchAttempts: {}",
    "numberMatchMistakeDigits: []",
    "numberMatchWrongHanzi: {}",
    "quantitySelectedId: null",
    "matchedQuantityIds: []",
    "quantityMistakeIds: []",
    "quantityWrongTargets: {}",
    "renderGoldQuantityForgeStage",
    "data-gold-quantity-clue",
    "data-gold-quantity-target",
    "data-gold-use-quantity-sentence",
    "You can count and ask for a small amount",
    "YOUR QUANTITY PHRASES",
    "EXACT VALUE",
    "SMALL AMOUNT",
    "Exact-value matching, small-amount placement",
    "Retry weak lesson steps"
  ]),
  "The browser lesson must forge quantities, personalize production, preserve first attempts, and retry weak steps"
);
assert(
  script.includes('["unit-01", "unit-02", "unit-03", "unit-04"].includes(unit.id)') &&
    script.includes('saved.lessonVersion === "gold-standard-1"'),
  "Saved Unit 3 gold-standard-1 progress must migrate safely"
);
assert(
  includesAll(css, [
    ".gold-quantity-unit",
    ".gold-quantity-workspace",
    ".gold-quantity-exact",
    ".gold-quantity-amount",
    ".gold-quantity-notes",
    ".gold-quantity-choice",
    "@media (max-width: 520px)",
    "@media (prefers-reduced-motion: reduce)"
  ]),
  "The Quantity Forge needs a distinct responsive visual system with reduced-motion support"
);
assert(
  index.includes('href="gold-unit-three-v2.css?v=0.82.0"') &&
    index.includes('src="script.js?v=0.93.0"') &&
    serviceWorker.includes("cfz-shell-v93-0") &&
    serviceWorker.includes('"/gold-unit-three-v2.css?v=0.82.0"') &&
    serviceWorker.includes('"/script.js?v=0.93.0"'),
  "Version 0.82 Unit 3 assets must be linked and cached"
);

if (failures.length) {
  console.error("HSK 1 Unit 3 v2 audit failed:");
  failures.forEach(function (failure) {
    console.error("- " + failure);
  });
  process.exitCode = 1;
} else {
  console.log("HSK 1 Unit 3 v2 audit passed.");
  console.log(
    JSON.stringify(
      {
        level: 1,
        unit: 3,
        stages: lesson.stageOrder.length,
        vocabularyTargets: unit.words.length,
        exactValueMatches: lesson.pattern.pairs.length,
        smallAmountMatches: lesson.pattern.amountPairs.length,
        productionChoices: lesson.produce.quantityChoices.length,
        reviewedExamples: unit.exampleReviews.length,
        reviewStatus: unit.contentReview.status,
        teacherVerificationRequired: unit.contentReview.teacherVerificationRequired
      },
      null,
      2
    )
  );
}
