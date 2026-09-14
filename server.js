"use strict";

const fs = require("fs");
const path = require("path");
const express = require("express");
const environmentPath = path.join(__dirname, ".env");

if (fs.existsSync(environmentPath) && typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile(environmentPath);
  } catch (error) {
    console.warn("The local .env file could not be loaded.");
  }
}

const { buildAssessment, scoreAssessment } = require("./assessment");
const { createTutorService } = require("./ai-tutor");
const { createBrainAnalyzer } = require("./brain");
const { createContentStudio } = require("./content-studio");
const { enrichCurriculum } = require("./lesson-engine");
const { createOcrService } = require("./ocr");
const {
  createPronunciationService
} = require("./pronunciation-service");
const { createSpeechService } = require("./speech-service");
const learnerModel = require("./public/learner-model");
const learnerProfileStore = require("./public/learner-profile-store");
const {
  deleteQuizResults,
  getLearnerProfile,
  getProgressSummary,
  listLearningEvents,
  listQuizResults,
  saveLearnerProfile,
  saveLearningEvents,
  saveQuizResult
} = require("./database");

const app = express();
const port = process.env.PORT || 3000;
const host = process.env.HOST || "0.0.0.0";
const learnerIdPattern =
  /^learner_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const rateLimitWindowMs = readPositiveInteger(
  process.env.RATE_LIMIT_WINDOW_MS,
  10 * 60 * 1000
);
const resultWriteLimiter = createRateLimiter({
  maximum: readPositiveInteger(process.env.RESULT_RATE_LIMIT_MAX, 120),
  windowMs: rateLimitWindowMs,
  message: "Too many quiz-result requests. Please wait and try again."
});
const brainAnalyzeLimiter = createRateLimiter({
  maximum: readPositiveInteger(process.env.BRAIN_RATE_LIMIT_MAX, 60),
  windowMs: rateLimitWindowMs,
  message: "Too many study-analysis requests. Please wait and try again."
});
const brainOcrLimiter = createRateLimiter({
  maximum: readPositiveInteger(process.env.OCR_RATE_LIMIT_MAX, 20),
  windowMs: rateLimitWindowMs,
  message: "Too many photo-reading requests. Please wait before scanning again."
});
const tutorLimiter = createRateLimiter({
  maximum: readPositiveInteger(process.env.TUTOR_RATE_LIMIT_MAX, 20),
  windowMs: rateLimitWindowMs,
  message: "Too many tutor requests. Please wait before asking again."
});
const speechLimiter = createRateLimiter({
  maximum: readPositiveInteger(process.env.SPEECH_RATE_LIMIT_MAX, 120),
  windowMs: rateLimitWindowMs,
  message: "Too many speech requests. Please wait before playing more audio."
});
const pronunciationLimiter = createRateLimiter({
  maximum: readPositiveInteger(
    process.env.SPEECH_ASSESSMENT_RATE_LIMIT_MAX,
    30
  ),
  windowMs: rateLimitWindowMs,
  message:
    "Too many pronunciation assessments. Please practise locally, then try again."
});
const contentStudioLimiter = createRateLimiter({
  maximum: readPositiveInteger(process.env.CONTENT_AI_RATE_LIMIT_MAX, 6),
  windowMs: rateLimitWindowMs,
  message:
    "Too many Content Studio generation requests. Review the current draft before trying again."
});
const publicFolder = path.join(__dirname, "public");
const studioFolder = path.join(__dirname, "studio");
const contentDraftFolder = path.join(__dirname, "content-drafts");
const curriculumPath = path.join(__dirname, "data", "hsk1.json");
const hsk2CurriculumPath = path.join(__dirname, "data", "hsk2.json");
const hsk3CurriculumPath = path.join(__dirname, "data", "hsk3.json");
const hsk4CurriculumPath = path.join(__dirname, "data", "hsk4.json");
const hsk5CurriculumPath = path.join(__dirname, "data", "hsk5.json");
const hsk6CurriculumPath = path.join(__dirname, "data", "hsk6.json");
const grammarPath = path.join(__dirname, "data", "grammar.json");
const foundationsPath = path.join(__dirname, "data", "foundations.json");
const conversationsPath = path.join(
  __dirname,
  "data",
  "conversations.json"
);
const hsk1Curriculum = enrichCurriculum(
  "hsk1",
  JSON.parse(fs.readFileSync(curriculumPath, "utf8"))
);
const hsk2Curriculum = enrichCurriculum(
  "hsk2",
  JSON.parse(fs.readFileSync(hsk2CurriculumPath, "utf8"))
);
const hsk3Curriculum = enrichCurriculum(
  "hsk3",
  JSON.parse(fs.readFileSync(hsk3CurriculumPath, "utf8"))
);
const hsk4Curriculum = enrichCurriculum(
  "hsk4",
  JSON.parse(fs.readFileSync(hsk4CurriculumPath, "utf8"))
);
const hsk5Curriculum = enrichCurriculum(
  "hsk5",
  JSON.parse(fs.readFileSync(hsk5CurriculumPath, "utf8"))
);
const hsk6Curriculum = enrichCurriculum(
  "hsk6",
  JSON.parse(fs.readFileSync(hsk6CurriculumPath, "utf8"))
);
const grammarCurriculum = JSON.parse(fs.readFileSync(grammarPath, "utf8"));
const foundationCurriculum = JSON.parse(
  fs.readFileSync(foundationsPath, "utf8")
);
const conversationCurriculum = JSON.parse(
  fs.readFileSync(conversationsPath, "utf8")
);
const analyzeBrainText = createBrainAnalyzer([
  hsk1Curriculum,
  hsk2Curriculum,
  hsk3Curriculum,
  hsk4Curriculum,
  hsk5Curriculum,
  hsk6Curriculum
]);
const ocrService = createOcrService();
const tutorService = createTutorService();
const speechService = createSpeechService();
const pronunciationService = createPronunciationService();
const contentStudio = createContentStudio({
  units: hsk3Curriculum.units,
  draftFolder: contentDraftFolder
});

