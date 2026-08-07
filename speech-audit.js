"use strict";

const assert = require("node:assert/strict");
const {
  buildSsml,
  createSpeechService,
  normalizeSpeechInput
} = require("./speech-service");

const disabled = createSpeechService({
  env: {},
  fetch: async function () {
    throw new Error("Disabled speech must not call a provider");
  }
});

assert.equal(disabled.getStatus().enabled, false);
assert.equal(disabled.getStatus().provider, "browser");

assert.deepEqual(normalizeSpeechInput({ text: " 你好 ", rate: 4 }), {
  text: "你好",
  rate: 1.15
});
assert.throws(
  function () {
    normalizeSpeechInput({ text: "hello" });
  },
  function (error) {
    return error.code === "SPEECH_INVALID_INPUT";
  }
);

const escaped = buildSsml(
  "你<&好",
  0.82,
  "zh-CN-XiaoxiaoNeural"
);
assert.match(escaped, /你&lt;&amp;好/);
assert.match(escaped, /rate="0\.82"/);

let providerCalls = 0;
let receivedRequest = null;
const enabled = createSpeechService({
  env: {
    SPEECH_PROVIDER: "azure",
    AZURE_SPEECH_REGION: "southeastasia",
    AZURE_SPEECH_KEY: "private-test-key",
    AZURE_SPEECH_VOICE: "zh-CN-XiaoxiaoNeural"
  },
  fetch: async function (url, request) {
    providerCalls += 1;
    receivedRequest = { url, request };
    return new Response(Buffer.from("mock-mp3"), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg"
      }
    });
  }
});

async function run() {
  const first = await enabled.synthesize({
    text: "你好",
    rate: 0.82
  });
  const second = await enabled.synthesize({
    text: "你好",
    rate: 0.82
  });

  assert.equal(enabled.getStatus().enabled, true);
  assert.equal(enabled.getStatus().voice, "zh-CN-XiaoxiaoNeural");
  assert.equal(first.cacheHit, false);
  assert.equal(second.cacheHit, true);
  assert.equal(providerCalls, 1);
  assert.equal(
    receivedRequest.url,
    "https://southeastasia.tts.speech.microsoft.com/cognitiveservices/v1"
  );
  assert.equal(
    receivedRequest.request.headers["Ocp-Apim-Subscription-Key"],
    "private-test-key"
  );
  assert.doesNotMatch(
    JSON.stringify(enabled.getStatus()),
    /private-test-key/
  );

  console.log(
    "Speech audit passed: fallback status, input safety, SSML escaping, Azure request isolation, and audio caching verified."
  );
}

run().catch(function (error) {
  console.error(error);
  process.exitCode = 1;
});
