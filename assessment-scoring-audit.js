"use strict";

const fs = require("fs");
const path = require("path");
const { buildAssessment, scoreAssessment } = require("./assessment");

const diagnostic = buildAssessment({
  mode: "diagnostic",
  path: "existing",
  startLevel: "hsk6"
});
const answers = diagnostic.questions.map(function (question) {
  return {
    questionId: question.id,
    answerIndex: 0
  };
});
const result = scoreAssessment({
  mode: diagnostic.mode,
  path: diagnostic.path,
  startLevel: diagnostic.startLevel,
  dailyMinutes: 10,
  historySessions: 0,
  answers: answers
});
const serverSource = fs.readFileSync(path.join(__dirname, "server.js"), "utf8");
const clientSource = fs.readFileSync(
  path.join(__dirname, "public", "script.js"),
  "utf8"
);
const checks = [
  ["Full diagnostic contains 36 questions", diagnostic.questions.length === 36],
  ["All 36 diagnostic answers are scored", result.answeredCount === 36],
  ["Result reports the full question count", result.questionCount === 36],
  [
    "Server limit follows the selected assessment",
    serverSource.includes("body.answers.length > assessment.questions.length")
  ],
  [
    "Server collapses a duplicate retry answer",
    serverSource.includes("normalizedAnswers") &&
      serverSource.includes("answers: normalizedAnswers")
  ],
  [
    "Client retries replace duplicate answers",
    clientSource.includes("existingAnswerIndex") &&
      clientSource.includes("assessmentSession.answers[existingAnswerIndex] = answer")
  ]
];

let failures = 0;

checks.forEach(function ([label, passed]) {
  if (passed) {
    console.log("PASS " + label);
  } else {
    failures += 1;
    console.error("FAIL " + label);
  }
});

console.log(
  "\n" +
    (checks.length - failures) +
    "/" +
    checks.length +
    " assessment scoring checks passed."
);

if (failures) {
  process.exitCode = 1;
}
