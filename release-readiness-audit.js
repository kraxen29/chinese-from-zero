"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const read = function (file) {
  return fs.readFileSync(path.join(root, file), "utf8");
};

const html = read("public/index.html");
const script = read("public/script.js");
const styles = read("public/release-hardening-v1.css");
const signatureTheme = read("public/signature-theme-v1.css");
const personalizedTheme = read("public/personalized-studio-v1.css");
const scholarCanvas = read("public/scholar-canvas-v1.css");
const clearFlow = read("public/clear-learning-flow-v1.css");
const activityAiCoach = read("public/activity-ai-coach-v1.css");
const professionalInterface = read("public/professional-interface-v1.css");
const premiumHome = read("public/premium-home-v1.css");
const competitiveHome = read("public/competitive-home-refinement-v1.css");
const serviceWorker = read("public/sw.js");
const packageJson = JSON.parse(read("package.json"));
const visualAssets = [
  "assets/jade-dragon-journey-hero.jpg",
  "assets/remake/jade-village-immersive.jpg",
  "assets/remake/jade-village-route.jpg",
  "assets/remake/lesson-celebration.jpg",
  "assets/remake/long-dragon-coach.jpg",
  "assets/remake/profile-awakening.jpg"
];

const checks = [
  ["package version is 0.96.0", packageJson.version === "0.96.0"],
  [
    "release polish loads after feature styles",
    html.includes('href="release-hardening-v1.css?v=0.87.2"') &&
      html.indexOf("connected-session-v1.css") <
        html.indexOf("release-hardening-v1.css")
  ],
  [
    "signature theme loads after release polish",
    html.includes('href="signature-theme-v1.css?v=0.89.0"') &&
      html.indexOf("release-hardening-v1.css") <
        html.indexOf("signature-theme-v1.css")
  ],
  [
    "personalized studio layer loads after the signature theme",
    html.includes('href="personalized-studio-v1.css?v=0.90.0"') &&
      html.indexOf("signature-theme-v1.css") <
        html.indexOf("personalized-studio-v1.css")
  ],
  [
    "scholar canvas loads after the personalized studio layer",
    html.includes('href="scholar-canvas-v1.css?v=0.91.0"') &&
      html.indexOf("personalized-studio-v1.css") <
        html.indexOf("scholar-canvas-v1.css")
  ],
  [
    "clear learning flow loads after the scholar canvas",
    html.includes('href="clear-learning-flow-v1.css?v=0.92.0"') &&
      html.indexOf("scholar-canvas-v1.css") <
        html.indexOf("clear-learning-flow-v1.css")
  ],
  [
    "activity AI coach loads after the clear learning flow",
    html.includes('href="activity-ai-coach-v1.css?v=0.93.0"') &&
      html.indexOf("clear-learning-flow-v1.css") <
        html.indexOf("activity-ai-coach-v1.css")
  ],
  [
    "professional interface loads after the activity coach",
    html.includes('href="professional-interface-v1.css?v=0.94.0"') &&
      html.indexOf("activity-ai-coach-v1.css") <
        html.indexOf("professional-interface-v1.css")
  ],
  [
    "premium home loads after the professional interface",
    html.includes('href="premium-home-v1.css?v=0.95.0"') &&
      html.indexOf("professional-interface-v1.css") <
        html.indexOf("premium-home-v1.css")
  ],
  [
    "competitive home refinement loads last",
    html.includes('href="competitive-home-refinement-v1.css?v=0.96.0"') &&
      html.indexOf("premium-home-v1.css") <
        html.indexOf("competitive-home-refinement-v1.css")
  ],
  [
    "current application script is cache-busted",
    html.includes('src="script.js?v=0.96.0"') &&
      serviceWorker.includes('"/script.js?v=0.96.0"')
  ],
  [
    "offline shell is advanced and includes all final style layers",
    serviceWorker.includes('const CACHE_VERSION = "cfz-shell-v96-0"') &&
      serviceWorker.includes('"/release-hardening-v1.css?v=0.87.2"') &&
      serviceWorker.includes('"/signature-theme-v1.css?v=0.89.0"') &&
      serviceWorker.includes('"/personalized-studio-v1.css?v=0.90.0"') &&
      serviceWorker.includes('"/scholar-canvas-v1.css?v=0.91.0"') &&
      serviceWorker.includes('"/clear-learning-flow-v1.css?v=0.92.0"') &&
      serviceWorker.includes('"/activity-ai-coach-v1.css?v=0.93.0"') &&
      serviceWorker.includes('"/professional-interface-v1.css?v=0.94.0"') &&
      serviceWorker.includes('"/premium-home-v1.css?v=0.95.0"') &&
      serviceWorker.includes('"/competitive-home-refinement-v1.css?v=0.96.0"')
  ],
  [
    "offline shell includes the visual identity assets",
    visualAssets.every(function (asset) {
      return (
        serviceWorker.includes('"/' + asset + '"') &&
        fs.existsSync(path.join(root, "public", asset))
      );
    })
  ],
  [
    "all mobile lesson stages remain visible",
    styles.includes("grid-template-columns: repeat(3, minmax(0, 1fr))") &&
      styles.includes("overflow-x: visible")
  ],
  [
    "wide navigation remains outside the learning canvas",
    competitiveHome.includes("@media (min-width: 1400px)") &&
      competitiveHome.includes("left: calc(50% - 671px)") &&
      scholarCanvas.includes("left: calc(50% + 762px)")
  ],
  [
    "motion remains accessible",
    styles.includes("@media (prefers-reduced-motion: reduce)") &&
      signatureTheme.includes("@media (prefers-reduced-motion: reduce)") &&
      personalizedTheme.includes("@media (prefers-reduced-motion: reduce)") &&
      scholarCanvas.includes("@media (prefers-reduced-motion: reduce)") &&
      clearFlow.includes("@media (prefers-reduced-motion: reduce)")
      && activityAiCoach.includes("@media (prefers-reduced-motion: reduce)") &&
      professionalInterface.includes("@media (prefers-reduced-motion: reduce)") &&
      premiumHome.includes("@media (prefers-reduced-motion: reduce)") &&
      competitiveHome.includes("@media (prefers-reduced-motion: reduce)")
  ]
];

let failures = 0;

checks.forEach(function ([label, passed]) {
  console.log((passed ? "PASS" : "FAIL") + " - " + label);
  if (!passed) {
    failures += 1;
  }
});

if (failures) {
  process.exitCode = 1;
} else {
  console.log("Release-readiness audit passed.");
}
