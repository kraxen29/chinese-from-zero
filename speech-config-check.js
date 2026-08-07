"use strict";

const fs = require("node:fs");
const path = require("node:path");

const environmentPath = path.join(__dirname, ".env");

if (fs.existsSync(environmentPath) && typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile(environmentPath);
  } catch (error) {
    console.error("Speech configuration check could not read .env.");
    process.exitCode = 1;
    return;
  }
}

const provider = String(process.env.SPEECH_PROVIDER || "disabled")
  .trim()
  .toLowerCase();
const region = String(process.env.AZURE_SPEECH_REGION || "").trim();
const key = String(process.env.AZURE_SPEECH_KEY || "").trim();
const voice = String(
  process.env.AZURE_SPEECH_VOICE || "zh-CN-XiaoxiaoNeural"
).trim();
const issues = [];

if (
  !fs.existsSync(environmentPath) &&
  provider !== "azure" &&
  !region &&
  !key
) {
  issues.push(
    "No speech environment was found. Locally, copy the variable names from .env.example into .env."
  );
}

if (provider !== "azure") {
  issues.push("Set SPEECH_PROVIDER=azure.");
}

if (!/^[a-z0-9-]{2,40}$/i.test(region)) {
  issues.push(
    "Set AZURE_SPEECH_REGION to the exact region identifier shown by Azure."
  );
}

if (
  key.length < 16 ||
  /^(?:replace|example|your|test|changeme)/i.test(key)
) {
  issues.push(
    "Set AZURE_SPEECH_KEY to a real Speech resource key. Never commit or share it."
  );
}

if (!/^zh-(?:CN|TW)-[A-Za-z0-9]+Neural$/.test(voice)) {
  issues.push(
    "Set AZURE_SPEECH_VOICE to a supported Mandarin neural voice."
  );
}

console.log("Azure Mandarin speech configuration");
console.log("-----------------------------------");
console.log(
  "Configuration source: " +
    (fs.existsSync(environmentPath) ? "local .env" : "process environment")
);
console.log("Provider: " + (provider === "azure" ? "azure" : "not enabled"));
console.log("Region: " + (region ? "provided" : "missing"));
console.log("Subscription key: " + (key ? "provided (value hidden)" : "missing"));
console.log("Voice: " + (voice ? "provided" : "missing"));

if (issues.length) {
  console.error("\nNot ready:");
  issues.forEach(function (issue, index) {
    console.error(index + 1 + ". " + issue);
  });
  console.error("\nSee SPEECH_SETUP.md for the safe setup steps.");
  process.exitCode = 1;
} else {
  console.log("\nReady. Restart npm start, then open /api/speech/status.");
}
