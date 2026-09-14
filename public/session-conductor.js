"use strict";

(function attachSessionConductor(global) {
  const STORAGE_KEY = "cfz-connected-session-v1";
  const SCHEMA_VERSION = 1;

  function todayKey() {
    const now = new Date();
    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")
    ].join("-");
  }

  function clone(value) {
    return value ? JSON.parse(JSON.stringify(value)) : null;
  }

  function read() {
    try {
      const parsed = JSON.parse(global.localStorage.getItem(STORAGE_KEY));

      if (
        !parsed ||
        parsed.schemaVersion !== SCHEMA_VERSION ||
        !Array.isArray(parsed.steps) ||
        parsed.steps.length !== 5
      ) {
        return null;
      }

      return parsed;
    } catch (error) {
      return null;
    }
  }

  function notify(state) {
    if (typeof global.dispatchEvent !== "function") {
      return;
    }

    global.dispatchEvent(
      new CustomEvent("cfz:connected-session-change", {
        detail: clone(state)
      })
    );
  }

  function write(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      // The session can still run for this page view when storage is blocked.
    }

    notify(state);
    return clone(state);
  }

  function normalizeSteps(steps) {
    return steps.slice(0, 5).map(function (step, index) {
      return {
        id: String(step.id || "step-" + (index + 1)),
        label: String(step.label || "Step " + (index + 1)),
        title: String(step.title || "Continue your learning route"),
        description: String(step.description || ""),
        actionLabel: String(step.actionLabel || "Continue"),
        expectedActivity: String(step.expectedActivity || "practice"),
        status: index === 0 ? "current" : "pending",
        launchedAt: null,
        completedAt: null,
        evidence: null
      };
    });
  }

  function createOrResume(input) {
    const existing = read();
    const day = todayKey();
    const level = String(input.level || "hsk1");
    const learnerPath = String(input.learnerPath || "hsk");

    if (
      existing &&
      existing.day === day &&
      existing.level === level &&
      existing.learnerPath === learnerPath
    ) {
      return clone(existing);
    }

    const state = {
      schemaVersion: SCHEMA_VERSION,
      id: "session-" + day + "-" + level + "-" + learnerPath,
      day,
      level,
      learnerPath,
      mode: learnerPath === "beginner" ? "beginner" : "levelled",
      goal: String(input.goal || "Build usable Chinese"),
      focusSkill: String(input.focusSkill || "vocabulary"),
      sourceLabel: String(input.sourceLabel || "CURRENT LEARNING EVIDENCE"),
      reason: String(input.reason || "Your current evidence shaped this route."),
      minutes: Math.max(5, Number(input.minutes) || 10),
      status: "active",
      currentIndex: 0,
      startedAt: null,
      completedAt: null,
      steps: normalizeSteps(input.steps || [])
    };

    return write(state);
  }

  function get() {
    return clone(read());
  }

  function getCurrentStep(state) {
    const currentState = state || read();

    if (!currentState || currentState.status === "complete") {
      return null;
    }

    return clone(currentState.steps[currentState.currentIndex] || null);
  }

  function recordLaunch(stepId, expectedActivity) {
    const state = read();

    if (!state || state.status !== "active") {
      return null;
    }

    const step = state.steps[state.currentIndex];

    if (!step || step.id !== stepId) {
      return clone(state);
    }

    const timestamp = new Date().toISOString();
    state.startedAt = state.startedAt || timestamp;
    step.launchedAt = step.launchedAt || timestamp;
    step.expectedActivity = String(
      expectedActivity || step.expectedActivity || "practice"
    );

    return write(state);
  }

  function completeActivity(activityKind, evidence) {
    const state = read();

    if (!state || state.status !== "active") {
      return { matched: false, state: clone(state) };
    }

    const step = state.steps[state.currentIndex];
    const kind = String(activityKind || "");

    if (!step || !step.launchedAt || step.expectedActivity !== kind) {
      return { matched: false, state: clone(state) };
    }

    step.status = "complete";
    step.completedAt = new Date().toISOString();
    step.evidence = evidence ? clone(evidence) : null;
    state.currentIndex += 1;

    if (state.currentIndex >= state.steps.length) {
      state.currentIndex = state.steps.length;
      state.status = "complete";
      state.completedAt = new Date().toISOString();
    } else {
      state.steps[state.currentIndex].status = "current";
    }

    return { matched: true, state: write(state) };
  }

  function restart(input) {
    try {
      global.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // createOrResume still returns a usable in-memory-shaped session.
    }

    return createOrResume(input);
  }

  function clear() {
    try {
      global.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // Nothing else needs to happen when browser storage is unavailable.
    }

    notify(null);
  }

  global.CFZSessionConductor = Object.freeze({
    STORAGE_KEY,
    SCHEMA_VERSION,
    createOrResume,
    get,
    getCurrentStep,
    recordLaunch,
    completeActivity,
    restart,
    clear
  });
})(window);
