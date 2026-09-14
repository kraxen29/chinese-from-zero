"use strict";

const fs = require("node:fs");

const read = function (file) {
  return fs.readFileSync(file, "utf8");
};

const html = read("public/index.html");
const theme = read("public/signature-theme-v1.css");
const personalizedTheme = read("public/personalized-studio-v1.css");
const scholarCanvas = read("public/scholar-canvas-v1.css");
const clearFlow = read("public/clear-learning-flow-v1.css");
const activityAiCoach = read("public/activity-ai-coach-v1.css");
const professionalInterface = read("public/professional-interface-v1.css");
const premiumHome = read("public/premium-home-v1.css");
const competitiveHome = read("public/competitive-home-refinement-v1.css");
const appScript = read("public/script.js");
const serviceWorker = read("public/sw.js");
const manifest = JSON.parse(read("public/manifest.webmanifest"));
const packageJson = JSON.parse(read("package.json"));
const icon = read("public/assets/app-icon.svg");

const checks = [
  ["release is versioned as 0.96.0", packageJson.version === "0.96.0"],
  [
    "final theme layers load in the intended order",
    /<body[^>]*class="[^"]*\bui-v89\b[^"]*\bui-v90\b[^"]*\bui-v91\b[^"]*\bui-v92\b[^"]*\bui-v93\b[^"]*\bui-v94\b[^"]*\bui-v95\b[^"]*\bui-v96\b/.test(html) &&
      html.includes('href="signature-theme-v1.css?v=0.89.0"') &&
      html.includes('href="personalized-studio-v1.css?v=0.90.0"') &&
      html.includes('href="scholar-canvas-v1.css?v=0.91.0"') &&
      html.includes('href="clear-learning-flow-v1.css?v=0.92.0"') &&
      html.includes('href="activity-ai-coach-v1.css?v=0.93.0"') &&
      html.includes('href="professional-interface-v1.css?v=0.94.0"') &&
      html.includes('href="premium-home-v1.css?v=0.95.0"') &&
      html.includes('href="competitive-home-refinement-v1.css?v=0.96.0"') &&
      html.indexOf("release-hardening-v1.css") <
        html.indexOf("signature-theme-v1.css") &&
      html.indexOf("signature-theme-v1.css") <
        html.indexOf("personalized-studio-v1.css") &&
      html.indexOf("personalized-studio-v1.css") <
        html.indexOf("scholar-canvas-v1.css") &&
      html.indexOf("scholar-canvas-v1.css") <
        html.indexOf("clear-learning-flow-v1.css") &&
      html.indexOf("clear-learning-flow-v1.css") <
        html.indexOf("activity-ai-coach-v1.css") &&
      html.indexOf("activity-ai-coach-v1.css") <
        html.indexOf("professional-interface-v1.css") &&
      html.indexOf("professional-interface-v1.css") <
        html.indexOf("premium-home-v1.css") &&
      html.indexOf("premium-home-v1.css") <
        html.indexOf("competitive-home-refinement-v1.css")
  ],
  [
    "signature color system is explicit",
    theme.includes("--studio-ink: #111827") &&
      theme.includes("--studio-paper: #f8f6f0") &&
      theme.includes("--studio-cinnabar: #c8463a")
  ],
  [
    "core destinations share the theme",
    [
      ".ui-v89 .world-gateway",
      ".ui-v89 .village-welcome",
      ".ui-v89 .jade-path-world",
      ".ui-v89 .gold-lesson",
      ".ui-v89 .skill-gym-heading",
      ".ui-v89 .quiz-session-shell"
    ].every(function (selector) {
      return theme.includes(selector);
    })
  ],
  [
    "desktop navigation sits outside the learning canvas",
    competitiveHome.includes("@media (min-width: 1400px)") &&
      competitiveHome.includes("left: calc(50% - 671px)") &&
      competitiveHome.includes("width: 66px")
  ],
  [
    "phone layouts and motion preferences are supported",
    theme.includes("@media (max-width: 620px)") &&
      theme.includes("@media (prefers-reduced-motion: reduce)") &&
      personalizedTheme.includes("@media (max-width: 620px)") &&
      personalizedTheme.includes("@media (prefers-reduced-motion: reduce)") &&
      scholarCanvas.includes("@media (max-width: 620px)") &&
      scholarCanvas.includes("@media (prefers-reduced-motion: reduce)") &&
      clearFlow.includes("@media (max-width: 620px)") &&
      clearFlow.includes("@media (prefers-reduced-motion: reduce)")
      && activityAiCoach.includes("@media (max-width: 620px)")
      && activityAiCoach.includes("@media (prefers-reduced-motion: reduce)") &&
      professionalInterface.includes("@media (max-width: 620px)") &&
      professionalInterface.includes("@media (prefers-reduced-motion: reduce)") &&
      premiumHome.includes("@media (max-width: 620px)") &&
      premiumHome.includes("@media (prefers-reduced-motion: reduce)") &&
      competitiveHome.includes("@media (max-width: 620px)") &&
      competitiveHome.includes("@media (prefers-reduced-motion: reduce)")
  ],
  [
    "activity-aware AI coaching is available throughout the learning loop",
    html.includes('id="activity-ai-coach"') &&
      html.includes('data-ai-coach-request="hint"') &&
      html.includes('data-ai-coach-request="next_step"') &&
      appScript.includes('fetch("/api/tutor/activity"') &&
      appScript.includes("function buildOfflineActivityCoaching") &&
      appScript.includes("Finish the scored test first") &&
      activityAiCoach.includes(".activity-ai-coach::backdrop")
  ],
  [
    "premium home connects identity, progress, coaching, and momentum",
    premiumHome.includes(".ui-v95 #today-view .village-status-ribbon") &&
      premiumHome.includes(".ui-v95 #today-view .long-guide-bubble") &&
      premiumHome.includes(".ui-v95 #today-view .village-momentum") &&
      premiumHome.includes("grid-template-columns: minmax(0, 1fr) 230px")
  ],
  [
    "competitive refinement makes course position and coaching specific",
    html.includes('id="home-course-position"') &&
      appScript.includes('"Course lessons completed"') &&
      appScript.includes('"Ready for your next session?"') &&
      appScript.includes('" reviews are waiting"') &&
      competitiveHome.includes(".ui-v96 #today-view .home-course-position") &&
      competitiveHome.includes("Momentum is supporting evidence")
  ],
  [
    "professional hierarchy keeps lessons readable and AI secondary",
    html.includes(">Ask AI</button>") &&
      professionalInterface.includes("grid-template-columns: minmax(0, 1fr)") &&
      professionalInterface.includes("position: relative") &&
      professionalInterface.includes("min-height: 132px")
  ],
  [
    "Home and vocabulary practice expose one clear learning flow",
    html.includes('id="unit-home-btn"') &&
      html.includes('id="quiz-home-btn"') &&
      html.includes('id="result-home-btn"') &&
      clearFlow.includes(".ui-v92 .connected-session-dock") &&
      clearFlow.includes(".ui-v92 #today-view .connected-session-panel") &&
      clearFlow.includes(".answer-button.correct-answer::after") &&
      appScript.includes('button.dataset.resultLabel = "Correct answer"') &&
      appScript.includes('progress.guidedUnitProgress[activeUnit.id]') &&
      !appScript.includes("quizState.questions.push({\n      ...question")
  ],
  [
    "scholar canvas fixes the empty column and enriches wide layouts",
    scholarCanvas.includes("grid-template-columns: minmax(0, 1fr) !important") &&
      scholarCanvas.includes("position: sticky") &&
      scholarCanvas.includes("scholar-route-drift") &&
      scholarCanvas.includes("@media (min-width: 1700px)") &&
      scholarCanvas.includes("left: calc(50% + 762px)")
  ],
  [
    "visual mood follows learner evidence and local daypart",
    appScript.includes("function syncStudioPersonalization") &&
    appScript.includes("document.body.dataset.studioDaypart") &&
      appScript.includes("document.body.dataset.studioFocus") &&
      appScript.includes("document.body.dataset.studioAvatar") &&
      appScript.includes("renderToday();\n  renderPracticeRecommendation();") &&
      personalizedTheme.includes('[data-studio-focus="listening"]') &&
      personalizedTheme.includes('[data-studio-focus="grammar"]') &&
      personalizedTheme.includes('[data-studio-focus="speaking"]') &&
      personalizedTheme.includes('[data-studio-focus="characters"]')
  ],
  [
    "personal coach and purposeful feedback motion are present",
    html.includes('id="jade-dragon-label"') &&
      html.includes('id="long-dragon-portrait"') &&
      personalizedTheme.includes(".ui-v90 .long-guide-bubble") &&
      personalizedTheme.includes("@keyframes studio-coach-breathe") &&
      personalizedTheme.includes("@keyframes studio-answer-correct") &&
      personalizedTheme.includes("@keyframes studio-answer-repair")
  ],
  [
    "installed app chrome matches the signature palette",
    manifest.theme_color === "#111827" &&
      manifest.background_color === "#f8f6f0" &&
      icon.includes("#111827") &&
      icon.includes("#c8463a")
  ],
  [
    "offline shell includes the current themes and application script",
    serviceWorker.includes('const CACHE_VERSION = "cfz-shell-v96-0"') &&
      serviceWorker.includes('"/signature-theme-v1.css?v=0.89.0"') &&
      serviceWorker.includes('"/personalized-studio-v1.css?v=0.90.0"') &&
      serviceWorker.includes('"/scholar-canvas-v1.css?v=0.91.0"') &&
      serviceWorker.includes('"/clear-learning-flow-v1.css?v=0.92.0"') &&
      serviceWorker.includes('"/activity-ai-coach-v1.css?v=0.93.0"') &&
      serviceWorker.includes('"/professional-interface-v1.css?v=0.94.0"') &&
      serviceWorker.includes('"/premium-home-v1.css?v=0.95.0"') &&
      serviceWorker.includes('"/competitive-home-refinement-v1.css?v=0.96.0"') &&
      serviceWorker.includes('"/script.js?v=0.96.0"')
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
  console.log("Signature-theme audit passed.");
}
