"use strict";

const fs = require("fs");
const path = require("path");

const assessmentPath = path.join(__dirname, "data", "assessment.json");
const assessmentData = JSON.parse(fs.readFileSync(assessmentPath, "utf8"));
const SKILLS = [
  "vocabulary",
  "listening",
  "reading",
  "grammar",
  "hanzi",
  "production"
];
const SKILL_WEIGHTS = {
  vocabulary: 0.2,
  listening: 0.2,
  reading: 0.15,
  grammar: 0.15,
  hanzi: 0.15,
  production: 0.15
};

function buildAssessment(options) {
  const settings = normalizeOptions(options);
  const levels = getAssessmentLevels(settings.path, settings.startLevel);
  const questions = [];

  levels.forEach(function (level) {
    SKILLS.forEach(function (skill) {
      const question = assessmentData.questions.find(function (candidate) {
        return candidate.hskLevel === level && candidate.skill === skill;
      });

      if (question) {
        questions.push(toPublicQuestion(question));
      }
    });
  });

  return {
    version: assessmentData.version,
    path: settings.path,
    startLevel: settings.startLevel,
    estimatedMinutes: settings.path === "beginner" ? 5 : 7,
    questions: interleaveQuestions(questions)
  };
}

function scoreAssessment(options) {
  const settings = normalizeOptions(options);
  const permitted = buildAssessment(settings).questions;
  const permittedIds = new Set(
    permitted.map(function (question) {
      return question.id;
    })
  );
  const answers = Array.isArray(options && options.answers)
    ? options.answers
    : [];
  const validAnswers = answers
    .filter(function (answer) {
      return (
        answer &&
        permittedIds.has(answer.questionId) &&
        Number.isInteger(answer.answerIndex)
      );
    })
    .slice(0, permitted.length);
  const answerByQuestionId = new Map(
    validAnswers.map(function (answer) {
      return [answer.questionId, answer.answerIndex];
    })
  );
  const skillScores = {};
  const levelEvidence = {};
  const missedQuestions = [];

  SKILLS.forEach(function (skill) {
    const questions = assessmentData.questions.filter(function (question) {
      return permittedIds.has(question.id) && question.skill === skill;
    });
    const result = calculateWeightedScore(questions, answerByQuestionId);
    skillScores[skill] = result.score;
  });

  getAssessmentLevels(settings.path, settings.startLevel).forEach(
    function (level) {
      const questions = assessmentData.questions.filter(function (question) {
        return permittedIds.has(question.id) && question.hskLevel === level;
      });
      levelEvidence["hsk" + level] = calculateWeightedScore(
        questions,
        answerByQuestionId
      ).score;
    }
  );

  permitted.forEach(function (publicQuestion) {
    const question = assessmentData.questions.find(function (candidate) {
      return candidate.id === publicQuestion.id;
    });
    const selectedAnswer = answerByQuestionId.get(question.id);

    if (selectedAnswer !== question.answerIndex) {
      missedQuestions.push({
        id: question.id,
        skill: question.skill,
        prompt: question.prompt,
        selectedAnswer:
          Number.isInteger(selectedAnswer) && question.options[selectedAnswer]
            ? question.options[selectedAnswer]
            : "No answer",
        correctAnswer: question.options[question.answerIndex],
        explanation: question.explanation
      });
    }
  });

  const overall = Math.round(
    SKILLS.reduce(function (total, skill) {
      return total + skillScores[skill] * SKILL_WEIGHTS[skill];
    }, 0)
  );
  const estimatedLevel = estimateLevel({
    path: settings.path,
    startLevel: settings.startLevel,
    overall: overall,
    levelEvidence: levelEvidence
  });
  const sortedSkills = SKILLS.slice().sort(function (left, right) {
    return skillScores[right] - skillScores[left];
  });
  const strongestSkill = sortedSkills[0];
  const weakestSkill = sortedSkills[sortedSkills.length - 1];
  const answeredCount = permitted.filter(function (question) {
    return answerByQuestionId.has(question.id);
  }).length;
  const historySessions = Number.isInteger(options && options.historySessions)
    ? Math.max(options.historySessions, 0)
    : 0;
  const confidence = getConfidence(
    answeredCount,
    permitted.length,
    historySessions
  );
  const dailyMinutes = [5, 10, 20].includes(Number(options && options.dailyMinutes))
    ? Number(options.dailyMinutes)
    : 10;

  return {
    version: assessmentData.version,
    completedAt: new Date().toISOString(),
    path: settings.path,
    startLevel: "hsk" + settings.startLevel,
    estimatedLevel:
      estimatedLevel === 0 ? "foundations" : "hsk" + estimatedLevel,
    estimatedLevelLabel:
      estimatedLevel === 0 ? "Mandarin Foundations" : "HSK " + estimatedLevel,
    overallReadiness: overall,
    confidence: confidence,
    answeredCount: answeredCount,
    questionCount: permitted.length,
    skillScores: skillScores,
    strongestSkill: strongestSkill,
    weakestSkill: weakestSkill,
    recommendedStartingPoint:
      estimatedLevel === 0
        ? "Mandarin Foundations · Sounds and greetings"
        : "HSK " + estimatedLevel + " · Unit 1",
    recommendedDailyMinutes: dailyMinutes,
    evidence: {
      levelScores: levelEvidence,
      formula:
        "Vocabulary and listening are 20% each. Reading, grammar, Hanzi, and production are 15% each. Every score uses only answered assessment items.",
      estimateRule:
        "The starting estimate moves up, stays level, or moves down according to total accuracy and performance on the hardest questions shown."
    },
    sevenDayPlan: buildSevenDayPlan(weakestSkill, dailyMinutes, estimatedLevel),
    thirtyDayTarget: buildThirtyDayTarget(
      weakestSkill,
      dailyMinutes,
      estimatedLevel
    ),
    missedQuestions: missedQuestions
  };
}

