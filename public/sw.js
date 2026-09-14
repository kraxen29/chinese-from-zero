"use strict";

const CACHE_VERSION = "cfz-shell-v96-0";
const SHELL_FILES = [
  "/",
  "/index.html",
  "/style.css?v=0.87.1",
  "/adaptive-learning.css?v=0.65.0",
  "/visual-polish.css?v=0.65.1",
  "/motion-v2.css?v=0.65.2",
  "/lesson-experience-v2.css?v=0.65.3",
  "/speech-audio-v2.css?v=0.74.1",
  "/personalization-v3.css?v=0.67.0",
  "/world-experience-v2.css?v=0.74.1",
  "/onboarding-v4.css?v=0.77.0",
  "/foundation-experience-v3.css?v=0.79.0",
  "/gold-unit-one-v2.css?v=0.80.0",
  "/gold-unit-two-v2.css?v=0.81.0",
  "/gold-unit-three-v2.css?v=0.82.0",
  "/gold-unit-four-v2.css?v=0.83.0",
  "/natural-journey-v1.css?v=0.84.0",
  "/connected-session-v1.css?v=0.85.2",
  "/release-hardening-v1.css?v=0.87.2",
  "/signature-theme-v1.css?v=0.89.0",
  "/personalized-studio-v1.css?v=0.90.0",
  "/scholar-canvas-v1.css?v=0.91.0",
  "/clear-learning-flow-v1.css?v=0.92.0",
  "/activity-ai-coach-v1.css?v=0.93.0",
  "/professional-interface-v1.css?v=0.94.0",
  "/premium-home-v1.css?v=0.95.0",
  "/competitive-home-refinement-v1.css?v=0.96.0",
  "/adaptive-variety-v1.css?v=0.75.0",
  "/language-tools.js?v=0.65.0",
  "/mastery-engine.js?v=0.65.0",
  "/analytics.js?v=0.65.0",
  "/learner-model.js?v=0.65.0",
  "/learner-profile-store.js?v=0.65.0",
  "/audio.js?v=0.74.1",
  "/motion.js?v=0.65.2",
  "/progress-migration.js?v=0.73.0",
  "/adaptive-variety.js?v=0.75.0",
  "/session-conductor.js?v=0.85.2",
  "/practice-selection.js?v=0.88.0",
  "/script.js?v=0.96.0",
  "/manifest.webmanifest",
  "/assets/app-icon.svg",
  "/assets/jade-dragon-journey-hero.jpg",
  "/assets/remake/jade-village-immersive.jpg",
  "/assets/remake/jade-village-route.jpg",
  "/assets/remake/lesson-celebration.jpg",
  "/assets/remake/long-dragon-coach.jpg",
  "/assets/remake/profile-awakening.jpg"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) {
      return cache.addAll(SHELL_FILES);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (key) {
            return key.startsWith("cfz-") && key !== CACHE_VERSION;
          })
          .map(function (key) {
            return caches.delete(key);
          })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  const request = event.request;
  const url = new URL(request.url);
  const cacheableLearningApi =
    /^\/api\/(?:hsk[1-6](?:\/|$)|grammar(?:\/|$)|conversations(?:\/|$)|foundations(?:\/|$))/u.test(
      url.pathname
    );

  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    (url.pathname.startsWith("/api/") && !cacheableLearningApi)
  ) {
    return;
  }

  event.respondWith(
    fetch(request)
      .then(function (response) {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_VERSION).then(function (cache) {
            cache.put(request, copy);
          });
        }
        return response;
      })
      .catch(function () {
        return caches.match(request).then(function (cached) {
          if (cached) {
            return cached;
          }

          return request.mode === "navigate"
            ? caches.match("/")
            : Response.error();
        });
      })
  );
});
