"use strict";

(function exposeJadeMotion() {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  function react(type, anchor) {
    const dragon = document.querySelector(".long-dragon-portrait");

    if (dragon) {
      dragon.classList.remove("is-happy", "is-coaching", "is-awake");
      void dragon.offsetWidth;
      dragon.classList.add(
        type === "correct"
          ? "is-happy"
          : type === "incorrect"
            ? "is-coaching"
            : "is-awake"
      );
    }

    if (reducedMotion.matches) {
      return;
    }

    if (type === "correct" || type === "complete") {
      createFireflies(anchor || dragon, type === "complete" ? 14 : 7);
    }
  }

  function awakenProfile() {
    const profile = document.querySelector(".scholar-awakening");

    if (!profile) {
      return;
    }

    profile.classList.remove("is-awakening");
    void profile.offsetWidth;
    profile.classList.add("is-awakening");
    react("complete", profile);
  }

  function createFireflies(anchor, count) {
    if (!anchor || reducedMotion.matches) {
      return;
    }

    const rect = anchor.getBoundingClientRect();
    const layer = getParticleLayer();

    for (let index = 0; index < count; index += 1) {
      const particle = document.createElement("i");
      particle.className = "jade-firefly";
      particle.style.left =
        rect.left + rect.width * (0.2 + Math.random() * 0.6) + "px";
      particle.style.top =
        rect.top + rect.height * (0.25 + Math.random() * 0.55) + "px";
      particle.style.setProperty("--fly-x", Math.round((Math.random() - 0.5) * 90) + "px");
      particle.style.setProperty("--fly-y", -Math.round(35 + Math.random() * 90) + "px");
      particle.style.animationDelay = Math.round(Math.random() * 120) + "ms";
      layer.appendChild(particle);
      window.setTimeout(function () {
        particle.remove();
      }, 1100);
    }
  }

  function getParticleLayer() {
    let layer = document.querySelector(".jade-particle-layer");

    if (!layer) {
      layer = document.createElement("div");
      layer.className = "jade-particle-layer";
      layer.setAttribute("aria-hidden", "true");
      document.body.appendChild(layer);
    }

    return layer;
  }

  document.addEventListener("pointerdown", function (event) {
    const button = event.target.closest("button, .button");

    if (button) {
      button.classList.add("is-pressing");
    }
  });

  document.addEventListener("pointerup", clearPressedButtons);
  document.addEventListener("pointercancel", clearPressedButtons);

  function clearPressedButtons() {
    document.querySelectorAll(".is-pressing").forEach(function (button) {
      button.classList.remove("is-pressing");
    });
  }

  window.CFZMotion = {
    awakenProfile: awakenProfile,
    react: react
  };
})();