app.disable("x-powered-by");

if (process.env.TRUST_PROXY === "1") {
  app.set("trust proxy", 1);
}

app.use(addSecurityHeaders);
app.use(express.json({ limit: "9mb" }));

app.get("/api/health", function (request, response) {
  response.json({ status: "ok" });
});

app.get("/api/assessment", function (request, response) {
  response.json(
    buildAssessment({
      mode: request.query.mode,
      path: request.query.path,
      startLevel: request.query.level
    })
  );
});

app.post("/api/assessment/score", function (request, response) {
  const body =
    request.body && typeof request.body === "object" ? request.body : {};

  if (!Array.isArray(body.answers)) {
    response.status(400).json({ error: "answers must be an array" });
    return;
  }

  const assessmentOptions = {
    mode: body.mode,
    path: body.path,
    startLevel: body.startLevel
  };
  const assessment = buildAssessment(assessmentOptions);
  const normalizedAnswers = Array.from(
    new Map(
      body.answers
        .filter(function (answer) {
          return answer && typeof answer.questionId === "string";
        })
        .map(function (answer) {
          return [answer.questionId, answer];
        })
    ).values()
  );

  if (
    body.answers.length > assessment.questions.length * 2 ||
    normalizedAnswers.length > assessment.questions.length
  ) {
    response.status(400).json({
      error:
        "answers must contain " +
        assessment.questions.length +
        " items or fewer for this assessment"
    });
    return;
  }

  response.json(
    scoreAssessment({
      ...assessmentOptions,
      dailyMinutes: body.dailyMinutes,
      historySessions: body.historySessions,
      answers: normalizedAnswers
    })
  );
});

app.post("/api/results", resultWriteLimiter, function (request, response) {
  const learnerId = requireLearnerId(request, response);

  if (!learnerId) {
    return;
  }

  const validation = validateQuizResult(request.body);

  if (!validation.valid) {
    response.status(400).json({ error: validation.error });
    return;
  }

  const result = saveQuizResult({
    ...validation.value,
    learnerId: learnerId
  });
  response.status(201).json({ success: true, result: result });
});

app.get("/api/results", function (request, response) {
  const learnerId = requireLearnerId(request, response);

  if (!learnerId) {
    return;
  }

  const requestedLimit = Number.parseInt(request.query.limit, 10);
  const limit = Number.isInteger(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), 100)
    : 50;

  response.json(listQuizResults(learnerId, limit));
});

app.delete("/api/results", resultWriteLimiter, function (request, response) {
  const learnerId = requireLearnerId(request, response);

  if (!learnerId) {
    return;
  }

  response.json({
    success: true,
    deletedCount: deleteQuizResults(learnerId)
  });
});

app.get("/api/progress/summary", function (request, response) {
  const learnerId = requireLearnerId(request, response);

  if (!learnerId) {
    return;
  }

  const level = normalizeOptionalLevel(request.query.level);

  if (request.query.level && !level) {
    response.status(400).json({
      error: "level must be one of hsk1, hsk2, hsk3, hsk4, hsk5, or hsk6"
    });
    return;
  }

  response.json(getProgressSummary(learnerId, level));
});

app.get("/api/learner/profile", function (request, response) {
  const learnerId = requireLearnerId(request, response);

  if (!learnerId) {
    return;
  }

  response.json({
    profile: getLearnerProfile(learnerId)
  });
});

app.put("/api/learner/profile", resultWriteLimiter, function (request, response) {
  const learnerId = requireLearnerId(request, response);

  if (!learnerId) {
    return;
  }

  const validation = validateLearnerProfile(request.body);

  if (!validation.valid) {
    response.status(400).json({ error: validation.error });
    return;
  }

  response.json({
    success: true,
    profile: saveLearnerProfile(learnerId, validation.value)
  });
});

app.get("/api/learner/events", function (request, response) {
  const learnerId = requireLearnerId(request, response);

  if (!learnerId) {
    return;
  }

  const requestedLimit = Number.parseInt(request.query.limit, 10);
  const limit = Number.isInteger(requestedLimit)
    ? Math.min(Math.max(requestedLimit, 1), 300)
    : 100;
  const level = normalizeOptionalLevel(request.query.level);

  if (request.query.level && !level) {
    response.status(400).json({
      error: "level must be one of hsk1, hsk2, hsk3, hsk4, hsk5, or hsk6"
    });
    return;
  }

  response.json({
    events: listLearningEvents(learnerId, limit, level)
  });
});

app.post("/api/learner/events", resultWriteLimiter, function (request, response) {
  const learnerId = requireLearnerId(request, response);

  if (!learnerId) {
    return;
  }

  const validation = validateLearningEvents(request.body);

  if (!validation.valid) {
    response.status(400).json({ error: validation.error });
    return;
  }

  response.status(201).json({
    success: true,
    ...saveLearningEvents(learnerId, validation.value)
  });
});

app.get("/api/learner/state", function (request, response) {
  const learnerId = requireLearnerId(request, response);

  if (!learnerId) {
    return;
  }

  const level = normalizeOptionalLevel(request.query.level);

  if (request.query.level && !level) {
    response.status(400).json({
      error: "level must be one of hsk1, hsk2, hsk3, hsk4, hsk5, or hsk6"
    });
    return;
  }

  response.json({
    schemaVersion: learnerProfileStore.SCHEMA_VERSION,
    profile: getLearnerProfile(learnerId),
    progress: getProgressSummary(learnerId, level),
    recentEvents: listLearningEvents(learnerId, 100, level)
  });
});

