"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const index = fs.readFileSync(path.join(root, "public", "index.html"), "utf8");
const script = fs.readFileSync(path.join(root, "public", "script.js"), "utf8");
const styles = fs.readFileSync(
  path.join(root, "public", "onboarding-v4.css"),
  "utf8"
);
const serviceWorker = fs.readFileSync(
  path.join(root, "public", "sw.js"),
  "utf8"
);

const ids = [...index.matchAll(/\sid="([^"]+)"/gu)].map(function (match) {
  return match[1];
});
const duplicateIds = ids.filter(function (id, position) {
  return ids.indexOf(id) !== position;
});

const requiredPlanIds = [
  "onboarding-plan-view",
  "onboarding-display-name",
  "onboarding-mission-title",
  "onboarding-mission-copy",
  "onboarding-mission-meta",
  "back-from-onboarding-plan-btn",
  "finish-quick-onboarding-btn",
  "open-full-personalization-btn"
];

const checks = [
  ["HTML IDs are unique", duplicateIds.length === 0],
  [
    "the three-step progress rail is visible through setup",
    (index.match(/class="onboarding-progress"/gu) || []).length >= 4
  ],
  [
    "the quick-plan controls all exist",
    requiredPlanIds.every(function (id) {
      return index.includes('id="' + id + '"');
    })
  ],
  [
    "daily time and interest choices are complete",
    ["5", "10", "20"].every(function (value) {
      return index.includes('data-onboarding-minutes="' + value + '"');
    }) &&
      ["daily-life", "travel", "food", "culture", "work"].every(
        function (value) {
          return index.includes('data-onboarding-interest="' + value + '"');
        }
      )
  ],
  [
    "quick-plan state persists and finishes into the existing learner model",
    script.includes("function updateQuickOnboardingPlan") &&
      script.includes("function finishQuickOnboarding") &&
      script.includes("quickPlan:") &&
      script.includes("savePersonalization(learnerPath === \"beginner\")")
  ],
  [
    "assessment reload returns to the safe plan step",
    script.includes('onboardingState.stage === "assessment"') &&
      script.includes('return "onboarding-plan-view"')
  ],
  [
    "advanced preferences inherit quick-plan choices",
    script.includes("const onboardingQuickPlan") &&
      script.includes("...(onboardingQuickPlan || {})")
  ],
  [
    "the onboarding layout supports mobile and reduced motion",
    styles.includes("@media (max-width: 760px)") &&
      styles.includes("@media (prefers-reduced-motion: reduce)")
  ],
  [
    "new onboarding assets are present",
    ["jade-village-route.jpg", "long-dragon-coach.jpg"].every(function (file) {
      return fs.existsSync(path.join(root, "public", "assets", "remake", file));
    })
  ],
  [
    "the new UI and script are available offline",
    serviceWorker.includes("cfz-shell-v93-0") &&
      serviceWorker.includes('"/onboarding-v4.css?v=0.77.0"') &&
      serviceWorker.includes('"/script.js?v=0.93.0"')
  ],
  [
    "onboarding files have no corrupted replacement or escape characters",
    !index.includes(String.fromCharCode(0xfffd)) &&
      !index.includes(String.fromCharCode(27)) &&
      !script.includes(String.fromCharCode(0xfffd)) &&
      !script.includes(String.fromCharCode(27))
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
    " onboarding checks passed."
);

if (failures) {
  process.exitCode = 1;
}
