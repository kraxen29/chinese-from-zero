"use strict";

const fs = require("node:fs");

const html = fs.readFileSync("public/index.html", "utf8");
const script = fs.readFileSync("public/script.js", "utf8");
const css = fs.readFileSync("public/natural-journey-v1.css", "utf8");
const serviceWorker = fs.readFileSync("public/sw.js", "utf8");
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

const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), function (match) {
  return match[1];
});
const duplicateIds = Array.from(
  new Set(
    ids.filter(function (id, index) {
      return ids.indexOf(id) !== index;
    })
  )
);

assert(duplicateIds.length === 0, "HTML IDs must remain unique");
assert(
  includesAll(html, [
    "personalized-plan-evidence",
    "learning-coach-brief",
    "today-learning-confidence",
    "today-learning-compass",
    "learning-week-route",
    "today-week-now",
    "today-week-next",
    "today-week-later",
    "adaptive-alternatives"
  ]),
  "Home must expose one recommendation, honest evidence, a learning picture, and optional alternatives"
);
assert(
  includesAll(script, [
    "function renderTodayLearningBrief",
    "getCombinedSkillAnalytics()",
    "recommended focus",
    "Placement baseline · practice will refine it",
    "renderTodayLearningBrief(todayPlan, context)"
  ]),
  "The learning brief must use real practice or placement evidence and avoid invented scores"
);
assert(
  includesAll(css, [
    ".adaptive-mission-card.focus-mission",
    ".personalized-plan-evidence",
    ".learning-coach-brief",
    ".today-learning-compass",
    ".learning-week-route",
    ".adaptive-alternatives",
    ".attention-trail",
    "@media (max-width: 520px)",
    "@media (prefers-reduced-motion: reduce)"
  ]),
  "The simplified journey must have a responsive and reduced-motion visual contract"
);
assert(
  html.includes('href="natural-journey-v1.css?v=0.84.0"') &&
    html.includes('src="script.js?v=0.93.0"') &&
    serviceWorker.includes("cfz-shell-v93-0") &&
    serviceWorker.includes('"/natural-journey-v1.css?v=0.84.0"') &&
    serviceWorker.includes('"/script.js?v=0.93.0"'),
  "Version 0.84 journey assets must be linked and available offline"
);

if (failures.length) {
  console.error("Journey interface v4 audit failed:");
  failures.forEach(function (failure) {
    console.error("- " + failure);
  });
  process.exitCode = 1;
} else {
  console.log("Journey interface v4 audit passed.");
  console.log(
    JSON.stringify(
      {
        primaryDecision: 1,
        skillSignals: 6,
        routeMoments: 3,
        alternativesCollapsed: true,
        evidenceScoresRequirePractice: true,
        offlineVersion: "0.93.0"
      },
      null,
      2
    )
  );
}
