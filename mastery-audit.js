"use strict";

const assert = require("node:assert/strict");
const masteryEngine = require("./public/mastery-engine");

const now = "2026-07-28T12:00:00.000Z";

function event(skill, correct, itemId, options) {
  const settings = options || {};

  return {
    timestamp: settings.timestamp || now,
    skill,
    level: settings.level || "hsk3",
    source: settings.source || "practice",
    itemId,
    correct,
    mode: settings.mode || (skill === "vocabulary" ? "meaning" : skill),
    responseTimeMs: settings.responseTimeMs || 6000,
    mistakeType: settings.mistakeType || "",
    mistakeLabel: settings.mistakeLabel || ""
  };
}

const events = [
  event("vocabulary", true, "word-1"),
  event("vocabulary", true, "word-2"),
  event("vocabulary", true, "word-3"),
  event("vocabulary", true, "word-4"),
  event("vocabulary", true, "word-5"),
  event("vocabulary", false, "word-6", {
    mistakeType: "meaning-recall",
    mistakeLabel: "Meaning recall"
  }),
  event("listening", false, "sound-1", {
    mode: "listening",
    mistakeType: "sound-meaning",
    mistakeLabel: "Sound recognition"
  }),
  event("listening", false, "sound-2", {
    mode: "listening",
    mistakeType: "sound-meaning",
    mistakeLabel: "Sound recognition"
  }),
  event("listening", true, "sound-3", { mode: "listening" }),
  event("listening", false, "sound-4", {
    mode: "listening",
    mistakeType: "sound-meaning",
    mistakeLabel: "Sound recognition"
  }),
  event("listening", true, "sound-5", { mode: "listening" }),
  event("listening", false, "sound-6", {
    mode: "listening",
    mistakeType: "sound-meaning",
    mistakeLabel: "Sound recognition"
  })
];

const analytics = masteryEngine.buildAnalytics(events, null, now);
const vocabulary = analytics.find(function (item) {
  return item.skill === "vocabulary";
});
const listening = analytics.find(function (item) {
  return item.skill === "listening";
});
const priority = masteryEngine.choosePriority(analytics, "vocabulary");
const grammarMistake = masteryEngine.classifyMistake("grammar");

assert.equal(vocabulary.attempts, 6);
assert.equal(vocabulary.accuracy, 83);
assert.ok(vocabulary.masteryScore > listening.masteryScore);
assert.ok(vocabulary.confidence >= 45);
assert.equal(listening.topError.id, "sound-meaning");
assert.equal(listening.topError.count, 4);
assert.equal(priority.skill, "listening");
assert.equal(priority.source, "practice");
assert.equal(grammarMistake.id, "grammar-relationship");
assert.equal(grammarMistake.label, "Grammar relationship");

console.log(
  "Mastery audit passed: weighted mastery, confidence, mistake taxonomy, and adaptive priority verified."
);
