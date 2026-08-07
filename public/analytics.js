"use strict";

(function exposeLearningModel() {
  const EVENT_STORAGE_KEY = "chinese-from-zero-learning-events-v1";
  const JOURNEY_EVENT_STORAGE_KEY =
    "chinese-from-zero-journey-events-v1";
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
    const normalizedEvent = {
      timestamp: new Date().toISOString(),
      skill: event.skill,
      level: normalizeLevel(event.level),
      source: String(event.source || "lesson").slice(0, 40),
      itemId: String(event.itemId || "").slice(0, 100),
      correct: Boolean(event.correct),
      mode: String(event.mode || "").slice(0, 30),
      mistakeType: String(event.mistakeType || "").slice(0, 60),
      mistakeLabel: String(event.mistakeLabel || "").slice(0, 80),
      repair: String(event.repair || "").slice(0, 180),
      responseTimeMs: Number.isFinite(event.responseTimeMs)
        ? Math.max(Math.round(event.responseTimeMs), 0)
        : null
    };

    events.push(normalizedEvent);

    writeEvents(events.slice(-MAX_EVENTS));

    if (
      window.CFZLearnerProfileStore &&
      typeof window.CFZLearnerProfileStore.recordLearningEvent === "function"
    ) {
      window.CFZLearnerProfileStore.recordLearningEvent(normalizedEvent);
    }
  }

  function recordJourneyEvent(name, details) {
    const eventName = String(name || "").trim().slice(0, 60);

    if (!eventName) {
      return;
    }

    const events = readJourneyEvents();
    const safeDetails = {};

    Object.entries(details && typeof details === "object" ? details : {})
      .slice(0, 8)
      .forEach(function (entry) {
        const key = String(entry[0]).slice(0, 40);
        const value = entry[1];

        if (["string", "number", "boolean"].includes(typeof value)) {
          safeDetails[key] = String(value).slice(0, 100);
        }
      });

    events.push({
      timestamp: new Date().toISOString(),
      name: eventName,
      details: safeDetails
    });
    writeJourneyEvents(events.slice(-250));
  }

  function getSkillAnalytics(profile, level) {
    const requestedLevel = normalizeOptionalLevel(level);
    const events = readEvents().filter(function (event) {
      return !requestedLevel || event.level === requestedLevel;
    });

    if (
      window.CFZMasteryEngine &&
      typeof window.CFZMasteryEngine.buildAnalytics === "function"
    ) {
      return window.CFZMasteryEngine.buildAnalytics(events, profile, {
        level: requestedLevel
      });
    }

    const profileScores =
      profile && profile.skillScores && typeof profile.skillScores === "object"
        ? profile.skillScores
        : {};
    const profileEvidence =
      profile &&
      profile.skillEvidence &&
      typeof profile.skillEvidence === "object"
        ? profile.skillEvidence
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
        : null;
      const previous = matching.slice(-60, -30);
      const previousCorrect = previous.filter(function (event) {
        return event.correct;
      }).length;
      const previousAccuracy = previous.length
        ? Math.round((previousCorrect / previous.length) * 100)
        : null;
      const assessmentScore = Number(profileScores[skill]);
      const assessmentEvidence =
        profileEvidence[skill] && typeof profileEvidence[skill] === "object"
          ? profileEvidence[skill]
          : {};
      const assessmentItems = Number.isFinite(
        Number(assessmentEvidence.answeredCount)
      )
        ? Math.max(Number(assessmentEvidence.answeredCount), 0)
        : Number.isFinite(assessmentScore)
          ? 1
          : 0;

      return {
        skill: skill,
        label: formatSkill(skill),
        accuracy: accuracy,
        attempts: recent.length,
        displayScore: recent.length >= 3 ? accuracy : null,
        evidenceStage:
          recent.length >= 5
            ? "Reliable"
            : recent.length >= 3
              ? "Building"
              : recent.length
                ? "Early"
                : "No evidence",
        confidenceLabel:
          recent.length >= 5
            ? "Reliable"
            : recent.length >= 3
              ? "Building"
              : recent.length
                ? "Early"
                : "No evidence",
        reliable: recent.length >= 5,
        assessmentAccuracy: Number.isFinite(assessmentScore)
          ? assessmentScore
          : null,
        assessmentItems: assessmentItems,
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

  function getConsistency(level) {
    const requestedLevel = normalizeOptionalLevel(level);
    const dates = new Set(
      readEvents()
        .filter(function (event) {
          return !requestedLevel || event.level === requestedLevel;
        })
        .map(function (event) {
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

  function readJourneyEvents() {
    try {
      const events = JSON.parse(localStorage.getItem(JOURNEY_EVENT_STORAGE_KEY));
      return Array.isArray(events) ? events : [];
    } catch (error) {
      return [];
    }
  }

  function writeJourneyEvents(events) {
    try {
      localStorage.setItem(JOURNEY_EVENT_STORAGE_KEY, JSON.stringify(events));
    } catch (error) {
      console.warn("Journey events could not be saved on this device.");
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

  function normalizeOptionalLevel(value) {
    const level = String(value || "").trim().toLowerCase();
    return /^hsk[1-6]$/.test(level) ? level : null;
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
    getJourneyEvents: readJourneyEvents,
    getLearningEvents: readEvents,
    getSkillAnalytics: getSkillAnalytics,
    recordEvent: recordEvent,
    recordJourneyEvent: recordJourneyEvent
  };
})();
