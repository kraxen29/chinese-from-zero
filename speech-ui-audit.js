"use strict";

const fs = require("node:fs");
const path = require("node:path");

const audio = fs.readFileSync(
  path.join(__dirname, "public", "audio.js"),
  "utf8"
);

const checks = [
  [
    "speech status loading is shared while a request is active",
    audio.includes("let hostedStatusPromise = null") &&
      audio.includes("if (hostedStatusPromise)")
  ],
  [
    "the initial status check can be retried",
    audio.includes("refreshHostedStatus(true)") &&
      audio.includes("await refreshHostedStatus(!hostedStatus.enabled)")
  ],
  [
    "one audio failure does not permanently disable Azure",
    !/catch \(error\) \{\s*hostedStatus\.enabled = false;\s*announce\(\s*\"Neural voice was unavailable/.test(
      audio
    )
  ],
  [
    "the fallback message distinguishes an Azure request failure",
    audio.includes("Azure neural speech did not respond") &&
      audio.includes("hostedAttemptFailed")
  ]
];

const failures = checks.filter(function (check) {
  return !check[1];
});

if (failures.length) {
  console.error("Speech UI audit failed:");
  failures.forEach(function (failure) {
    console.error("- " + failure[0]);
  });
  process.exitCode = 1;
} else {
  console.log(
    "Speech UI audit passed: startup races recover and Azure failures remain retryable."
  );
}
