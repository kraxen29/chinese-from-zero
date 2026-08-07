"use strict";

(function exposeLearnerModel(root, factory) {
  const learnerModel = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = learnerModel;
  }

  if (root) {
    root.CFZLearnerModel = learnerModel;
  }
})(typeof window !== "undefined" ? window : null, function createLearnerModel() {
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

  function buildSnapshot(input) {
    const settings = input && typeof input === "object" ? input : {};
    const currentLevel = normalizeLevel(settings.currentLevel);
    const personalization = normalizePersonalization(
      settings.personalization,
      currentLevel
    );
    const localAnalytics = Array.isArray(settings.localAnalytics)
      ? settings.localAnalytics
      : [];
    const backendSessions = (Array.isArray(settings.backendSessions)
      ? settings.backendSessions
      : []
    ).filter(function (session) {
      return normalizeOptionalLevel(session && session.level) === currentLevel;
    });
    const assessment = normalizeAssessment(settings.assessment, currentLevel);
    const skills = SKILLS.map(function (skill) {
      return mergeSkillEvidence(
        skill,
        localAnalytics,
        backendSessions,
        assessment
      );
    });
    const course = normalizeCourse(settings.course);
    const recommendation = chooseRecommendation({
      currentLevel,
      personalization,
      skills,
      assessment,
      dueCount: Math.max(Number(settings.dueCount) || 0, 0),
      course
    });

    return {
      version: 2,
      currentLevel,
      targetLevel: personalization.targetLevel,
      examDate: personalization.examDate,
      personalization,
      assessment,
      skills,
      course,
      recommendation
    };
  }

  function mergeSkillEvidence(
    skill,
    localAnalytics,
    backendSessions,
    assessment
  ) {
    const local =
      localAnalytics.find(function (item) {
        return item && item.skill === skill;
      }) || {};
    const matchingSessions = backendSessions.filter(function (session) {
      return mapModeToSkill(session.mode) === skill;
    });
    const backendAttempts = matchingSessions.reduce(function (total, session) {
      return total + Math.max(Number(session.total) || 0, 0);
    }, 0);
    const backendCorrect = matchingSessions.reduce(function (total, session) {
      return total + Math.max(Number(session.score) || 0, 0);
    }, 0);
    const localAttempts = Math.max(Number(local.attempts) || 0, 0);
    const practiceAttempts = localAttempts || backendAttempts;
    const practiceScore = localAttempts
      ? firstFinite(local.masteryScore, local.accuracy)
      : backendAttempts
        ? Math.round((backendCorrect / backendAttempts) * 100)
        : null;
    const assessmentScore = assessment.appliesToCurrentLevel
      ? Number(assessment.skillScores[skill])
      : null;
    const assessmentItems = assessment.appliesToCurrentLevel
      ? Math.max(
          Number(
            assessment.skillEvidence[skill] &&
              assessment.skillEvidence[skill].answeredCount
          ) || 0,
          0
        )
      : 0;
    const evidenceStage = getEvidenceStage(practiceAttempts);
    const displayScore =
      practiceAttempts >= 3 && Number.isFinite(practiceScore)
        ? practiceScore
        : null;

    return {
      skill,
      label: SKILL_LABELS[skill],
      attempts: practiceAttempts,
      correct: localAttempts
        ? Math.max(Number(local.correct) || 0, 0)
        : backendCorrect,
      masteryScore: Number.isFinite(practiceScore) ? practiceScore : null,
      displayScore,
      evidenceStage,
      confidenceLabel: evidenceStage,
      reliable: practiceAttempts >= 5,
      trend: local.trend || calculateSessionTrend(matchingSessions),
      topError: local.topError || null,
      source: localAttempts
        ? "on-device practice for " + assessment.currentLevelLabel
        : backendAttempts
          ? "saved practice for " + assessment.currentLevelLabel
          : assessmentItems
            ? "placement estimate for " + assessment.currentLevelLabel
            : "no level-matched evidence",
      assessmentAccuracy: Number.isFinite(assessmentScore)
        ? assessmentScore
        : null,
      assessmentItems,
      backendAttempts
    };
  }

  function chooseRecommendation(context) {
    const preferenceSkill = normalizePreferenceSkill(
      context.personalization.focusSkill,
      context.personalization.learningGoal
    );
    const dueCount = context.dueCount;
    const reliableOrBuilding = context.skills
      .filter(function (item) {
        return (
          item.attempts >= 3 &&
          Number.isFinite(item.displayScore)
        );
      })
      .sort(function (left, right) {
        return (
          left.displayScore - right.displayScore ||
          right.attempts - left.attempts
        );
      });

    if (dueCount > 0) {
      return decorateRecommendation({
        prioritySkill: "vocabulary",
        source: "review",
        sourceLabel: "MEMORY-DUE PLAN",
        reason:
          dueCount +
          (dueCount === 1
            ? " HSK word is due for review. Retrieving it now protects it from being forgotten."
            : " HSK words are due for review. Retrieving them now protects them from being forgotten."),
        evidence:
          dueCount +
          " due " +
          (dueCount === 1 ? "item" : "items") +
          " in the current " +
          context.currentLevel.toUpperCase() +
          " memory queue"
      }, context);
    }

    if (
      reliableOrBuilding.length &&
      (reliableOrBuilding[0].displayScore < 88 ||
        reliableOrBuilding[0].trend === "declining")
    ) {
      const weakest = reliableOrBuilding[0];
      return decorateRecommendation({
        prioritySkill: weakest.skill,
        source: "practice",
        sourceLabel: "PRACTICE-ADAPTED PLAN",
        reason:
          weakest.label +
          " is the weakest level-matched practice signal at " +
          weakest.displayScore +
          "% across " +
          weakest.attempts +
          " attempts.",
        evidence:
          context.currentLevel.toUpperCase() +
          " only · " +
          weakest.evidenceStage +
          " evidence · " +
          weakest.trend +
          " trend"
      }, context);
    }

    const assessmentCandidate = context.skills
      .filter(function (item) {
        return (
          item.assessmentItems >= 2 &&
          Number.isFinite(item.assessmentAccuracy)
        );
      })
      .sort(function (left, right) {
        return left.assessmentAccuracy - right.assessmentAccuracy;
      })[0];

    if (assessmentCandidate && assessmentCandidate.assessmentAccuracy < 90) {
      return decorateRecommendation({
        prioritySkill: assessmentCandidate.skill,
        source: "assessment",
        sourceLabel: "PLACEMENT-ADAPTED PLAN",
        reason:
          assessmentCandidate.label +
          " is the lowest matching placement signal. Practice will replace this estimate when enough evidence exists.",
        evidence:
          assessmentCandidate.assessmentItems +
          " placement items matched to " +
          context.currentLevel.toUpperCase()
      }, context);
    }

    return decorateRecommendation({
      prioritySkill: preferenceSkill,
      source: "preference",
      sourceLabel: "YOUR CHOSEN PLAN",
      reason:
        "There is not enough level-matched practice evidence to infer a weakness, so the plan follows your chosen " +
        SKILL_LABELS[preferenceSkill].toLowerCase() +
        " focus.",
      evidence:
        context.currentLevel.toUpperCase() +
        " · " +
        context.personalization.dailyMinutes +
        " minutes · learner preference"
    }, context);
  }

  function decorateRecommendation(recommendation, context) {
    const personalization = context.personalization;
    const interestLabel = formatInterest(personalization.interest);
    const goalLabel = formatGoal(personalization.learningGoal);
    const examDays = calculateDaysUntil(personalization.examDate);
    const targetLevel = personalization.targetLevel;
    const dailyMinutes = personalization.dailyMinutes;
    const decorated = {
      ...recommendation,
      recommendationId:
        recommendation.source +
        ":" +
        recommendation.prioritySkill +
        ":" +
        context.currentLevel,
      focusLabel: SKILL_LABELS[recommendation.prioritySkill],
      goalLabel,
      interest: personalization.interest,
      interestLabel,
      selectedLevel: context.currentLevel,
      targetLevel,
      examDate: personalization.examDate || null,
      examDays,
      minutes: dailyMinutes,
      practiceCount:
        dailyMinutes === 5 ? 5 : dailyMinutes >= 20 ? 15 : 10,
      dueCount: context.dueCount,
      suggestedActivity: mapSkillToActivity(recommendation.prioritySkill),
      contextHint:
        "Use a " +
        interestLabel.toLowerCase() +
        " situation when this activity supports contextual variation."
    };

    if (
      examDays !== null &&
      examDays >= 0 &&
      examDays <= 30 &&
      targetLevel
    ) {
      decorated.sourceLabel += " | EXAM WINDOW";
      decorated.reason +=
        " Your " +
        targetLevel.toUpperCase().replace("HSK", "HSK ") +
        " target is " +
        examDays +
        (examDays === 1 ? " day" : " days") +
        " away, so checkpoints will appear more often.";
    }

    return decorated;
  }

  function normalizeAssessment(profile, currentLevel) {
    const assessment = profile && typeof profile === "object" ? profile : {};
    const estimatedLevel = normalizeOptionalLevel(assessment.estimatedLevel);

    return {
      estimatedLevel,
      currentLevelLabel: currentLevel.toUpperCase(),
      appliesToCurrentLevel: estimatedLevel === currentLevel,
      overallReadiness: firstFinite(assessment.overallReadiness, null),
      answeredCount: Math.max(Number(assessment.answeredCount) || 0, 0),
      skillScores:
        assessment.skillScores && typeof assessment.skillScores === "object"
          ? assessment.skillScores
          : {},
      skillEvidence:
        assessment.skillEvidence && typeof assessment.skillEvidence === "object"
          ? assessment.skillEvidence
          : {}
    };
  }

  function normalizePersonalization(value, currentLevel) {
    const settings = value && typeof value === "object" ? value : {};
    const learningGoal = ["everyday", "hsk", "both"].includes(
      settings.learningGoal
    )
      ? settings.learningGoal
      : "both";
    const targetLevel =
      learningGoal === "everyday"
        ? null
        : normalizeOptionalLevel(settings.targetLevel) || currentLevel;
    const examDate = isValidDateKey(settings.examDate)
      ? String(settings.examDate)
      : "";

    return {
      displayName: String(settings.displayName || "Scholar").slice(0, 40),
      learningGoal,
      dailyMinutes: [5, 10, 15, 20, 30].includes(
        Number(settings.dailyMinutes)
      )
        ? Number(settings.dailyMinutes)
        : 10,
      focusSkill: [
        "balanced",
        "listening",
        "speaking",
        "grammar",
        "characters"
      ].includes(settings.focusSkill)
        ? settings.focusSkill
        : "balanced",
      interest: String(settings.interest || "daily-life").slice(0, 40),
      targetLevel,
      examDate
    };
  }

  function calculateDaysUntil(value) {
    if (!isValidDateKey(value)) {
      return null;
    }

    const today = new Date();
    const target = new Date(String(value) + "T12:00:00");
    today.setHours(12, 0, 0, 0);

    return Math.ceil(
      (target.getTime() - today.getTime()) / 86400000
    );
  }

  function formatGoal(value) {
    return {
      everyday: "Everyday Chinese",
      hsk: "HSK preparation",
      both: "Chinese + HSK"
    }[value] || "Chinese + HSK";
  }

  function formatInterest(value) {
    return {
      "daily-life": "Daily life",
      travel: "Travel",
      food: "Food",
      culture: "Culture",
      work: "Work"
    }[value] || "Daily life";
  }

  function mapSkillToActivity(skill) {
    return {
      vocabulary: "review",
      listening: "listening",
      reading: "mixed",
      grammar: "grammar",
      hanzi: "hanzi",
      production: "conversation"
    }[skill] || "mixed";
  }

  function normalizeCourse(value) {
    const course = value && typeof value === "object" ? value : {};
    const totalUnits = Math.max(Number(course.totalUnits) || 0, 0);
    const completedUnits = Math.min(
      Math.max(Number(course.completedUnits) || 0, 0),
      totalUnits || Number.MAX_SAFE_INTEGER
    );

    return {
      completedUnits,
      totalUnits,
      nextUnitId: course.nextUnitId || null,
      completionPercentage: totalUnits
        ? Math.round((completedUnits / totalUnits) * 100)
        : 0
    };
  }

  function getEvidenceStage(attempts) {
    const count = Math.max(Number(attempts) || 0, 0);
    return count >= 5
      ? "Reliable"
      : count >= 3
        ? "Building"
        : count
          ? "Early"
          : "No evidence";
  }

  function normalizePreferenceSkill(focusSkill, learningGoal) {
    if (focusSkill === "balanced" && learningGoal === "everyday") {
      return "production";
    }

    return {
      listening: "listening",
      speaking: "production",
      grammar: "grammar",
      characters: "hanzi",
      balanced: "vocabulary"
    }[focusSkill] || "vocabulary";
  }

  function mapModeToSkill(mode) {
    return {
      grammar: "grammar",
      listening: "listening",
      hanzi: "hanzi",
      pinyin: "hanzi",
      meaning: "vocabulary",
      mixed: "reading",
      production: "production"
    }[mode] || "vocabulary";
  }

  function calculateSessionTrend(sessions) {
    if (!sessions.length || sessions.length < 2) {
      return "baseline";
    }

    const newest = sessions[0];
    const older = sessions.slice(1);
    const newestRate = Number(newest.total)
      ? Number(newest.score) / Number(newest.total)
      : 0;
    const olderTotal = older.reduce(function (total, session) {
      return total + Math.max(Number(session.total) || 0, 0);
    }, 0);
    const olderCorrect = older.reduce(function (total, session) {
      return total + Math.max(Number(session.score) || 0, 0);
    }, 0);
    const olderRate = olderTotal ? olderCorrect / olderTotal : newestRate;

    return newestRate > olderRate + 0.05
      ? "improving"
      : newestRate < olderRate - 0.05
        ? "declining"
        : "steady";
  }

  function normalizeLevel(value) {
    return normalizeOptionalLevel(value) || "hsk1";
  }

  function normalizeOptionalLevel(value) {
    const level = String(value || "").trim().toLowerCase();
    return /^hsk[1-6]$/.test(level) ? level : null;
  }

  function firstFinite() {
    for (let index = 0; index < arguments.length; index += 1) {
      const number = Number(arguments[index]);
      if (Number.isFinite(number)) {
        return number;
      }
    }

    return null;
  }

  function isValidDateKey(value) {
    return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));
  }

  return {
    SKILLS,
    buildSnapshot,
    getEvidenceStage
  };
});
