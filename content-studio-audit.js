"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createContentStudio, enforceDraftBoundary } = require("./content-studio");
const { enrichCurriculum } = require("./lesson-engine");

const projectFolder = __dirname;
const sourceCurriculum = JSON.parse(
  fs.readFileSync(path.join(projectFolder, "data", "hsk3.json"), "utf8")
);
const curriculum = enrichCurriculum("hsk3", sourceCurriculum);
const studio = createContentStudio({
  units: curriculum.units,
  env: {}
});
const units = studio.listUnits();

assert.deepEqual(
  units.map(function (unit) {
    return unit.id;
  }),
  ["hsk3-unit-07", "hsk3-unit-08", "hsk3-unit-09", "hsk3-unit-10"],
  "The pilot must stay limited to HSK 3 Units 7–10."
);
assert.equal(studio.getStatus().localOnly, true);
assert.equal(studio.getStatus().productionAvailable, false);
assert.equal(studio.getStatus().ai.enabled, false);

units.forEach(function (unitSummary) {
  const workspace = studio.getUnitWorkspace(unitSummary.id, "template");
  const draft = workspace.draft;

  assert.equal(draft.reviewStatus, "generated-draft");
  assert.equal(draft.lesson.reviewStatus, "generated-draft");
  assert.equal(workspace.audit.releaseReady, false);
  assert.equal(
    workspace.audit.checks.find(function (check) {
      return check.id === "lesson-structure";
    }).passed,
    true,
    unitSummary.id + " must begin with a structurally complete lesson."
  );

  workspace.unit.words.forEach(function (word) {
    draft.words[word.id] = {
      meaning: word.meaning,
      collocation: word.hanzi + "的常用搭配",
      usageNote: "Explain when a learner would naturally use " + word.hanzi + ".",
      register: "Neutral everyday Mandarin.",
      confusedWith: "Contrast this word with one nearby expression.",
      example: {
        hanzi: "请在真实情境中练习“" + word.hanzi + "”。",
        pinyin: "Teacher-reviewed pinyin is required.",
        meaning: "Practise this word in the unit's real-life situation."
      }
    };
  });
  draft.lesson.checkpoint.contrast +=
    " Coverage evidence: " +
    workspace.unit.words
      .map(function (word) {
        return word.hanzi;
      })
      .join(" ");

  const audit = studio.auditDraft(unitSummary.id, draft);
  assert.equal(audit.valid, true, unitSummary.id + " should accept a complete draft.");
  assert.equal(audit.score, 95);
  assert.equal(audit.releaseReady, false);

  const bounded = enforceDraftBoundary(
    {
      ...draft,
      reviewStatus: "teacher-verified",
      lesson: {
        ...draft.lesson,
        generatedBy: "teacher",
        reviewStatus: "teacher-verified"
      }
    },
    curriculum.units.find(function (candidate) {
      return candidate.id === unitSummary.id;
    })
  );
  assert.equal(bounded.reviewStatus, "generated-draft");
  assert.equal(bounded.lesson.reviewStatus, "generated-draft");
  assert.equal(bounded.lesson.generatedBy, "content-studio-draft");
});

const serverSource = fs.readFileSync(
  path.join(projectFolder, "server.js"),
  "utf8"
);
const studioHtml = fs.readFileSync(
  path.join(projectFolder, "studio", "index.html"),
  "utf8"
);
const studioScript = fs.readFileSync(
  path.join(projectFolder, "studio", "content-studio.js"),
  "utf8"
);
const ignoreSource = fs.readFileSync(
  path.join(projectFolder, ".gitignore"),
  "utf8"
);

[
  'process.env.NODE_ENV === "production"',
  "request.socket.remoteAddress",
  '"/api/content-studio/status"',
  '"/api/content-studio/units"',
  '"/content-studio"'
].forEach(function (expectedText) {
  assert.ok(
    serverSource.includes(expectedText),
    "server.js is missing the Content Studio safeguard or route: " + expectedText
  );
});
[
  'id="unit-list"',
  'id="draft-editor"',
  'id="validate-button"',
  'id="save-button"',
  'id="audit-score"'
].forEach(function (expectedText) {
  assert.ok(
    studioHtml.includes(expectedText),
    "The Content Studio interface is missing " + expectedText
  );
});
[
  "/api/content-studio/status",
  "/api/content-studio/units/",
  "/validate",
  "/draft",
  "/generate"
].forEach(function (expectedText) {
  assert.ok(
    studioScript.includes(expectedText),
    "The Content Studio client is missing " + expectedText
  );
});
assert.ok(
  ignoreSource.includes("content-drafts/*.json"),
  "Saved Content Studio drafts must remain outside version control."
);

async function verifyLiveModelDetection() {
  const configuredEnvironment = {
    CONTENT_AI_PROVIDER: "ollama",
    CONTENT_OLLAMA_MODEL: "qwen2.5:3b",
    OLLAMA_BASE_URL: "http://127.0.0.1:11434"
  };
  const readyStudio = createContentStudio({
    units: curriculum.units,
    env: configuredEnvironment,
    fetch: async function () {
      return {
        ok: true,
        json: async function () {
          return { models: [{ name: "qwen2.5:3b" }] };
        }
      };
    }
  });
  const missingStudio = createContentStudio({
    units: curriculum.units,
    env: configuredEnvironment,
    fetch: async function () {
      return {
        ok: true,
        json: async function () {
          return { models: [{ name: "llama2:latest" }] };
        }
      };
    }
  });
  const readyStatus = await readyStudio.getLiveStatus();
  const missingStatus = await missingStudio.getLiveStatus();

  assert.equal(readyStatus.ai.enabled, true);
  assert.equal(readyStatus.ai.installed, true);
  assert.equal(missingStatus.ai.enabled, false);
  assert.equal(missingStatus.ai.installed, false);
}

verifyLiveModelDetection()
  .then(function () {
    console.log(
      "Content Studio audit passed: 4 local-only units, seven-stage templates, " +
        "95-point draft validation, live Ollama model detection, teacher-review boundary, routes, UI, and ignored drafts."
    );
  })
  .catch(function (error) {
    console.error(error);
    process.exitCode = 1;
  });
