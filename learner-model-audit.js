"use strict";

const assert = require("node:assert/strict");
const learnerModel = require("./public/learner-model");

function buildLocalSkill(skill, attempts, score) {
  return {
    skill,
    attempts,
    correct: Math.round((attempts * score) / 100),
    masteryScore: score,
    accuracy: score,
    trend: "steady"
  };
}

const levelScoped = learnerModel.buildSnapshot({
  currentLevel: "hsk3",
  personalization: {
    focusSkill: "grammar",
    learningGoal: "hsk",
    dailyMinutes: 15,
    targetLevel: "hsk4"
  },
  assessment: {
    estimatedLevel: "hsk6",
    skillScores: { vocabulary: 12 },
    skillEvidence: { vocabulary: { answeredCount: 8 } }
  },
  localAnalytics: [
    buildLocalSkill("grammar", 4, 62),
    buildLocalSkill("vocabulary", 2, 20)
  ],
  backendSessions: [
    { level: "hsk6", mode: "meaning", score: 1, total: 10 },
    { level: "hsk3", mode: "listening", score: 5, total: 5 }
  ],
  dueCount: 0,
  course: { completedUnits: 2, totalUnits: 30, nextUnitId: "hsk3-unit-3" }
});

assert.equal(levelScoped.currentLevel, "hsk3");
assert.equal(levelScoped.targetLevel, "hsk4");
assert.equal(levelScoped.assessment.appliesToCurrentLevel, false);
assert.equal(
  levelScoped.skills.find((item) => item.skill === "vocabulary")
    .assessmentAccuracy,
  null
);
assert.equal(
  levelScoped.skills.find((item) => item.skill === "vocabulary")
    .backendAttempts,
  0
);
assert.equal(levelScoped.recommendation.prioritySkill, "grammar");
assert.equal(levelScoped.recommendation.source, "practice");

const earlyEvidence = levelScoped.skills.find(
  (item) => item.skill === "vocabulary"
);
assert.equal(earlyEvidence.evidenceStage, "Early");
assert.equal(earlyEvidence.displayScore, null);

const dueReview = learnerModel.buildSnapshot({
  currentLevel: "hsk2",
  personalization: { focusSkill: "listening" },
  localAnalytics: [buildLocalSkill("listening", 8, 35)],
  dueCount: 6
});
assert.equal(dueReview.recommendation.source, "review");
assert.equal(dueReview.recommendation.prioritySkill, "vocabulary");

const evidenceStages = [
  [0, "No evidence"],
  [1, "Early"],
  [2, "Early"],
  [3, "Building"],
  [4, "Building"],
  [5, "Reliable"]
];
evidenceStages.forEach(function (entry) {
  assert.equal(learnerModel.getEvidenceStage(entry[0]), entry[1]);
});

console.log("Learner model audit passed.");
