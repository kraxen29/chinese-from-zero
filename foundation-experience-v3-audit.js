"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const index = fs.readFileSync(path.join(root, "public", "index.html"), "utf8");
const script = fs.readFileSync(path.join(root, "public", "script.js"), "utf8");
const styles = fs.readFileSync(
  path.join(root, "public", "foundation-experience-v3.css"),
  "utf8"
);
const serviceWorker = fs.readFileSync(
  path.join(root, "public", "sw.js"),
  "utf8"
);
const foundations = JSON.parse(
  fs.readFileSync(path.join(root, "data", "foundations.json"), "utf8")
);

const checks = [
  [
    "Foundation 1 exposes a clear learning loop",
    ["Listen", "Understand", "Build", "Repeat", "Answer", "Produce"].every(
      function (label) {
        return script.includes('"' + label + '"');
      }
    )
  ],
  [
    "first attempts, repeat attempts, mistakes, audio, and production are tracked",
    [
      "firstAnswers",
      "answerAttempts",
      "mistakeAnswers",
      "audioPlays",
      "productionChecks"
    ].every(function (field) {
      return script.includes(field + ": {}");
    })
  ],
  [
    "the result uses transparent activity evidence",
    script.includes("function getFoundationResultMetrics") &&
      script.includes("CHECKPOINT EVIDENCE · NOT AN HSK SCORE") &&
      script.includes("pronunciation was not automatically scored")
  ],
  [
    "exact mistakes and corrections remain visible",
    script.includes("foundation-result-mistake") &&
      script.includes("Your first answer:") &&
      script.includes("Correction:") &&
      script.includes("Original mistakes remain part of your learning evidence")
  ],
  [
    "lesson words enter a visible review queue",
    script.includes("REVIEW QUEUE") &&
      script.includes("What comes back later") &&
      script.includes("createWordMasteryRecord()")
  ],
  [
    "weak questions can be retried without erasing first-attempt evidence",
    script.includes('data-foundation-result-action="retry-mistakes"') &&
      script.includes("function handleFoundationResultAction") &&
      script.includes("resultRetryCompleted")
  ],
  [
    "completion opens the checkpoint before the next lesson",
    script.includes("foundationState.showResult = true") &&
      script.includes("renderFoundationResult(lesson)") &&
      script.includes('"Continue to " + nextLesson.shortTitle')
  ],
  [
    "all Foundation replays still require evidence and reopen the checkpoint",
    script.includes("getFoundationLessonExperience(lesson) ||") &&
      script.includes("replay: true") &&
      script.includes("Practice replay · Review refreshed")
  ],
  [
    "Foundations 2-4 use distinct learning routes",
    [
      "Hear the question",
      "Count quickly",
      "Switch roles",
      "foundation-number-sprint",
      "foundation-role-switch"
    ].every(function (marker) {
      return script.includes(marker);
    })
  ],
  [
    "Foundations 2-4 create a personal usable sentence",
    script.includes("productionControl") &&
      script.includes("data-foundation-production-input") &&
      script.includes("data-foundation-production-value") &&
      script.includes("YOUR USABLE CHINESE")
  ],
  [
    "Foundations 2-4 have richer three-question checkpoints",
    foundations.lessons.slice(1).every(function (lesson) {
      return lesson.practice.length === 3;
    })
  ],
  [
    "the new visual layer is loaded and responsive",
    index.includes('href="foundation-experience-v3.css?v=0.79.0"') &&
      styles.includes(".foundation-identity-lesson") &&
      styles.includes(".foundation-number-lesson") &&
      styles.includes(".foundation-role-lesson") &&
      styles.includes(".foundation-checkpoint-result") &&
      styles.includes("@media (max-width: 620px)") &&
      styles.includes("@media (prefers-reduced-motion: reduce)")
  ],
  [
    "the result experience is available offline",
    serviceWorker.includes("cfz-shell-v93-0") &&
      serviceWorker.includes('"/foundation-experience-v3.css?v=0.79.0"') &&
      serviceWorker.includes('"/script.js?v=0.93.0"')
  ],
  [
    "Foundation experience files are valid text",
    !script.includes(String.fromCharCode(0xfffd)) &&
      !script.includes(String.fromCharCode(27)) &&
      !styles.includes(String.fromCharCode(0xfffd)) &&
      !styles.includes(String.fromCharCode(27))
  ]
];

let failures = 0;

checks.forEach(function (check) {
  if (!check[1]) {
    failures += 1;
  }

  console.log((check[1] ? "PASS" : "FAIL") + " - " + check[0]);
});

console.log(
  "\n" +
    (checks.length - failures) +
    "/" +
    checks.length +
    " Foundation experience checks passed."
);

if (failures) {
  process.exitCode = 1;
}
