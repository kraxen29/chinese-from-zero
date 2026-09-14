"use strict";

const fs = require("node:fs");
const path = require("node:path");
const variety = require("./public/adaptive-variety.js");

const root = __dirname;
const index = fs.readFileSync(
  path.join(root, "public", "index.html"),
  "utf8"
);
const script = fs.readFileSync(
  path.join(root, "public", "script.js"),
  "utf8"
);
const serviceWorker = fs.readFileSync(
  path.join(root, "public", "sw.js"),
  "utf8"
);

const beginnerPlan = variety.buildPlan({
  prioritySkill: "vocabulary",
  learningGoal: "both",
  activityPreference: "guided",
  supportMode: "guided",
  hasConversation: true
});
const conversationPlan = variety.buildPlan({
  prioritySkill: "production",
  learningGoal: "everyday",
  activityPreference: "immersive",
  supportMode: "adaptive",
  hasConversation: true
});
const examPlan = variety.buildPlan({
  prioritySkill: "grammar",
  learningGoal: "hsk",
  activityPreference: "exam",
  supportMode: "independent",
  hasConversation: true
});
const repeatedPlan = variety.buildPlan({
  prioritySkill: "vocabulary",
  learningGoal: "both",
  activityPreference: "varied",
  supportMode: "adaptive",
  recentFamilies: ["discover"],
  hasConversation: true
});
const recordedHistory = [
  "discover",
  "recognize",
  "build",
  "understand",
  "produce",
  "discover",
  "recognize",
  "build",
  "understand",
  "produce",
  "discover",
  "recognize"
].reduce(function (history, family) {
  return variety.recordFamily(history, family, 6);
}, []);

const checks = [
  [
    "Every plan contains three unique activity families",
    [beginnerPlan, conversationPlan, examPlan, repeatedPlan].every(
      function (plan) {
        return (
          plan.families.length === 3 &&
          new Set(plan.families).size === plan.families.length
        );
      }
    )
  ],
  [
    "Guided beginners receive Discover or Recognize near the front",
    beginnerPlan.families
      .slice(0, 2)
      .some(function (family) {
        return ["discover", "recognize"].includes(family);
      })
  ],
  [
    "Immersive everyday production prioritizes contextual use",
    conversationPlan.families
      .slice(0, 2)
      .every(function (family) {
        return ["understand", "produce"].includes(family);
      })
  ],
  [
    "HSK grammar learners prioritize Build and Recognize",
    examPlan.families.includes("build") &&
      examPlan.families.includes("recognize") &&
      examPlan.primary === "build"
  ],
  [
    "A just-used family is not immediately repeated as primary",
    repeatedPlan.primary !== "discover"
  ],
  [
    "Activity history is capped",
    recordedHistory.length === 6
  ],
  [
    "All help levels expose distinct instructions",
    new Set(
      ["guided", "adaptive", "independent"].map(function (mode) {
        return variety.getSupport(mode).instruction;
      })
    ).size === 3
  ],
  [
    "Onboarding captures activity preference and support mode",
    index.includes('data-personalization-group="activityPreference"') &&
      index.includes('data-personalization-group="supportMode"')
  ],
  [
    "Home exposes the five-family session route",
    index.includes('id="adaptive-family-route"') &&
      script.includes("renderAdaptiveVarietySummary")
  ],
  [
    "All three Home missions are rendered and selectable",
    script.includes("elements.todayPlanRepairCard") &&
      script.includes("elements.todayPlanGrowthCard") &&
      !/<article[^>]+id="today-plan-repair-card"[^>]+hidden/u.test(index) &&
      !/<article[^>]+id="today-plan-growth-card"[^>]+hidden/u.test(index)
  ],
  [
    "Activity starts are saved for future variety",
    script.includes("recordActivityFamily(mission.family)") &&
      script.includes("VARIETY_HISTORY_STORAGE_KEY")
  ],
  [
    "The current day's routes stay stable after an activity starts",
    script.includes("progress.dailyActivity.varietyPlan") &&
      script.includes("storedPlan.signature === varietySignature") &&
      script.includes("saveProgress();")
  ],
  [
    "Understand and Produce use different launch paths",
    script.includes('if (mission.family === "understand")') &&
      script.includes('if (mission.family === "produce")') &&
      script.includes('actionLabel: "Start context practice"')
  ],
  [
    "Help level changes real lesson and quiz guidance",
    script.includes('personalization.supportMode === "guided"') &&
      script.includes('personalization.supportMode === "independent"') &&
      script.includes("Show guided pinyin and meaning") &&
      script.includes("Chinese first")
  ],
  [
    "Adaptive assets are available offline",
    serviceWorker.includes('"/adaptive-variety-v1.css?v=0.75.0"') &&
      serviceWorker.includes('"/adaptive-variety.js?v=0.75.0"') &&
      serviceWorker.includes('"/script.js?v=0.93.0"') &&
      serviceWorker.includes("cfz-shell-v93-0")
  ]
];

let failures = 0;

checks.forEach(function ([label, passed]) {
  if (passed) {
    console.log("PASS " + label);
    return;
  }

  failures += 1;
  console.error("FAIL " + label);
});

console.log(
  "\n" +
    (checks.length - failures) +
    "/" +
    checks.length +
    " adaptive variety checks passed."
);

if (failures) {
  process.exitCode = 1;
}
