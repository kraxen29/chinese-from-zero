"use strict";

(function exposeMasteryEngine(root, factory) {
  const masteryEngine = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = masteryEngine;
  }

  if (root) {
    root.CFZMasteryEngine = masteryEngine;
  }
})(typeof window !== "undefined" ? window : null, function createMasteryEngine() {
  const SKILLS = [
    "vocabulary",
    "listening",
    "reading",
    "grammar",
    "hanzi",
    "production"
  ];
  const SKILL_LABELS = {
    vocabulary: "Vocabulary",
    listening: "Listening",
    reading: "Reading",
    grammar: "Grammar",
    hanzi: "Hanzi",
    production: "Sentence production"
  };
  const MISTAKE_TYPES = {
    meaning: {
      id: "meaning-recall",
      label: "Meaning recall",
      repair: "Reconnect the Chinese word directly to its meaning."
    },
    listening: {
      id: "sound-meaning",
      label: "Sound recognition",
      repair: "Hear the complete word again before checking its meaning."
    },
    hanzi: {
      id: "character-form",
      label: "Character recognition",
      repair: "Compare the character shapes and retrieve the form from memory."
    },
    pinyin: {
      id: "sound-form",
      label: "Pinyin and tone marks",
      repair: "Reconnect the syllables and tone marks to the written word."
    },
    grammar: {
      id: "grammar-relationship",
      label: "Grammar relationship",
      repair: "Compare the sentence relationship with the corrected model."
    },
    mixed: {
      id: "reading-recall",
      label: "Reading recall",
      repair: "Read the complete cue before retrieving its meaning or form."
    },
    production: {
      id: "sentence-production",
      label: "Sentence production",
      repair: "Rebuild the sentence with the target words and grammar."
    }
  };
  const EXPECTED_RESPONSE_MS = {
    vocabulary: 9000,
    listening: 11000,
    reading: 11000,
    grammar: 18000,
    hanzi: 10000,
    production: 25000
  };
  const PRIOR_MASTERY = 55;
  const PRIOR_WEIGHT = 3;

  function buildAnalytics(events, profile, optionsOrNow) {
    const options =
      optionsOrNow &&
      typeof optionsOrNow === "object" &&
      !(optionsOrNow instanceof Date)
        ? optionsOrNow
        : {};
    const requestedLevel = normalizeOptionalLevel(options.level);
    const safeEvents = (Array.isArray(events) ? events : []).filter(
      function (event) {
        return !requestedLevel || normalizeOptionalLevel(event && event.level) === requestedLevel;
      }
    );
    const nowValue =
      options.now ||
      (optionsOrNow instanceof Date || typeof optionsOrNow === "string"
        ? optionsOrNow
        : null);
    const now = nowValue ? new Date(nowValue) : new Date();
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
      const matching = safeEvents
        .filter(function (event) {
          return event && event.skill === skill;
        })
        .slice(-60);
      const recent = matching.slice(-30);
      const correct = recent.filter(function (event) {
        return event.correct;
      }).length;
      const uniqueItems = new Set(
        recent
          .map(function (event) {
            return event.itemId;
          })
          .filter(Boolean)
      ).size;
      const weighted = recent.reduce(
        function (summary, event) {
          const weight = getEvidenceWeight(event, skill, now);
          const quality = getAnswerQuality(event, skill);
          summary.weight += weight;
          summary.quality += quality * weight;
          return summary;
        },
        { weight: 0, quality: 0 }
      );
      const masteryScore = Math.round(
        ((PRIOR_MASTERY * PRIOR_WEIGHT + weighted.quality * 100) /
          (PRIOR_WEIGHT + weighted.weight))
      );
      const assessmentScore = Number(profileScores[skill]);
      const assessmentItem =
        profileEvidence[skill] && typeof profileEvidence[skill] === "object"
          ? profileEvidence[skill]
          : {};
      const assessmentItems = Number.isFinite(
        Number(assessmentItem.answeredCount)
      )
        ? Math.max(Number(assessmentItem.answeredCount), 0)
        : Number.isFinite(assessmentScore)
          ? 1
          : 0;
      const errorCounts = buildErrorCounts(recent);
      const topError = Object.values(errorCounts).sort(function (left, right) {
        return right.count - left.count;
      })[0] || null;
      const trend = calculateTrend(recent);
      const confidence = calculateConfidence(
        recent.length,
        uniqueItems,
        matching.length
      );
      const averageResponseTimeMs = calculateAverageResponseTime(recent);
      const streak = calculateCorrectStreak(matching);

      return {
        skill,
        label: SKILL_LABELS[skill],
        accuracy: recent.length
          ? Math.round((correct / recent.length) * 100)
          : null,
        masteryScore: recent.length ? clamp(masteryScore, 0, 100) : null,
        attempts: recent.length,
        correct,
        uniqueItems,
        confidence,
        confidenceLabel: formatConfidence(confidence, recent.length),
        evidenceStage: getEvidenceStage(recent.length),
        displayScore:
          recent.length >= 3 ? clamp(masteryScore, 0, 100) : null,
        reliable: recent.length >= 5,
        assessmentAccuracy: Number.isFinite(assessmentScore)
          ? assessmentScore
          : null,
        assessmentItems,
        trend,
        averageResponseTimeMs,
        streak,
        errorCount: recent.length - correct,
        errorCounts,
        topError,
        lastPracticedAt: matching.length
          ? matching[matching.length - 1].timestamp
          : null,
        source: recent.length
          ? "weighted on-device practice"
          : "placement estimate"
      };
    });
  }

  function choosePriority(analytics, preferenceSkill) {
    const safeAnalytics = Array.isArray(analytics) ? analytics : [];
    const preference = SKILLS.includes(preferenceSkill)
      ? preferenceSkill
      : "vocabulary";
    const candidates = safeAnalytics
      .filter(function (item) {
        return (
          item &&
          item.attempts >= 3 &&
          Number.isFinite(item.masteryScore) &&
          item.confidence >= 25
        );
      })
      .map(function (item) {
        const uncertaintyFactor = 0.7 + item.confidence / 333;
        const trendPenalty =
          item.trend === "declining"
            ? 9
            : item.trend === "improving"
              ? -3
              : 0;
        const errorPenalty = Math.min(item.errorCount * 1.5, 12);
        const needScore =
          (100 - item.masteryScore) * uncertaintyFactor +
          trendPenalty +
          errorPenalty;

        return {
          ...item,
          needScore: Math.round(needScore)
        };
      })
      .sort(function (left, right) {
        return (
          right.needScore - left.needScore ||
          right.confidence - left.confidence ||
          right.attempts - left.attempts
        );
      });
    const priority = candidates[0];

    if (!priority || (priority.masteryScore >= 88 && priority.trend !== "declining")) {
      return {
        skill: preference,
        source: "preference",
        item: safeAnalytics.find(function (item) {
          return item.skill === preference;
        }) || null
      };
    }

    return {
      skill: priority.skill,
      source: "practice",
      item: priority
    };
  }

  function classifyMistake(mode) {
    const mistake = MISTAKE_TYPES[mode] || MISTAKE_TYPES.meaning;
    return { ...mistake };
  }

  function getEvidenceWeight(event, skill, now) {
    const timestamp = new Date(event.timestamp);
    const ageDays = Number.isFinite(timestamp.getTime())
      ? Math.max((now.getTime() - timestamp.getTime()) / 86400000, 0)
      : 0;
    const recency = Math.max(Math.exp(-ageDays / 28), 0.25);
    const level = Number.parseInt(String(event.level || "hsk1").replace("hsk", ""), 10);
    const levelWeight = Number.isInteger(level) ? 1 + (level - 1) * 0.04 : 1;
    const sourceWeight =
      event.source === "test" ? 1.15 : event.source === "review" ? 1.08 : 1;
    const responseWeight =
      Number.isFinite(event.responseTimeMs) &&
      event.responseTimeMs > EXPECTED_RESPONSE_MS[skill] * 2.5
        ? 0.85
        : 1;

    return recency * levelWeight * sourceWeight * responseWeight;
  }

  function getAnswerQuality(event, skill) {
    if (!event.correct) {
      return 0;
    }

    if (!Number.isFinite(event.responseTimeMs)) {
      return 1;
    }

    const expected = EXPECTED_RESPONSE_MS[skill] || 12000;
    return event.responseTimeMs <= expected * 1.5 ? 1 : 0.9;
  }

  function buildErrorCounts(events) {
    return events.reduce(function (summary, event) {
      if (event.correct) {
        return summary;
      }

      const mistake = event.mistakeType
        ? {
            id: event.mistakeType,
            label: event.mistakeLabel || humanize(event.mistakeType),
            repair: event.repair || ""
          }
        : classifyMistake(event.mode);

      if (!summary[mistake.id]) {
        summary[mistake.id] = {
          id: mistake.id,
          label: mistake.label,
          repair: mistake.repair,
          count: 0
        };
      }

      summary[mistake.id].count += 1;
      return summary;
    }, {});
  }

  function calculateTrend(events) {
    if (events.length < 6) {
      return "baseline";
    }

    const split = Math.floor(events.length / 2);
    const older = events.slice(0, split);
    const newer = events.slice(split);
    const olderAccuracy = getAccuracy(older);
    const newerAccuracy = getAccuracy(newer);

    return newerAccuracy > olderAccuracy + 5
      ? "improving"
      : newerAccuracy < olderAccuracy - 5
        ? "declining"
        : "steady";
  }

  function calculateConfidence(attempts, uniqueItems, lifetimeAttempts) {
    if (!attempts) {
      return 0;
    }

    return clamp(
      Math.round(
        Math.min(attempts / 12, 1) * 55 +
          Math.min(uniqueItems / 10, 1) * 30 +
          Math.min(lifetimeAttempts / 40, 1) * 15
      ),
      0,
      100
    );
  }

  function calculateAverageResponseTime(events) {
    const times = events
      .map(function (event) {
        return Number(event.responseTimeMs);
      })
      .filter(function (value) {
        return Number.isFinite(value) && value >= 0;
      });

    if (!times.length) {
      return null;
    }

    return Math.round(
      times.reduce(function (total, value) {
        return total + value;
      }, 0) / times.length
    );
  }

  function calculateCorrectStreak(events) {
    let streak = 0;

    for (let index = events.length - 1; index >= 0; index -= 1) {
      if (!events[index].correct) {
        break;
      }
      streak += 1;
    }

    return streak;
  }

  function getAccuracy(events) {
    const correct = events.filter(function (event) {
      return event.correct;
    }).length;
    return events.length ? Math.round((correct / events.length) * 100) : 0;
  }

  function formatConfidence(confidence, attempts) {
    if (!attempts) {
      return "No practice evidence";
    }

    return getEvidenceStage(attempts);
  }

  function getEvidenceStage(attempts) {
    if (!attempts) {
      return "No evidence";
    }

    return attempts >= 5
      ? "Reliable"
      : attempts >= 3
        ? "Building"
        : "Early";
  }

  function normalizeOptionalLevel(value) {
    const level = String(value || "").trim().toLowerCase();
    return /^hsk[1-6]$/.test(level) ? level : null;
  }

  function humanize(value) {
    return String(value || "")
      .split("-")
      .map(function (part) {
        return part.charAt(0).toUpperCase() + part.slice(1);
      })
      .join(" ");
  }

  function clamp(value, minimum, maximum) {
    return Math.min(Math.max(value, minimum), maximum);
  }

  return {
    SKILLS,
    MISTAKE_TYPES,
    buildAnalytics,
    choosePriority,
    classifyMistake,
    getEvidenceStage
  };
});
