"use strict";

const assert = require("assert");
const {
  buildPronunciationHeader,
  createPronunciationService,
  normalizeAssessmentInput
} = require("./pronunciation-service");

function createWaveBase64(sampleCount) {
  const samples = Math.max(800, sampleCount || 1600);
  const buffer = Buffer.alloc(44 + samples * 2);
  buffer.write("RIFF", 0, "ascii");
  buffer.writeUInt32LE(buffer.length - 8, 4);
  buffer.write("WAVE", 8, "ascii");
  buffer.write("fmt ", 12, "ascii");
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(16000, 24);
  buffer.writeUInt32LE(32000, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36, "ascii");
  buffer.writeUInt32LE(samples * 2, 40);
  return buffer.toString("base64");
}

async function run() {
  const calls = [];
  const service = createPronunciationService({
    env: {
      SPEECH_PROVIDER: "azure",
      AZURE_SPEECH_REGION: "eastus",
      AZURE_SPEECH_KEY: "server-only-test-key"
    },
    fetch: async function (url, options) {
      calls.push({ url, options });
      return {
        ok: true,
        status: 200,
        async text() {
          return JSON.stringify({
            RecognitionStatus: "Success",
            DisplayText: "你好。",
            NBest: [
              {
                Display: "你好。",
                AccuracyScore: 82,
                FluencyScore: 74,
                CompletenessScore: 100,
                PronScore: 80,
                Words: [
                  {
                    Word: "你好",
                    AccuracyScore: 82,
                    ErrorType: "None",
                    Phonemes: [
                      {
                        Phoneme: "n",
                        AccuracyScore: 78
                      }
                    ]
                  }
                ]
              }
            ]
          });
        }
      };
    }
  });

  assert.equal(service.getStatus().enabled, true);
  assert.equal(service.getStatus().storesAudio, false);

  const result = await service.assess({
    text: "你好",
    audio: createWaveBase64()
  });

  assert.equal(calls.length, 1);
  assert.match(calls[0].url, /eastus\.stt\.speech\.microsoft\.com/);
  assert.equal(
    calls[0].options.headers["Ocp-Apim-Subscription-Key"],
    "server-only-test-key"
  );
  assert.equal(
    calls[0].options.headers["Content-Type"],
    "audio/wav; codecs=audio/pcm; samplerate=16000"
  );
  assert.equal(result.scores.overall, 80);
  assert.equal(result.words[0].word, "你好");
  assert.equal(result.audioStored, false);

  const header = JSON.parse(
    Buffer.from(buildPronunciationHeader("你好"), "base64").toString("utf8")
  );
  assert.equal(header.ReferenceText, "你好");
  assert.equal(header.GradingSystem, "HundredMark");
  assert.equal(header.Granularity, "Phoneme");
  assert.equal(header.Dimension, "Comprehensive");

  assert.throws(
    function () {
      normalizeAssessmentInput({
        text: "你好",
        audio: Buffer.from("not-wave").toString("base64")
      });
    },
    /recording/i
  );

  const disabled = createPronunciationService({
    env: { SPEECH_PROVIDER: "disabled" },
    fetch: async function () {
      throw new Error("Disabled assessment must not call Azure");
    }
  });
  await assert.rejects(
    disabled.assess({
      text: "你好",
      audio: createWaveBase64()
    }),
    function (error) {
      return error.code === "PRONUNCIATION_DISABLED";
    }
  );

  console.log(
    "Pronunciation audit passed: PCM validation, server-only credentials, Azure request shape, score normalization, word feedback, and disabled fallback verified."
  );
}

run().catch(function (error) {
  console.error(error);
  process.exitCode = 1;
});