app.post("/api/learner/recommendation", function (request, response) {
  const learnerId = requireLearnerId(request, response);

  if (!learnerId) {
    return;
  }

  const validation = validateRecommendationRequest(request.body);

  if (!validation.valid) {
    response.status(400).json({ error: validation.error });
    return;
  }

  response.json({
    recommendation: learnerModel.buildSnapshot({
      currentLevel: validation.value.profile.pathway.selectedLevel,
      personalization: {
        displayName: validation.value.profile.identity.displayName,
        learningGoal: validation.value.profile.goal.type,
        dailyMinutes: validation.value.profile.preferences.dailyMinutes,
        focusSkill: validation.value.profile.preferences.focusSkill,
        interest: validation.value.profile.preferences.interests[0],
        targetLevel: validation.value.profile.goal.targetLevel,
        examDate: validation.value.profile.goal.examDate
      },
      assessment: validation.value.profile.placement,
      localAnalytics: validation.value.analytics,
      backendSessions: [],
      dueCount: validation.value.dueCount,
      course: {}
    }).recommendation
  });
});

app.get("/api/speech/status", function (request, response) {
  response.json({
    ...speechService.getStatus(),
    assessment: pronunciationService.getStatus()
  });
});

app.post("/api/speech/tts", speechLimiter, async function (request, response) {
  try {
    const result = await speechService.synthesize(request.body);

    response
      .status(200)
      .set({
        "Content-Type": result.contentType,
        "Cache-Control": "private, max-age=86400",
        "X-Speech-Provider": result.provider,
        "X-Speech-Voice": result.voice,
        "X-Speech-Cache": result.cacheHit ? "hit" : "miss"
      })
      .send(result.audio);
  } catch (error) {
    const code = String(error && error.code ? error.code : "");
    const statusCode =
      code === "SPEECH_INVALID_INPUT"
        ? 400
        : code === "SPEECH_DISABLED"
          ? 503
          : code === "SPEECH_UPSTREAM_ERROR" ||
              code === "SPEECH_INVALID_RESPONSE"
            ? 502
            : code === "SPEECH_TIMEOUT"
              ? 504
              : 503;

    response.status(statusCode).json({
      error:
        error && error.message
          ? error.message
          : "Mandarin speech is currently unavailable.",
      code: code || "SPEECH_UNAVAILABLE"
    });
  }
});

app.post(
  "/api/speech/pronunciation",
  pronunciationLimiter,
  async function (request, response) {
    try {
      const result = await pronunciationService.assess(request.body);

      response.status(200).set({
        "Cache-Control": "no-store",
        "X-Speech-Provider": result.provider
      }).json(result);
    } catch (error) {
      const code = String(error && error.code ? error.code : "");
      const statusCode =
        code === "PRONUNCIATION_INVALID_INPUT" ||
        code === "PRONUNCIATION_INVALID_AUDIO"
          ? 400
          : code === "PRONUNCIATION_NO_SPEECH"
            ? 422
            : code === "PRONUNCIATION_DISABLED"
              ? 503
              : code === "PRONUNCIATION_UPSTREAM_ERROR" ||
                  code === "PRONUNCIATION_INVALID_RESPONSE"
                ? 502
                : code === "PRONUNCIATION_TIMEOUT"
                  ? 504
                  : 503;

      response.status(statusCode).set({
        "Cache-Control": "no-store"
      }).json({
        error:
          error && error.message
            ? error.message
            : "Pronunciation assessment is currently unavailable.",
        code: code || "PRONUNCIATION_UNAVAILABLE"
      });
    }
  }
);

app.get("/api/tutor/status", function (request, response) {
  response.json(tutorService.getStatus());
});

app.post("/api/tutor/correct", tutorLimiter, async function (request, response) {
  const validation = validateTutorRequest(request.body);

  if (!validation.valid) {
    response.status(400).json({ error: validation.error });
    return;
  }

  try {
    const result = await tutorService.correctSentence(validation.value);
    response.json(result);
  } catch (error) {
    const errorCode = String(error && error.code ? error.code : "");
    const statusCode =
      errorCode === "AI_TUTOR_TIMEOUT"
        ? 504
        : errorCode === "AI_TUTOR_INVALID_RESPONSE"
          ? 502
          : 503;

    response.status(statusCode).json({
      error:
        error && error.message
          ? error.message
          : "The optional AI tutor is currently unavailable.",
      code: errorCode || "AI_TUTOR_UNAVAILABLE"
    });
  }
});

app.post("/api/tutor/activity", tutorLimiter, async function (request, response) {
  const validation = validateTutorActivityRequest(request.body);

  if (!validation.valid) {
    response.status(400).set({ "Cache-Control": "no-store" }).json({
      error: validation.error
    });
    return;
  }

  try {
    const result = await tutorService.coachActivity(validation.value);
    response.status(200).set({ "Cache-Control": "no-store" }).json(result);
  } catch (error) {
    const errorCode = String(error && error.code ? error.code : "");
    const statusCode =
      errorCode === "AI_TUTOR_TIMEOUT"
        ? 504
        : errorCode === "AI_TUTOR_INVALID_RESPONSE"
          ? 502
          : 503;

    response.status(statusCode).set({ "Cache-Control": "no-store" }).json({
      error:
        error && error.message
          ? error.message
          : "The optional AI activity coach is currently unavailable.",
      code: errorCode || "AI_TUTOR_UNAVAILABLE"
    });
  }
});

app.post(
  "/api/tutor/conversation",
  tutorLimiter,
  async function (request, response) {
    const validation = validateTutorConversationRequest(request.body);

    if (!validation.valid) {
      response.status(400).json({ error: validation.error });
      return;
    }

    try {
      const result = await tutorService.continueConversation(validation.value);
      response.status(200).set({ "Cache-Control": "no-store" }).json(result);
    } catch (error) {
      const errorCode = String(error && error.code ? error.code : "");
      const statusCode =
        errorCode === "AI_TUTOR_TIMEOUT"
          ? 504
          : errorCode === "AI_TUTOR_INVALID_RESPONSE"
            ? 502
            : 503;

      response.status(statusCode).set({ "Cache-Control": "no-store" }).json({
        error:
          error && error.message
            ? error.message
            : "The optional AI conversation partner is currently unavailable.",
        code: errorCode || "AI_TUTOR_UNAVAILABLE"
      });
    }
  }
);

