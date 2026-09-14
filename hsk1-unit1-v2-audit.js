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
  return candidate.id === "unit-01";
});
const lesson = unit && unit.lesson;
const script = read("public/script.js");
const css = read("public/gold-unit-one-v2.css");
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
  "hsk1-073",
  "hsk1-111",
  "hsk1-112",
  "hsk1-104",
  "hsk1-105",
  "hsk1-046",
  "hsk1-066",
  "hsk1-086",
  "hsk1-076",
  "hsk1-031"
];
const expectedReviewedExamples = [
  "你好！",
  "你叫什么名字？",
  "很高兴认识你。",
  "你好吗？",
  "我是学生。",
  "我们是朋友。",
  "他是我的老师。",
  "她叫李月。",
  "我叫王明。",
  "他是我的朋友。",
  "认识你，我很高兴。",
  "你好！你叫什么名字？",
  "我叫安娜。很高兴认识你。",
  "我叫美玲。很高兴认识你。"
];

assert(unit && lesson, "HSK 1 Unit 1 and its lesson must exist");
assert(
  unit.words.map(function (word) {
    return word.id;
  }).join(",") === expectedWordIds.join(","),
  "Unit 1 must retain the approved ten-word source order"
);
assert(
  lesson.version === "gold-standard-2",
  "Unit 1 must use the gold-standard-2 lesson contract"
);
assert(
  lesson.stageOrder.join(",") ===
    "listen,words,pattern,build,dialogue,produce",
  "Unit 1 must retain the full six-stage learning loop"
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
  "Every listening model must teach phrase grouping and a listening focus"
);
assert(
  Array.isArray(lesson.dialogue.roleRounds) &&
    lesson.dialogue.roleRounds.length === 2,
  "The roleplay must include answer and question role-switch rounds"
);
assert(
  lesson.build.exercises.length >= 2 &&
    lesson.dialogue.options.includes(lesson.dialogue.answer),
  "Sentence building and dialogue need scoreable answer evidence"
);
assert(
  unit.contentReview &&
    unit.contentReview.status === "editorial" &&
    unit.contentReview.teacherVerificationRequired === true &&
    /pending independent qualified-teacher verification/i.test(
      unit.contentReview.boundary
    ),
  "Review metadata must state the editorial—not teacher-verified—boundary"
);
assert(
  Array.isArray(unit.exampleReviews) &&
    unit.exampleReviews.length === expectedReviewedExamples.length &&
    expectedReviewedExamples.every(function (text) {
      return unit.exampleReviews.some(function (review) {
        return review.text === text && review.status === "editorial";
      });
    }),
  "Every authored Unit 1 Chinese example must be represented in the editorial review manifest"
);

assert(
  includesAll(script, [
    "buildAttempts: {}",
    "buildMistakeIds: []",
    "dialogueFirstAnswer: null",
    "dialogueMistakeAnswer: null",
    "showResult: false",
    "getGoldUnitResultMetrics",
    "renderGoldUnitResult",
    "LESSON EVIDENCE · NOT AN HSK SCORE",
    "First-attempt mistakes stay visible",
    "Retry weak lesson steps",
    "retryGoldLessonWeakSteps",
    "data-gold-use-profile-name",
    "qualified-teacher verification pending"
  ]),
  "The browser lesson must preserve first attempts, personalize production, explain the evidence score, and support targeted retry"
);
assert(
  script.includes('unit.lesson.version === "gold-standard-2"') &&
    script.includes('saved.lessonVersion === "gold-standard-1"'),
  "Saved gold-standard-1 Unit 1 progress must migrate safely"
);
assert(
  includesAll(css, [
    ".gold-reference-unit",
    ".gold-phrase-chunks",
    ".gold-role-rounds",
    ".gold-unit-result",
    ".gold-unit-evidence",
    ".gold-result-review-boundary",
    "@media (max-width: 620px)",
    "@media (prefers-reduced-motion: reduce)"
  ]),
  "The reference lesson needs production styling, mobile layout, and reduced-motion support"
);
assert(
  index.includes('href="gold-unit-one-v2.css?v=0.80.0"') &&
    index.includes('src="script.js?v=0.93.0"') &&
    serviceWorker.includes("cfz-shell-v93-0") &&
    serviceWorker.includes('"/gold-unit-one-v2.css?v=0.80.0"') &&
    serviceWorker.includes('"/script.js?v=0.93.0"'),
  "Version 0.80 assets must be linked and cached for offline use"
);

if (failures.length) {
  console.error("HSK 1 Unit 1 v2 audit failed:");
  failures.forEach(function (failure) {
    console.error("- " + failure);
  });
  process.exitCode = 1;
} else {
  console.log("HSK 1 Unit 1 v2 audit passed.");
  console.log(
    JSON.stringify(
      {
        level: 1,
        unit: 1,
        stages: lesson.stageOrder.length,
        vocabularyTargets: unit.words.length,
        reviewedExamples: unit.exampleReviews.length,
        reviewStatus: unit.contentReview.status,
        teacherVerificationRequired:
          unit.contentReview.teacherVerificationRequired,
        resultEvidence: [
          "listening",
          "vocabulary",
          "grammar",
          "production"
        ]
      },
      null,
      2
    )
  );
}
