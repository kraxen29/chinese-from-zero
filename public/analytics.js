"use strict";

(function exposeLearningModel() {
  const EVENT_STORAGE_KEY = "chinese-from-zero-learning-events-v1";
  const MAX_EVENTS = 1500;
  const SKILLS = [
    "vocabulary",
    "listening",
    "reading",
    "grammar",
    "hanzi",
    "production"
  ];

  function recordEvent(event) {
    if (!event || !SKILLS.includes(event.skill)) {
      return;
    }

    const events = readEvents();
    events.push({
      timestamp: new Date().toISOString(),
      skill: event.skill,
      level: normalizeLevel(event.level),
      source: String(event.source || "lesson").slice(0, 40),
      itemId: String(event.itemId || "").slice(0, 100),
      correct: Boolean(event.correct),
      responseTimeMs: Number.isFinite(event.responseTimeMs)
        ? Math.max(Math.round(event.responseTimeMs), 0)
        : null
    });

    writeEvents(events.slice(-MAX_EVENTS));
  }

  function getSkillAnalytics(profile) {
    const events = readEvents();
    const profileScores =
      profile && profile.skillScores && typeof profile.skillScores === "object"
        ? profile.skillScores
        : {};

    return SKILLS.map(function (skill) {
      const matching = events.filter(function (event) {
        return event.skill === skill;
      });
      const recent = matching.slice(-30);
      const recentCorrect = recent.filter(function (event) {
        return event.correct;
      }).length;
      const accuracy = recent.length
        ? Math.round((recentCorrect / recent.length) * 100)
        : Number(profileScores[skill]) || 0;
      const previous = matching.slice(-60, -30);
      const previousCorrect = previous.filter(function (event) {
        return event.correct;
      }).length;
      const previousAccuracy = previous.length
        ? Math.round((previousCorrect / previous.length) * 100)
        : null;

      return {
        skill: skill,
        label: formatSkill(skill),
        accuracy: accuracy,
        attempts: recent.length,
        trend:
          previousAccuracy === null
            ? "baseline"
            : accuracy > previousAccuracy + 3
              ? "improving"
              : accuracy < previousAccuracy - 3
                ? "declining"
                : "steady"
      };
    });
  }

  function getConsistency() {
    const dates = new Set(
      readEvents().map(function (event) {
        return event.timestamp.slice(0, 10);
      })
    );
    const recentDays = [];

    for (let offset = 6; offset >= 0; offset -= 1) {
      const day = new Date();
      day.setHours(12, 0, 0, 0);
      day.setDate(day.getDate() - offset);
      const key = toLocalDateKey(day);
      recentDays.push({
        date: key,
        active: dates.has(key)
      });
    }

    return {
      days: recentDays,
      activeDays: recentDays.filter(function (day) {
        return day.active;
      }).length
    };
  }

  function readEvents() {
    try {
      const events = JSON.parse(localStorage.getItem(EVENT_STORAGE_KEY));
      return Array.isArray(events) ? events : [];
    } catch (error) {
      return [];
    }
  }

  function writeEvents(events) {
    try {
      localStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify(events));
    } catch (error) {
      console.warn("Detailed learning events could not be saved on this device.");
    }
  }

  function clearEvents() {
    try {
      localStorage.removeItem(EVENT_STORAGE_KEY);
    } catch (error) {
      console.warn("Detailed learning events could not be cleared.");
    }
  }

  function normalizeLevel(value) {
    const level = String(value || "hsk1").toLowerCase();
    return /^hsk[1-6]$/.test(level) ? level : "hsk1";
  }

  function formatSkill(skill) {
    return skill === "hanzi"
      ? "Hanzi"
      : skill.charAt(0).toUpperCase() + skill.slice(1);
  }

  function toLocalDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  window.CFZLearningModel = {
    clearEvents: clearEvents,
    getConsistency: getConsistency,
    getSkillAnalytics: getSkillAnalytics,
    recordEvent: recordEvent
  };
})();