app.post("/api/brain/analyze", brainAnalyzeLimiter, function (request, response) {
  const body = request.body && typeof request.body === "object" ? request.body : {};
  const text = typeof body.text === "string" ? body.text.trim() : "";

  if (!text) {
    response.status(400).json({ error: "text is required" });
    return;
  }

  if (text.length > 5000) {
    response.status(413).json({ error: "text must be 5,000 characters or fewer" });
    return;
  }

  response.json(analyzeBrainText(text, body.knownWordIds));
});

app.post("/api/brain/ocr", brainOcrLimiter, async function (request, response) {
  const body = request.body && typeof request.body === "object" ? request.body : {};

  try {
    const result = await ocrService.recognizeImage(body.image);
    response.json(result);
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 500;
    response.status(status).json({
      error: status === 500
        ? "The local OCR engine could not read this image"
        : error.message
    });
  }
});

app.get("/api/hsk1", function (request, response) {
  response.json(hsk1Curriculum);
});

app.get("/api/hsk1/units", function (request, response) {
  const units = hsk1Curriculum.units.map(function (unit) {
    return {
      id: unit.id,
      order: unit.order,
      title: unit.title,
      description: unit.description,
      wordCount: unit.words.length
    };
  });

  response.json(units);
});

app.get("/api/hsk1/units/:unitId", function (request, response) {
  const unit = hsk1Curriculum.units.find(function (candidate) {
    return candidate.id === request.params.unitId;
  });

  if (!unit) {
    response.status(404).json({ error: "HSK 1 unit not found" });
    return;
  }

  response.json(unit);
});

app.get("/api/hsk1/words", function (request, response) {
  const query = String(request.query.q || "").trim().toLowerCase();
  const words = hsk1Curriculum.units.flatMap(function (unit) {
    return unit.words.map(function (word) {
      return { ...word, unitId: unit.id, unitTitle: unit.title };
    });
  });

  if (!query) {
    response.json(words);
    return;
  }

  response.json(
    words.filter(function (word) {
      return (
        word.hanzi.includes(query) ||
        word.pinyin.toLowerCase().includes(query) ||
        word.meaning.toLowerCase().includes(query)
      );
    })
  );
});

app.get("/api/hsk2", function (request, response) {
  response.json(hsk2Curriculum);
});

app.get("/api/hsk2/units", function (request, response) {
  const units = hsk2Curriculum.units.map(function (unit) {
    return {
      id: unit.id,
      order: unit.order,
      title: unit.title,
      description: unit.description,
      wordCount: unit.words.length
    };
  });

  response.json(units);
});

app.get("/api/hsk2/units/:unitId", function (request, response) {
  const unit = hsk2Curriculum.units.find(function (candidate) {
    return candidate.id === request.params.unitId;
  });

  if (!unit) {
    response.status(404).json({ error: "HSK 2 unit not found" });
    return;
  }

  response.json(unit);
});

app.get("/api/hsk2/words", function (request, response) {
  const query = String(request.query.q || "").trim().toLowerCase();
  const words = hsk2Curriculum.units.flatMap(function (unit) {
    return unit.words.map(function (word) {
      return { ...word, unitId: unit.id, unitTitle: unit.title };
    });
  });

  if (!query) {
    response.json(words);
    return;
  }

  response.json(
    words.filter(function (word) {
      return (
        word.hanzi.includes(query) ||
        word.pinyin.toLowerCase().includes(query) ||
        word.meaning.toLowerCase().includes(query)
      );
    })
  );
});

app.get("/api/hsk3", function (request, response) {
  response.json(hsk3Curriculum);
});

app.get("/api/hsk3/units", function (request, response) {
  const units = hsk3Curriculum.units.map(function (unit) {
    return {
      id: unit.id,
      order: unit.order,
      title: unit.title,
      description: unit.description,
      wordCount: unit.words.length
    };
  });

  response.json(units);
});

app.get("/api/hsk3/units/:unitId", function (request, response) {
  const unit = hsk3Curriculum.units.find(function (candidate) {
    return candidate.id === request.params.unitId;
  });

  if (!unit) {
    response.status(404).json({ error: "HSK 3 unit not found" });
    return;
  }

  response.json(unit);
});

app.get("/api/hsk3/words", function (request, response) {
  const query = String(request.query.q || "").trim().toLowerCase();
  const words = hsk3Curriculum.units.flatMap(function (unit) {
    return unit.words.map(function (word) {
      return { ...word, unitId: unit.id, unitTitle: unit.title };
    });
  });

  if (!query) {
    response.json(words);
    return;
  }

  response.json(
    words.filter(function (word) {
      return (
        word.hanzi.includes(query) ||
        word.pinyin.toLowerCase().includes(query) ||
        word.meaning.toLowerCase().includes(query)
      );
    })
  );
});

app.get("/api/hsk4", function (request, response) {
  response.json(hsk4Curriculum);
});

app.get("/api/hsk4/units", function (request, response) {
  const units = hsk4Curriculum.units.map(function (unit) {
    return {
      id: unit.id,
      order: unit.order,
      title: unit.title,
      description: unit.description,
      wordCount: unit.words.length
    };
  });

  response.json(units);
});

app.get("/api/hsk4/units/:unitId", function (request, response) {
  const unit = hsk4Curriculum.units.find(function (candidate) {
    return candidate.id === request.params.unitId;
  });

  if (!unit) {
    response.status(404).json({ error: "HSK 4 unit not found" });
    return;
  }

  response.json(unit);
});

app.get("/api/hsk4/words", function (request, response) {
  const query = String(request.query.q || "").trim().toLowerCase();
  const words = hsk4Curriculum.units.flatMap(function (unit) {
    return unit.words.map(function (word) {
      return { ...word, unitId: unit.id, unitTitle: unit.title };
    });
  });

  if (!query) {
    response.json(words);
    return;
  }

  response.json(
    words.filter(function (word) {
      return (
        word.hanzi.includes(query) ||
        word.pinyin.toLowerCase().includes(query) ||
        word.meaning.toLowerCase().includes(query)
      );
    })
  );
});

