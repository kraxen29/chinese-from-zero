"use strict";

const fs = require("node:fs");
const path = require("node:path");

const outputPath = process.argv[2] ? path.resolve(process.argv[2]) : "";
const inputPaths = process.argv.slice(3).map(function (inputPath) {
  return path.resolve(inputPath);
});

if (!outputPath || inputPaths.length < 2) {
  console.error(
    "Usage: node scripts/merge-corpus-examples.js <output.json> <preferred-input.json> <additional-input.json> [...]"
  );
  process.exit(1);
}

const sources = inputPaths.map(function (inputPath) {
  const parsed = JSON.parse(fs.readFileSync(inputPath, "utf8"));

  if (parsed.reviewStatus !== "corpus-draft" || !parsed.examples) {
    throw new Error("Invalid corpus-draft input: " + inputPath);
  }

  return parsed;
});

const examples = {};
const usedSentences = new Set();
let duplicateSentenceCount = 0;

sources.forEach(function (source) {
  Object.entries(source.examples).forEach(function ([wordId, example]) {
    if (examples[wordId]) {
      return;
    }

    if (usedSentences.has(example.hanzi)) {
      duplicateSentenceCount += 1;
      return;
    }

    examples[wordId] = example;
    usedSentences.add(example.hanzi);
  });
});

const orderedExamples = Object.fromEntries(
  Object.entries(examples).sort(function (left, right) {
    return (
      Number(left[0].split("-")[1]) - Number(right[0].split("-")[1])
    );
  })
);

const output = {
  version: 2,
  reviewStatus: "corpus-draft",
  provenance:
    "Merged from filtered Mandarin-English Tatoeba exports. Earlier selected examples retain priority; every Chinese sentence remains unique across vocabulary entries. Teacher review is still required.",
  sources: sources.map(function (source) {
    return source.source;
  }),
  examples: orderedExamples
};

fs.writeFileSync(outputPath, JSON.stringify(output, null, 2) + "\n", "utf8");
console.log(
  "Merged " +
    Object.keys(orderedExamples).length +
    " unique examples into " +
    outputPath +
    "; skipped " +
    duplicateSentenceCount +
    " cross-source sentence collisions."
);
