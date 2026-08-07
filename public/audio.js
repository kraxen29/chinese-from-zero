"use strict";

(function exposeAudioController(root) {
  const DEFAULT_RATE = 0.82;
  const VOICE_WAIT_MS = 1600;
  let hostedStatus = {
    enabled: false,
    provider: "browser",
    mode: "browser-voice-fallback",
    voice: null
  };
  let activeAudio = null;
  let activeObjectUrl = "";
  let selectedVoice = null;
  let statusTimer = null;
  let hostedStatusPromise = null;
  let initialized = false;
  let lastPhrase = "";
  let lastPinyin = "";
  let mediaRecorder = null;
  let recordingStream = null;
  let recordingChunks = [];
  let recordingObjectUrl = "";
  let recordingTimer = null;
  let recordingAssessmentBlob = null;
  let recordingAudioContext = null;
  let recordingSource = null;
  let recordingProcessor = null;
  let recordingSilentGain = null;
  let recordingPcmChunks = [];
  let recordingSampleRate = 0;
  let previousAssessmentScore = null;
  let assessmentInProgress = false;

  function initialize() {
    if (initialized) {
      return;
    }

    initialized = true;
    ensureStatusElement();
    ensureCoachElement();
    refreshBrowserVoices();

    if (
      "speechSynthesis" in root &&
      typeof root.speechSynthesis.addEventListener === "function"
    ) {
      root.speechSynthesis.addEventListener(
        "voiceschanged",
        refreshBrowserVoices
      );
    }

    refreshHostedStatus(true);
  }

  function refreshHostedStatus(force) {
    if (hostedStatusPromise) {
      return hostedStatusPromise;
    }

    if (!force && hostedStatus.enabled) {
      return Promise.resolve(hostedStatus);
    }

    hostedStatusPromise = fetch("/api/speech/status", {
      headers: {
        Accept: "application/json"
      }
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("Speech status is unavailable");
        }
        return response.json();
      })
      .then(function (status) {
        hostedStatus =
          status && typeof status === "object" ? status : hostedStatus;
        syncAssessmentAvailability();
        syncCoachReadiness();
        return hostedStatus;
      })
      .catch(function () {
        hostedStatus.enabled = false;
        syncAssessmentAvailability();
        syncCoachReadiness();
        return hostedStatus;
      })
      .finally(function () {
        hostedStatusPromise = null;
      });

    return hostedStatusPromise;
  }

  async function speak(text, options) {
    initialize();
    await refreshHostedStatus(!hostedStatus.enabled);
    const settings = options && typeof options === "object" ? options : {};
    const phrase = String(text || "").trim();
    const rate = Math.min(
      Math.max(Number(settings.rate) || DEFAULT_RATE, 0.65),
      1.15
    );

    if (!phrase) {
      announce("There is no Mandarin text to play.", "error");
      throw new Error("Speech text is empty");
    }

    if (lastPhrase && phrase !== lastPhrase) {
      releaseRecording();
      previousAssessmentScore = null;
      const assessmentResult = ensureCoachElement().querySelector(
        "[data-speech-assessment-result]"
      );
      assessmentResult.classList.add("hidden");
      assessmentResult.innerHTML = "";
    }

    lastPhrase = phrase;
    lastPinyin = String(settings.pinyin || "").trim();
    updateCoachTarget(lastPhrase, lastPinyin);
    showCoach();
    stop();
    announce("Preparing Mandarin audio…", "loading");

    let hostedAttemptFailed = false;

    if (hostedStatus.enabled) {
      try {
        return await speakWithHostedAudio(phrase, rate);
      } catch (error) {
        hostedAttemptFailed = true;
        announce(
          "Neural voice was unavailable. Trying this device’s Mandarin voice…",
          "loading"
        );
      }
    }

    return speakWithBrowserVoice(phrase, rate, hostedAttemptFailed);
  }

  async function speakWithHostedAudio(text, rate) {
    const response = await fetch("/api/speech/tts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "audio/mpeg"
      },
      body: JSON.stringify({
        text,
        rate
      })
    });

    if (!response.ok) {
      throw new Error("Hosted Mandarin audio returned HTTP " + response.status);
    }

    const blob = await response.blob();

    if (!blob.size) {
      throw new Error("Hosted Mandarin audio was empty");
    }

    activeObjectUrl = URL.createObjectURL(blob);
    activeAudio = new Audio(activeObjectUrl);
    activeAudio.preload = "auto";

    return new Promise(function (resolve, reject) {
      activeAudio.addEventListener(
        "playing",
        function () {
          announce("Playing the Mandarin neural voice.", "playing");
        },
        { once: true }
      );
      activeAudio.addEventListener(
        "ended",
        function () {
          announce("Mandarin audio finished.", "complete");
          releaseHostedAudio();
          resolve({
            provider: hostedStatus.provider || "azure",
            voice: hostedStatus.voice || "Mandarin neural voice"
          });
        },
        { once: true }
      );
      activeAudio.addEventListener(
        "error",
        function () {
          releaseHostedAudio();
          reject(new Error("The generated Mandarin audio could not play"));
        },
        { once: true }
      );
      activeAudio.play().catch(function (error) {
        releaseHostedAudio();
        reject(error);
      });
    });
  }

  async function speakWithBrowserVoice(text, rate, hostedAttemptFailed) {
    if (
      !("speechSynthesis" in root) ||
      typeof root.SpeechSynthesisUtterance !== "function"
    ) {
      announce(
        hostedAttemptFailed
          ? "Azure neural speech did not respond, and this browser has no speech engine. Try Hear model again; if it repeats, check the server window."
          : "This browser has no speech engine. Configure neural speech or use a browser with Mandarin voices.",
        "error"
      );
      throw new Error("Browser speech synthesis is unavailable");
    }

    const voice = await waitForMandarinVoice();

    if (!voice) {
      announce(
        hostedAttemptFailed
          ? "Azure neural speech did not respond, and this browser has no Mandarin voice. Try Hear model again; if it repeats, check the server window."
          : "No Mandarin voice is installed in this browser. Neural speech can be enabled on the server.",
        "error"
      );
      throw new Error("No Mandarin browser voice is installed");
    }

    selectedVoice = voice;
    const utterance = new root.SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang || "zh-CN";
    utterance.rate = rate;
    utterance.pitch = 1;
    utterance.volume = 1;

    return new Promise(function (resolve, reject) {
      let started = false;
      let resumeTimer = null;

      utterance.addEventListener(
        "start",
        function () {
          started = true;
          clearTimeout(resumeTimer);
          announce(
            "Playing Mandarin with " + voice.name + ".",
            "playing"
          );
        },
        { once: true }
      );
      utterance.addEventListener(
        "end",
        function () {
          clearTimeout(resumeTimer);
          announce("Mandarin audio finished.", "complete");
          resolve({
            provider: "browser",
            voice: voice.name
          });
        },
        { once: true }
      );
      utterance.addEventListener(
        "error",
        function (event) {
          clearTimeout(resumeTimer);
          announce(
            "This device could not play its Mandarin voice.",
            "error"
          );
          reject(new Error(event.error || "Browser speech failed"));
        },
        { once: true }
      );

      root.speechSynthesis.cancel();
      root.speechSynthesis.speak(utterance);
      resumeTimer = setTimeout(function () {
        if (!started && root.speechSynthesis.paused) {
          root.speechSynthesis.resume();
        }
      }, 350);
    });
  }

  function waitForMandarinVoice() {
    refreshBrowserVoices();

    if (selectedVoice) {
      return Promise.resolve(selectedVoice);
    }

    return new Promise(function (resolve) {
      const startedAt = Date.now();
      const timer = setInterval(function () {
        refreshBrowserVoices();

        if (selectedVoice || Date.now() - startedAt >= VOICE_WAIT_MS) {
          clearInterval(timer);
          resolve(selectedVoice);
        }
      }, 100);
    });
  }

  function refreshBrowserVoices() {
    if (
      !("speechSynthesis" in root) ||
      typeof root.speechSynthesis.getVoices !== "function"
    ) {
      selectedVoice = null;
      return;
    }

    const voices = root.speechSynthesis.getVoices();
    selectedVoice =
      voices.find(function (voice) {
        return /^zh[-_](?:CN|SG)$/i.test(voice.lang);
      }) ||
      voices.find(function (voice) {
        return /^zh[-_]TW$/i.test(voice.lang);
      }) ||
      voices.find(function (voice) {
        return (
          /mandarin|xiaoxiao|yunxi/i.test(voice.name) ||
          (/chinese/i.test(voice.name) &&
            !/^zh[-_]HK$/i.test(voice.lang))
        );
      }) ||
      null;
    syncCoachReadiness();
  }

  function stop() {
    if ("speechSynthesis" in root) {
      root.speechSynthesis.cancel();
    }

    if (activeAudio) {
      activeAudio.pause();
      activeAudio.removeAttribute("src");
    }

    releaseHostedAudio();
  }

  function releaseHostedAudio() {
    activeAudio = null;

    if (activeObjectUrl) {
      URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = "";
    }
  }

  function announce(message, state) {
    const element = ensureStatusElement();
    const coach = ensureCoachElement();
    const coachStatus = coach.querySelector("[data-speech-status]");
    element.textContent = message;
    element.dataset.state = state || "info";
    coach.dataset.state = state || "info";
    coach.setAttribute(
      "aria-busy",
      ["loading", "playing"].includes(state) ? "true" : "false"
    );
    coachStatus.textContent = message;
    element.classList.add("visible");
    document.documentElement.dataset.audioState = state || "info";
    clearTimeout(statusTimer);

    if (!["loading", "playing", "recording"].includes(state)) {
      statusTimer = setTimeout(function () {
        element.classList.remove("visible");
      }, state === "error" ? 6500 : 2600);
    }
  }

  function ensureStatusElement() {
    let element = document.getElementById("audio-live-status");

    if (element) {
      return element;
    }

    element = document.createElement("div");
    element.id = "audio-live-status";
    element.className = "audio-live-status";
    element.setAttribute("role", "status");
    element.setAttribute("aria-live", "polite");
    element.setAttribute("aria-atomic", "true");
    document.body.appendChild(element);
    return element;
  }

  function ensureCoachElement() {
    let panel = document.getElementById("speech-coach-panel");

    if (panel) {
      return panel;
    }

    panel = document.createElement("section");
    panel.id = "speech-coach-panel";
    panel.className = "speech-coach-panel hidden";
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", "Mandarin pronunciation practice");
    panel.innerHTML =
      '<header class="speech-coach-header">' +
      '<span class="speech-coach-mark" aria-hidden="true">听</span>' +
      '<div><small>SPEAKING STUDIO</small><strong>Listen · record · improve</strong><span class="speech-provider-badge" data-speech-provider>Checking voice…</span></div>' +
      '<button class="speech-coach-close" type="button" data-speech-close aria-label="Close pronunciation studio">×</button>' +
      "</header>" +
      '<div class="speech-coach-body">' +
      '<div class="speech-coach-target"><span aria-hidden="true">声</span><div><small>MODEL PHRASE</small><strong data-speech-phrase>Choose an audio button</strong><small data-speech-pinyin></small></div></div>' +
      '<ol class="speech-practice-route" aria-label="Speaking practice steps">' +
      '<li data-speech-stage="model"><span>1</span><div><strong>Listen</strong><small>Hear the complete phrase</small></div></li>' +
      '<li data-speech-stage="record"><span>2</span><div><strong>Repeat</strong><small>Record your own voice</small></div></li>' +
      '<li data-speech-stage="coach"><span>3</span><div><strong>Improve</strong><small>Study specific feedback</small></div></li>' +
      "</ol>" +
      '<div class="speech-coach-speed" aria-label="Model playback speed">' +
      '<button class="active" type="button" data-speech-rate="0.82">▶ Normal</button>' +
      '<button type="button" data-speech-rate="0.68">◷ Slow</button>' +
      "</div>" +
      '<div class="speech-coach-actions">' +
      '<button class="speech-coach-play" type="button" data-speech-play>1 · Hear model</button>' +
      '<button class="speech-coach-record" type="button" data-speech-record>2 · Record</button>' +
      '<button type="button" data-speech-playback disabled>Compare my voice</button>' +
      '<button class="speech-coach-assess" type="button" data-speech-assess disabled>3 · Get coaching</button>' +
      "</div>" +
      '<p class="speech-coach-status" data-speech-status role="status" aria-live="polite">Select Hear model, then record yourself.</p>' +
      '<audio class="speech-coach-recording hidden" data-speech-recording controls preload="metadata"></audio>' +
      '<section class="speech-assessment-result hidden" data-speech-assessment-result aria-live="polite"></section>' +
      '<details class="speech-coach-disclosure"><summary>Privacy and scoring limits</summary><p>Your recording remains on this device until you choose Get coaching. It is then assessed in memory through this app and is not saved. Accuracy, fluency, and completeness are coaching signals—not teacher certification. Azure does not return a separate Mandarin tone score.</p></details>' +
      "</div>";
    document.body.appendChild(panel);

    panel.addEventListener("click", handleCoachClick);
    panel
      .querySelector("[data-speech-recording]")
      .addEventListener("ended", function () {
        announce(
          "Your recording finished. Replay the model or record again.",
          "complete"
        );
      });
    syncCoachReadiness();
    return panel;
  }

  function handleCoachClick(event) {
    const closeButton = event.target.closest("[data-speech-close]");
    const speedButton = event.target.closest("[data-speech-rate]");
    const playButton = event.target.closest("[data-speech-play]");
    const recordButton = event.target.closest("[data-speech-record]");
    const playbackButton = event.target.closest("[data-speech-playback]");
    const assessButton = event.target.closest("[data-speech-assess]");

    if (closeButton) {
      panelHide();
      return;
    }

    if (speedButton && lastPhrase) {
      setActiveSpeed(speedButton);
      speak(lastPhrase, {
        rate: Number(speedButton.dataset.speechRate),
        pinyin: lastPinyin
      }).catch(function () {
        // The shared controller reports the visible error.
      });
      return;
    }

    if (playButton && lastPhrase) {
      speak(lastPhrase, {
        rate: getActiveRate(),
        pinyin: lastPinyin
      }).catch(function () {
        // The shared controller reports the visible error.
      });
      return;
    }

    if (recordButton) {
      if (mediaRecorder && mediaRecorder.state === "recording") {
        stopRecording();
      } else {
        startRecording();
      }
      return;
    }

    if (playbackButton && !playbackButton.disabled) {
      const recording = ensureCoachElement().querySelector(
        "[data-speech-recording]"
      );
      recording.currentTime = 0;
      recording.play().then(function () {
        announce("Playing your recording for comparison.", "playing");
      }).catch(function () {
        announce("Your recording could not play on this device.", "error");
      });
      return;
    }

    if (assessButton && !assessButton.disabled) {
      assessRecording();
    }
  }

  function showCoach() {
    const panel = ensureCoachElement();
    panel.classList.remove("hidden");
    syncCoachReadiness("model");
  }

  function panelHide() {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      stopRecording();
    }
    ensureCoachElement().classList.add("hidden");
  }

  function updateCoachTarget(phrase, pinyin) {
    const panel = ensureCoachElement();
    panel.querySelector("[data-speech-phrase]").textContent = phrase;
    const pinyinElement = panel.querySelector("[data-speech-pinyin]");
    pinyinElement.textContent = pinyin || "Follow the pinyin and tone marks shown in the lesson.";
  }

  function setActiveSpeed(button) {
    ensureCoachElement()
      .querySelectorAll("[data-speech-rate]")
      .forEach(function (candidate) {
        candidate.classList.toggle("active", candidate === button);
      });
  }

  function getActiveRate() {
    const active = ensureCoachElement().querySelector(
      "[data-speech-rate].active"
    );
    return active ? Number(active.dataset.speechRate) : DEFAULT_RATE;
  }

  async function startRecording() {
    const panel = ensureCoachElement();
    const recordButton = panel.querySelector("[data-speech-record]");

    if (
      !root.isSecureContext ||
      !root.navigator ||
      !root.navigator.mediaDevices ||
      typeof root.navigator.mediaDevices.getUserMedia !== "function" ||
      typeof root.MediaRecorder !== "function"
    ) {
      announce(
        "Recording needs HTTPS or localhost and a browser with microphone recording.",
        "error"
      );
      return;
    }

    try {
      releaseRecording();
      recordingStream = await root.navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        }
      });
      recordingChunks = [];
      startPcmCapture(recordingStream);
      mediaRecorder = new root.MediaRecorder(recordingStream);
      mediaRecorder.addEventListener("dataavailable", function (event) {
        if (event.data && event.data.size) {
          recordingChunks.push(event.data);
        }
      });
      mediaRecorder.addEventListener("stop", finishRecording, { once: true });
      mediaRecorder.addEventListener(
        "error",
        function () {
          stopRecordingStream();
          announce("The microphone recording stopped unexpectedly.", "error");
        },
        { once: true }
      );
      mediaRecorder.start();
      recordButton.classList.add("is-recording");
      recordButton.textContent = "■ Stop";
      syncCoachReadiness("record");
      announce("Recording… repeat the Mandarin model now.", "recording");
      recordingTimer = root.setTimeout(stopRecording, 15000);
    } catch (error) {
      stopPcmCapture();
      stopRecordingStream();
      announce(
        error && error.name === "NotAllowedError"
          ? "Microphone access was blocked. Allow it in your browser settings and try again."
          : "The microphone could not start on this device.",
        "error"
      );
    }
  }

  function stopRecording() {
    clearTimeout(recordingTimer);
    recordingTimer = null;

    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
    } else {
      stopRecordingStream();
    }
  }

  function finishRecording() {
    const panel = ensureCoachElement();
    const recording = panel.querySelector("[data-speech-recording]");
    const playbackButton = panel.querySelector("[data-speech-playback]");
    const recordButton = panel.querySelector("[data-speech-record]");
    const assessButton = panel.querySelector("[data-speech-assess]");
    const blob = new Blob(recordingChunks, {
      type: mediaRecorder && mediaRecorder.mimeType
        ? mediaRecorder.mimeType
        : "audio/webm"
    });
    recordingAssessmentBlob = encodePcmAsWave(
      recordingPcmChunks,
      recordingSampleRate
    );

    stopPcmCapture();
    stopRecordingStream();
    recordButton.classList.remove("is-recording");
    recordButton.textContent = "2 · Record again";

    if (!blob.size) {
      announce("No voice was captured. Try recording again.", "error");
      return;
    }

    recordingObjectUrl = URL.createObjectURL(blob);
    recording.src = recordingObjectUrl;
    recording.classList.remove("hidden");
    playbackButton.disabled = false;
    assessButton.disabled = !(
      recordingAssessmentBlob && recordingAssessmentBlob.size
    );
    syncAssessmentAvailability();
    syncCoachReadiness("record");
    announce(
      hostedStatus.assessment && hostedStatus.assessment.enabled
        ? "Recording ready. Compare it yourself or analyze the attempt for detailed feedback."
        : "Recording ready. Compare your voice with the model.",
      "complete"
    );
  }

  function stopRecordingStream() {
    if (recordingStream) {
      recordingStream.getTracks().forEach(function (track) {
        track.stop();
      });
    }
    recordingStream = null;
    mediaRecorder = null;
  }

  function startPcmCapture(stream) {
    const AudioContextConstructor =
      root.AudioContext || root.webkitAudioContext;

    recordingPcmChunks = [];
    recordingSampleRate = 0;

    if (typeof AudioContextConstructor !== "function") {
      return;
    }

    try {
      recordingAudioContext = new AudioContextConstructor();
      recordingSampleRate = recordingAudioContext.sampleRate;
      recordingSource =
        recordingAudioContext.createMediaStreamSource(stream);
      recordingProcessor = recordingAudioContext.createScriptProcessor(
        4096,
        1,
        1
      );
      recordingSilentGain = recordingAudioContext.createGain();
      recordingSilentGain.gain.value = 0;
      recordingProcessor.addEventListener("audioprocess", function (event) {
        const samples = event.inputBuffer.getChannelData(0);
        recordingPcmChunks.push(new Float32Array(samples));
      });
      recordingSource.connect(recordingProcessor);
      recordingProcessor.connect(recordingSilentGain);
      recordingSilentGain.connect(recordingAudioContext.destination);

      if (recordingAudioContext.state === "suspended") {
        recordingAudioContext.resume().catch(function () {
          // Local playback still works if PCM capture cannot resume.
        });
      }
    } catch (error) {
      stopPcmCapture();
    }
  }

  function stopPcmCapture() {
    [recordingSource, recordingProcessor, recordingSilentGain].forEach(
      function (node) {
        if (node && typeof node.disconnect === "function") {
          try {
            node.disconnect();
          } catch (error) {
            // The audio node may already be disconnected.
          }
        }
      }
    );

    if (
      recordingAudioContext &&
      typeof recordingAudioContext.close === "function" &&
      recordingAudioContext.state !== "closed"
    ) {
      recordingAudioContext.close().catch(function () {
        // Closing is best effort after the samples have been copied.
      });
    }

    recordingAudioContext = null;
    recordingSource = null;
    recordingProcessor = null;
    recordingSilentGain = null;
  }

  function encodePcmAsWave(chunks, inputSampleRate) {
    if (
      !Array.isArray(chunks) ||
      !chunks.length ||
      !Number.isFinite(inputSampleRate) ||
      inputSampleRate <= 0
    ) {
      return null;
    }

    const inputLength = chunks.reduce(function (total, chunk) {
      return total + chunk.length;
    }, 0);
    const input = new Float32Array(inputLength);
    let inputOffset = 0;

    chunks.forEach(function (chunk) {
      input.set(chunk, inputOffset);
      inputOffset += chunk.length;
    });

    const targetRate = 16000;
    const ratio = inputSampleRate / targetRate;
    const outputLength = Math.max(1, Math.floor(input.length / ratio));
    const output = new Float32Array(outputLength);

    for (let index = 0; index < outputLength; index += 1) {
      const start = Math.floor(index * ratio);
      const end = Math.max(start + 1, Math.floor((index + 1) * ratio));
      let total = 0;
      let count = 0;

      for (
        let sampleIndex = start;
        sampleIndex < end && sampleIndex < input.length;
        sampleIndex += 1
      ) {
        total += input[sampleIndex];
        count += 1;
      }

      output[index] = count ? total / count : 0;
    }

    const wave = new ArrayBuffer(44 + output.length * 2);
    const view = new DataView(wave);

    writeAscii(view, 0, "RIFF");
    view.setUint32(4, wave.byteLength - 8, true);
    writeAscii(view, 8, "WAVE");
    writeAscii(view, 12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, targetRate, true);
    view.setUint32(28, targetRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeAscii(view, 36, "data");
    view.setUint32(40, output.length * 2, true);

    output.forEach(function (sample, index) {
      const clamped = Math.max(-1, Math.min(1, sample));
      view.setInt16(
        44 + index * 2,
        clamped < 0 ? clamped * 32768 : clamped * 32767,
        true
      );
    });

    return new Blob([wave], { type: "audio/wav" });
  }

  function writeAscii(view, offset, text) {
    for (let index = 0; index < text.length; index += 1) {
      view.setUint8(offset + index, text.charCodeAt(index));
    }
  }

  async function assessRecording() {
    const panel = ensureCoachElement();
    const assessButton = panel.querySelector("[data-speech-assess]");

    if (
      assessmentInProgress ||
      !recordingAssessmentBlob ||
      !lastPhrase
    ) {
      return;
    }

    if (!(hostedStatus.assessment && hostedStatus.assessment.enabled)) {
      announce(
        "Azure pronunciation assessment is not available. You can still replay and compare your voice.",
        "error"
      );
      return;
    }

    assessmentInProgress = true;
    assessButton.disabled = true;
    assessButton.textContent = "Analyzing…";
    announce(
      "Analyzing pronunciation, fluency, and completeness…",
      "loading"
    );

    try {
      const response = await fetch("/api/speech/pronunciation", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text: lastPhrase,
          audio: await blobToBase64(recordingAssessmentBlob)
        })
      });
      const result = await response.json().catch(function () {
        return {};
      });

      if (!response.ok) {
        throw new Error(
          result.error || "Pronunciation assessment could not finish."
        );
      }

      renderAssessmentResult(result);
      syncCoachReadiness("coach");
      announce(
        "Assessment complete. Review the highlighted coaching below.",
        "complete"
      );
    } catch (error) {
      announce(
        error && error.message
          ? error.message
          : "Pronunciation assessment could not finish.",
        "error"
      );
    } finally {
      assessmentInProgress = false;
      syncAssessmentAvailability();
    }
  }

  function blobToBase64(blob) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.addEventListener(
        "load",
        function () {
          const value = String(reader.result || "");
          resolve(value.includes(",") ? value.split(",")[1] : value);
        },
        { once: true }
      );
      reader.addEventListener(
        "error",
        function () {
          reject(new Error("The recording could not be prepared."));
        },
        { once: true }
      );
      reader.readAsDataURL(blob);
    });
  }

  function renderAssessmentResult(result) {
    const panel = ensureCoachElement();
    const container = panel.querySelector(
      "[data-speech-assessment-result]"
    );
    const scores = result && result.scores ? result.scores : {};
    const overall = clampScore(scores.overall);
    const previous = previousAssessmentScore;
    const change =
      Number.isFinite(previous) && previous !== overall
        ? overall - previous
        : null;
    const words = Array.isArray(result.words) ? result.words : [];
    const wordMarkup = words.length
      ? words
          .map(function (word) {
            const accuracy = clampScore(word.accuracy);
            const state =
              accuracy >= 80
                ? "strong"
                : accuracy >= 60
                  ? "developing"
                  : "focus";
            return (
              '<span class="speech-word ' +
              state +
              '" title="' +
              escapeHtml(
                accuracy +
                  "% accuracy" +
                  (word.errorType && word.errorType !== "None"
                    ? " · " + word.errorType
                    : "")
              ) +
              '">' +
              escapeHtml(word.word || "—") +
              "<small>" +
              accuracy +
              "</small></span>"
            );
          })
          .join("")
      : '<span class="speech-word developing">Phrase assessed</span>';
    const coaching =
      result && result.coaching && typeof result.coaching === "object"
        ? result.coaching
        : {};

    container.innerHTML =
      '<div class="speech-score-hero">' +
      '<div class="speech-score-ring" style="--speech-score:' +
      overall +
      '"><strong>' +
      overall +
      '</strong><small>/100</small></div>' +
      '<div><small>PRONUNCIATION RESULT</small><strong>' +
      escapeHtml(result.grade || "Assessed") +
      "</strong><span>" +
      (change === null
        ? "Your first scored attempt"
        : change > 0
          ? "Improved by " + change + " points"
          : change < 0
            ? Math.abs(change) + " points below your previous try"
            : "Matched your previous score") +
      "</span></div></div>" +
      '<div class="speech-score-metrics">' +
      scoreMetric("Accuracy", scores.accuracy) +
      scoreMetric("Fluency", scores.fluency) +
      scoreMetric("Complete", scores.completeness) +
      "</div>" +
      '<div class="speech-word-feedback"><small>WORD FEEDBACK</small><div>' +
      wordMarkup +
      "</div></div>" +
      '<div class="speech-coaching"><strong>' +
      escapeHtml(coaching.title || "Try the phrase again") +
      "</strong><p>" +
      escapeHtml(
        coaching.detail ||
          "Replay the model, then record one more careful attempt."
      ) +
      "</p></div>" +
      '<small class="speech-assessment-limit">' +
      escapeHtml(
        result.limitations ||
          "This score supports practice and is not a teacher certification."
      ) +
      "</small>";
    container.classList.remove("hidden");
    previousAssessmentScore = overall;
    syncCoachReadiness("coach");
  }

  function scoreMetric(label, value) {
    const score = clampScore(value);
    return (
      "<span><small>" +
      escapeHtml(label) +
      "</small><strong>" +
      score +
      "</strong><i><b style=\"width:" +
      score +
      '%"></b></i></span>'
    );
  }

  function clampScore(value) {
    const number = Number(value);
    return Number.isFinite(number)
      ? Math.max(0, Math.min(100, Math.round(number)))
      : 0;
  }

  function escapeHtml(value) {
    const element = document.createElement("span");
    element.textContent = String(value === undefined ? "" : value);
    return element.innerHTML;
  }

  function syncAssessmentAvailability() {
    const panel = ensureCoachElement();
    const button = panel.querySelector("[data-speech-assess]");
    const enabled = Boolean(
      hostedStatus.assessment &&
      hostedStatus.assessment.enabled &&
      recordingAssessmentBlob &&
      recordingAssessmentBlob.size &&
      !assessmentInProgress
    );

    button.disabled = !enabled;

    if (!assessmentInProgress) {
      button.textContent =
        hostedStatus.assessment && hostedStatus.assessment.enabled
          ? recordingAssessmentBlob
            ? "3 · Get coaching"
            : "Record first"
          : "Scoring unavailable";
    }
  }

  function syncCoachReadiness(activeStage) {
    const panel = document.getElementById("speech-coach-panel");

    if (!panel) {
      return;
    }

    const provider = panel.querySelector("[data-speech-provider]");
    const recordingSupported = Boolean(
      root.isSecureContext &&
      root.navigator &&
      root.navigator.mediaDevices &&
      typeof root.navigator.mediaDevices.getUserMedia === "function" &&
      typeof root.MediaRecorder === "function"
    );
    const modelReady = Boolean(hostedStatus.enabled || selectedVoice);
    const assessmentReady = Boolean(
      hostedStatus.assessment && hostedStatus.assessment.enabled
    );
    const stages = {
      model: modelReady,
      record: recordingSupported,
      coach: assessmentReady
    };

    provider.textContent = hostedStatus.enabled
      ? assessmentReady
        ? "Neural voice + coaching ready"
        : "Neural Mandarin voice ready"
      : selectedVoice
        ? "Device Mandarin voice"
        : "Voice setup needed";
    provider.dataset.ready = String(modelReady);

    panel.querySelectorAll("[data-speech-stage]").forEach(function (stage) {
      const key = stage.dataset.speechStage;
      stage.classList.toggle("ready", stages[key]);
      stage.classList.toggle("unavailable", !stages[key]);
      stage.classList.toggle("active", key === activeStage);
    });
  }

  function releaseRecording() {
    const panel = ensureCoachElement();
    const recording = panel.querySelector("[data-speech-recording]");
    const playbackButton = panel.querySelector("[data-speech-playback]");

    stopRecording();
    stopRecordingStream();
    stopPcmCapture();
    recordingChunks = [];
    recordingPcmChunks = [];
    recordingAssessmentBlob = null;
    playbackButton.disabled = true;
    recording.classList.add("hidden");
    recording.removeAttribute("src");

    if (recordingObjectUrl) {
      URL.revokeObjectURL(recordingObjectUrl);
      recordingObjectUrl = "";
    }

    syncAssessmentAvailability();
  }

  function getStatus() {
    return {
      hosted: { ...hostedStatus },
      recordingSupported: Boolean(
        root.isSecureContext &&
        root.navigator &&
        root.navigator.mediaDevices &&
        typeof root.navigator.mediaDevices.getUserMedia === "function" &&
        typeof root.MediaRecorder === "function"
      ),
      assessment: hostedStatus.assessment || {
        enabled: false,
        mode: "self-comparison"
      },
      browserVoice: selectedVoice
        ? {
            name: selectedVoice.name,
            lang: selectedVoice.lang
          }
        : null
    };
  }

  initialize();

  root.CFZAudio = {
    getStatus,
    initialize,
    panelHide,
    showCoach,
    speak,
    startRecording,
    stopRecording,
    stop
  };
})(window);