registerCurriculumRoutes("hsk5", "HSK 5", hsk5Curriculum);
registerCurriculumRoutes("hsk6", "HSK 6", hsk6Curriculum);

app.get("/api/grammar", function (request, response) {
  const level = String(request.query.level || "").trim().toLowerCase();
  const allowedLevels = new Set([
    "hsk1",
    "hsk2",
    "hsk3",
    "hsk4",
    "hsk5",
    "hsk6"
  ]);

  if (!allowedLevels.has(level)) {
    response.status(400).json({
      error: "level must be hsk1, hsk2, hsk3, hsk4, hsk5, or hsk6"
    });
    return;
  }

  const band = grammarCurriculum.bands.find(function (candidate) {
    return candidate.levels.includes(level);
  });

  response.json({
    id: grammarCurriculum.id,
    title: grammarCurriculum.title,
    description: grammarCurriculum.description,
    questionsPerSession: grammarCurriculum.questionsPerSession,
    level: level,
    band: {
      id: band.id,
      label: band.label
    },
    exercises: band.exercises
  });
});

app.get("/api/foundations", function (request, response) {
  response.json(foundationCurriculum);
});

app.get("/api/foundations/:lessonId", function (request, response) {
  const lesson = foundationCurriculum.lessons.find(function (candidate) {
    return candidate.id === request.params.lessonId;
  });

  if (!lesson) {
    response.status(404).json({ error: "Foundation lesson not found" });
    return;
  }

  response.json(lesson);
});

app.get("/api/conversations/:level", function (request, response) {
  const level = String(request.params.level || "").trim().toLowerCase();
  const lesson = conversationCurriculum.lessons.find(function (candidate) {
    return candidate.level === level;
  });

  if (!lesson) {
    response.status(404).json({
      error: "Conversation lesson not found for this HSK level"
    });
    return;
  }

  response.json({
    id: conversationCurriculum.id,
    title: conversationCurriculum.title,
    description: conversationCurriculum.description,
    lesson: lesson
  });
});

app.get(
  ["/content-studio", "/content-studio/"],
  requireLocalContentStudio,
  function (request, response) {
    response.sendFile(path.join(studioFolder, "index.html"));
  }
);

app.get(
  "/content-studio.css",
  requireLocalContentStudio,
  function (request, response) {
    response.sendFile(path.join(studioFolder, "content-studio.css"));
  }
);

app.get(
  "/content-studio.js",
  requireLocalContentStudio,
  function (request, response) {
    response.sendFile(path.join(studioFolder, "content-studio.js"));
  }
);

app.get(
  "/api/content-studio/status",
  requireLocalContentStudio,
  async function (request, response) {
    response.json(await contentStudio.getLiveStatus());
  }
);

app.get(
  "/api/content-studio/units",
  requireLocalContentStudio,
  function (request, response) {
    try {
      response.json(contentStudio.listUnits());
    } catch (error) {
      sendContentStudioError(response, error);
    }
  }
);

app.get(
  "/api/content-studio/units/:unitId",
  requireLocalContentStudio,
  function (request, response) {
    try {
      response.json(
        contentStudio.getUnitWorkspace(
          request.params.unitId,
          request.query.source
        )
      );
    } catch (error) {
      sendContentStudioError(response, error);
    }
  }
);

app.post(
  "/api/content-studio/units/:unitId/validate",
  requireLocalContentStudio,
  function (request, response) {
    const draft = readContentStudioDraft(request, response);

    if (!draft) {
      return;
    }

    try {
      response.json(contentStudio.auditDraft(request.params.unitId, draft));
    } catch (error) {
      sendContentStudioError(response, error);
    }
  }
);

app.post(
  "/api/content-studio/units/:unitId/draft",
  requireLocalContentStudio,
  function (request, response) {
    const draft = readContentStudioDraft(request, response);

    if (!draft) {
      return;
    }

    try {
      response.json(contentStudio.saveDraft(request.params.unitId, draft));
    } catch (error) {
      sendContentStudioError(response, error);
    }
  }
);

app.post(
  "/api/content-studio/units/:unitId/generate",
  requireLocalContentStudio,
  contentStudioLimiter,
  async function (request, response) {
    try {
      response.json(
        await contentStudio.generateDraft(request.params.unitId)
      );
    } catch (error) {
      sendContentStudioError(response, error);
    }
  }
);

app.use("/api", function (request, response) {
  response.status(404).json({ error: "API endpoint not found" });
});

app.use(express.static(publicFolder));

app.use(function (request, response) {
  response.status(404).sendFile(path.join(publicFolder, "404.html"));
});

app.use(function (error, request, response, next) {
  if (response.headersSent) {
    next(error);
    return;
  }

  if (error && error.type === "entity.too.large") {
    response.status(413).json({ error: "Request body is too large" });
    return;
  }

  if (
    error instanceof SyntaxError &&
    error.status === 400 &&
    Object.prototype.hasOwnProperty.call(error, "body")
  ) {
    response.status(400).json({ error: "Request body must be valid JSON" });
    return;
  }

  console.error("Unhandled request error:", error);

  if (request.path.startsWith("/api/")) {
    response.status(500).json({ error: "The server could not complete this request" });
    return;
  }

  response.status(500).type("text").send("The application could not load.");
});

function registerCurriculumRoutes(levelId, levelLabel, data) {
  app.get("/api/" + levelId, function (request, response) {
    response.json(data);
  });

  app.get("/api/" + levelId + "/units", function (request, response) {
    response.json(
      data.units.map(function (unit) {
        return {
          id: unit.id,
          order: unit.order,
          title: unit.title,
          description: unit.description,
          wordCount: unit.words.length
        };
      })
    );
  });

  app.get("/api/" + levelId + "/units/:unitId", function (request, response) {
    const unit = data.units.find(function (candidate) {
      return candidate.id === request.params.unitId;
    });

    if (!unit) {
      response.status(404).json({ error: levelLabel + " unit not found" });
      return;
    }

    response.json(unit);
  });

  app.get("/api/" + levelId + "/words", function (request, response) {
    const query = String(request.query.q || "").trim().toLowerCase();
    const words = data.units.flatMap(function (unit) {
      return unit.words.map(function (word) {
        return { ...word, unitId: unit.id, unitTitle: unit.title };
      });
    });

    response.json(
      query
        ? words.filter(function (word) {
            return (
              word.hanzi.includes(query) ||
              word.pinyin.toLowerCase().includes(query) ||
              word.meaning.toLowerCase().includes(query)
            );
          })
        : words
    );
  });
}

