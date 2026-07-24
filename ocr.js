"use strict";

const { createWorker, PSM } = require("tesseract.js");
const chineseLanguage = require("@tesseract.js-data/chi_sim");

const MAX_IMAGE_BYTES = 6 * 1024 * 1024;
const SUPPORTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp"
]);

function createOcrService() {
  let workerPromise = null;
  let recognitionQueue = Promise.resolve();

  async function getWorker() {
    if (!workerPromise) {
      workerPromise = createWorker(
        chineseLanguage.code,
        undefined,
        {
          langPath: chineseLanguage.langPath,
          gzip: chineseLanguage.gzip
        }
      ).then(async function (worker) {
        await worker.setParameters({
          tessedit_pageseg_mode: PSM.SPARSE_TEXT,
          preserve_interword_spaces: "1"
        });
        return worker;
      }).catch(function (error) {
        workerPromise = null;
        throw error;
      });
    }

    return workerPromise;
  }

  function recognizeImage(image) {
    const validation = validateImage(image);

    if (!validation.valid) {
      return Promise.reject(createOcrError(validation.error, validation.status));
    }

    const task = recognitionQueue.then(async function () {
      const worker = await getWorker();
      const result = await worker.recognize(validation.buffer);
      const text = normalizeRecognizedText(result.data.text);

      return {
        text: text,
        confidence: Math.round(Number(result.data.confidence) || 0),
        characterCount: text.length,
        hasChinese: /[\u3400-\u9fff]/u.test(text),
        method: "offline-tesseract-chi-sim"
      };
    });

    recognitionQueue = task.catch(function () {});
    return task;
  }

  return { recognizeImage: recognizeImage };
}

function validateImage(image) {
  if (!image || typeof image !== "object") {
    return { valid: false, status: 400, error: "image is required" };
  }

  if (!SUPPORTED_IMAGE_TYPES.has(image.mimeType)) {
    return {
      valid: false,
      status: 415,
      error: "image must be a JPEG, PNG, or WebP file"
    };
  }

  if (typeof image.base64 !== "string" || !image.base64.trim()) {
    return { valid: false, status: 400, error: "image data is required" };
  }

  const compactBase64 = image.base64.replace(/\s/g, "");

  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(compactBase64)) {
    return { valid: false, status: 400, error: "image data is invalid" };
  }

  const buffer = Buffer.from(compactBase64, "base64");

  if (!buffer.length) {
    return { valid: false, status: 400, error: "image data is empty" };
  }

  if (buffer.length > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      status: 413,
      error: "image must be 6 MB or smaller after preparation"
    };
  }

  if (!matchesImageSignature(buffer, image.mimeType)) {
    return {
      valid: false,
      status: 415,
      error: "image contents do not match the selected file type"
    };
  }

  return { valid: true, buffer: buffer };
}

function matchesImageSignature(buffer, mimeType) {
  if (mimeType === "image/jpeg") {
    return buffer.length >= 3 &&
      buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === "image/png") {
    return buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
      );
  }

  return buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP";
}

function normalizeRecognizedText(value) {
  return String(value || "")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function createOcrError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

module.exports = {
  MAX_IMAGE_BYTES: MAX_IMAGE_BYTES,
  createOcrService: createOcrService
};
