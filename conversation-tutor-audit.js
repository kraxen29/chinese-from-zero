"use strict";

const assert = require("node:assert/strict");
const {
  CONVERSATION_SCHEMA,
  createTutorService
} = require("./ai-tutor");

function buildFeedback(overrides) {
  const source = overrides || {};

  return {
    partnerReply: {
      hanzi: "听起来不错！你还想点什么？",
      pinyin: "Tīng qǐlái búcuò! Nǐ hái xiǎng diǎn shénme?",
      translation: "Sounds good! What else would you like to order?"
    },
    evaluation: {
      verdict: source.verdict || "understandable",
      corrected: source.corrected || "我要一盘饺子。",
      explanation: "Use 要 plus the item you would like to order.",
      strength: "Your intended order was clear.",
      retryRequired: source.retryRequired === true,
      retryHint: "Begin with 我要……"
    },
    newWords: [
      {
        hanzi: "一盘",
        pinyin: "yì pán",
        meaning: "one plate of"
      }
    ],
    session: {
      complete: source.complete === true,
      summary: "You ordered food and responded clearly.",
      reviewFocus: "Practise measure words for dishes."
    }
  };
}

function buildInput(overrides) {
  return {
    text: "我要饺子。",
    level: "hsk3",
    attempt: "first",
    turnNumber: 1,
    maxTurns: 5,
    scenario: {
      title: "Order at a Restaurant",
      description: "Order dinner for your group.",
      partnerName: "服务员",
      partnerRole: "Server"
    },
    messages: [
      { role: "partner", text: "您好，请问你们几位？" },
      { role: "learner", text: "我们三位。" },
      { role: "partner", text: "你们想吃点儿什么？" }
    ],
    targetVocabulary: ["饺子", "盘"],
    learnerPreferences: {
      goal: "everyday",
      focusSkill: "speaking",
      interest: "food",
      supportMode: "guided"
    },
    ...(overrides || {})
  };
}

async function runAudit() {
  let ollamaRequest = null;
  const ollamaService = createTutorService({
    env: {
      AI_TUTOR_PROVIDER: "ollama",
      OLLAMA_BASE_URL: "http://127.0.0.1:11434/",
      OLLAMA_MODEL: "qwen2.5:7b"
    },
    fetch: async function (url, options) {
      assert.equal(url, "http://127.0.0.1:11434/api/chat");
      ollamaRequest = JSON.parse(options.body);
      return {
        ok: true,
        async json() {
          return {
            message: { content: JSON.stringify(buildFeedback()) },
            prompt_eval_count: 144,
            eval_count: 91
          };
        }
      };
    }
  });

  const result = await ollamaService.continueConversation(buildInput());
  assert.deepEqual(ollamaRequest.format, CONVERSATION_SCHEMA);
  assert.equal(ollamaRequest.stream, false);
  assert.equal(ollamaRequest.options.temperature, 0.35);
  assert.equal(ollamaRequest.options.num_predict, 360);
  assert.equal(ollamaRequest.think, false);
  assert.equal(ollamaRequest.keep_alive, "10m");
  assert.match(
    ollamaRequest.messages[0].content,
    /application, not you, controls when the session ends/
  );
  const ollamaContext = JSON.parse(ollamaRequest.messages[1].content);
  assert.equal(ollamaContext.hskLevel, "HSK3");
  assert.equal(ollamaContext.latestLearnerReply, "我要饺子。");
  assert.equal(ollamaContext.conversation.length, 3);
  assert.deepEqual(ollamaContext.learnerPreferences, {
    goal: "everyday",
    focusSkill: "speaking",
    interest: "food",
    supportMode: "guided"
  });
  assert.equal(result.turn.evaluation.verdict, "understandable");
  assert.equal(result.turn.session.complete, false);
  assert.deepEqual(result.usage, { inputTokens: 144, outputTokens: 91 });

  const retryService = createTutorService({
    env: {
      AI_TUTOR_PROVIDER: "ollama",
      OLLAMA_MODEL: "qwen2.5:7b"
    },
    fetch: async function () {
      return {
        ok: true,
        async json() {
          return {
            message: {
              content: JSON.stringify(
                buildFeedback({
                  verdict: "needs_revision",
                  retryRequired: true
                })
              )
            }
          };
        }
      };
    }
  });
  const retryResult = await retryService.continueConversation(
    buildInput({ attempt: "retry" })
  );
  assert.equal(retryResult.turn.evaluation.retryRequired, false);

  const finalTurnResult = await retryService.continueConversation(
    buildInput({ turnNumber: 5, attempt: "first" })
  );
  assert.equal(finalTurnResult.turn.session.complete, true);
  assert.equal(finalTurnResult.turn.evaluation.retryRequired, false);

  let qwenUrl = "";
  let qwenAuthorization = "";
  let qwenRequest = null;
  const qwenService = createTutorService({
    env: {
      AI_TUTOR_PROVIDER: "qwen",
      QWEN_BASE_URL:
        "https://workspace.ap-southeast-1.maas.aliyuncs.com/compatible-mode/v1/",
      QWEN_API_KEY: "private-server-key",
      QWEN_MODEL: "qwen-plus"
    },
    fetch: async function (url, options) {
      qwenUrl = url;
      qwenAuthorization = options.headers.Authorization;
      qwenRequest = JSON.parse(options.body);
      return {
        ok: true,
        async json() {
          return {
            choices: [
              { message: { content: JSON.stringify(buildFeedback()) } }
            ],
            usage: { prompt_tokens: 122, completion_tokens: 74 }
          };
        }
      };
    }
  });

  const qwenResult = await qwenService.continueConversation(buildInput());
  assert.equal(
    qwenUrl,
    "https://workspace.ap-southeast-1.maas.aliyuncs.com/compatible-mode/v1/chat/completions"
  );
  assert.equal(qwenAuthorization, "Bearer private-server-key");
  assert.deepEqual(qwenRequest.response_format, { type: "json_object" });
  assert.equal(qwenRequest.temperature, 0.35);
  assert.equal(qwenResult.turn.partnerReply.hanzi, "听起来不错！你还想点什么？");
  assert.deepEqual(qwenResult.usage, {
    inputTokens: 122,
    outputTokens: 74
  });

  console.log(
    "AI conversation audit passed: bounded HSK context, exact Ollama schema, private Qwen credentials, one-retry enforcement, deterministic five-turn completion, personalization, and usage metadata."
  );
}

runAudit().catch(function (error) {
  console.error(error);
  process.exitCode = 1;
});