function requireLearnerId(request, response) {
  const learnerId = String(request.get("X-Learner-Id") || "").trim();

  if (!learnerIdPattern.test(learnerId)) {
    response.status(400).json({
      error: "X-Learner-Id must contain a valid anonymous learner ID"
    });
    return null;
  }

  response.set("Cache-Control", "private, no-store");
  return learnerId;
}

function requireLocalContentStudio(request, response, next) {
  const remoteAddress = String(request.socket.remoteAddress || "").toLowerCase();
  const isLoopback =
    remoteAddress === "127.0.0.1" ||
    remoteAddress === "::1" ||
    remoteAddress === "::ffff:127.0.0.1";

  response.set("Cache-Control", "no-store");

  if (process.env.NODE_ENV === "production") {
    response.status(404).json({ error: "Content Studio is not available" });
    return;
  }

  if (!isLoopback) {
    response.status(403).json({
      error: "Content Studio can be opened only from this computer"
    });
    return;
  }

  next();
}

function readContentStudioDraft(request, response) {
  const draft = request.body && request.body.draft;

  if (!draft || typeof draft !== "object" || Array.isArray(draft)) {
    response.status(400).json({ error: "draft must be a JSON object" });
    return null;
  }

  if (Buffer.byteLength(JSON.stringify(draft), "utf8") > 1024 * 1024) {
    response.status(413).json({
      error: "The Content Studio draft must be smaller than 1 MB"
    });
    return null;
  }

  return draft;
}

function sendContentStudioError(response, error) {
  const code = String((error && error.code) || "");
  const statusByCode = {
    CONTENT_UNIT_NOT_FOUND: 404,
    CONTENT_DRAFT_INVALID: 422,
    CONTENT_DRAFT_CORRUPT: 500,
    CONTENT_AI_DISABLED: 503,
    CONTENT_AI_TIMEOUT: 504,
    CONTENT_AI_INVALID_RESPONSE: 502,
    CONTENT_AI_UNAVAILABLE: 503
  };
  const status = statusByCode[code] || 500;
  const payload = {
    error:
      error && error.message
        ? error.message
        : "The Content Studio could not complete this request"
  };

  if (error && error.audit) {
    payload.audit = error.audit;
  }

  response.status(status).json(payload);
}

function addSecurityHeaders(request, response, next) {
  response.set({
    "Content-Security-Policy":
      "default-src 'self'; base-uri 'self'; connect-src 'self'; " +
      "font-src 'self' data:; form-action 'self'; frame-ancestors 'none'; " +
      "img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; script-src 'self'; " +
      "style-src 'self' 'unsafe-inline'; worker-src 'self' blob:",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Permissions-Policy":
      "geolocation=(), microphone=(self), payment=(), usb=()",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY"
  });

  if (process.env.NODE_ENV === "production") {
    response.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
  }

  if (request.path.startsWith("/api/")) {
    response.set("Cache-Control", "no-store");
  }

  next();
}

function createRateLimiter(options) {
  const clients = new Map();
  let requestsSinceCleanup = 0;

  return function rateLimitRequest(request, response, next) {
    const now = Date.now();
    const key = getRequestClientKey(request);
    let state = clients.get(key);

    if (!state || state.resetAt <= now) {
      state = { count: 0, resetAt: now + options.windowMs };
      clients.set(key, state);
    }

    state.count += 1;
    requestsSinceCleanup += 1;

    response.set({
      "RateLimit-Limit": String(options.maximum),
      "RateLimit-Remaining": String(
        Math.max(options.maximum - state.count, 0)
      ),
      "RateLimit-Reset": String(Math.ceil(state.resetAt / 1000))
    });

    if (state.count > options.maximum) {
      response.set(
        "Retry-After",
        String(Math.max(Math.ceil((state.resetAt - now) / 1000), 1))
      );
      response.status(429).json({ error: options.message });
      return;
    }

    if (requestsSinceCleanup >= 100) {
      clients.forEach(function (clientState, clientKey) {
        if (clientState.resetAt <= now) {
          clients.delete(clientKey);
        }
      });
      requestsSinceCleanup = 0;
    }

    next();
  };
}

function getRequestClientKey(request) {
  const learnerId = String(request.get("X-Learner-Id") || "").trim();

  if (learnerIdPattern.test(learnerId)) {
    return learnerId;
  }

  return request.ip || request.socket.remoteAddress || "unknown";
}

function readPositiveInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function normalizeOptionalLevel(value) {
  const level = String(value || "").trim().toLowerCase();
  return /^hsk[1-6]$/.test(level) ? level : null;
}

function validateQuizResult(body) {
  const allowedLevels = new Set([
    "hsk1",
    "hsk2",
    "hsk3",
    "hsk4",
    "hsk5",
    "hsk6"
  ]);
  const allowedModes = new Set([
    "meaning",
    "hanzi",
    "pinyin",
    "mixed",
    "grammar"
  ]);
  const value = body && typeof body === "object" ? body : {};
  const scope = typeof value.scope === "string" ? value.scope.trim() : "";

  if (!allowedLevels.has(value.level)) {
    return {
      valid: false,
      error: "level must be hsk1, hsk2, hsk3, hsk4, hsk5, or hsk6"
    };
  }

  if (!Number.isInteger(value.score) || !Number.isInteger(value.total)) {
    return { valid: false, error: "score and total must be whole numbers" };
  }

  if (value.total < 1 || value.total > 100) {
    return { valid: false, error: "total must be between 1 and 100" };
  }

  if (value.score < 0 || value.score > value.total) {
    return { valid: false, error: "score must be between 0 and total" };
  }

  if (!allowedModes.has(value.mode)) {
    return {
      valid: false,
      error: "mode must be meaning, hanzi, pinyin, mixed, or grammar"
    };
  }

  if (!scope || scope.length > 100) {
    return { valid: false, error: "scope must be 1 to 100 characters" };
  }

  return {
    valid: true,
    value: {
      level: value.level,
      score: value.score,
      total: value.total,
      mode: value.mode,
      scope: scope,
      review: Boolean(value.review)
    }
  };
}

