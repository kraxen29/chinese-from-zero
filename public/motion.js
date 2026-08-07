"use strict";

(function exposeJadeMotion() {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );
  const completedElements = new WeakSet();
  const livingWorlds = new WeakSet();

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

  const revealSelector = [
    "#learn-view > .jade-path-world",
    "#learn-view > .content-section",
    "#practice-view > .skill-gym-shell",
    ".practice-recommendation",
    ".skill-card",
    ".practice-explainer",
    "#brain-view > .brain-hero",
    ".brain-step-rail",
    ".brain-workflow-rail",
    ".brain-input-card",
    ".brain-results",
    "#progress-view > .jade-insights-overview",
    ".insight-story-grid article",
    ".insight-next-step",
    ".scholar-awakening",
    ".profile-action-card"
  ].join(",");
  let revealObserver = null;

  function setupProductMotion() {
    document.documentElement.classList.add("motion-ready", "motion-v2-active");

    if (!reducedMotion.matches && "IntersectionObserver" in window) {
      revealObserver = new IntersectionObserver(
        function revealVisibleItems(entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) {
              return;
            }

            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          });
        },
        {
          rootMargin: "0px 0px -6% 0px",
          threshold: 0.08
        }
      );
    }

    prepareRevealItems(document);
    prepareLivingWorlds(document);
    observeRenderedContent();
  }

  function prepareLivingWorlds(root) {
    const worlds = [];
    const selector = ".village-welcome, .jade-path-world";

    if (root.nodeType === Node.ELEMENT_NODE && root.matches(selector)) {
      worlds.push(root);
    }

    if (root.querySelectorAll) {
      root.querySelectorAll(selector).forEach(function (world) {
        worlds.push(world);
      });
    }

    worlds.forEach(function (world) {
      if (livingWorlds.has(world)) {
        return;
      }

      livingWorlds.add(world);
      addAmbientMotes(world);

      world.addEventListener("pointermove", function (event) {
        if (reducedMotion.matches || event.pointerType === "touch") {
          return;
        }

        const rect = world.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        world.style.setProperty("--world-shift-x", Math.round(x * -8) + "px");
        world.style.setProperty("--world-shift-y", Math.round(y * -6) + "px");
      });

      world.addEventListener("pointerleave", function () {
        world.style.setProperty("--world-shift-x", "0px");
        world.style.setProperty("--world-shift-y", "0px");
      });
    });
  }

  function addAmbientMotes(world) {
    if (reducedMotion.matches || world.querySelector(".jade-ambient-motes")) {
      return;
    }

    const layer = document.createElement("div");
    layer.className = "jade-ambient-motes";
    layer.setAttribute("aria-hidden", "true");

    for (let index = 0; index < 7; index += 1) {
      const mote = document.createElement("i");
      mote.style.setProperty("--mote-left", 8 + index * 13 + "%");
      mote.style.setProperty("--mote-size", 3 + (index % 3) * 2 + "px");
      mote.style.setProperty("--mote-duration", 6 + (index % 4) * 1.4 + "s");
      mote.style.setProperty("--mote-delay", index * -1.3 + "s");
      mote.style.setProperty("--mote-drift", (index % 2 === 0 ? 18 : -18) + "px");
      layer.appendChild(mote);
    }

    world.appendChild(layer);
  }

  function animateStateChange(target, attributeName) {
    if (reducedMotion.matches) {
      return;
    }

    if (attributeName === "aria-valuenow" && target.matches('[role="progressbar"]')) {
      target.classList.remove("motion-progress-awake");
      void target.offsetWidth;
      target.classList.add("motion-progress-awake");
    }

    if (
      !completedElements.has(target) &&
      (target.classList.contains("complete") || target.classList.contains("completed"))
    ) {
      completedElements.add(target);
      target.classList.add("motion-complete-pop");
      createFireflies(target, 6);
    }
  }

  function prepareRevealItems(root) {
    const candidates = [];

    if (root.nodeType === Node.ELEMENT_NODE && root.matches(revealSelector)) {
      candidates.push(root);
    }

    if (root.querySelectorAll) {
      root.querySelectorAll(revealSelector).forEach(function (item) {
        candidates.push(item);
      });
    }

    candidates.forEach(function (item, index) {
      if (item.classList.contains("polish-reveal")) {
        return;
      }

      item.classList.add("polish-reveal");
      item.style.setProperty("--reveal-order", String(index % 5));

      if (revealObserver) {
        revealObserver.observe(item);
      } else {
        item.classList.add("is-visible");
      }
    });
  }

  function observeRenderedContent() {
    const renderObserver = new MutationObserver(function (records) {
      records.forEach(function (record) {
        if (
          record.type === "attributes" &&
          record.target.classList.contains("app-view") &&
          (record.oldValue || "").split(/\s+/u).includes("hidden") &&
          !record.target.classList.contains("hidden")
        ) {
          restartViewEntrance(record.target);
          prepareRevealItems(record.target);
          prepareLivingWorlds(record.target);
          return;
        }

        if (record.type === "attributes") {
          animateStateChange(record.target, record.attributeName);
        }

        record.addedNodes.forEach(function (node) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            prepareRevealItems(node);
            prepareLivingWorlds(node);
          }
        });
      });
    });

    renderObserver.observe(document.body, {
      attributes: true,
      attributeOldValue: true,
      attributeFilter: ["class", "aria-valuenow"],
      childList: true,
      subtree: true
    });

    const currentView = document.querySelector(".app-view:not(.hidden)");
    if (currentView) {
      restartViewEntrance(currentView);
    }
  }

  function restartViewEntrance(view) {
    if (reducedMotion.matches) {
      return;
    }

    view.classList.remove("view-entering");
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        view.classList.add("view-entering");
        window.setTimeout(function () {
          view.classList.remove("view-entering");
        }, 480);
      });
    });
  }

  function addButtonRipple(event, button) {
    if (reducedMotion.matches || button.disabled) {
      return;
    }

    const rect = button.getBoundingClientRect();
    const ripple = document.createElement("i");
    ripple.className = "polish-ripple";
    ripple.setAttribute("aria-hidden", "true");
    ripple.style.left = event.clientX - rect.left + "px";
    ripple.style.top = event.clientY - rect.top + "px";
    button.classList.add("polish-ripple-host");
    button.appendChild(ripple);

    window.setTimeout(function () {
      ripple.remove();
    }, 680);
  }

  document.addEventListener("pointerdown", function (event) {
    const button = event.target.closest("button, .button");

    if (button) {
      button.classList.add("is-pressing");
      addButtonRipple(event, button);
    }
  });

  document.addEventListener("pointerup", clearPressedButtons);
  document.addEventListener("pointercancel", clearPressedButtons);

  function clearPressedButtons() {
    document.querySelectorAll(".is-pressing").forEach(function (button) {
      button.classList.remove("is-pressing");
    });
  }

  setupProductMotion();

  window.CFZMotion = {
    awakenProfile: awakenProfile,
    react: react
  };
})();
