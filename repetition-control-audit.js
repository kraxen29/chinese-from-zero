"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { enrichCurriculum } = require("./lesson-engine");
const practiceSelection = require("./public/practice-selection");

const failures = [];
const projectRoot = __dirname;
const levels = ["hsk1", "hsk2", "hsk3", "hsk4", "hsk5", "hsk6"];
const curricula = Object.fromEntries(
  levels.map(function (level) {
    const raw = JSON.parse(
      fs.readFileSync(path.join(projectRoot, "data", level + ".json"), "utf8")
    );
    return [level, enrichCurriculum(level, raw)];
  })
);
const allWords = levels.flatMap(function (level) {
  return curricula[level].units.flatMap(function (unit) {
    return unit.words;
  });
});

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

assert(allWords.length === 5000, "Runtime curriculum should contain 5,000 words");
assert(
  new Set(allWords.map(function (word) {
    return word.hanzi;
  })).size === 5000,
  "Official HSK headwords should remain exactly unique"
);

const corpus = JSON.parse(
  fs.readFileSync(path.join(projectRoot, "data", "corpus-examples.json"), "utf8")
);
const corpusEntries = Object.entries(corpus.examples || {});
const corpusSentences = corpusEntries.map(function (entry) {
  return entry[1].hanzi;
});

assert(
  corpus.reviewStatus === "corpus-draft" &&
    corpusEntries.length >= 2750 &&
    Array.isArray(corpus.sources) &&
    corpus.sources.length === 2,
  "Merged corpus should retain at least 2,750 explicitly draft examples and both sources"
);
assert(
  new Set(corpusSentences).size === corpusSentences.length,
  "Corpus examples should not reuse a sentence for multiple vocabulary entries"
);
assert(
  corpusEntries.every(function (entry) {
    return String(entry[1].attribution || "").includes("tatoeba.org");
  }),
  "Every corpus example should retain sentence-level attribution"
);

const hsk3Completion = JSON.parse(
  fs.readFileSync(
    path.join(projectRoot, "data", "hsk3-completion-examples.json"),
    "utf8"
  )
);
const hsk3CompletionEntries = Object.entries(hsk3Completion.examples || {});

assert(
  hsk3Completion.reviewStatus === "generated-draft" &&
    hsk3CompletionEntries.length === 24,
  "The HSK 3 completion set should retain all 24 explicit draft examples"
);
assert(
  hsk3CompletionEntries.every(function (entry) {
    const word = allWords.find(function (candidate) {
      return candidate.id === entry[0];
    });
    const example = entry[1];
    const targetParts = String(word && word.hanzi || "")
      .split("……")
      .filter(Boolean);

    return (
      word &&
      entry[0].startsWith("hsk3-") &&
      example.hanzi &&
      example.pinyin &&
      example.meaning &&
      targetParts.every(function (part) {
        return example.hanzi.includes(part);
      })
    );
  }),
  "Every HSK 3 completion example should be complete and contain its target form"
);

const hsk6ListenCompletion = JSON.parse(
  fs.readFileSync(
    path.join(projectRoot, "data", "hsk6-listen-completion.json"),
    "utf8"
  )
);
const hsk6ListenEntries = Object.entries(
  hsk6ListenCompletion.examples || {}
);

assert(
  hsk6ListenCompletion.reviewStatus === "generated-draft" &&
    hsk6ListenEntries.length === 17,
  "HSK 6 should retain 17 targeted listening-completion drafts"
);

const hsk4DirectContext = JSON.parse(
  fs.readFileSync(
    path.join(projectRoot, "data", "hsk4-direct-context.json"),
    "utf8"
  )
);
const hsk4DirectEntries = Object.entries(hsk4DirectContext.examples || {});
const hsk4DirectSentences = new Set();
const metaScaffoldPattern =
  /这个词|这个说法|[“”]|词典|生词表|这个练习|上下文|用法|发音|意思/gu;

assert(
  hsk4DirectContext.reviewStatus === "generated-draft" &&
    hsk4DirectEntries.length === 66,
  "HSK 4 should retain all 66 individually authored direct-context drafts"
);

