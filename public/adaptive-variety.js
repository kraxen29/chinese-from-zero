"use strict";

(function exposeAdaptiveVariety(root, factory) {
  const adaptiveVariety = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = adaptiveVariety;
  }

  if (root) {
    root.CFZAdaptiveVariety = adaptiveVariety;
  }
})(typeof window !== "undefined" ? window : null, function createAdaptiveVariety() {
  const FAMILY_ORDER = [
    "discover",
    "recognize",
    "build",
    "understand",
    "produce"
  ];
  const FAMILY_DETAILS = {
    discover: {
      label: "Discover",
      symbol: "启",
      short: "Meet something new"
    },
    recognize: {
      label: "Recognize",
      symbol: "认",
      short: "Retrieve sound, form, and meaning"
    },
    build: {
      label: "Build",
      symbol: "组",
      short: "Assemble accurate Chinese"
    },
    understand: {
      label: "Understand",
      symbol: "悟",
      short: "Follow Chinese in context"
    },
    produce: {
      label: "Produce",
      symbol: "用",
      short: "Use Chinese independently"
    }
  };

  function buildPlan(input) {
    const settings = normalizeInput(input);
    const scores = new Map(
      FAMILY_ORDER.map(function (family, index) {
        return [family, 20 - index * 0.01];
      })
    );

    applySkillWeights(scores, settings.prioritySkill);
    applyGoalWeights(scores, settings.learningGoal);
    applyPreferenceWeights(scores, settings.activityPreference);
    applyEvidenceWeights(scores, settings);
    applyRecencyPenalty(scores, settings.recentFamilies);

    const ranked = FAMILY_ORDER.slice().sort(function (left, right) {
      return scores.get(right) - scores.get(left);
    });
    const selected = ranked.slice(0, 3);
    const primary = selected[0];
    const primaryDetail = FAMILY_DETAILS[primary];

    return {
      families: selected,
      primary,
      alternatives: selected.slice(1),
      details: selected.map(function (family) {
        return { family, ...FAMILY_DETAILS[family] };
      }),
      reason: buildReason(primaryDetail, settings),
      support: getSupport(settings.supportMode),
      styleLabel: formatActivityPreference(settings.activityPreference)
    };
  }

  function normalizeInput(input) {
    const source = input && typeof input === "object" ? input : {};

    return {
      prioritySkill: [
        "vocabulary",
        "listening",
        "reading",
        "grammar",
        "hanzi",
        "production"
      ].includes(source.prioritySkill)
        ? source.prioritySkill
        : "vocabulary",
      learningGoal: ["everyday", "hsk", "both"].includes(source.learningGoal)
        ? source.learningGoal
        : "both",
      activityPreference: ["guided", "immersive", "exam", "varied"].includes(
        source.activityPreference
      )
        ? source.activityPreference
        : "varied",
      supportMode: ["guided", "adaptive", "independent"].includes(
        source.supportMode
      )
        ? source.supportMode
        : "adaptive",
      recentFamilies: Array.isArray(source.recentFamilies)
        ? source.recentFamilies.filter(function (family) {
            return FAMILY_ORDER.includes(family);
          }).slice(-12)
        : [],
      dueCount: Math.max(Number(source.dueCount) || 0, 0),
      mistakeCount: Math.max(Number(source.mistakeCount) || 0, 0),
      grammarMistakeCount: Math.max(
        Number(source.grammarMistakeCount) || 0,
        0
      ),
      hasConversation: Boolean(source.hasConversation),
      isCourseComplete: Boolean(source.isCourseComplete)
    };
  }

  function applySkillWeights(scores, skill) {
    const weights = {
      vocabulary: { discover: 7, recognize: 10, understand: 3 },
      listening: { recognize: 5, understand: 12, produce: 3 },
      reading: { recognize: 4, build: 4, understand: 11 },
      grammar: { discover: 3, build: 13, produce: 4 },
      hanzi: { discover: 5, recognize: 12, build: 3 },
      production: { build: 5, understand: 4, produce: 13 }
    }[skill];

    addWeights(scores, weights);
  }

  function applyGoalWeights(scores, goal) {
    addWeights(
      scores,
      goal === "everyday"
        ? { understand: 7, produce: 9 }
        : goal === "hsk"
          ? { recognize: 8, build: 8 }
          : { discover: 3, recognize: 3, build: 3, understand: 3, produce: 3 }
    );
  }

  function applyPreferenceWeights(scores, preference) {
    addWeights(
      scores,
      {
        guided: { discover: 9, build: 5 },
        immersive: { understand: 10, produce: 6 },
        exam: { recognize: 9, build: 9 },
        varied: {}
      }[preference]
    );
  }

  function applyEvidenceWeights(scores, settings) {
    if (settings.dueCount || settings.mistakeCount) {
      addWeights(scores, { recognize: 12, build: 3 });
    }

    if (settings.grammarMistakeCount) {
      addWeights(scores, { build: 14 });
    }

    if (!settings.hasConversation) {
      scores.set("produce", scores.get("produce") - 8);
    }

    if (settings.isCourseComplete) {
      addWeights(scores, { recognize: 4, understand: 5, produce: 5 });
      scores.set("discover", scores.get("discover") - 5);
    }
  }

  function applyRecencyPenalty(scores, recentFamilies) {
    recentFamilies.forEach(function (family, index) {
      const distanceFromLatest = recentFamilies.length - 1 - index;
      const penalty = Math.max(2, 12 - distanceFromLatest * 2);
      scores.set(family, scores.get(family) - penalty);
    });

    const latest = recentFamilies[recentFamilies.length - 1];
    if (latest) {
      scores.set(latest, scores.get(latest) - 8);
    }
  }

  function addWeights(scores, weights) {
    Object.entries(weights || {}).forEach(function ([family, weight]) {
      scores.set(family, scores.get(family) + weight);
    });
  }

  function getSupport(mode) {
    return {
      guided: {
        label: "Guided support",
        pinyin: "shown with learning prompts",
        translation: "available early",
        instruction: "Explanations appear before independent recall."
      },
      adaptive: {
        label: "Smart hints",
        pinyin: "revealed when requested",
        translation: "used when helpful",
        instruction: "Hints stay available without answering for you."
      },
      independent: {
        label: "Chinese first",
        pinyin: "hidden until requested",
        translation: "kept behind hints",
        instruction: "Prompts stay minimal until you ask for support."
      }
    }[mode] || getSupport("adaptive");
  }

  function buildReason(detail, settings) {
    const evidence =
      settings.grammarMistakeCount || settings.mistakeCount || settings.dueCount
        ? "your current review evidence"
        : "your current skill priority";
    const recency =
      settings.recentFamilies.length > 0
        ? ", while avoiding an immediate repeat of your recent activity."
        : ".";

    return (
      detail.label +
      " leads this session because it fits " +
      evidence +
      ", your " +
      formatActivityPreference(settings.activityPreference).toLowerCase() +
      " preference" +
      recency
    );
  }

  function formatActivityPreference(value) {
    return {
      guided: "Guided learning",
      immersive: "Real-world immersion",
      exam: "Challenge and exam practice",
      varied: "Balanced variety"
    }[value] || "Balanced variety";
  }

  function recordFamily(history, family, maximum) {
    const source = Array.isArray(history) ? history.slice() : [];

    if (!FAMILY_ORDER.includes(family)) {
      return source.slice(-Math.max(Number(maximum) || 12, 1));
    }

    source.push(family);
    return source.slice(-Math.max(Number(maximum) || 12, 1));
  }

  return {
    FAMILY_ORDER,
    FAMILY_DETAILS,
    buildPlan,
    formatActivityPreference,
    getSupport,
    recordFamily
  };
});
