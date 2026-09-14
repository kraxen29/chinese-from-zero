"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const index = fs.readFileSync(path.join(root, "public", "index.html"), "utf8");
const script = fs.readFileSync(path.join(root, "public", "script.js"), "utf8");
const styles = fs.readFileSync(
  path.join(root, "public", "personalization-v3.css"),
  "utf8"
);
const serviceWorker = fs.readFileSync(path.join(root, "public", "sw.js"), "utf8");

const checks = [
  [
    "personalization and world styles load in the intended order",
    index.includes('href="personalization-v3.css?v=0.67.0"') &&
      index.includes('href="world-experience-v2.css?v=0.74.1"') &&
      index.indexOf("personalization-v3.css") <
        index.indexOf("world-experience-v2.css")
  ],
  [
    "visible personalization evidence is present",
    [
      "today-proof-priority",
      "today-proof-evidence",
      "today-proof-fit",
      "today-proof-goal",
      "today-proof-next"
    ].every(function (id) {
      return index.includes('id="' + id + '"');
    })
  ],
  [
    "urgent memory work can become the primary mission",
    script.includes('adaptivePlan.source === "review"') &&
      script.includes("shouldPrioritizeRepair") &&
      script.includes('id: "focus"')
  ],
  [
    "the plan explains its evidence and fit",
    script.includes("todayProofEvidence.textContent") &&
      script.includes("todayProofFit.textContent") &&
      script.includes("todayProofNext.textContent")
  ],
  [
    "Progress scores use a finite fallback",
    script.includes("function getAnalyticsDisplayScore") &&
      script.includes("const improvingScore = getAnalyticsDisplayScore(improving)")
  ],
  [
    "reduced-motion preferences are respected",
    styles.includes("@media (prefers-reduced-motion: reduce)")
  ],
  [
    "offline cache includes the new design layer",
    serviceWorker.includes('"/personalization-v3.css?v=0.67.0"') &&
      serviceWorker.includes('"/world-experience-v2.css?v=0.74.1"') &&
      serviceWorker.includes('"/progress-migration.js?v=0.73.0"') &&
      serviceWorker.includes('"/script.js?v=0.93.0"')
  ]
];

const failures = checks.filter(function (check) {
  return !check[1];
});

checks.forEach(function (check) {
  console.log((check[1] ? "PASS" : "FAIL") + " - " + check[0]);
});

if (failures.length) {
  process.exitCode = 1;
} else {
  console.log("Personalization V3 audit passed.");
}
