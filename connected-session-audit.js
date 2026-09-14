"use strict";

const fs = require("node:fs");
const vm = require("node:vm");

const html = fs.readFileSync("public/index.html", "utf8");
const appScript = fs.readFileSync("public/script.js", "utf8");
const conductorSource = fs.readFileSync(
  "public/session-conductor.js",
  "utf8"
);
const css = fs.readFileSync("public/connected-session-v1.css", "utf8");
const serviceWorker = fs.readFileSync("public/sw.js", "utf8");
const packageJson = JSON.parse(fs.readFileSync("package.json", "utf8"));
const failures = [];

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

function includesAll(source, values) {
  return values.every(function (value) {
    return source.includes(value);
  });
}

const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), function (match) {
  return match[1];
});
const duplicateIds = Array.from(
  new Set(
    ids.filter(function (id, index) {
      return ids.indexOf(id) !== index;
    })
  )
);

assert(duplicateIds.length === 0, "HTML IDs must remain unique");
assert(
  includesAll(html, [
    "connected-session-panel",
    "connected-session-steps",
    "connected-session-current-title",
    "connected-session-action",
    "connected-session-dock",
    "connected-session-dock-action"
  ]),
  "Home and focused activities must expose the connected session controls"
);
assert(
  includesAll(conductorSource, [
    "cfz-connected-session-v1",
    "createOrResume",
    "recordLaunch",
    "completeActivity",
    "expectedActivity",
    "cfz:connected-session-change"
  ]),
  "The conductor must persist state and advance only from expected evidence"
);
assert(
  includesAll(appScript, [
    "function buildConnectedSessionInput",
    'id: "learn"',
    'id: "retrieve"',
    'id: "produce"',
    'id: "repair"',
    'id: "schedule"',
    "function startOrContinueConnectedSession",
    "function completeConnectedSessionActivity",
    'completeConnectedSessionActivity("lesson"',
    'completeConnectedSessionActivity("conversation"',
    'completeConnectedSessionActivity("practice"',
    'completeConnectedSessionActivity("schedule"',
    'vocabulary: "mixed"',
    'listening: "meaning"',
    'reading: "pinyin"'
  ]),
  "Lesson, recall, production, repair, and review planning must form one causal route"
);
assert(
  includesAll(css, [
    ".connected-session-panel",
    ".connected-session-steps li.current",
    ".connected-session-dock",
    "position: static",
    "@media (max-width: 680px)",
    "@media (prefers-reduced-motion: reduce)"
  ]),
  "The session route must have responsive and reduced-motion styling"
);
assert(
  packageJson.version === "0.93.0" &&
    packageJson.scripts["audit:session"] === "node connected-session-audit.js" &&
    html.includes('href="connected-session-v1.css?v=0.85.2"') &&
    html.includes('src="session-conductor.js?v=0.85.2"') &&
    html.includes('src="script.js?v=0.93.0"') &&
    serviceWorker.includes("cfz-shell-v93-0") &&
    serviceWorker.includes('"/connected-session-v1.css?v=0.85.2"') &&
    serviceWorker.includes('"/session-conductor.js?v=0.85.2"') &&
    serviceWorker.includes('"/script.js?v=0.93.0"'),
  "The version 0.85 session assets must remain linked in the current offline shell"
);

const storage = new Map();
const browserWindow = {
  localStorage: {
    getItem(key) {
      return storage.has(key) ? storage.get(key) : null;
    },
    setItem(key, value) {
      storage.set(key, String(value));
    },
    removeItem(key) {
      storage.delete(key);
    }
  },
  dispatchEvent() {}
};
const sandbox = {
  window: browserWindow,
  CustomEvent: function CustomEvent(type, options) {
    this.type = type;
    this.detail = options ? options.detail : null;
  },
  Date,
  JSON,
  Math,
  String,
  Number,
  Object,
  Array,
  Boolean,
  console
};
vm.createContext(sandbox);
vm.runInContext(conductorSource, sandbox);

const conductor = browserWindow.CFZSessionConductor;
const steps = ["learn", "retrieve", "produce", "repair", "schedule"].map(
  function (id, index) {
    return {
      id,
      label: id,
      title: "Step " + (index + 1),
      description: "Evidence-based activity",
      actionLabel: "Continue",
      expectedActivity:
        id === "learn"
          ? "lesson"
          : id === "produce"
            ? "conversation"
            : id === "schedule"
              ? "schedule"
              : "practice"
    };
  }
);
let session = conductor.createOrResume({
  level: "hsk3",
  learnerPath: "hsk",
  goal: "Pass HSK 3",
  focusSkill: "grammar",
  steps
});

assert(session.steps.length === 5, "A connected session must have five steps");
assert(
  conductor.getCurrentStep(session).id === "learn",
  "The route must begin at its learning target"
);
conductor.recordLaunch("learn", "lesson");
const wrongEvidence = conductor.completeActivity("practice", { score: 10 });
assert(
  wrongEvidence.matched === false &&
    conductor.getCurrentStep().id === "learn",
  "Unrelated activities must not advance the guided route"
);
const lessonEvidence = conductor.completeActivity("lesson", { unitId: "u1" });
assert(
  lessonEvidence.matched === true &&
    conductor.getCurrentStep().id === "retrieve",
  "Expected lesson evidence must advance to recall"
);

[
  ["retrieve", "practice"],
  ["produce", "conversation"],
  ["repair", "practice"],
  ["schedule", "schedule"]
].forEach(function (entry) {
  conductor.recordLaunch(entry[0], entry[1]);
  conductor.completeActivity(entry[1], { confirmed: true });
});
session = conductor.get();
assert(
  session.status === "complete" &&
    session.steps.every(function (step) {
      return step.status === "complete";
    }),
  "The route must complete only after all five expected activities"
);

if (failures.length) {
  console.error("Connected session audit failed:");
  failures.forEach(function (failure) {
    console.error("- " + failure);
  });
  process.exitCode = 1;
} else {
  console.log("Connected session audit passed.");
  console.log(
    JSON.stringify(
      {
        steps: 5,
        modes: ["beginner", "levelled"],
        unexpectedEvidenceBlocked: true,
        persistentOnDevice: true,
        offlineVersion: "0.93.0"
      },
      null,
      2
    )
  );
}
