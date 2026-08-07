"use strict";

const DEFAULT_VOICE = "zh-CN-XiaoxiaoNeural";
const DEFAULT_OUTPUT_FORMAT = "audio-24khz-48kbitrate-mono-mp3";
const MAX_TEXT_LENGTH = 300;
const MAX_CACHE_ENTRIES = 250;

function createSpeechService(options) {
  const settings = options || {};
  const environment = settings.env || process.env;
  const fetchImplementation = settings.fetch || globalThis.fetch;
  const provider = normalizeProvider(environment.SPEECH_PROVIDER);
  const region = normalizeRegion(environment.AZURE_SPEECH_REGION);
  const apiKey = String(environment.AZURE_SPEECH_KEY || "").trim();
  const voice = normalizeVoice(environment.AZURE_SPEECH_VOICE);
  const timeoutMs = readPositiveInteger(
    environment.SPEECH_TIMEOUT_MS,
    15000
  );
  const cache = new Map();

  function getStatus() {
    const enabled =
      provider === "azure" && Boolean(region) && Boolean(apiKey);

    return {
      enabled,
      provider: enabled ? "azure" : "browser",
      mode: enabled ? "neural-tts" : "browser-voice-fallback",
      locale: "zh-CN",
      voice: enabled ? voice : null,
      message: enabled
        ? "Azure Mandarin neural speech is available."
        : "The app will use an installed browser Mandarin voice when available."
    };
  }

  async function synthesize(input) {
    const request = normalizeSpeechInput(input);
    const status = getStatus();

    if (!status.enabled) {
      throw createSpeechError(
        "SPEECH_DISABLED",
        "Hosted Mandarin speech is not configured."
      );
    }

    if (typeof fetchImplementation !== "function") {
      throw createSpeechError(
        "SPEECH_UNAVAILABLE",
        "The server cannot connect to the configured speech provider."
      );
    }

    const cacheKey = [
      voice,
      request.rate.toFixed(2),
      request.text
    ].join(":");

    if (cache.has(cacheKey)) {
      const cached = cache.get(cacheKey);
      cache.delete(cacheKey);
      cache.set(cacheKey, cached);
      return {
        ...cached,
        cacheHit: true
      };
    }

    const controller = new AbortController();
    const timeout = setTimeout(function () {
      controller.abort();
    }, timeoutMs);

    try {
      const response = await fetchImplementation(
        "https://" +
          region +
          ".tts.speech.microsoft.com/cognitiveservices/v1",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/ssml+xml",
            "Ocp-Apim-Subscription-Key": apiKey,
            "User-Agent": "ChineseFromZero",
            "X-Microsoft-OutputFormat": DEFAULT_OUTPUT_FORMAT
          },
          body: buildSsml(request.text, request.rate, voice),
          signal: controller.signal
        }
      );

      if (!response.ok) {
        throw createSpeechError(
          "SPEECH_UPSTREAM_ERROR",
          response.status === 401 || response.status === 403
            ? "Azure Speech rejected the configured credentials."
            : "Azure Speech could not synthesize this phrase."
        );
      }

      const bytes = Buffer.from(await response.arrayBuffer());

      if (!bytes.length) {
        throw createSpeechError(
          "SPEECH_INVALID_RESPONSE",
          "The speech provider returned empty audio."
        );
      }

      const result = {
        audio: bytes,
        contentType: "audio/mpeg",
        provider: "azure",
        voice,
        cacheHit: false
      };

      cache.set(cacheKey, result);
      trimCache(cache);
      return result;
    } catch (error) {
      if (error && error.name === "AbortError") {
        throw createSpeechError(
          "SPEECH_TIMEOUT",
          "Mandarin speech took too long to generate."
        );
      }

      if (error && String(error.code || "").startsWith("SPEECH_")) {
        throw error;
      }

      throw createSpeechError(
        "SPEECH_UNAVAILABLE",
        "The server could not reach Azure Speech."
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  return {
    getStatus,
    synthesize
  };
}

function normalizeSpeechInput(input) {
  const source = input && typeof input === "object" ? input : {};
  const text = String(source.text || "").trim();
  const rate = Math.min(Math.max(Number(source.rate) || 0.9, 0.65), 1.15);

  if (!text || text.length > MAX_TEXT_LENGTH) {
    throw createSpeechError(
      "SPEECH_INVALID_INPUT",
      "Speech text must contain between 1 and 300 characters."
    );
  }

  if (!/[\u3400-\u9fff]/u.test(text)) {
    throw createSpeechError(
      "SPEECH_INVALID_INPUT",
      "Speech text must contain Chinese characters."
    );
  }

  return {
    text,
    rate
  };
}

function buildSsml(text, rate, voice) {
  return (
    '<speak version="1.0" xml:lang="zh-CN">' +
    '<voice name="' +
    escapeXml(voice) +
    '">' +
    '<prosody rate="' +
    rate.toFixed(2) +
    '">' +
    escapeXml(text) +
    "</prosody></voice></speak>"
  );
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

function normalizeVoice(value) {
  const voice = String(value || "").trim();
  return /^[a-z]{2,3}-[A-Z]{2}-[A-Za-z0-9:-]{2,80}$/.test(voice)
    ? voice
    : DEFAULT_VOICE;
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function trimCache(cache) {
  while (cache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    cache.delete(oldestKey);
  }
}

function readPositiveInteger(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function createSpeechError(code, message) {
  const error = new Error(message);
  error.code = code;
  return error;
}

module.exports = {
  buildSsml,
  createSpeechService,
  normalizeSpeechInput
};
