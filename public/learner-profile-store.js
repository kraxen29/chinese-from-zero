"use strict";

(function exposeLearnerProfileStore(root, factory) {
  const learnerProfileStore = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = learnerProfileStore;
  }

  if (root) {
    root.CFZLearnerProfileStore = learnerProfileStore.createBrowserStore(root);
  }
})(typeof window !== "undefined" ? window : null, function createLearnerProfileStore() {
  const SCHEMA_VERSION = 2;
  const PROFILE_STORAGE_KEY = "chinese-from-zero-learner-profile-v2";
  const PENDING_EVENT_STORAGE_KEY =
    "chinese-from-zero-pending-learning-events-v2";
  const VALID_LEVELS = ["hsk1", "hsk2", "hsk3", "hsk4", "hsk5", "hsk6"];
  const VALID_PATHS = ["beginner", "existing"];
  const VALID_GOALS = ["everyday", "hsk", "both"];
  const VALID_FOCUS_SKILLS = [
    "balanced",
    "listening",
    "speaking",
    "grammar",
    "characters"
  ];
  const VALID_INTERESTS = [
    "daily-life",
    "travel",
    "food",
    "culture",
    "work"
  ];
  const VALID_SKILLS = [
    "vocabulary",
    "listening",
    "reading",
    "grammar",
    "hanzi",
    "production"
  ];
  const MAX_PENDING_EVENTS = 300;

  function createDefaultProfile(nowValue) {
    const now = normalizeTimestamp(nowValue);

    return {
      schemaVersion: SCHEMA_VERSION,
      identity: {
        displayName: "Scholar",
        avatar: "dragon"
      },
      pathway: {
        learnerType: "beginner",
        selectedLevel: "hsk1",
        currentUnitId: null
      },
      goal: {
        type: "both",
        targetLevel: "hsk1",
        examDate: null
      },
      preferences: {
        dailyMinutes: 10,
        focusSkill: "balanced",
        interests: ["daily-life"]
      },
      placement: null,
      mastery: {
        skills: {},
        updatedAt: null
      },
      review: {
        dueCount: 0,
        updatedAt: null
      },
      metadata: {
        createdAt: now,
        updatedAt: now,
        lastActivityAt: null,
        lastSyncedAt: null,
        migratedFrom: null
      }
    };
  }

  function normalizeProfile(value, nowValue) {
    const source = value && typeof value === "object" ? value : {};
    const defaults = createDefaultProfile(nowValue);
    const identity =
      source.identity && typeof source.identity === "object"
        ? source.identity
        : {};
    const pathway =
      source.pathway && typeof source.pathway === "object"
        ? source.pathway
        : {};
    const goal =
      source.goal && typeof source.goal === "object" ? source.goal : {};
    const preferences =
      source.preferences && typeof source.preferences === "object"
        ? source.preferences
        : {};
    const metadata =
      source.metadata && typeof source.metadata === "object"
        ? source.metadata
        : {};
    const selectedLevel = normalizeLevel(
      pathway.selectedLevel || defaults.pathway.selectedLevel
    );
    const goalType = VALID_GOALS.includes(goal.type)
      ? goal.type
      : defaults.goal.type;
    const targetLevel =
      goalType === "everyday"
        ? null
        : normalizeLevel(goal.targetLevel || selectedLevel);
    const interests = normalizeInterests(preferences.interests);

    return {
      schemaVersion: SCHEMA_VERSION,
      identity: {
        displayName: sanitizeText(identity.displayName, 20) || "Scholar",
        avatar: ["dragon", "bamboo", "lantern", "ink"].includes(identity.avatar)
          ? identity.avatar
          : defaults.identity.avatar
      },
      pathway: {
        learnerType: VALID_PATHS.includes(pathway.learnerType)
          ? pathway.learnerType
          : defaults.pathway.learnerType,
        selectedLevel: selectedLevel,
        currentUnitId: sanitizeNullableText(pathway.currentUnitId, 100)
      },
      goal: {
        type: goalType,
        targetLevel: targetLevel,
        examDate:
          goalType === "everyday" ? null : normalizeExamDate(goal.examDate)
      },
      preferences: {
        dailyMinutes: [5, 10, 20].includes(Number(preferences.dailyMinutes))
          ? Number(preferences.dailyMinutes)
          : defaults.preferences.dailyMinutes,
        focusSkill: VALID_FOCUS_SKILLS.includes(preferences.focusSkill)
          ? preferences.focusSkill
          : defaults.preferences.focusSkill,
        interests: interests.length
          ? interests
          : defaults.preferences.interests.slice()
      },
      placement: normalizePlacement(source.placement),
      mastery: normalizeMastery(source.mastery),
      review: normalizeReview(source.review),
      metadata: {
        createdAt: normalizeTimestamp(
          metadata.createdAt || defaults.metadata.createdAt
        ),
        updatedAt: normalizeTimestamp(
          metadata.updatedAt || defaults.metadata.updatedAt
        ),
        lastActivityAt: normalizeNullableTimestamp(metadata.lastActivityAt),
        lastSyncedAt: normalizeNullableTimestamp(metadata.lastSyncedAt),
        migratedFrom: sanitizeNullableText(metadata.migratedFrom, 60)
      }
    };
  }

  function migrateLegacy(legacy, existingProfile, nowValue) {
    const now = normalizeTimestamp(nowValue);
    const source = legacy && typeof legacy === "object" ? legacy : {};
    const personalization =
      source.personalization && typeof source.personalization === "object"
        ? source.personalization
        : {};
    const existing = existingProfile
      ? normalizeProfile(existingProfile, now)
      : createDefaultProfile(now);
    const selectedLevel = normalizeLevel(
      source.selectedLevel || existing.pathway.selectedLevel
    );
    const goalType = VALID_GOALS.includes(
      source.learningGoal || personalization.learningGoal
    )
      ? source.learningGoal || personalization.learningGoal
      : existing.goal.type;
    const explicitTarget = personalization.targetLevel;
    const targetLevel =
      goalType === "everyday"
        ? null
        : normalizeLevel(
            explicitTarget || existing.goal.targetLevel || selectedLevel
          );

    return normalizeProfile(
      {
        ...existing,
        identity: {
          displayName:
            personalization.displayName || existing.identity.displayName,
          avatar: personalization.avatar || existing.identity.avatar
        },
        pathway: {
          learnerType: VALID_PATHS.includes(source.learnerPath)
            ? source.learnerPath
            : existing.pathway.learnerType,
          selectedLevel: selectedLevel,
          currentUnitId:
            source.currentUnitId || existing.pathway.currentUnitId || null
        },
        goal: {
          type: goalType,
          targetLevel: targetLevel,
          examDate:
            personalization.examDate || existing.goal.examDate || null
        },
        preferences: {
          dailyMinutes:
            personalization.dailyMinutes ||
            existing.preferences.dailyMinutes,
          focusSkill:
            personalization.focusSkill || existing.preferences.focusSkill,
          interests: [
            personalization.interest ||
              existing.preferences.interests[0] ||
              "daily-life"
          ]
        },
        placement: source.scholarProfile
          ? placementFromScholarProfile(source.scholarProfile)
          : existing.placement,
        mastery: source.analytics
          ? masteryFromAnalytics(source.analytics, now)
          : existing.mastery,
        review: {
          dueCount: Number.isFinite(Number(source.dueCount))
            ? Math.max(Math.round(Number(source.dueCount)), 0)
            : existing.review.dueCount,
          updatedAt: Number.isFinite(Number(source.dueCount))
            ? now
            : existing.review.updatedAt
        },
        metadata: {
          ...existing.metadata,
          updatedAt: now,
          migratedFrom:
            existing.metadata.migratedFrom || "legacy-local-storage-v1"
        }
      },
      now
    );
  }

  function buildRecommendation(input) {
    const source = input && typeof input === "object" ? input : {};
    const profile = normalizeProfile(source.profile);
    const analytics = Array.isArray(source.analytics)
      ? source.analytics.filter(function (item) {
          return item && VALID_SKILLS.includes(item.skill);
        })
      : [];
    const dueCount = Math.max(Math.round(Number(source.dueCount) || 0), 0);
    const preferenceSkill = mapPreferenceToSkill(
      profile.preferences.focusSkill,
      profile.goal.type
    );
    const evidenceCandidates = analytics
      .filter(function (item) {
        return (
          Number(item.attempts) >= 3 &&
          Number.isFinite(getMasteryValue(item))
        );
      })
      .map(function (item) {
        const mastery = getMasteryValue(item);
        const confidence = Math.max(Number(item.confidence) || 0, 0);
        const errorCount = Math.max(Number(item.errorCount) || 0, 0);
        const trendAdjustment =
          item.trend === "declining"
            ? 10
            : item.trend === "improving"
              ? -4
              : 0;
        const needScore =
          (100 - mastery) * (0.72 + Math.min(confidence, 100) / 360) +
          Math.min(errorCount * 1.5, 12) +
          trendAdjustment;

        return {
          ...item,
          masteryValue: mastery,
          needScore: Math.round(needScore)
        };
      })
      .sort(function (left, right) {
        return (
          right.needScore - left.needScore ||
          Number(right.confidence || 0) - Number(left.confidence || 0) ||
          Number(right.attempts || 0) - Number(left.attempts || 0)
        );
      });
    const weakest = evidenceCandidates[0] || null;
    const placementWeakness = findPlacementWeakness(profile.placement);
    const examDays = calculateDaysUntil(profile.goal.examDate);
    const interest = profile.preferences.interests[0] || "daily-life";
    const interestLabel = formatInterest(interest);
    const goalLabel = formatGoal(profile.goal.type);
    const practiceCount =
      profile.preferences.dailyMinutes === 5
        ? 5
        : profile.preferences.dailyMinutes === 20
          ? 15
          : 10;
    let prioritySkill = preferenceSkill;
    let sourceId = "preference";
    let sourceLabel = "YOUR CHOSEN PLAN";
    let reason =
      "Your " +
      formatSkill(preferenceSkill).toLowerCase() +
      " preference leads this session until stronger learning evidence changes the priority.";
    let evidence =
      goalLabel +
      " · " +
      profile.preferences.dailyMinutes +
      " minutes · " +
      interestLabel;

    if (
      weakest &&
      (weakest.masteryValue < 88 || weakest.trend === "declining")
    ) {
      prioritySkill = weakest.skill;
      sourceId = "practice";
      sourceLabel = "PRACTICE-ADAPTED PLAN";
      reason =
        "Recent " +
        formatSkill(weakest.skill).toLowerCase() +
        " mastery is " +
        weakest.masteryValue +
        "% across " +
        Number(weakest.attempts) +
        " attempts, making it the strongest verified learning need." +
        formatTopError(weakest.topError);
      evidence =
        Number(weakest.attempts) +
        " attempts · " +
        weakest.masteryValue +
        "% mastery · " +
        formatConfidence(weakest);
    } else if (dueCount >= Math.max(8, practiceCount)) {
      prioritySkill = "vocabulary";
      sourceId = "review";
      sourceLabel = "REVIEW-ADAPTED PLAN";
      reason =
        dueCount +
        " words are due for review, so retrieval practice comes before new material.";
      evidence = dueCount + " due review items · spaced-review priority";
    } else if (placementWeakness) {
      prioritySkill = placementWeakness.skill;
      sourceId = "assessment";
      sourceLabel = "ASSESSMENT-ADAPTED PLAN";
      reason =
        formatSkill(placementWeakness.skill) +
        " is the lowest placement signal across " +
        placementWeakness.items +
        " assessment items. Practice will replace this estimate as evidence grows.";
      evidence =
        "Placement assessment · " +
        placementWeakness.score +
        "% early signal";
    }

    if (
      examDays !== null &&
      examDays >= 0 &&
      examDays <= 30 &&
      profile.goal.targetLevel
    ) {
      sourceLabel += " · EXAM WINDOW";
      reason +=
        " Your " +
        profile.goal.targetLevel.toUpperCase().replace("HSK", "HSK ") +
        " target is " +
        examDays +
        (examDays === 1 ? " day" : " days") +
        " away, so checkpoint practice should appear more often.";
    }

    return {
      schemaVersion: SCHEMA_VERSION,
      recommendationId:
        sourceId +
        ":" +
        prioritySkill +
        ":" +
        profile.pathway.selectedLevel,
      prioritySkill: prioritySkill,
      focusLabel: formatSkill(prioritySkill),
      source: sourceId,
      sourceLabel: sourceLabel,
      reason: reason,
      evidence: evidence,
      goalLabel: goalLabel,
      interest: interest,
      interestLabel: interestLabel,
      selectedLevel: profile.pathway.selectedLevel,
      targetLevel: profile.goal.targetLevel,
      examDays: examDays,
      minutes: profile.preferences.dailyMinutes,
      practiceCount: practiceCount,
      dueCount: dueCount,
      suggestedActivity: mapSkillToActivity(prioritySkill),
      contextHint:
        "Use a " +
        interestLabel.toLowerCase() +
        " situation when the lesson supports contextual variation."
    };
  }

  function createBrowserStore(browserRoot) {
    const storage = browserRoot.localStorage;

    function readProfile() {
      try {
        return normalizeProfile(
          JSON.parse(storage.getItem(PROFILE_STORAGE_KEY))
        );
      } catch (error) {
        return createDefaultProfile();
      }
    }

    function writeProfile(profile) {
      const normalized = normalizeProfile({
        ...profile,
        metadata: {
          ...(profile && profile.metadata ? profile.metadata : {}),
          updatedAt: new Date().toISOString()
        }
      });

      storage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(normalized));
      return normalized;
    }

    function initializeFromLegacy(legacy) {
      let existing = null;

      try {
        existing = JSON.parse(storage.getItem(PROFILE_STORAGE_KEY));
      } catch (error) {
        existing = null;
      }

      const migrated = migrateLegacy(legacy, existing);
      storage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(migrated));
      return migrated;
    }

    function updateProfile(patch) {
      const current = readProfile();
      const updates = patch && typeof patch === "object" ? patch : {};

      return writeProfile(deepMerge(current, updates));
    }

    function recordLearningEvent(event) {
      const normalized = normalizeLearningEvent(event);

      if (!normalized) {
        return null;
      }

      const events = readPendingEvents();
      events.push(normalized);
      storage.setItem(
        PENDING_EVENT_STORAGE_KEY,
        JSON.stringify(events.slice(-MAX_PENDING_EVENTS))
      );
      updateProfile({
        metadata: {
          lastActivityAt: normalized.occurredAt
        }
      });
      return normalized;
    }

    function readPendingEvents() {
      try {
        const events = JSON.parse(storage.getItem(PENDING_EVENT_STORAGE_KEY));
        return Array.isArray(events)
          ? events.map(normalizeLearningEvent).filter(Boolean)
          : [];
      } catch (error) {
        return [];
      }
    }

    function acknowledgePendingEvents(eventIds) {
      const ids = new Set(Array.isArray(eventIds) ? eventIds : []);
      const remaining = readPendingEvents().filter(function (event) {
        return !ids.has(event.clientEventId);
      });
      storage.setItem(PENDING_EVENT_STORAGE_KEY, JSON.stringify(remaining));
      updateProfile({
        metadata: {
          lastSyncedAt: new Date().toISOString()
        }
      });
      return remaining.length;
    }

    return {
      PROFILE_STORAGE_KEY,
      SCHEMA_VERSION,
      acknowledgePendingEvents,
      buildRecommendation,
      getPendingEvents: readPendingEvents,
      getProfile: readProfile,
      initializeFromLegacy,
      normalizeProfile,
      recordLearningEvent,
      updateProfile
    };
  }

  function normalizeLearningEvent(event) {
    if (!event || !VALID_SKILLS.includes(event.skill)) {
      return null;
    }

    const occurredAt = normalizeTimestamp(event.occurredAt || event.timestamp);
    const clientEventId =
      sanitizeText(event.clientEventId, 100) ||
      [
        occurredAt,
        event.skill,
        sanitizeText(event.itemId, 80) || "item",
        Math.random().toString(36).slice(2, 9)
      ].join(":");

    return {
      clientEventId: clientEventId,
      occurredAt: occurredAt,
      eventType: sanitizeText(event.eventType, 40) || "learning-response",
      skill: event.skill,
      level: normalizeLevel(event.level),
      itemId: sanitizeNullableText(event.itemId, 100),
      correct: Boolean(event.correct),
      responseTimeMs: Number.isFinite(Number(event.responseTimeMs))
        ? Math.max(Math.round(Number(event.responseTimeMs)), 0)
        : null,
      source: sanitizeText(event.source, 40) || "lesson",
      mode: sanitizeNullableText(event.mode, 30),
      mistakeType: sanitizeNullableText(event.mistakeType, 60)
    };
  }

  function normalizePlacement(value) {
    if (!value || typeof value !== "object") {
      return null;
    }

    return {
      estimatedLevel: normalizeLevel(
        value.estimatedLevel || value.estimatedLevelId || "hsk1"
      ),
      confidence: sanitizeText(value.confidence, 30) || "Early signal",
      answeredCount: Math.max(Math.round(Number(value.answeredCount) || 0), 0),
      overallReadiness: clamp(Number(value.overallReadiness) || 0, 0, 100),
      completedAt: normalizeNullableTimestamp(
        value.completedAt || value.assessedAt
      ),
      skillScores: normalizeScoreMap(value.skillScores),
      skillEvidence: normalizeEvidenceMap(value.skillEvidence)
    };
  }

  function placementFromScholarProfile(profile) {
    if (!profile || typeof profile !== "object") {
      return null;
    }

    return normalizePlacement({
      estimatedLevel:
        profile.estimatedLevel ||
        profile.estimatedLevelId ||
        String(profile.estimatedLevelLabel || "HSK 1")
          .toLowerCase()
          .replace(/\s+/g, ""),
      confidence: profile.confidence,
      answeredCount: profile.answeredCount,
      overallReadiness: profile.overallReadiness,
      completedAt: profile.completedAt,
      skillScores: profile.skillScores,
      skillEvidence: profile.skillEvidence
    });
  }

  function normalizeMastery(value) {
    const source = value && typeof value === "object" ? value : {};
    const skills =
      source.skills && typeof source.skills === "object" ? source.skills : {};
    const normalizedSkills = {};

    VALID_SKILLS.forEach(function (skill) {
      const item = skills[skill];

      if (!item || typeof item !== "object") {
        return;
      }

      normalizedSkills[skill] = {
        masteryScore: clamp(Number(item.masteryScore) || 0, 0, 100),
        accuracy: clamp(Number(item.accuracy) || 0, 0, 100),
        attempts: Math.max(Math.round(Number(item.attempts) || 0), 0),
        confidence: clamp(Number(item.confidence) || 0, 0, 100),
        trend: ["baseline", "improving", "steady", "declining"].includes(
          item.trend
        )
          ? item.trend
          : "baseline"
      };
    });

    return {
      skills: normalizedSkills,
      updatedAt: normalizeNullableTimestamp(source.updatedAt)
    };
  }

  function masteryFromAnalytics(analytics, nowValue) {
    const skills = {};

    (Array.isArray(analytics) ? analytics : []).forEach(function (item) {
      if (!item || !VALID_SKILLS.includes(item.skill)) {
        return;
      }

      skills[item.skill] = {
        masteryScore: getMasteryValue(item) || 0,
        accuracy: Number(item.accuracy) || 0,
        attempts: Number(item.attempts) || 0,
        confidence: Number(item.confidence) || 0,
        trend: item.trend || "baseline"
      };
    });

    return normalizeMastery({
      skills: skills,
      updatedAt: normalizeTimestamp(nowValue)
    });
  }

  function normalizeReview(value) {
    const source = value && typeof value === "object" ? value : {};

    return {
      dueCount: Math.max(Math.round(Number(source.dueCount) || 0), 0),
      updatedAt: normalizeNullableTimestamp(source.updatedAt)
    };
  }

  function normalizeScoreMap(value) {
    const source = value && typeof value === "object" ? value : {};
    const result = {};

    VALID_SKILLS.forEach(function (skill) {
      if (Number.isFinite(Number(source[skill]))) {
        result[skill] = clamp(Number(source[skill]), 0, 100);
      }
    });

    return result;
  }

  function normalizeEvidenceMap(value) {
    const source = value && typeof value === "object" ? value : {};
    const result = {};

    VALID_SKILLS.forEach(function (skill) {
      if (!source[skill] || typeof source[skill] !== "object") {
        return;
      }

      result[skill] = {
        answeredCount: Math.max(
          Math.round(Number(source[skill].answeredCount) || 0),
          0
        )
      };
    });

    return result;
  }

  function findPlacementWeakness(placement) {
    if (!placement || placement.answeredCount < 6) {
      return null;
    }

    return VALID_SKILLS.map(function (skill) {
      const score = Number(placement.skillScores[skill]);
      const evidence = placement.skillEvidence[skill] || {};

      return {
        skill: skill,
        score: Number.isFinite(score) ? score : 100,
        items: Number(evidence.answeredCount) || 0
      };
    })
      .filter(function (item) {
        return item.items >= 2 && item.score < 90;
      })
      .sort(function (left, right) {
        return left.score - right.score || right.items - left.items;
      })[0] || null;
  }

  function mapPreferenceToSkill(focusSkill, goalType) {
    if (focusSkill === "listening") {
      return "listening";
    }
    if (focusSkill === "speaking") {
      return "production";
    }
    if (focusSkill === "grammar") {
      return "grammar";
    }
    if (focusSkill === "characters") {
      return "hanzi";
    }
    return goalType === "everyday" ? "production" : "vocabulary";
  }

  function mapSkillToActivity(skill) {
    return {
      vocabulary: "vocabulary-recall",
      listening: "listening-practice",
      reading: "context-reading",
      grammar: "sentence-repair",
      hanzi: "hanzi-recall",
      production: "guided-conversation"
    }[skill] || "vocabulary-recall";
  }

  function getMasteryValue(item) {
    return Number.isFinite(Number(item && item.masteryScore))
      ? clamp(Number(item.masteryScore), 0, 100)
      : Number.isFinite(Number(item && item.accuracy))
        ? clamp(Number(item.accuracy), 0, 100)
        : null;
  }

  function formatConfidence(item) {
    if (item.confidenceLabel) {
      return String(item.confidenceLabel);
    }
    const confidence = Number(item.confidence) || 0;
    return confidence >= 75
      ? "Strong evidence"
      : confidence >= 45
        ? "Useful evidence"
        : "Early signal";
  }

  function formatTopError(error) {
    return error && error.label
      ? " The most common repair is " +
          String(error.label).toLowerCase() +
          "."
      : "";
  }

  function formatSkill(skill) {
    return {
      vocabulary: "Vocabulary",
      listening: "Listening",
      reading: "Reading",
      grammar: "Grammar",
      hanzi: "Hanzi",
      production: "Sentence production"
    }[skill] || "Vocabulary";
  }

  function formatGoal(goal) {
    return {
      everyday: "Everyday Chinese",
      hsk: "HSK preparation",
      both: "Chinese + HSK"
    }[goal] || "Chinese + HSK";
  }

  function formatInterest(interest) {
    return {
      "daily-life": "Daily life",
      travel: "Travel",
      food: "Food",
      culture: "Culture",
      work: "Work"
    }[interest] || "Daily life";
  }

  function calculateDaysUntil(dateValue) {
    const normalized = normalizeExamDate(dateValue);

    if (!normalized) {
      return null;
    }

    const target = new Date(normalized + "T12:00:00");
    const today = new Date();
    today.setHours(12, 0, 0, 0);

    return Math.ceil((target.getTime() - today.getTime()) / 86400000);
  }

  function normalizeInterests(value) {
    const source = Array.isArray(value) ? value : [value];
    return Array.from(
      new Set(
        source.filter(function (interest) {
          return VALID_INTERESTS.includes(interest);
        })
      )
    ).slice(0, 3);
  }

  function normalizeLevel(value) {
    const level = String(value || "").toLowerCase().replace(/\s+/g, "");
    return VALID_LEVELS.includes(level) ? level : "hsk1";
  }

  function normalizeExamDate(value) {
    const date = String(value || "").trim();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return null;
    }

    const parsed = new Date(date + "T12:00:00");
    return Number.isFinite(parsed.getTime()) ? date : null;
  }

  function normalizeTimestamp(value) {
    const parsed = new Date(value || Date.now());
    return Number.isFinite(parsed.getTime())
      ? parsed.toISOString()
      : new Date().toISOString();
  }

  function normalizeNullableTimestamp(value) {
    if (!value) {
      return null;
    }
    const parsed = new Date(value);
    return Number.isFinite(parsed.getTime()) ? parsed.toISOString() : null;
  }

  function sanitizeText(value, maximumLength) {
    return String(value || "").trim().slice(0, maximumLength);
  }

  function sanitizeNullableText(value, maximumLength) {
    const text = sanitizeText(value, maximumLength);
    return text || null;
  }

  function deepMerge(target, patch) {
    const result = { ...target };

    Object.entries(patch || {}).forEach(function ([key, value]) {
      if (
        value &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        target[key] &&
        typeof target[key] === "object" &&
        !Array.isArray(target[key])
      ) {
        result[key] = deepMerge(target[key], value);
      } else {
        result[key] = value;
      }
    });

    return result;
  }

  function clamp(value, minimum, maximum) {
    return Math.min(Math.max(value, minimum), maximum);
  }

  return {
    SCHEMA_VERSION,
    VALID_SKILLS,
    buildRecommendation,
    createBrowserStore,
    createDefaultProfile,
    migrateLegacy,
    normalizeLearningEvent,
    normalizeProfile
  };
});
