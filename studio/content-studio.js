"use strict";

(function initializeContentStudio() {
  const state = {
    status: null,
    units: [],
    selectedUnitId: "",
    unit: null,
    draft: null,
    audit: null,
    dirty: false,
    statusTimer: null
  };
  const elements = {
    aiStatus: document.getElementById("ai-status"),
    auditScore: document.getElementById("audit-score"),
    auditSummary: document.getElementById("audit-summary"),
    checkList: document.getElementById("check-list"),
    draftEditor: document.getElementById("draft-editor"),
    draftSource: document.getElementById("draft-source"),
    editorState: document.getElementById("editor-state"),
    errorList: document.getElementById("error-list"),
    generateButton: document.getElementById("generate-button"),
    issueSection: document.getElementById("issue-section"),
    saveButton: document.getElementById("save-button"),
    scoreRing: document.getElementById("score-ring"),
    status: document.getElementById("studio-status"),
    templateButton: document.getElementById("template-button"),
    unitCount: document.getElementById("unit-count"),
    unitDescription: document.getElementById("unit-description"),
    unitKicker: document.getElementById("unit-kicker"),
    unitList: document.getElementById("unit-list"),
    validateButton: document.getElementById("validate-button"),
    warningList: document.getElementById("warning-list"),
    warningSection: document.getElementById("warning-section"),
    wordCoverage: document.getElementById("word-coverage"),
    wordGrid: document.getElementById("word-grid"),
    workspaceTitle: document.getElementById("workspace-title")
  };

  elements.draftEditor.addEventListener("input", function () {
    state.dirty = true;
    elements.editorState.textContent = "Unsaved changes";
    elements.saveButton.disabled = false;
    updateWordCoverageFromEditor();
  });
  elements.validateButton.addEventListener("click", validateEditorDraft);
  elements.saveButton.addEventListener("click", saveEditorDraft);
  elements.generateButton.addEventListener("click", generateDraft);
  elements.templateButton.addEventListener("click", function () {
    loadUnit(state.selectedUnitId, "template");
  });
  window.addEventListener("beforeunload", function (event) {
    if (state.dirty) {
      event.preventDefault();
      event.returnValue = "";
    }
  });

  Promise.all([requestJson("/api/content-studio/status"), loadUnitList()])
    .then(function (results) {
      state.status = results[0];
      renderAiStatus();
      startAiStatusPolling();
      if (state.units.length) {
        return loadUnit(state.units[0].id);
      }
      return null;
    })
    .catch(function (error) {
      showStatus(error.message || "The Content Studio could not load.", true);
    });

  function loadUnitList() {
    return requestJson("/api/content-studio/units").then(function (units) {
      state.units = Array.isArray(units) ? units : [];
      renderUnitList();
      return state.units;
    });
  }

  function renderUnitList() {
    elements.unitCount.textContent = String(state.units.length);
    elements.unitList.innerHTML = state.units
      .map(function (unit) {
        return (
          '<button class="unit-button' +
          (unit.id === state.selectedUnitId ? " active" : "") +
          '" type="button" data-unit-id="' +
          escapeAttribute(unit.id) +
          '">' +
          "<span>Unit " +
          Number(unit.order) +
          "</span><strong>" +
          escapeHtml(unit.title) +
          "</strong><small>" +
          Number(unit.wordCount) +
          " target words</small>" +
          (unit.draftSaved
            ? '<em class="draft-state">Saved · ' +
              Number(unit.draftScore || 0) +
              "/95</em>"
            : '<em class="draft-state">Template ready</em>') +
          "</button>"
        );
      })
      .join("");
    elements.unitList
      .querySelectorAll("[data-unit-id]")
      .forEach(function (button) {
        button.addEventListener("click", function () {
          const requestedId = button.dataset.unitId;
          if (
            state.dirty &&
            !window.confirm(
              "Discard the unsaved editor changes and open another unit?"
            )
          ) {
            return;
          }
          loadUnit(requestedId);
        });
      });
  }

  function loadUnit(unitId, source) {
    if (!unitId) {
      return Promise.resolve();
    }

    setBusy(true);
    const query = source === "template" ? "?source=template" : "";

    return requestJson(
      "/api/content-studio/units/" + encodeURIComponent(unitId) + query
    )
      .then(function (workspace) {
        state.selectedUnitId = unitId;
        state.unit = workspace.unit;
        state.draft = workspace.draft;
        state.audit = workspace.audit;
        state.dirty = false;
        elements.draftEditor.value = JSON.stringify(workspace.draft, null, 2);
        elements.editorState.textContent =
          workspace.source === "saved-draft" ? "Saved draft" : "Generated template";
        elements.draftSource.textContent =
          workspace.source === "saved-draft"
            ? "Saved draft"
            : "Generated baseline";
        elements.unitKicker.textContent =
          "HSK 3 · UNIT " + Number(workspace.unit.order);
        elements.workspaceTitle.textContent = workspace.unit.title;
        elements.unitDescription.textContent = workspace.unit.description;
        renderUnitList();
        renderWordGrid();
        renderAudit(workspace.audit);
        setBusy(false);
      })
      .catch(function (error) {
        setBusy(false);
        showStatus(error.message || "The unit could not load.", true);
      });
  }

  function renderAiStatus() {
    const ai = state.status && state.status.ai ? state.status.ai : null;
    elements.aiStatus.textContent = ai
      ? ai.message
      : "Local AI status is unavailable.";
    elements.generateButton.disabled = !(ai && ai.enabled && state.unit);
  }

  function startAiStatusPolling() {
    if (state.statusTimer) {
      window.clearInterval(state.statusTimer);
    }

    if (state.status && state.status.ai && state.status.ai.enabled) {
      return;
    }

    state.statusTimer = window.setInterval(function () {
      requestJson("/api/content-studio/status")
        .then(function (status) {
          state.status = status;
          renderAiStatus();

          if (status && status.ai && status.ai.enabled) {
            window.clearInterval(state.statusTimer);
            state.statusTimer = null;
            showStatus("Local Qwen drafting is ready.");
          }
        })
        .catch(function () {
          // Keep the last useful status and retry quietly.
        });
    }, 10000);
  }

  function renderWordGrid() {
    const words =
      state.unit && Array.isArray(state.unit.words) ? state.unit.words : [];
    const lessonText = getEditorLessonText();

    elements.wordGrid.innerHTML = words
      .map(function (word) {
        const used = lessonText.includes(word.hanzi);
        return (
          '<article class="word-chip' +
          (used ? " used" : "") +
          '" title="' +
          escapeAttribute(word.meaning) +
          '"><strong lang="zh-CN">' +
          escapeHtml(word.hanzi) +
          "</strong><span>" +
          escapeHtml(word.pinyin) +
          "</span><small>" +
          escapeHtml(word.meaning) +
          "</small></article>"
        );
      })
      .join("");
    updateWordCoverage(words, lessonText);
  }

  function updateWordCoverageFromEditor() {
    renderWordGrid();
  }

  function updateWordCoverage(words, lessonText) {
    const used = words.filter(function (word) {
      return lessonText.includes(word.hanzi);
    }).length;
    elements.wordCoverage.textContent =
      used + "/" + words.length + " used in activities";
  }

  function getEditorLessonText() {
    try {
      const value = JSON.parse(elements.draftEditor.value || "{}");
      return JSON.stringify(value.lesson || {});
    } catch (error) {
      return "";
    }
  }

  function readEditorDraft() {
    let parsed;
    try {
      parsed = JSON.parse(elements.draftEditor.value);
    } catch (error) {
      throw new Error(
        "The editor contains invalid JSON. Check brackets, commas, and quotation marks."
      );
    }
    return parsed;
  }

  function validateEditorDraft() {
    let draft;
    try {
      draft = readEditorDraft();
    } catch (error) {
      showStatus(error.message, true);
      return;
    }

    setBusy(true);
    requestJson(
      "/api/content-studio/units/" +
        encodeURIComponent(state.selectedUnitId) +
        "/validate",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft })
      }
    )
      .then(function (audit) {
        state.audit = audit;
        renderAudit(audit);
        setBusy(false);
        showStatus(
          audit.valid
            ? "Structural audit passed. Teacher review is still required."
            : "The audit found items to fix before saving.",
          !audit.valid
        );
      })
      .catch(function (error) {
        setBusy(false);
        showStatus(error.message || "The draft could not be audited.", true);
      });
  }

  function saveEditorDraft() {
    let draft;
    try {
      draft = readEditorDraft();
    } catch (error) {
      showStatus(error.message, true);
      return;
    }

    setBusy(true);
    requestJson(
      "/api/content-studio/units/" +
        encodeURIComponent(state.selectedUnitId) +
        "/draft",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft })
      }
    )
      .then(function (result) {
        state.draft = result.draft;
        state.audit = result.audit;
        state.dirty = false;
        elements.draftEditor.value = JSON.stringify(result.draft, null, 2);
        elements.editorState.textContent = "Saved draft";
        elements.draftSource.textContent = "Saved draft";
        renderAudit(result.audit);
        return loadUnitList();
      })
      .then(function () {
        setBusy(false);
        showStatus(
          "Draft saved safely. The live learner curriculum was not changed.",
          false
        );
      })
      .catch(function (error) {
        setBusy(false);
        if (error.payload && error.payload.audit) {
          renderAudit(error.payload.audit);
        }
        showStatus(error.message || "The draft could not be saved.", true);
      });
  }

  function generateDraft() {
    if (!state.selectedUnitId) {
      return;
    }

    setBusy(true);
    showStatus(
      "Local AI is drafting the complete lesson. This can take about a minute.",
      false,
      true
    );
    requestJson(
      "/api/content-studio/units/" +
        encodeURIComponent(state.selectedUnitId) +
        "/generate",
      {
        method: "POST"
      }
    )
      .then(function (result) {
        state.draft = result.draft;
        state.audit = result.audit;
        state.dirty = true;
        elements.draftEditor.value = JSON.stringify(result.draft, null, 2);
        elements.editorState.textContent = "Unsaved AI draft";
        elements.draftSource.textContent = "Local AI draft";
        renderWordGrid();
        renderAudit(result.audit);
        setBusy(false);
        showStatus(
          "AI draft created. Review every sentence before saving.",
          false
        );
      })
      .catch(function (error) {
        setBusy(false);
        showStatus(error.message || "Local AI could not create the draft.", true);
      });
  }

  function renderAudit(audit) {
    const value = audit && typeof audit === "object" ? audit : null;
    const score = value ? Number(value.score) || 0 : 0;
    elements.auditScore.textContent = value ? String(score) : "—";
    elements.scoreRing.style.setProperty(
      "--score",
      String(Math.round((score / 95) * 100))
    );
    elements.auditSummary.className =
      "audit-summary " +
      (!value ? "empty" : value.valid ? "valid" : "invalid");
    elements.auditSummary.textContent = !value
      ? "Load a unit to see its structural quality evidence."
      : value.valid
        ? "Structurally saveable · never release-ready without teacher review."
        : value.errors.length +
          (value.errors.length === 1 ? " issue blocks" : " issues block") +
          " safe saving.";
    elements.checkList.innerHTML = value
      ? value.checks
          .map(function (item) {
            return (
              '<article class="check-item' +
              (item.passed ? "" : " failed") +
              '"><span aria-hidden="true">' +
              (item.passed ? "✓" : "!") +
              "</span><div><strong>" +
              escapeHtml(item.label) +
              "</strong><small>" +
              escapeHtml(item.detail) +
              "</small></div></article>"
            );
          })
          .join("")
      : "";
    renderIssueList(
      elements.issueSection,
      elements.errorList,
      value ? value.errors : []
    );
    renderIssueList(
      elements.warningSection,
      elements.warningList,
      value ? value.warnings : []
    );
  }

  function renderIssueList(section, list, items) {
    const values = Array.isArray(items) ? items : [];
    section.classList.toggle("hidden", !values.length);
    list.innerHTML = values
      .map(function (item) {
        return "<li>" + escapeHtml(item) + "</li>";
      })
      .join("");
  }

  function setBusy(busy) {
    elements.draftEditor.disabled = busy || !state.unit;
    elements.validateButton.disabled = busy || !state.unit;
    elements.saveButton.disabled = busy || !state.unit;
    elements.templateButton.disabled = busy || !state.unit;
    const ai = state.status && state.status.ai;
    elements.generateButton.disabled = busy || !state.unit || !(ai && ai.enabled);
  }

  function requestJson(url, options) {
    return fetch(url, {
      headers: {
        Accept: "application/json",
        ...((options && options.headers) || {})
      },
      ...(options || {})
    }).then(function (response) {
      return response
        .json()
        .catch(function () {
          return {};
        })
        .then(function (payload) {
          if (!response.ok) {
            const error = new Error(
              payload.error || "The Content Studio request failed."
            );
            error.payload = payload;
            throw error;
          }
          return payload;
        });
    });
  }

  function showStatus(message, isError, persistent) {
    clearTimeout(state.statusTimer);
    elements.status.textContent = message;
    elements.status.className =
      "studio-status visible" + (isError ? " error" : "");
    if (!persistent) {
      state.statusTimer = window.setTimeout(function () {
        elements.status.classList.remove("visible");
      }, isError ? 7000 : 3500);
    }
  }

  function escapeHtml(value) {
    const span = document.createElement("span");
    span.textContent = String(value === undefined ? "" : value);
    return span.innerHTML;
  }

  function escapeAttribute(value) {
    return escapeHtml(value).replace(/"/g, "&quot;");
  }
})();