hsk4DirectEntries.forEach(function ([wordId, draft]) {
  const word = allWords.find(function (candidate) {
    return candidate.id === wordId;
  });

  assert(
    word &&
      wordId.startsWith("hsk4-") &&
      draft.hanzi.includes(word.hanzi) &&
      draft.pinyin &&
      draft.meaning &&
      draft.frameFamily === "direct-usage" &&
      /^hsk4-unit-/u.test(draft.unitId),
    wordId + " should be a complete target-linked direct HSK 4 example"
  );
  assert(
    !metaScaffoldPattern.test(draft.hanzi),
    wordId + " should demonstrate direct usage instead of discussing the term"
  );
  metaScaffoldPattern.lastIndex = 0;
  assert(
    !hsk4DirectSentences.has(draft.hanzi),
    wordId + " should not duplicate another direct HSK 4 sentence"
  );
  hsk4DirectSentences.add(draft.hanzi);
});

const gapDrafts = JSON.parse(
  fs.readFileSync(
    path.join(projectRoot, "data", "hsk4-6-gap-examples.json"),
    "utf8"
  )
);
const gapDraftEntries = Object.entries(gapDrafts.examples || {});
const gapSentences = new Set();
const unitFrameSignatures = new Map();

assert(
  gapDrafts.reviewStatus === "generated-draft" &&
    gapDraftEntries.length === 1846 &&
    gapDraftEntries.every(function ([wordId]) {
      return /^hsk[56]-/u.test(wordId);
    }),
  "HSK 5–6 should retain 1,846 gap drafts while HSK 4 retains none"
);

gapDraftEntries.forEach(function ([wordId, draft]) {
  const word = allWords.find(function (candidate) {
    return candidate.id === wordId;
  });
  const frameKey = draft.unitId + ":" + draft.frameFamily;
  const frameSignatures = unitFrameSignatures.get(frameKey) || new Set();
  const frameSignature = word
    ? draft.hanzi.replace(word.hanzi, "{TARGET}")
    : draft.hanzi;
  const openingQuotes = (draft.meaning.match(/“/gu) || []).length;
  const closingQuotes = (draft.meaning.match(/”/gu) || []).length;

  assert(
    word &&
      /^hsk[456]-/u.test(wordId) &&
      draft.hanzi.includes(word.hanzi) &&
      draft.pinyin &&
      draft.meaning &&
      ["term-in-context", "verb-in-context"].includes(draft.frameFamily) &&
      /^hsk[456]-unit-/u.test(draft.unitId),
    wordId + " should be a complete target-linked HSK 4–6 draft"
  );
  assert(
    openingQuotes === closingQuotes,
    wordId + " should use balanced English quotation marks"
  );
  assert(
    !gapSentences.has(draft.hanzi),
    wordId + " should not duplicate another generated gap sentence"
  );
  assert(
    !frameSignatures.has(frameSignature),
    wordId + " should not repeat a frame within its unit and family"
  );

  gapSentences.add(draft.hanzi);
  frameSignatures.add(frameSignature);
  unitFrameSignatures.set(frameKey, frameSignatures);
});

let completeExamples = 0;
const exampleSentences = new Set();
levels.forEach(function (level) {
  const words = curricula[level].units.flatMap(function (unit) {
    return unit.words;
  });
  const examples = words.filter(function (word) {
    return word.example && word.example.hanzi;
  });

  completeExamples += examples.length;
  examples.forEach(function (word) {
    exampleSentences.add(word.example.hanzi);
  });

  if (["hsk1", "hsk2"].includes(level)) {
    assert(
      examples.length === words.length &&
        examples.every(function (word) {
          return ["editorial", "teacher-verified"].includes(
            word.example.reviewStatus
          );
        }),
      level.toUpperCase() + " should keep complete authored example coverage"
    );
  }

  if (level === "hsk3") {
    assert(
      examples.length === words.length,
      "HSK3 should keep complete contextual example coverage"
    );
  }
});

assert(
  completeExamples === 5000 && exampleSentences.size >= 4900,
  "Every official word should retain an example and at least 4,900 sentences should be distinct"
);