function validateLearnerProfile(body) {
  const value = body && typeof body === "object" ? body : {};

  if (Number(value.schemaVersion) !== learnerProfileStore.SCHEMA_VERSION) {
    return {
      valid: false,
      error: "schemaVersion must be " + learnerProfileStore.SCHEMA_VERSION
    };
  }

  if (JSON.stringify(value).length > 50000) {
    return {
      valid: false,
      error: "learner profile is too large"
    };
  }

  return {
    valid: true,
    value: learnerProfileStore.normalizeProfile(value)
  };
}

function validateLearningEvents(body) {
  const value = body && typeof body === "object" ? body : {};

  if (!Array.isArray(value.events) || !value.events.length) {
    return {
      valid: false,
      error: "events must contain at least one learning event"
    };
  }

  if (value.events.length > 100) {
    return {
      valid: false,
      error: "events must contain no more than 100 learning events"
    };
  }

  const events = value.events.map(function (event) {
    return learnerProfileStore.normalizeLearningEvent(event);
  });

  if (events.some(function (event) { return !event; })) {
    return {
      valid: false,
      error: "every event must contain a recognized learning skill"
    };
  }

  return {
    valid: true,
    value: events
  };
}

function validateRecommendationRequest(body) {
  const value = body && typeof body === "object" ? body : {};
  const analytics = Array.isArray(value.analytics) ? value.analytics : [];

  if (analytics.length > learnerProfileStore.VALID_SKILLS.length) {
    return {
      valid: false,
      error: "analytics must contain no more than six skill summaries"
    };
  }

  if (
    analytics.some(function (item) {
      return (
        !item ||
        !learnerProfileStore.VALID_SKILLS.includes(item.skill) ||
        Number(item.attempts) < 0 ||
        Number(item.attempts) > 100000
      );
    })
  ) {
    return {
      valid: false,
      error: "analytics contains an invalid skill summary"
    };
  }

  return {
    valid: true,
    value: {
      profile: learnerProfileStore.normalizeProfile(
        value.profile || learnerProfileStore.createDefaultProfile()
      ),
      analytics: analytics,
      dueCount: Math.min(Math.max(Number(value.dueCount) || 0, 0), 100000)
    }
  };
}

function validateTutorRequest(body) {
  const value = body && typeof body === "object" ? body : {};
  const text = typeof value.text === "string" ? value.text.trim() : "";
  const level = String(value.level || "").trim().toLowerCase();
  const grammarFocus =
    typeof value.grammarFocus === "string" ? value.grammarFocus.trim() : "";
  const targetVocabulary = Array.isArray(value.targetVocabulary)
    ? value.targetVocabulary
    : [];
  const learnerPreferences =
    value.learnerPreferences && typeof value.learnerPreferences === "object"
      ? value.learnerPreferences
      : {};
  const preferenceRules = {
    goal: ["everyday", "hsk", "both"],
    focusSkill: [
      "balanced",
      "listening",
      "speaking",
      "grammar",
      "characters"
    ],
    interest: ["daily-life", "travel", "food", "culture", "work"],
    supportMode: ["guided", "adaptive", "independent"]
  };

  if (!text || text.length > 600) {
    return {
      valid: false,
      error: "text must contain 1 to 600 characters"
    };
  }

  if (!/^hsk[1-6]$/.test(level)) {
    return {
      valid: false,
      error: "level must be hsk1, hsk2, hsk3, hsk4, hsk5, or hsk6"
    };
  }

  if (grammarFocus.length > 160) {
    return {
      valid: false,
      error: "grammarFocus must contain 160 characters or fewer"
    };
  }

  if (
    targetVocabulary.length > 12 ||
    targetVocabulary.some(function (word) {
      return typeof word !== "string" || !word.trim() || word.trim().length > 30;
    })
  ) {
    return {
      valid: false,
      error:
        "targetVocabulary must contain no more than 12 short vocabulary strings"
    };
  }

  if (
    Object.keys(preferenceRules).some(function (key) {
      return (
        Object.prototype.hasOwnProperty.call(learnerPreferences, key) &&
        !preferenceRules[key].includes(learnerPreferences[key])
      );
    })
  ) {
    return {
      valid: false,
      error: "learnerPreferences contains an unsupported option"
    };
  }

  return {
    valid: true,
    value: {
      text,
      level,
      grammarFocus,
      targetVocabulary: targetVocabulary.map(function (word) {
        return word.trim();
      }),
      learnerPreferences: {
        goal: learnerPreferences.goal || "both",
        focusSkill: learnerPreferences.focusSkill || "balanced",
        interest: learnerPreferences.interest || "daily-life",
        supportMode: learnerPreferences.supportMode || "adaptive"
      }
    }
  };
}

