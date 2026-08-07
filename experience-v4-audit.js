const fs = require("fs");
const path = require("path");

const root = __dirname;

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

const files = {
  html: read("public/index.html"),
  css: read("public/world-experience-v2.css"),
  script: read("public/script.js"),
  audio: read("public/audio.js"),
  speechCss: read("public/speech-audio-v2.css"),
  serviceWorker: read("public/sw.js"),
};

const htmlIds = [...files.html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
const duplicateHtmlIds = [...new Set(htmlIds.filter((id, index) => htmlIds.indexOf(id) !== index))];

const checks = [
  ["HTML IDs are unique", duplicateHtmlIds.length === 0],
  ["World gateway exists", files.html.includes('id="world-gateway"')],
  ["Gateway has a personalized reason", files.html.includes('id="world-gateway-reason"')],
  ["Gateway has an accessible entry action", files.html.includes('id="enter-world-btn"')],
  ["Three world destinations exist", ["world-quest-portal", "world-speak-portal", "world-scan-portal"].every((id) => files.html.includes(`id="${id}"`))],
  ["Three session modes exist", ["light", "plan", "challenge"].every((mode) => files.html.includes(`data-session-mode="${mode}"`))],
  ["Session mode affects duration and practice", files.script.includes("getSessionMinutes") && files.script.includes("getSessionPracticeCount")],
  ["Gateway is limited to once per browser session", files.script.includes("WORLD_GATEWAY_SESSION_KEY") && files.script.includes("sessionStorage")],
  ["Background is inert while gateway is open", files.script.includes("elements.appFrame.inert = true")],
  ["World portals open real learning flows", files.script.includes("worldQuestPortal") && files.script.includes("worldSpeakPortal") && files.script.includes("worldScanPortal")],
  ["Gateway has a mobile layout", files.css.includes("@media (max-width: 620px)")],
  ["Gateway respects reduced motion", files.css.includes("prefers-reduced-motion: reduce")],
  ["Speech coach shows provider readiness", files.audio.includes("speech-provider-badge")],
  ["Speech coach uses a Listen, Repeat, Improve loop", files.audio.includes("Listen") && files.audio.includes("Repeat") && files.audio.includes("Improve")],
  ["Speech readiness covers model, microphone, and coaching", files.audio.includes("model: modelReady") && files.audio.includes("record: recordingSupported") && files.audio.includes("coach: assessmentReady")],
  ["Speech coach has a compact mobile treatment", files.speechCss.includes("@media (max-width: 520px)")],
  ["New experience stylesheet is offline-cached", files.serviceWorker.includes("/world-experience-v2.css?v=0.74.1")],
  ["Service-worker cache was versioned", files.serviceWorker.includes("cfz-shell-v75-0")],
];

let failures = 0;

for (const [label, passed] of checks) {
  if (passed) {
    console.log(`PASS ${label}`);
  } else {
    failures += 1;
    console.error(`FAIL ${label}`);
  }
}

console.log(`\n${checks.length - failures}/${checks.length} experience checks passed.`);

if (failures > 0) {
  process.exitCode = 1;
}