levels.slice(2).forEach(function (level) {
  const generatedUnits = curricula[level].units.filter(function (unit) {
    return unit.lesson && unit.lesson.blueprint;
  });
  const patternCounts = new Map();
  let contextualListenUnits = 0;
  let twoContextListenUnits = 0;

  generatedUnits.forEach(function (unit, index) {
    const blueprint = unit.lesson.blueprint;
    patternCounts.set(blueprint, (patternCounts.get(blueprint) || 0) + 1);
    const contextPhraseCount = unit.lesson.listen.phrases.filter(function (phrase) {
        return String(phrase.id || "").includes("context-listen");
      }).length;
    contextualListenUnits += Number(contextPhraseCount >= 1);
    twoContextListenUnits += Number(contextPhraseCount >= 2);

    if (index > 0) {
      assert(
        blueprint !== generatedUnits[index - 1].lesson.blueprint,
        level.toUpperCase() + " should not repeat adjacent generated blueprints"
      );
    }
  });

  assert(
    Math.max(...patternCounts.values()) <= Math.ceil(generatedUnits.length * 0.25),
    level.toUpperCase() + " should cap any one blueprint at 25%"
  );
  assert(
    contextualListenUnits === generatedUnits.length &&
      twoContextListenUnits === generatedUnits.length,
    level.toUpperCase() +
      " should give every generated lesson two contextual Listen phrases"
  );
});

const synonymTarget = {
  id: "target",
  hanzi: "爱护",
  meaning: "to cherish; to treasure"
};
const filteredCandidates = practiceSelection.filterEquivalentMeaningCandidates(
  [
    synonymTarget,
    { id: "same", hanzi: "爱惜", meaning: "To cherish / to treasure" },
    { id: "different", hanzi: "保护", meaning: "to protect" }
  ],
  synonymTarget
);

assert(
  filteredCandidates.length === 1 && filteredCandidates[0].id === "different",
  "Quiz distractors should exclude equivalent normalized English meanings"
);

const practiceWords = Array.from({ length: 20 }, function (_, index) {
  return { id: "word-" + (index + 1), meaning: "meaning " + (index + 1) };
});
const history = [
  { level: "hsk2", wordIds: ["word-20"] },
  { level: "hsk3", wordIds: ["word-1", "word-2", "word-3"] },
  { level: "hsk3", wordIds: ["word-4", "word-5", "word-6"] },
  { level: "hsk3", wordIds: ["word-7", "word-8", "word-9", "word-10"] }
];
const recentWordIds = practiceSelection.getRecentWordIds(history, "hsk3", 2);
const selected = practiceSelection.selectSessionWords(
  practiceWords,
  practiceWords,
  10,
  { recentWordIds }
);

assert(
  recentWordIds.size === 7 && !recentWordIds.has("word-1"),
  "Recency should use only the latest two vocabulary sessions for the active level"
);
assert(
  selected.length === 10 &&
    new Set(selected.map(function (word) {
      return word.id;
    })).size === 10 &&
    selected.every(function (word) {
      return !recentWordIds.has(word.id);
    }),
  "Ordinary practice should choose unique fresh words before recent words"
);

const hsk5SameMeaningWords = curricula.hsk5.units
  .flatMap(function (unit) {
    return unit.words;
  })
  .filter(function (word) {
    return word.meaning === "to cherish; to treasure";
  });

assert(
  hsk5SameMeaningWords.length === 2 &&
    hsk5SameMeaningWords.every(function (word) {
      return String(word.confusedWith || "").includes("not interchangeable");
    }),
  "Same-gloss vocabulary should expose a contrast note in the lesson"
);

const html = fs.readFileSync(path.join(projectRoot, "public", "index.html"), "utf8");
const serviceWorker = fs.readFileSync(
  path.join(projectRoot, "public", "sw.js"),
  "utf8"
);
const appScript = fs.readFileSync(
  path.join(projectRoot, "public", "script.js"),
  "utf8"
);

assert(
  html.includes('src="practice-selection.js?v=0.88.0"') &&
    serviceWorker.includes('"/practice-selection.js?v=0.88.0"'),
  "Practice-selection controls should load online and offline"
);
assert(
  appScript.includes("wordIds: evidence.wordIds") &&
    appScript.includes("RECENT_VOCABULARY_SESSION_LIMIT"),
  "Completed sessions should persist word IDs for recency protection"
);

if (failures.length) {
  console.error("Repetition-control audit failed:");
  failures.forEach(function (failure) {
    console.error("- " + failure);
  });
  process.exit(1);
}

console.log(
  "Repetition-control audit passed: " +
    completeExamples +
    " contextual examples, " +
    exampleSentences.size +
    " distinct example sentences, balanced blueprints, synonym-safe distractors, and two-session recency protection."
);
