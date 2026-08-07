"use strict";

const assert = require("node:assert/strict");
const learnerModel = require("./public/learner-model");
const profileStore = require("./public/learner-profile-store");

const migrated = profileStore.migrateLegacy({
  selectedLevel: "hsk3",
  learnerPath: "existing",
  learningGoal: "hsk",
  personalization: {
    displayName: "Mei",
    targetLevel: "hsk5",
    dailyMinutes: 20,
    focusSkill: "grammar",
    interest: "culture"
  },
  scholarProfile: {
    estimatedLevel: "hsk4",
    answeredCount: 12,
    overallReadiness: 71,
    skillScores: { grammar: 58 },
    skillEvidence: { grammar: { answeredCount: 3 } }
  }
});

assert.equal(migrated.schemaVersion, 2);
assert.equal(migrated.pathway.selectedLevel, "hsk3");
assert.equal(migrated.goal.targetLevel, "hsk5");
assert.equal(migrated.placement.estimatedLevel, "hsk4");
assert.equal(migrated.preferences.interests[0], "culture");

const everyday = profileStore.normalizeProfile({
  ...migrated,
  goal: {
    type: "everyday",
    targetLevel: "hsk6",
    examDate: "2030-01-01"
  }
});

assert.equal(everyday.goal.targetLevel, null);
assert.equal(everyday.goal.examDate, null);

const deadline = new Date();
deadline.setDate(deadline.getDate() + 10);
const deadlineKey = [
  deadline.getFullYear(),
  String(deadline.getMonth() + 1).padStart(2, "0"),
  String(deadline.getDate()).padStart(2, "0")
].join("-");

const snapshot = learnerModel.buildSnapshot({
  currentLevel: "hsk3",
  personalization: {
    displayName: "Mei",
    learningGoal: "hsk",
    dailyMinutes: 20,
    focusSkill: "grammar",
    interest: "culture",
    targetLevel: "hsk5",
    examDate: deadlineKey
  },
  assessment: {
    estimatedLevel: "hsk6",
    skillScores: { grammar: 10 },
    skillEvidence: { grammar: { answeredCount: 9 } }
  },
  localAnalytics: [
    {
      skill: "grammar",
      attempts: 5,
      masteryScore: 64,
      accuracy: 64,
      trend: "steady"
    }
  ],
  dueCount: 0,
  course: {
    completedUnits: 4,
    totalUnits: 30,
    nextUnitId: "hsk3-unit-5"
  }
});

assert.equal(snapshot.version, 2);
assert.equal(snapshot.currentLevel, "hsk3");
assert.equal(snapshot.targetLevel, "hsk5");
assert.equal(snapshot.assessment.appliesToCurrentLevel, false);
assert.equal(snapshot.recommendation.prioritySkill, "grammar");
assert.equal(snapshot.recommendation.source, "practice");
assert.equal(snapshot.recommendation.interestLabel, "Culture");
assert.equal(snapshot.recommendation.suggestedActivity, "grammar");
assert.equal(snapshot.recommendation.examDays, 10);
assert.match(snapshot.recommendation.sourceLabel, /EXAM WINDOW/);

const event = profileStore.normalizeLearningEvent({
  timestamp: "2026-07-29T10:00:00.000Z",
  skill: "listening",
  level: "hsk2",
  itemId: "hsk2-unit-1-word-1",
  source: "quiz",
  mode: "listening",
  correct: false,
  responseTimeMs: 1800
});

assert.equal(event.skill, "listening");
assert.equal(event.level, "hsk2");
assert.equal(event.correct, false);
assert.ok(event.clientEventId);

console.log("Personalization V2 audit passed.");
