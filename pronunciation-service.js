"use strict";

const MAX_TEXT_LENGTH = 300;
const MIN_AUDIO_BYTES = 1000;
const MAX_AUDIO_BYTES = 800000;
const DEFAULT_TIMEOUT_MS = 20000;

function createPronunciationService(options) {
  const settings = options || {};
  const environment = settings.env || process.env;
  const fetchImplementation = settings.fetch || globalThis.fetch;
  const provider = normalizeProvider(environment.SPEECH_PROVIDER);
  const region = normalizeRegion(environment.AZURE_SPEECH_REGION);
  const apiKey = String(environment.AZURE_SPEECH_KEY || "").trim();
  const timeoutMs = readPositiveInteger(
    environment.SPEECH_ASSESSMENT_TIMEOUT_MS,
    DEFAULT_TIMEOUT_MS
  );

  function getStatus() {
    const enabled =
      provider === "azure" && Boolean(region) && Boolean(apiKey);

    return {
      enabled,
      provider: enabled ? "azure" : "disabled",
      mode: enabled ? "scripted-pronunciation-assessment" : "self-comparison",
      locale: "zh-CN",
      storesAudio: false,
      message: enabled
        ? "Azure Mandarin pronunciation assessment is available."
        : "Pronunciation scoring is not configured; private self-comparison remains available."
    };
  }

  async function assess(input) {
    const request = normalizeAssessmentInput(input);
    const status = getStatus();

    if (!status.enabled) {
      throw createPronunciationError(
        "PRONUNCIATION_DISABLED",
        "Mandarin pronunciation assessment is not configured."
      );
    }

    if (typeof fetchImplementation !== "function") {
      throw createPronunciationError(
        "PRONUNCIATION_UNAVAILABLE",
        "The server cannot connect to the pronunciation provider."
      );
    }

    const controller = new AbortController();
    const timeout = setTimeout(function () {
      controller.abort();
    }, timeoutMs);

    try {
      const response = await fetchImplementation(
        "https://" +
          region +
          ".stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=zh-CN&format=detailed",
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type":
              "audio/wav; codecs=audio/pcm; samplerate=16000",
            "Ocp-Apim-Subscription-Key": apiKey,
            "Pronunciation-Assessment": buildPronunciationHeader(
              request.text
            )
          },
          body: request.audio,
          signal: controller.signal
        }
      );

      const responseText = await response.text();

      if (!response.ok) {
        throw createPronunciationError(
          "PRONUNCIATION_UPSTREAM_ERROR",
          response.status === 401 || response.status === 403
            ? "Azure Speech rejected the configured credentials."
            : "Azure Speech could not assess this recording."
        );
      }

      let payload;

      try {
        payload = JSON.parse(responseText);
      } catch (error) {
        throw createPronunciationError(
          "PRONUNCIATION_INVALID_RESPONSE",
          "The pronunciation provider returned an unreadable response."
        );
      }

      if (
        !payload ||
        payload.RecognitionStatus !== "Success" ||
        !Array.isArray(payload.NBest) ||
        !payload.NBest[0]
      ) {
        throw createPronunciationError(
          "PRONUNCIATION_NO_SPEECH",
          "No clear Mandarin speech was detected. Move closer to the microphone and try again."
        );
      }

      return normalizeAssessmentResult(payload, request.text);
    } catch (error) {
      if (error && error.name === "AbortError") {
        throw createPronunciationError(
          "PRONUNCIATION_TIMEOUT",
          "Pronunciation assessment took too long. Please try again."
        );
      }

      if (
        error &&
        String(error.code || "").startsWith("PRONUNCIATION_")
      ) {
        throw error;
      }

      throw createPronunciationError(
        "PRONUNCIATION_UNAVAILABLE",
        "The server could not reach Azure Speech."
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  return {
    assess,
    getStatus
  };
}

function normalizeAssessmentInput(input) {
  const source = input && typeof input === "object" ? input : {};
  const text = String(source.text || "").trim();
  const encodedAudio = String(source.audio || "").trim();

  if (!text || text.length > MAX_TEXT_LENGTH) {
    throw createPronunciationError(
      "PRONUNCIATION_INVALID_INPUT",
      "Reference text must contain between 1 and 300 characters."
    );
  }

  if (!/[\u3400-\u9fff]/u.test(text)) {
    throw createPronunciationError(
      "PRONUNCIATION_INVALID_INPUT",
      "Reference text must contain Chinese characters."
    );
  }

  if (
    !encodedAudio ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(encodedAudio) ||
    encodedAudio.length % 4 !== 0
  ) {
    throw createPronunciationError(
      "PRONUNCIATION_INVALID_AUDIO",
      "The recording is not valid audio."
    );
  }

  const audio = Buffer.from(encodedAudio, "base64");

  if (audio.length < MIN_AUDIO_BYTES || audio.length > MAX_AUDIO_BYTES) {
    throw createPronunciationError(
      "PRONUNCIATION_INVALID_AUDIO",
      "The recording must be a short Mandarin attempt of no more than 15 seconds."
    );
  }

  validateWaveAudio(audio);

  return {
    audio,
    text
  };
}

function validateWaveAudio(audio) {
  if (
    audio.length < 44 ||
    audio.toString("ascii", 0, 4) !== "RIFF" ||
    audio.toString("ascii", 8, 12) !== "WAVE"
  ) {
    throw createPronunciationError(
      "PRONUNCIATION_INVALID_AUDIO",
      "The recording must be WAV audio."
    );
  }

  let offset = 12;
  let format = null;

  while (offset + 8 <= audio.length) {
    const chunkId = audio.toString("ascii", offset, offset + 4);
    const chunkSize = audio.readUInt32LE(offset + 4);
    const chunkStart = offset + 8;

    if (chunkStart + chunkSize > audio.length) {
      break;
    }

    if (chunkId === "fmt " && chunkSize >= 16) {
      format = {
        audioFormat: audio.readUInt16LE(chunkStart),
        channels: audio.readUInt16LE(chunkStart + 2),
        sampleRate: audio.readUInt32LE(chunkStart + 4),
        bitsPerSample: audio.readUInt16LE(chunkStart + 14)
      };
      break;
    }

    offset = chunkStart + chunkSize + (chunkSize % 2);
  }

  if (
    !format ||
    format.audioFormat !== 1 ||
    format.channels !== 1 ||
    format.sampleRate !== 16000 ||
    format.bitsPerSample !== 16
  ) {
    throw createPronunciationError(
      "PRONUNCIATION_INVALID_AUDIO",
      "The recording must use 16 kHz, mono, 16-bit PCM WAV audio."
    );
  }
}

function buildPronunciationHeader(referenceText) {
  const configuration = {
    ReferenceText: referenceText,
    GradingSystem: "HundredMark",
    Granularity: "Phoneme",
    Dimension: "Comprehensive",
    EnableMiscue: "True",
    EnableProsodyAssessment: "False"
  };

  return Buffer.from(JSON.stringify(configuration), "utf8").toString(
    "base64"
  );
}

function normalizeAssessmentResult(payload, referenceText) {
  const best = payload.NBest[0] || {};
  const assessment = best.PronunciationAssessment || best;
  const words = Array.isArray(best.Words)
    ? best.Words.map(normalizeWordResult).filter(Boolean)
    : [];
  const scores = {
    overall: roundScore(
      assessment.PronScore === undefined
        ? assessment.AccuracyScore
        : assessment.PronScore
    ),
    accuracy: roundScore(assessment.AccuracyScore),
    fluency: roundScore(assessment.FluencyScore),
    completeness: roundScore(assessment.CompletenessScore)
  };

  return {
    provider: "azure",
    locale: "zh-CN",
    referenceText,
    transcript: String(best.Display || payload.DisplayText || "").trim(),
    scores,
    grade: getScoreGrade(scores.overall),
    words,
    focusWords: words
      .filter(function (word) {
        return (
          word.accuracy < 70 ||
          !["None", ""].includes(word.errorType)
        );
      })
      .slice(0, 6),
    coaching: buildCoaching(scores, words),
    limitations:
      "Azure scores pronunciation accuracy, fluency, and completeness. It does not return a separate Mandarin tone score, so tone-specific feedback still needs teacher validation.",
    audioStored: false
  };
}

function normalizeWordResult(item) {
  if (!item || typeof item !== "object") {
    return null;
  }

  const assessment = item.PronunciationAssessment || item;
  const phonemes = Array.isArray(item.Phonemes)
    ? item.Phonemes
        .map(function (phoneme) {
          const detail = phoneme.PronunciationAssessment || phoneme;
          return {
            phoneme: String(phoneme.Phoneme || "").trim(),
            accuracy: roundScore(detail.AccuracyScore)
          };
        })
        .filter(function (phoneme) {
          return Boolean(phoneme.phoneme);
        })
    : [];

  return {
    word: String(item.Word || "").trim(),
    accuracy: roundScore(assessment.AccuracyScore),
    errorType: String(assessment.ErrorType || "None"),
    phonemes
  };
}

function buildCoaching(scores, words) {
  const lowest = [
    ["accuracy", scores.accuracy],
    ["fluency", scores.fluency],
    ["completeness", scores.completeness]
  ].sort(function (left, right) {
    return left[1] - right[1];
  })[0];
  const weakWords = words.filter(function (word) {
    return word.accuracy < 70;
  });

  if (weakWords.length) {
    return {
      title: "Slow down on the highlighted words",
      detail:
        "Replay the model, isolate the highlighted word, then repeat the whole phrase without rushing."
    };
  }

  if (lowest[0] === "completeness" && lowest[1] < 80) {
    return {
      title: "Say the complete model phrase",
      detail:
        "Keep every word in the sentence. Listen once more, then repeat from beginning to end."
    };
  }

  if (lowest[0] === "fluency" && lowest[1] < 80) {
    return {
      title: "Connect the phrase more smoothly",
      detail:
        "Practise in meaningful word groups, then reduce long pauses between those groups."
    };
  }

  if (scores.overall >= 85) {
    return {
      title: "Strong attempt",
      detail:
        "Repeat once at normal speed and focus on matching the model's rhythm."
    };
  }

  return {
    title: "Build accuracy first",
    detail:
      "Use slow playback, copy one short group at a time, then record the complete phrase again."
  };
}

function getScoreGrade(score) {
  if (score >= 90) {
    return "Excellent";
  }
  if (score >= 80) {
    return "Strong";
  }
  if (score >= 70) {
    return "Good";
  }
  if (score >= 55) {
    return "Developing";
  }
  return "Beginning";
}

function roundScore(value) {
  const number = Number(value);
  return Number.isFinite(number)
    ? Math.max(0, Math.min(100, Math.round(number)))
    : 0;
}

function normalizeProvider(value) {
  return String(value || "").trim().toLowerCase() === "azure"
    ? "azure"
    : "disabled";
}

function normalizeRegion(value) {
  const region = String(value || "").trim().toLowerCase();
  return /^[a-z0-9-]{2,40}$/.test(region) ? region : "";
}

function readPositiveInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function createPronunciationError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

module.exports = {
  buildPronunciationHeader,
  createPronunciationService,
  normalizeAssessmentInput
};