function calculateWeightedScore(questions, answers) {
  let earned = 0;
  let possible = 0;

  questions.forEach(function (question) {
    const difficultyWeight = 0.7 + question.hskLevel * 0.1;
    possible += difficultyWeight;

    if (answers.get(question.id) === question.answerIndex) {
      earned += difficultyWeight;
    }
  });

  return {
    score: possible ? Math.round((earned / possible) * 100) : 0
  };
}

function estimateLevel(options) {
  if (options.path === "beginner") {
    return options.overall < 45 ? 0 : 1;
  }

  const levels = getAssessmentLevels(options.path, options.startLevel);
  const hardestLevel = Math.max.apply(null, levels);
  const hardestScore = options.levelEvidence["hsk" + hardestLevel] || 0;

  if (options.overall >= 78 && hardestScore >= 67) {
    return Math.min(options.startLevel + 1, 6);
  }

  if (options.overall >= 58) {
    return options.startLevel;
  }

  if (options.overall >= 38) {
    return Math.max(options.startLevel - 1, 1);
  }

  return options.path === "beginner"
    ? 0
    : Math.max(options.startLevel - 2, 1);
}

function getAssessmentLevels(pathValue, startLevel) {
  if (pathValue === "beginner") {
    return [1, 2];
  }

  if (startLevel <= 2) {
    return [1, 2, 3];
  }

  if (startLevel >= 5) {
    return [4, 5, 6];
  }

  return [startLevel - 1, startLevel, startLevel + 1];
}

function normalizeOptions(options) {
  const source = options && typeof options === "object" ? options : {};
  const pathValue = source.path === "beginner" ? "beginner" : "existing";
  const rawLevel = String(source.startLevel || "hsk1").toLowerCase();
  const parsedLevel = Number.parseInt(rawLevel.replace("hsk", ""), 10);

  return {
    path: pathValue,
    startLevel:
      Number.isInteger(parsedLevel) && parsedLevel >= 1 && parsedLevel <= 6
        ? parsedLevel
        : 1
  };
}

function toPublicQuestion(question) {
  return {
    id: question.id,
    skill: question.skill,
    hskLevel: question.hskLevel,
    prompt: question.prompt,
    support: question.support,
    audio: question.audio || "",
    options: question.options
  };
}

function interleaveQuestions(questions) {
  const skillOrder = new Map(
    SKILLS.map(function (skill, index) {
      return [skill, index];
    })
  );

  return questions.slice().sort(function (left, right) {
    const skillDifference =
      skillOrder.get(left.skill) - skillOrder.get(right.skill);

    if (skillDifference !== 0) {
      return skillDifference;
    }

    return left.hskLevel - right.hskLevel;
  });
}

function getConfidence(answeredCount, questionCount, historySessions) {
  const completion = questionCount ? answeredCount / questionCount : 0;

  if (completion < 0.75) {
    return "Low";
  }

  if (historySessions >= 5) {
    return "High";
  }

  return "Medium";
}

function buildSevenDayPlan(weakestSkill, dailyMinutes, estimatedLevel) {
  const levelLabel =
    estimatedLevel === 0 ? "Foundations" : "HSK " + estimatedLevel;
  const skillLabel = formatSkill(weakestSkill);

  return [
    "Day 1 · Begin " + levelLabel + " and record a baseline.",
    "Day 2 · Review due vocabulary for " + Math.max(dailyMinutes - 3, 3) + " minutes.",
    "Day 3 · Train " + skillLabel.toLowerCase() + " with one focused activity.",
    "Day 4 · Read or hear a short Chinese exchange in context.",
    "Day 5 · Repair mistakes saved from the first four days.",
    "Day 6 · Produce three complete Chinese responses.",
    "Day 7 · Complete a short checkpoint and refresh the recommendation."
  ];
}

function buildThirtyDayTarget(weakestSkill, dailyMinutes, estimatedLevel) {
  const levelLabel =
    estimatedLevel === 0 ? "Foundations" : "HSK " + estimatedLevel;

  return (
    "With about " +
    dailyMinutes +
    " minutes on at least five days each week, aim to complete the next " +
    levelLabel +
    " learning block, review due material, and improve verified " +
    formatSkill(weakestSkill).toLowerCase() +
    " accuracy. This is a study target, not a guaranteed score."
  );
}

function formatSkill(skill) {
  return skill === "hanzi"
    ? "Hanzi"
    : skill.charAt(0).toUpperCase() + skill.slice(1);
}

module.exports = {
  SKILLS,
  buildAssessment,
  scoreAssessment
};
