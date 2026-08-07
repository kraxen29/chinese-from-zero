"use strict";

const fs = require("node:fs");
const path = require("node:path");

const script = fs.readFileSync(
  path.join(__dirname, "public", "script.js"),
  "utf8"
);

const checks = [
  [
    "practice sessions preserve their original question count",
    script.includes("originalQuestionCount: sessionWords.length") &&
      script.includes("originalQuestionCount: questions.length")
  ],
  [
    "an original practice mistake schedules one delayed repair",
    script.includes("!isTest && !isRepairRetry && !isCorrect") &&
      script.includes("repairRetry: true") &&
      script.includes("repairSourceQuestion: quizState.index + 1")
  ],
  [
    "repair attempts and recoveries are tracked separately",
    script.includes("quizState.repairAttempts += 1") &&
      script.includes("quizState.repairRecovered += Number(isCorrect)")
  ],
  [
    "repair answers do not overwrite the original score or mastery signal",
    script.includes("if (!isRepairRetry) {\n      quizState.score += 1;") &&
      script.includes(
        "if (!isRepairRetry && !questionIsGrammar && question.word)"
      )
  ],
  [
    "result accuracy uses only original responses",
    script.includes(
      "const originalResponses = responses.filter(function (response)"
    ) &&
      script.includes("return !response.repairRetry;") &&
      script.includes("buildSessionEvidence(\n    originalResponses")
  ],
  [
    "the review list keeps the original mistakes",
    script.includes("lastResultMistakes = originalResponses.filter") &&
      script.includes("renderResultReview(originalResponses, true, isGrammar)")
  ],
  [
    "the learner sees transparent delayed-repair guidance",
    script.includes('"Memory repair"') &&
      script.includes('"Memory recovered"') &&
      script.includes("The original mistakes remain in your review evidence")
  ]
];

const failures = checks.filter(function (check) {
  return !check[1];
});

if (failures.length) {
  console.error("Learning-loop audit failed:");
  failures.forEach(function (failure) {
    console.error("- " + failure[0]);
  });
  process.exitCode = 1;
} else {
  console.log(
    "Learning-loop audit passed: delayed repair, honest scoring, and persistent review evidence are present."
  );
}