function validateTutorConversationRequest(body) {
  const value = body && typeof body === "object" ? body : {};
  const text = typeof value.text === "string" ? value.text.trim() : "";
  const level = String(value.level || "").trim().toLowerCase();
  const attempt = value.attempt === "retry" ? "retry" : "first";
  const turnNumber = Number(value.turnNumber);
  const maxTurns = Number(value.maxTurns);
  const scenario =
    value.scenario && typeof value.scenario === "object" ? value.scenario : {};
  const messages = Array.isArray(value.messages) ? value.messages : [];
  const targetVocabulary = Array.isArray(value.targetVocabulary)
    ? value.targetVocabulary
    : [];

  if (!text || text.length > 300) {
    return { valid: false, error: "text must contain 1 to 300 characters" };
  }

  if (!/^hsk[1-6]$/.test(level)) {
    return {
      valid: false,
      error: "level must be hsk1, hsk2, hsk3, hsk4, hsk5, or hsk6"
    };
  }

  if (
    !Number.isInteger(turnNumber) ||
    turnNumber < 1 ||
    turnNumber > 5 ||
    !Number.isInteger(maxTurns) ||
    maxTurns < 1 ||
    maxTurns > 5 ||
    turnNumber > maxTurns
  ) {
    return {
      valid: false,
      error: "turnNumber and maxTurns must describe a session of 1 to 5 turns"
    };
  }

  const scenarioFields = ["title", "description", "partnerName", "partnerRole"];
  if (
    scenarioFields.some(function (field) {
      return (
        typeof scenario[field] !== "string" ||
        !scenario[field].trim() ||
        scenario[field].trim().length > (field === "description" ? 240 : 100)
      );
    })
  ) {
    return {
      valid: false,
      error: "scenario must contain short title, description, partnerName, and partnerRole strings"
    };
  }

  if (
    messages.length > 10 ||
    messages.some(function (message) {
      return (
        !message ||
        typeof message !== "object" ||
        !["partner", "learner"].includes(message.role) ||
        typeof message.text !== "string" ||
        !message.text.trim() ||
        message.text.trim().length > 300
      );
    })
  ) {
    return {
      valid: false,
      error: "messages must contain no more than 10 bounded conversation turns"
    };
  }

  if (
    targetVocabulary.length > 8 ||
    targetVocabulary.some(function (word) {
      return typeof word !== "string" || !word.trim() || word.trim().length > 30;
    })
  ) {
    return {
      valid: false,
      error: "targetVocabulary must contain no more than 8 short vocabulary strings"
    };
  }

  const preferencesValidation = validateTutorRequest({
    text,
    level,
    learnerPreferences: value.learnerPreferences || {}
  });

  if (!preferencesValidation.valid) {
    return preferencesValidation;
  }

  return {
    valid: true,
    value: {
      text,
      level,
      attempt,
      turnNumber,
      maxTurns,
      scenario: scenarioFields.reduce(function (result, field) {
        result[field] = scenario[field].trim();
        return result;
      }, {}),
      messages: messages.map(function (message) {
        return { role: message.role, text: message.text.trim() };
      }),
      targetVocabulary: targetVocabulary.map(function (word) {
        return word.trim();
      }),
      learnerPreferences: preferencesValidation.value.learnerPreferences
    }
  };
}

function validateTutorActivityRequest(body) {
  const value = body && typeof body === "object" ? body : {};
  const allowedActivities = [
    "lesson",
    "vocabulary",
    "listening",
    "grammar",
    "conversation",
    "result"
  ];
  const allowedPhases = ["study", "before_answer", "after_answer", "complete"];
  const allowedRequests = ["hint", "explain", "example", "memory", "next_step"];
  const level = String(value.level || "").trim().toLowerCase();
  const targetVocabulary = Array.isArray(value.targetVocabulary)
    ? value.targetVocabulary
    : [];
  const boundedTextFields = {
    title: 160,
    prompt: 600,
    instruction: 300,
    learnerAnswer: 300,
    correctAnswer: 500,
    explanation: 900
  };

  if (!allowedActivities.includes(value.activity)) {
    return { valid: false, error: "activity is not supported" };
  }

  if (!allowedPhases.includes(value.phase)) {
    return { valid: false, error: "phase is not supported" };
  }

  if (!allowedRequests.includes(value.requestType)) {
    return { valid: false, error: "requestType is not supported" };
  }

  if (!/^hsk[1-6]$/.test(level)) {
    return {
      valid: false,
      error: "level must be hsk1, hsk2, hsk3, hsk4, hsk5, or hsk6"
    };
  }

  const invalidTextField = Object.keys(boundedTextFields).find(function (field) {
    return (
      Object.prototype.hasOwnProperty.call(value, field) &&
      (typeof value[field] !== "string" ||
        value[field].trim().length > boundedTextFields[field])
    );
  });
  if (invalidTextField) {
    return {
      valid: false,
      error: invalidTextField + " is invalid or too long"
    };
  }

  if (
    targetVocabulary.length > 12 ||
    targetVocabulary.some(function (word) {
      return typeof word !== "string" || !word.trim() || word.trim().length > 40;
    })
  ) {
    return {
      valid: false,
      error: "targetVocabulary must contain no more than 12 short strings"
    };
  }

  const preferencesValidation = validateTutorRequest({
    text: value.prompt || value.title || value.activity,
    level,
    learnerPreferences: value.learnerPreferences || {}
  });
  if (!preferencesValidation.valid) {
    return preferencesValidation;
  }

  return {
    valid: true,
    value: {
      activity: value.activity,
      phase: value.phase,
      requestType: value.requestType,
      level,
      title: String(value.title || "").trim(),
      prompt: String(value.prompt || "").trim(),
      instruction: String(value.instruction || "").trim(),
      targetVocabulary: targetVocabulary.map(function (word) {
        return word.trim();
      }),
      learnerAnswer: String(value.learnerAnswer || "").trim(),
      correctAnswer:
        value.phase === "after_answer"
          ? String(value.correctAnswer || "").trim()
          : "",
      explanation:
        value.phase === "after_answer"
          ? String(value.explanation || "").trim()
          : "",
      correct: Math.max(Number(value.correct) || 0, 0),
      total: Math.max(Number(value.total) || 0, 0),
      mistakes: Math.max(Number(value.mistakes) || 0, 0),
      learnerPreferences: preferencesValidation.value.learnerPreferences
    }
  };
}

app.listen(port, host, function () {
  console.log(
    "Chinese From Zero server running at http://" +
      (host === "0.0.0.0" ? "localhost" : host) +
      ":" +
      port
  );
});
