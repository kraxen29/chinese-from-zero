"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { enrichCurriculum } = require("./lesson-engine");

const projectRoot = __dirname;
const read = function (filePath) {
  return fs.readFileSync(path.join(projectRoot, filePath), "utf8");
};
const curriculum = enrichCurriculum("hsk1", JSON.parse(read("data/hsk1.json")));
const unit = curriculum.units.find(function (candidate) {
  return candidate.id === "unit-04";
});
const lesson = unit && unit.lesson;
const script = read("public/script.js");
const css = read("public/gold-unit-four-v2.css");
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
  "hsk1-094",
  "hsk1-025",
  "hsk1-044",
  "hsk1-103",
  "hsk1-074",
  "hsk1-137",
  "hsk1-037",
  "hsk1-126",
  "hsk1-016",
  "hsk1-030"
];
const expectedReviewedExamples = [
  "现在三点。",
  "十分钟。",
  "二零二六年五月八号。",
  "三点",
  "六点二十分",
  "八点五分",
  "九点十五分",
  "十分钟",
  "五月八号",
  "三点十分",
  "二零二六年五月八号",
  "你几岁？",
  "我九岁。",
  "我九点。",
  "我九月。",
  "我九分钟。",
  "多少人？",
  "二零二六年五月八号，三点十分。",
  "二零二六年五月八号，八点五分。",
  "二零二六年六月十号，三点十分。",
  "二零二六年七月九号，六点二十分。",
  "二零二六年八月十五号，九点十五分。"
];

assert(unit && lesson, "HSK 1 Unit 4 and its lesson must exist");
assert(
  unit.words.map(function (word) {
    return word.id;
  }).join(",") === expectedWordIds.join(","),
  "Unit 4 must retain the approved ten-word source order"
);
assert(
  lesson.version === "gold-standard-2" &&
    lesson.stageOrder.join(",") === "listen,words,pattern,build,dialogue,produce",
  "Unit 4 must use the v2 six-stage lesson contract"
);
assert(
  lesson.listen.phrases.length === 3 &&
    lesson.listen.phrases.every(function (phrase) {
      return (
        Array.isArray(phrase.chunks) &&
        phrase.chunks.length >= 1 &&
        typeof phrase.listeningFocus === "string" &&
        phrase.listeningFocus.length > 20
      );
    }),
  "Every Unit 4 listening model must teach phrase grouping and a listening focus"
);
assert(
  lesson.pattern.activityType === "time-match" &&
    lesson.pattern.pairs.length === 4 &&
    lesson.pattern.hanziOptions.length === 4 &&
    lesson.pattern.usageNotes.length === 3 &&
    lesson.pattern.pairs.some(function (pair) {
      return pair.clock === "6:20" && pair.hanzi === "六点二十分";
    }) &&
    !JSON.stringify(lesson).includes("六点三十分"),
  "Clock Pavilion must include four correct clocks, three usage notes, and the corrected 6:20 model"
);
assert(
  lesson.dialogue.roleRounds.length === 2 &&
    lesson.dialogue.options.includes(lesson.dialogue.answer),
  "The age roleplay must include both asking and answering roles"
);
assert(
  lesson.produce.scheduleChoices.length === 4 &&
    lesson.produce.scheduleChoices.every(function (choice) {
      return /年.+月.+号，.+点/.test(choice.sentence);
    }),
  "Unit 4 production must provide four complete date-and-time starting points"
);
assert(
  unit.contentReview &&
    unit.contentReview.status === "editorial" &&
    unit.contentReview.teacherVerificationRequired === true &&
    /clock and date conventions, age usage/i.test(unit.contentReview.boundary),
  "Review metadata must disclose the clock, date, age, and naturalness boundary"
);
assert(
  unit.exampleReviews.length === expectedReviewedExamples.length &&
    expectedReviewedExamples.every(function (text) {
      return unit.exampleReviews.some(function (review) {
        return review.text === text && review.status === "editorial";
      });
    }),
  "Every authored Unit 4 model and deliberate distractor must have an editorial review record"
);

assert(
  includesAll(script, [
    "timeMatchAttempts: {}",
    "timeMatchMistakeClocks: []",
    "timeMatchWrongHanzi: {}",
    "renderGoldTimeMatchStage",
    "data-gold-time-clock",
    "data-gold-time-hanzi",
    "data-gold-use-schedule-sentence",
    "You can read a clock and say a complete date",
    "YOUR DATE AND TIME",
    "CLOCK MATCH",
    "Clock matching plus time-and-date ordering",
    "Retry weak lesson steps"
  ]),
  "The browser lesson must match time, personalize a schedule, preserve first attempts, and retry weak steps"
);
assert(
  script.includes('["unit-01", "unit-02", "unit-03", "unit-04"].includes(unit.id)') &&
    script.includes('saved.lessonVersion === "gold-standard-1"'),
  "Saved Unit 4 gold-standard-1 progress must migrate safely"
);
assert(
  includesAll(css, [
    ".gold-time-unit",
    ".gold-time-match-board",
    ".gold-clock-grid",
    ".gold-clock-face",
    ".gold-time-usage-notes",
    ".gold-schedule-choice",
    "@media (max-width: 520px)",
    "@media (prefers-reduced-motion: reduce)"
  ]),
  "Clock and Calendar Pavilion needs a distinct responsive visual system with reduced-motion support"
);
assert(
  index.includes('href="gold-unit-four-v2.css?v=0.83.0"') &&
    index.includes('src="script.js?v=0.93.0"') &&
    serviceWorker.includes("cfz-shell-v93-0") &&
    serviceWorker.includes('"/gold-unit-four-v2.css?v=0.83.0"') &&
    serviceWorker.includes('"/script.js?v=0.93.0"'),
  "Version 0.83 Unit 4 assets must be linked and cached"
);

if (failures.length) {
  console.error("HSK 1 Unit 4 v2 audit failed:");
  failures.forEach(function (failure) {
    console.error("- " + failure);
  });
  process.exitCode = 1;
} else {
  console.log("HSK 1 Unit 4 v2 audit passed.");
  console.log(
    JSON.stringify(
      {
        level: 1,
        unit: 4,
        stages: lesson.stageOrder.length,
        vocabularyTargets: unit.words.length,
        clockMatches: lesson.pattern.pairs.length,
        usageNotes: lesson.pattern.usageNotes.length,
        productionChoices: lesson.produce.scheduleChoices.length,
        reviewedExamples: unit.exampleReviews.length,
        reviewStatus: unit.contentReview.status,
        teacherVerificationRequired: unit.contentReview.teacherVerificationRequired
      },
      null,
      2
    )
  );
}
