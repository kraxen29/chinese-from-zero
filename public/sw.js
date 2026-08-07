"use strict";

const CACHE_VERSION = "cfz-shell-v75-0";
const SHELL_FILES = [
  "/",
  "/index.html",
  "/style.css?v=0.66.0",
  "/adaptive-learning.css?v=0.65.0",
  "/visual-polish.css?v=0.65.1",
  "/motion-v2.css?v=0.65.2",
  "/lesson-experience-v2.css?v=0.65.3",
  "/speech-audio-v2.css?v=0.74.1",
  "/personalization-v3.css?v=0.67.0",
  "/world-experience-v2.css?v=0.74.1",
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
  "/script.js?v=0.75.0",
  "/manifest.webmanifest",
  "/assets/app-icon.svg"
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
