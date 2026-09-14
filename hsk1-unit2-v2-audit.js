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
  return candidate.id === "unit-02";
});
const lesson = unit && unit.lesson;
const script = read("public/script.js");
const css = read("public/gold-unit-two-v2.css");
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
  "hsk1-003",
  "hsk1-059",
  "hsk1-026",
  "hsk1-075",
  "hsk1-118",
  "hsk1-122",
  "hsk1-054",
  "hsk1-127",
  "hsk1-109",
  "hsk1-085"
];
const expectedReviewedExamples = [
  "这是我妈妈。",
  "他是老师。",
  "她是我的同学。",
  "她是学生。",
  "他是学生。",
  "她是谁？",
  "我叫同学。",
  "她很高兴。",
  "我们是名字。",
  "她是我的同学。她是学生。",
  "她是我妈妈。",
  "他是我爸爸。",
  "他是我的老师。"
];

assert(unit && lesson, "HSK 1 Unit 2 and its lesson must exist");
assert(
  unit.words.map(function (word) {
    return word.id;
  }).join(",") === expectedWordIds.join(","),
  "Unit 2 must retain the approved ten-word source order"
);
assert(
  lesson.version === "gold-standard-2" &&
    lesson.stageOrder.join(",") ===
      "listen,words,pattern,build,dialogue,produce",
  "Unit 2 must use the v2 six-stage lesson contract"
);
assert(
  lesson.listen.phrases.length === 3 &&
    lesson.listen.phrases.every(function (phrase) {
      return (
        Array.isArray(phrase.chunks) &&
        phrase.chunks.length >= 2 &&
        typeof phrase.listeningFocus === "string" &&
        phrase.listeningFocus.length > 10
      );
    }),
  "Every listening model must teach phrase grouping and a listening focus"
);
assert(
  lesson.pattern.activityType === "people-map" &&
    lesson.pattern.pairs.length === 4 &&
    lesson.pattern.targetOptions.length === 4 &&
    lesson.pattern.usageNotes.length === 2 &&
    lesson.pattern.pairs.every(function (pair) {
      return lesson.pattern.targetOptions.includes(pair.target);
    }),
  "The People and Family pattern must provide four complete relationship-map matches and two usage notes"
);
assert(
  lesson.dialogue.roleRounds.length === 2 &&
    lesson.dialogue.options.includes(lesson.dialogue.answer),
  "The roleplay must include both asking and answering roles"
);
assert(
  lesson.produce.personChoices.length === 4 &&
    lesson.produce.personChoices.every(function (choice) {
      return lesson.produce.requiredAny.some(function (word) {
        return choice.sentence.includes(word);
      });
    }),
  "Personal production choices must create four valid Unit 2 introductions"
);
assert(
  unit.contentReview &&
    unit.contentReview.status === "editorial" &&
    unit.contentReview.teacherVerificationRequired === true &&
    /social usage notes, and naturalness remain pending/i.test(
      unit.contentReview.boundary
    ),
  "Review metadata must disclose the editorial and social-usage review boundary"
);
assert(
  unit.exampleReviews.length === expectedReviewedExamples.length &&
    expectedReviewedExamples.every(function (text) {
      return unit.exampleReviews.some(function (review) {
        return review.text === text && review.status === "editorial";
      });
    }),
  "Every authored Unit 2 example and deliberate distractor must have an editorial review record"
);

assert(
  includesAll(script, [
    "peopleSelectedId: null",
    "matchedPeopleIds: []",
    "peopleMapFeedback",
    "peopleMapAttempts: {}",
    "peopleMapMistakeIds: []",
    "peopleMapWrongTargets: {}",
    "renderGoldPeopleMapStage",
    "data-gold-person-clue",
    "data-gold-person-target",
    "data-gold-use-person-sentence",
    "You can introduce people in your world",
    "YOUR PEOPLE INTRODUCTION",
    "RELATIONSHIP MAP",
    "Relationship mapping and sentence order use the original attempts",
    "First-attempt mistakes stay visible",
    "Retry weak lesson steps"
  ]),
  "The browser lesson must map relationships, personalize production, preserve first attempts, and support weak-step retry"
);
assert(
  script.includes('["unit-01", "unit-02", "unit-03", "unit-04"].includes(unit.id)') &&
    script.includes('saved.lessonVersion === "gold-standard-1"'),
  "Saved Unit 2 gold-standard-1 progress must migrate safely"
);
assert(
  includesAll(css, [
    ".gold-people-unit",
    ".gold-people-workspace",
    ".gold-people-map",
    ".gold-people-targets",
    ".gold-people-formula",
    ".gold-person-choice",
    "@media (max-width: 520px)",
    "@media (prefers-reduced-motion: reduce)"
  ]),
  "The People and Family experience needs a distinct responsive visual system with reduced-motion support"
);
assert(
  index.includes('href="gold-unit-two-v2.css?v=0.81.0"') &&
    index.includes('src="script.js?v=0.93.0"') &&
    serviceWorker.includes("cfz-shell-v93-0") &&
    serviceWorker.includes('"/gold-unit-two-v2.css?v=0.81.0"') &&
    serviceWorker.includes('"/script.js?v=0.93.0"'),
  "Version 0.81 People and Family assets must be linked and cached"
);

if (failures.length) {
  console.error("HSK 1 Unit 2 v2 audit failed:");
  failures.forEach(function (failure) {
    console.error("- " + failure);
  });
  process.exitCode = 1;
} else {
  console.log("HSK 1 Unit 2 v2 audit passed.");
  console.log(
    JSON.stringify(
      {
        level: 1,
        unit: 2,
        stages: lesson.stageOrder.length,
        vocabularyTargets: unit.words.length,
        peopleMapMatches: lesson.pattern.pairs.length,
        personalProductionChoices: lesson.produce.personChoices.length,
        reviewedExamples: unit.exampleReviews.length,
        reviewStatus: unit.contentReview.status,
        teacherVerificationRequired:
          unit.contentReview.teacherVerificationRequired
      },
      null,
      2
    )
  );
}
