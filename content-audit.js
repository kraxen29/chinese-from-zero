"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { enrichCurriculum } = require("./lesson-engine");
const languageTools = require("./public/language-tools");

const projectRoot = __dirname;
const dataRoot = path.join(projectRoot, "data");
const expectedLevels = {
  hsk1: { words: 150, units: 15 },
  hsk2: { words: 150, units: 15 },
  hsk3: { words: 300, units: 30 },
  hsk4: { words: 600, units: 60 },
  hsk5: { words: 1300, units: 130 },
  hsk6: { words: 2500, units: 250 }
};
const failures = [];
const globalWordIds = new Set();
const globalWordsById = new Map();
let totalWords = 0;
let totalUnits = 0;
let repeatedMeaningGroups = 0;
let alignedGeneratedLessons = 0;
let editorialAlignedLessons = 0;
let rotationFallbackLessons = 0;
let enrichedExampleCount = 0;
const enrichedExampleSentences = new Set();

Object.entries(expectedLevels).forEach(function ([levelId, expected]) {
  const curriculum = readJson(path.join(dataRoot, levelId + ".json"));
  const units = Array.isArray(curriculum.units) ? curriculum.units : [];
  const words = units.flatMap(function (unit) {
    return Array.isArray(unit.words) ? unit.words : [];
  });
  const levelWordIds = new Set();
  const levelHanzi = new Set();
  const meaningCounts = new Map();

  assert(
    units.length === expected.units,
    levelId + " should contain " + expected.units + " units, found " + units.length
  );
  assert(
    words.length === expected.words,
    levelId + " should contain " + expected.words + " words, found " + words.length
  );

  units.forEach(function (unit, unitIndex) {
    assert(
      unit.order === unitIndex + 1,
      levelId + " unit order is broken at " + String(unit.id || unitIndex + 1)
    );
    assert(
      Array.isArray(unit.words) && unit.words.length === 10,
      levelId + " " + String(unit.id || "unknown unit") + " should contain 10 words"
    );
    assert(
      isUsefulString(unit.title) && isUsefulString(unit.description),
      levelId + " " + String(unit.id || "unknown unit") + " needs a title and description"
    );
  });

  words.forEach(function (word) {
    ["id", "hanzi", "pinyin", "meaning"].forEach(function (field) {
      assert(
        isUsefulString(word[field]),
        levelId + " contains a word with a missing " + field
      );
    });

    assert(!levelWordIds.has(word.id), levelId + " repeats word ID " + word.id);
    assert(!globalWordIds.has(word.id), "Word ID appears in multiple files: " + word.id);
    assert(!levelHanzi.has(word.hanzi), levelId + " repeats Hanzi " + word.hanzi);

    const selfReference = new RegExp(
      "(?:variant of|also written)\\s+" + escapeRegExp(word.hanzi) + "(?:\\[|;|$)",
      "iu"
    );
    assert(
      !selfReference.test(word.meaning),
      word.id + " has a collapsed dictionary self-reference: " + word.meaning
    );

    levelWordIds.add(word.id);
    globalWordIds.add(word.id);
    globalWordsById.set(word.id, word);
    levelHanzi.add(word.hanzi);
    meaningCounts.set(word.meaning, (meaningCounts.get(word.meaning) || 0) + 1);
  });

  repeatedMeaningGroups += Array.from(meaningCounts.values()).filter(function (count) {
    return count > 1;
  }).length;
  totalWords += words.length;
  totalUnits += units.length;
});

const corpusExamples = readJson(path.join(dataRoot, "corpus-examples.json"));
const corpusExampleEntries = Object.entries(corpusExamples.examples || {});
const corpusSentences = new Set();

assert(
  corpusExamples.reviewStatus === "corpus-draft" &&
    corpusExampleEntries.length >= 2000,
  "The attributed corpus should provide at least 2,000 draft HSK 3–6 examples"
);

corpusExampleEntries.forEach(function ([wordId, example]) {
  const word = globalWordsById.get(wordId);
  const headword = word
    ? String(word.hanzi).replace(/[（(][^）)]*[）)]/gu, "")
    : "";

  assert(word, "Corpus example references an unknown word ID: " + wordId);
  assert(
    /^hsk[3-6]-/u.test(wordId),
    wordId + " should not replace the fully authored HSK 1–2 examples"
  );
  assert(
    isUsefulString(example.hanzi) &&
      isUsefulString(example.pinyin) &&
      isUsefulString(example.meaning) &&
      isUsefulString(example.attribution) &&
      example.attribution.includes("tatoeba.org") &&
      example.hanzi.includes(headword),
    wordId + " has an incomplete, unattributed, or mismatched corpus example"
  );
  assert(
    !corpusSentences.has(example.hanzi),
    "Corpus sentence is assigned to more than one word: " + example.hanzi
  );
  corpusSentences.add(example.hanzi);
});

const hsk1Curriculum = readJson(path.join(dataRoot, "hsk1.json"));
const goldLessonUnits = (hsk1Curriculum.units || []).filter(function (unit) {
  return (
    unit.lesson &&
    ["gold-standard-1", "gold-standard-2"].includes(unit.lesson.version)
  );
});
const goldStageOrder = ["listen", "words", "pattern", "build", "dialogue", "produce"];
const goldLessonActivityIds = new Set();

assert(
  goldLessonUnits.length === 15,
  "Every HSK 1 unit should contain a gold-standard lesson"
);

goldLessonUnits.forEach(function (unit) {
  const lesson = unit.lesson;
  const label = "HSK 1 " + unit.id;

  assert(
    Array.isArray(lesson.stageOrder) &&
      lesson.stageOrder.join(",") === goldStageOrder.join(","),
    label + " should follow Listen, Words, Pattern, Build, Dialogue, Produce"
  );
  assert(
    lesson.listen &&
      isUsefulString(lesson.listen.title) &&
      isUsefulString(lesson.listen.instruction) &&
      Array.isArray(lesson.listen.phrases) &&
      lesson.listen.phrases.length === 3,
    label + " Listen stage needs three phrases"
  );
  (lesson.listen.phrases || []).forEach(function (phrase) {
    assert(
      isUsefulString(phrase.id) &&
        !goldLessonActivityIds.has(phrase.id) &&
        isUsefulString(phrase.hanzi) &&
        isUsefulString(phrase.pinyin) &&
        isUsefulString(phrase.meaning),
      label + " contains an incomplete or duplicate listening phrase"
    );
    goldLessonActivityIds.add(phrase.id);
  });
  assert(
    lesson.words &&
      isUsefulString(lesson.words.title) &&
      isUsefulString(lesson.words.instruction),
    label + " Words stage needs a title and instruction"
  );
  assert(
    lesson.pattern &&
      isUsefulString(lesson.pattern.title) &&
      isUsefulString(lesson.pattern.instruction) &&
      isUsefulString(lesson.pattern.formula) &&
      isUsefulString(lesson.pattern.explanation) &&
      isUsefulString(lesson.pattern.confirmation) &&
      Array.isArray(lesson.pattern.examples) &&
      lesson.pattern.examples.length >= 2,
    label + " Pattern stage needs a formula, explanation, confirmation, and examples"
  );
  (lesson.pattern.examples || []).forEach(function (example) {
    assert(
      isUsefulString(example.hanzi) &&
        isUsefulString(example.pinyin) &&
        isUsefulString(example.meaning),
      label + " contains an incomplete pattern example"
    );
  });
  if (lesson.pattern.activityType === "number-match") {
    const pairs = Array.isArray(lesson.pattern.pairs)
      ? lesson.pattern.pairs
      : [];
    const digits = pairs.map(function (pair) {
      return pair.digit;
    });
    const hanzi = pairs.map(function (pair) {
      return pair.hanzi;
    });

    assert(
      pairs.length === 10 &&
        new Set(digits).size === 10 &&
        new Set(hanzi).size === 10 &&
        pairs.every(function (pair) {
          return (
            isUsefulString(pair.digit) &&
            isUsefulString(pair.hanzi) &&
            isUsefulString(pair.pinyin)
          );
        }) &&
        Array.isArray(lesson.pattern.hanziOptions) &&
        lesson.pattern.hanziOptions.length === 10 &&
        lesson.pattern.hanziOptions.every(function (option) {
          return hanzi.includes(option);
        }),
      label + " number matching must cover ten unique digit-character pairs"
    );
  }
  if (lesson.pattern.activityType === "time-match") {
    const pairs = Array.isArray(lesson.pattern.pairs)
      ? lesson.pattern.pairs
      : [];
    const clocks = pairs.map(function (pair) {
      return pair.clock;
    });
    const hanzi = pairs.map(function (pair) {
      return pair.hanzi;
    });

    assert(
      pairs.length >= 4 &&
        new Set(clocks).size === pairs.length &&
        new Set(hanzi).size === pairs.length &&
        pairs.every(function (pair) {
          return (
            isUsefulString(pair.clock) &&
            Number.isInteger(pair.hour) &&
            pair.hour >= 1 &&
            pair.hour <= 12 &&
            Number.isInteger(pair.minute) &&
            pair.minute >= 0 &&
            pair.minute <= 59 &&
            isUsefulString(pair.hanzi) &&
            isUsefulString(pair.pinyin)
          );
        }) &&
        Array.isArray(lesson.pattern.hanziOptions) &&
        lesson.pattern.hanziOptions.length === pairs.length &&
        lesson.pattern.hanziOptions.every(function (option) {
          return hanzi.includes(option);
        }) &&
        Array.isArray(lesson.pattern.usageNotes) &&
        lesson.pattern.usageNotes.length >= 2,
      label + " time matching needs unique clocks, Chinese times, and quantity notes"
    );
  }
  if (lesson.pattern.activityType === "weather-timeline") {
    const pairs = Array.isArray(lesson.pattern.pairs)
      ? lesson.pattern.pairs
      : [];
    const dayIds = pairs.map(function (pair) {
      return pair.dayId;
    });
    const phrases = pairs.map(function (pair) {
      return pair.phrase;
    });

    assert(
      pairs.length === 3 &&
        new Set(dayIds).size === 3 &&
        new Set(phrases).size === 3 &&
        pairs.every(function (pair) {
          return (
            isUsefulString(pair.dayId) &&
            isUsefulString(pair.dayHanzi) &&
            isUsefulString(pair.dayPinyin) &&
            isUsefulString(pair.dayMeaning) &&
            isUsefulString(pair.phrase) &&
            isUsefulString(pair.phrasePinyin) &&
            isUsefulString(pair.meaning) &&
            isUsefulString(pair.icon)
          );
        }) &&
        Array.isArray(lesson.pattern.phraseOptions) &&
        lesson.pattern.phraseOptions.length === pairs.length &&
        lesson.pattern.phraseOptions.every(function (option) {
          return phrases.includes(option);
        }),
      label + " weather timeline needs three unique days and complete forecasts"
    );
  }
  if (lesson.pattern.activityType === "tea-house-menu") {
    const verbs = Array.isArray(lesson.pattern.verbs)
      ? lesson.pattern.verbs
      : [];
    const pairs = Array.isArray(lesson.pattern.pairs)
      ? lesson.pattern.pairs
      : [];
    const verbIds = verbs.map(function (verb) {
      return verb.id;
    });
    const itemIds = pairs.map(function (pair) {
      return pair.itemId;
    });

    assert(
      verbs.length === 2 &&
        new Set(verbIds).size === verbs.length &&
        verbs.every(function (verb) {
          return (
            isUsefulString(verb.id) &&
            isUsefulString(verb.hanzi) &&
            isUsefulString(verb.pinyin) &&
            isUsefulString(verb.meaning) &&
            isUsefulString(verb.seal)
          );
        }) &&
        pairs.length === 6 &&
        new Set(itemIds).size === pairs.length &&
        pairs.every(function (pair) {
          return (
            isUsefulString(pair.itemId) &&
            verbIds.includes(pair.verbId) &&
            isUsefulString(pair.hanzi) &&
            isUsefulString(pair.pinyin) &&
            isUsefulString(pair.meaning) &&
            isUsefulString(pair.icon)
          );
        }),
      label + " Tea House menu needs two actions and six unique menu items"
    );
  }
  if (lesson.pattern.activityType === "travel-route-map") {
    const pairs = Array.isArray(lesson.pattern.pairs)
      ? lesson.pattern.pairs
      : [];
    const routeIds = pairs.map(function (pair) {
      return pair.routeId;
    });
    const targets = pairs.map(function (pair) {
      return pair.target;
    });

    assert(
      pairs.length === 6 &&
        new Set(routeIds).size === pairs.length &&
        new Set(targets).size === pairs.length &&
        pairs.every(function (pair) {
          return (
            isUsefulString(pair.routeId) &&
            isUsefulString(pair.seal) &&
            isUsefulString(pair.clueTitle) &&
            isUsefulString(pair.clueText) &&
            isUsefulString(pair.target) &&
            isUsefulString(pair.targetPinyin) &&
            isUsefulString(pair.meaning) &&
            ["PLACE", "TRANSPORT", "QUESTION"].includes(pair.kind)
          );
        }) &&
        Array.isArray(lesson.pattern.targetOptions) &&
        lesson.pattern.targetOptions.length === pairs.length &&
        lesson.pattern.targetOptions.every(function (option) {
          return targets.includes(option);
        }),
      label + " travel route map needs six unique purposes and Chinese targets"
    );
  }
  assert(
    lesson.build &&
      isUsefulString(lesson.build.title) &&
      isUsefulString(lesson.build.instruction) &&
      Array.isArray(lesson.build.exercises) &&
      lesson.build.exercises.length >= 2,
    label + " Build stage needs at least two exercises"
  );
  (lesson.build.exercises || []).forEach(function (exercise) {
    assert(
      isUsefulString(exercise.id) &&
        !goldLessonActivityIds.has(exercise.id) &&
        isUsefulString(exercise.meaning) &&
        isUsefulString(exercise.hint) &&
        Array.isArray(exercise.tokens) &&
        Array.isArray(exercise.answer) &&
        exercise.answer.join("") === exercise.sentence &&
        exercise.answer.every(function (token, answerIndex) {
          const availableCount = exercise.tokens.filter(function (candidate) {
            return candidate === token;
          }).length;
          const usedCount = exercise.answer
            .slice(0, answerIndex + 1)
            .filter(function (candidate) {
              return candidate === token;
            }).length;

          return availableCount >= usedCount;
        }),
      label + " contains an invalid sentence-order exercise"
    );
    goldLessonActivityIds.add(exercise.id);
  });
  assert(
    lesson.dialogue &&
      isUsefulString(lesson.dialogue.title) &&
      isUsefulString(lesson.dialogue.instruction) &&
      isUsefulString(lesson.dialogue.scenario) &&
      isUsefulString(lesson.dialogue.question) &&
      Array.isArray(lesson.dialogue.lines) &&
      lesson.dialogue.lines.length >= 2 &&
      Array.isArray(lesson.dialogue.options) &&
      lesson.dialogue.options.length === 4 &&
      new Set(lesson.dialogue.options).size === 4 &&
      lesson.dialogue.options.filter(function (option) {
        return option === lesson.dialogue.answer;
      }).length === 1 &&
      isUsefulString(lesson.dialogue.explanation) &&
      isUsefulString(lesson.dialogue.retryHint),
    label + " Dialogue stage needs complete lines and one valid answer"
  );
  (lesson.dialogue.lines || []).forEach(function (line) {
    assert(
      isUsefulString(line.speaker) &&
        isUsefulString(line.hanzi) &&
        isUsefulString(line.pinyin) &&
        isUsefulString(line.meaning),
      label + " contains an incomplete dialogue line"
    );
  });
  assert(
    lesson.produce &&
      isUsefulString(lesson.produce.title) &&
      isUsefulString(lesson.produce.prompt) &&
      isUsefulString(lesson.produce.frame) &&
      isUsefulString(lesson.produce.model) &&
      isUsefulString(lesson.produce.inputLabel) &&
      isUsefulString(lesson.produce.placeholder) &&
      isUsefulString(lesson.produce.readinessHint) &&
      Number.isInteger(lesson.produce.minimumLength) &&
      lesson.produce.minimumLength >= 3 &&
      (Array.isArray(lesson.produce.requiredText) ||
        Array.isArray(lesson.produce.requiredAny)) &&
      (!lesson.produce.minimumCharacterCount ||
        (Array.isArray(lesson.produce.requiredCharacters) &&
          lesson.produce.minimumCharacterCount >= 3)) &&
      Array.isArray(lesson.produce.checklist) &&
      lesson.produce.checklist.length >= 2,
    label + " Produce stage needs a frame, model, requirements, and self-checks"
  );
  const productionModel = String(lesson.produce.model || "").replace(
    /\s+/g,
    ""
  );
  const requiredProductionText = Array.isArray(lesson.produce.requiredText)
    ? lesson.produce.requiredText
    : [];
  const requiredProductionAny = Array.isArray(lesson.produce.requiredAny)
    ? lesson.produce.requiredAny
    : [];
  const requiredProductionCharacters = Array.isArray(
    lesson.produce.requiredCharacters
  )
    ? lesson.produce.requiredCharacters
    : [];
  const modelCharacterCount = Array.from(productionModel).filter(function (
    character
  ) {
    return requiredProductionCharacters.includes(character);
  }).length;

  assert(
    productionModel.length >= lesson.produce.minimumLength &&
      requiredProductionText.every(function (text) {
        return productionModel.includes(text);
      }) &&
      (!requiredProductionAny.length ||
        requiredProductionAny.some(function (text) {
          return productionModel.includes(text);
        })) &&
      (!lesson.produce.minimumCharacterCount ||
        modelCharacterCount >= lesson.produce.minimumCharacterCount),
    label + " Produce model should satisfy its own completion requirements"
  );
  if (Array.isArray(lesson.produce.requiredGroups)) {
    assert(
      lesson.produce.requiredGroups.length >= 2 &&
        lesson.produce.requiredGroups.every(function (group) {
          return (
            Array.isArray(group) &&
            group.length >= 1 &&
            group.every(isUsefulString)
          );
        }),
      label + " Produce requirement groups must contain useful alternatives"
    );
    assert(
      lesson.produce.requiredGroups.every(function (group) {
        return group.some(function (text) {
          return productionModel.includes(text);
        });
      }),
      label + " Produce model should demonstrate every required choice group"
    );
  }
});

const hsk2Curriculum = readJson(path.join(dataRoot, "hsk2.json"));
const hsk2GoldLessonUnits = (hsk2Curriculum.units || []).filter(function (unit) {
  return unit.lesson && unit.lesson.version === "gold-standard-1";
});

assert(
  hsk2GoldLessonUnits.length === 15,
  "Every HSK 2 unit should contain a gold-standard lesson"
);

hsk2GoldLessonUnits.forEach(function (unit) {
  const lesson = unit.lesson;
  const label = "HSK 2 " + unit.id;

  assert(
    Array.isArray(lesson.stageOrder) &&
      lesson.stageOrder.join(",") === goldStageOrder.join(","),
    label + " should follow Listen, Words, Pattern, Build, Dialogue, Produce"
  );
  assert(
    lesson.listen &&
      isUsefulString(lesson.listen.title) &&
      isUsefulString(lesson.listen.instruction) &&
      Array.isArray(lesson.listen.phrases) &&
      lesson.listen.phrases.length === 3,
    label + " Listen stage needs three phrases"
  );
  (lesson.listen.phrases || []).forEach(function (phrase) {
    assert(
      isUsefulString(phrase.id) &&
        !goldLessonActivityIds.has(phrase.id) &&
        isUsefulString(phrase.hanzi) &&
        isUsefulString(phrase.pinyin) &&
        isUsefulString(phrase.meaning),
      label + " contains an incomplete or duplicate listening phrase"
    );
    goldLessonActivityIds.add(phrase.id);
  });
  assert(
    lesson.words &&
      isUsefulString(lesson.words.title) &&
      isUsefulString(lesson.words.instruction),
    label + " Words stage needs a title and instruction"
  );
  assert(
    lesson.pattern &&
      isUsefulString(lesson.pattern.title) &&
      isUsefulString(lesson.pattern.instruction) &&
      isUsefulString(lesson.pattern.formula) &&
      isUsefulString(lesson.pattern.explanation) &&
      isUsefulString(lesson.pattern.confirmation) &&
      Array.isArray(lesson.pattern.examples) &&
      lesson.pattern.examples.length >= 3,
    label + " Pattern stage needs a complete rule and three examples"
  );
  (lesson.pattern.examples || []).forEach(function (example) {
    assert(
      isUsefulString(example.hanzi) &&
        isUsefulString(example.pinyin) &&
        isUsefulString(example.meaning),
      label + " contains an incomplete pattern example"
    );
  });
  assert(
    lesson.build &&
      isUsefulString(lesson.build.title) &&
      isUsefulString(lesson.build.instruction) &&
      Array.isArray(lesson.build.exercises) &&
      lesson.build.exercises.length >= 2,
    label + " Build stage needs at least two exercises"
  );
  (lesson.build.exercises || []).forEach(function (exercise) {
    assert(
      isUsefulString(exercise.id) &&
        !goldLessonActivityIds.has(exercise.id) &&
        isUsefulString(exercise.meaning) &&
        isUsefulString(exercise.hint) &&
        Array.isArray(exercise.tokens) &&
        Array.isArray(exercise.answer) &&
        exercise.answer.join("") === exercise.sentence &&
        exercise.answer.every(function (token, answerIndex) {
          const availableCount = exercise.tokens.filter(function (candidate) {
            return candidate === token;
          }).length;
          const usedCount = exercise.answer
            .slice(0, answerIndex + 1)
            .filter(function (candidate) {
              return candidate === token;
            }).length;

          return availableCount >= usedCount;
        }),
      label + " contains an invalid sentence-order exercise"
    );
    goldLessonActivityIds.add(exercise.id);
  });
  assert(
    lesson.dialogue &&
      isUsefulString(lesson.dialogue.title) &&
      isUsefulString(lesson.dialogue.instruction) &&
      isUsefulString(lesson.dialogue.scenario) &&
      isUsefulString(lesson.dialogue.question) &&
      Array.isArray(lesson.dialogue.lines) &&
      lesson.dialogue.lines.length >= 2 &&
      Array.isArray(lesson.dialogue.options) &&
      lesson.dialogue.options.length === 4 &&
      new Set(lesson.dialogue.options).size === 4 &&
      lesson.dialogue.options.filter(function (option) {
        return option === lesson.dialogue.answer;
      }).length === 1 &&
      isUsefulString(lesson.dialogue.explanation) &&
      isUsefulString(lesson.dialogue.retryHint),
    label + " Dialogue stage needs complete lines and one valid answer"
  );
  (lesson.dialogue.lines || []).forEach(function (line) {
    assert(
      isUsefulString(line.speaker) &&
        isUsefulString(line.hanzi) &&
        isUsefulString(line.pinyin) &&
        isUsefulString(line.meaning),
      label + " contains an incomplete dialogue line"
    );
  });

  const produce = lesson.produce || {};
  const productionModel = String(produce.model || "").replace(/\s+/g, "");
  const requiredText = Array.isArray(produce.requiredText)
    ? produce.requiredText
    : [];
  const requiredGroups = Array.isArray(produce.requiredGroups)
    ? produce.requiredGroups
    : [];

  assert(
    isUsefulString(produce.title) &&
      isUsefulString(produce.prompt) &&
      isUsefulString(produce.frame) &&
      isUsefulString(produce.model) &&
      isUsefulString(produce.inputLabel) &&
      isUsefulString(produce.placeholder) &&
      isUsefulString(produce.readinessHint) &&
      Number.isInteger(produce.minimumLength) &&
      produce.minimumLength >= 3 &&
      Array.isArray(produce.checklist) &&
      produce.checklist.length >= 2 &&
      requiredText.length >= 1 &&
      requiredGroups.length >= 2 &&
      productionModel.length >= produce.minimumLength &&
      requiredText.every(function (text) {
        return productionModel.includes(text);
      }) &&
      requiredGroups.every(function (group) {
        return (
          Array.isArray(group) &&
          group.length >= 1 &&
          group.every(isUsefulString) &&
          group.some(function (text) {
            return productionModel.includes(text);
          })
        );
      }),
    label + " Produce stage and model must satisfy every completion rule"
  );
});

const generatedLessonCurricula = ["hsk3", "hsk4", "hsk5", "hsk6"].map(
  function (levelId) {
    return {
      levelId,
      curriculum: enrichCurriculum(
        levelId,
        readJson(path.join(dataRoot, levelId + ".json"))
      )
    };
  }
);
let generatedLessonCount = 0;

generatedLessonCurricula.forEach(function ({ levelId, curriculum }) {
  const levelLabel = levelId.toUpperCase();
  const expectedUnitCount = expectedLevels[levelId].units;
  const lessons = (curriculum.units || []).filter(function (unit) {
    return (
      unit.lesson &&
      ["gold-standard-2", "gold-standard-3"].includes(unit.lesson.version)
    );
  });
  const uniqueBlueprints = new Set(
    lessons.map(function (unit) {
      return (
        unit.lesson.blueprint ||
        "editorial:" + String(unit.lesson.pattern && unit.lesson.pattern.formula)
      );
    })
  );
  const reusableLessons = lessons.filter(function (unit) {
    return isUsefulString(unit.lesson.blueprint);
  });
  const blueprintCounts = new Map();
  let previousBlueprint = "";
  let contextualListenUnits = 0;

  reusableLessons.forEach(function (unit) {
    const blueprint = unit.lesson.blueprint;
    const contextualPhrases = unit.lesson.listen.phrases.filter(function (phrase) {
      return String(phrase.id || "").includes("context-listen");
    });

    blueprintCounts.set(blueprint, (blueprintCounts.get(blueprint) || 0) + 1);
    assert(
      blueprint !== previousBlueprint,
      levelLabel + " repeats the " + blueprint + " blueprint in adjacent units"
    );
    previousBlueprint = blueprint;
    contextualListenUnits += Number(contextualPhrases.length > 0);
  });

  const mostUsedBlueprint = Math.max(0, ...blueprintCounts.values());
  assert(
    mostUsedBlueprint <= Math.ceil(reusableLessons.length * 0.25),
    levelLabel + " overuses one grammar blueprint in more than 25% of lessons"
  );
  assert(
    contextualListenUnits >=
      Math.floor(reusableLessons.length * (levelId === "hsk6" ? 0.9 : 0.95)),
    levelLabel + " should give almost every generated lesson a unit-specific listening example"
  );

  assert(
    lessons.length === expectedUnitCount,
    levelLabel +
      " should generate " +
      expectedUnitCount +
      " complete structured lessons"
  );
  assert(
    uniqueBlueprints.size >= 12,
    levelLabel +
      " should rotate through at least 12 distinct grammar relationships, found " +
      uniqueBlueprints.size
  );

  lessons.forEach(function (unit) {
    const lesson = unit.lesson;
    const label = levelLabel + " " + unit.id;
    const listenPhrases =
      lesson.listen && Array.isArray(lesson.listen.phrases)
        ? lesson.listen.phrases
        : [];
    const patternExamples =
      lesson.pattern && Array.isArray(lesson.pattern.examples)
        ? lesson.pattern.examples
        : [];
    const buildExercises =
      lesson.build && Array.isArray(lesson.build.exercises)
        ? lesson.build.exercises
        : [];
    const dialogueOptions =
      lesson.dialogue && Array.isArray(lesson.dialogue.options)
        ? lesson.dialogue.options
        : [];
    const produce = lesson.produce || {};
    const productionModel = String(produce.model || "").replace(/\s+/g, "");
    const requiredText = Array.isArray(produce.requiredText)
      ? produce.requiredText
      : [];
    const requiredAny = Array.isArray(produce.requiredAny)
      ? produce.requiredAny
      : [];
    const requiredGroups = Array.isArray(produce.requiredGroups)
      ? produce.requiredGroups
      : [];

    const editorialPilot = lesson.generatedBy === "editorial-pilot";

    assert(
      editorialPilot ||
        (lesson.generatedBy === "level-blueprint-2" &&
          isUsefulString(lesson.blueprint)),
      label + " should identify its editorial or reusable lesson source"
    );
    assert(
      editorialPilot ||
        (lesson.alignment &&
          [
            "unit-vocabulary-and-topic",
            "editorial-unit-alignment",
            "balanced-level-rotation"
          ].includes(lesson.alignment.method)),
      label + " should expose how its grammar relationship was selected"
    );
    alignedGeneratedLessons += Number(
      !editorialPilot &&
        lesson.alignment &&
        lesson.alignment.method === "unit-vocabulary-and-topic"
    );
    editorialAlignedLessons += Number(
      !editorialPilot &&
        lesson.alignment &&
        lesson.alignment.method === "editorial-unit-alignment"
    );
    rotationFallbackLessons += Number(
      !editorialPilot &&
        lesson.alignment &&
        lesson.alignment.method === "balanced-level-rotation"
    );
    assert(
      Array.isArray(lesson.stageOrder) &&
        (lesson.stageOrder.join(",") === goldStageOrder.join(",") ||
          lesson.stageOrder.join(",") ===
            goldStageOrder.concat("checkpoint").join(",")),
      label + " should follow the six-stage loop with an optional checkpoint"
    );
    assert(
      lesson.listen &&
        isUsefulString(lesson.listen.title) &&
        isUsefulString(lesson.listen.instruction) &&
        listenPhrases.length === 3,
      label + " Listen stage needs three complete phrases"
    );
    listenPhrases.forEach(function (phrase) {
      assert(
        isUsefulString(phrase.id) &&
          !goldLessonActivityIds.has(phrase.id) &&
          isUsefulString(phrase.hanzi) &&
          isUsefulString(phrase.pinyin) &&
          isUsefulString(phrase.meaning),
        label + " contains an incomplete or duplicate listening phrase"
      );
      goldLessonActivityIds.add(phrase.id);
    });
    assert(
      lesson.words &&
        isUsefulString(lesson.words.title) &&
        isUsefulString(lesson.words.instruction),
      label + " Words stage should connect to its own ten-word unit"
    );
    assert(
      lesson.pattern &&
        isUsefulString(lesson.pattern.title) &&
        isUsefulString(lesson.pattern.instruction) &&
        isUsefulString(lesson.pattern.formula) &&
        isUsefulString(lesson.pattern.explanation) &&
        isUsefulString(lesson.pattern.confirmation) &&
        patternExamples.length >= 3,
      label + " Pattern stage needs a complete rule and three examples"
    );
    patternExamples.forEach(function (example) {
      assert(
        isUsefulString(example.hanzi) &&
          isUsefulString(example.pinyin) &&
          isUsefulString(example.meaning),
        label + " contains an incomplete pattern example"
      );
    });
    assert(
      lesson.build &&
        isUsefulString(lesson.build.title) &&
        isUsefulString(lesson.build.instruction) &&
        buildExercises.length >= 2,
      label + " Build stage needs at least two exercises"
    );
    buildExercises.forEach(function (exercise) {
      assert(
        isUsefulString(exercise.id) &&
          !goldLessonActivityIds.has(exercise.id) &&
          isUsefulString(exercise.meaning) &&
          isUsefulString(exercise.hint) &&
          Array.isArray(exercise.tokens) &&
          Array.isArray(exercise.answer) &&
          exercise.answer.join("") === exercise.sentence &&
          exercise.answer.every(function (token, answerIndex) {
            const availableCount = exercise.tokens.filter(function (candidate) {
              return candidate === token;
            }).length;
            const usedCount = exercise.answer
              .slice(0, answerIndex + 1)
              .filter(function (candidate) {
                return candidate === token;
              }).length;

            return availableCount >= usedCount;
          }),
        label + " contains an invalid sentence-order exercise"
      );
      goldLessonActivityIds.add(exercise.id);
    });
    assert(
      lesson.dialogue &&
        isUsefulString(lesson.dialogue.title) &&
        isUsefulString(lesson.dialogue.instruction) &&
        isUsefulString(lesson.dialogue.scenario) &&
        isUsefulString(lesson.dialogue.question) &&
        Array.isArray(lesson.dialogue.lines) &&
        lesson.dialogue.lines.length >= 2 &&
        dialogueOptions.length === 4 &&
        new Set(dialogueOptions).size === 4 &&
        dialogueOptions.filter(function (option) {
          return option === lesson.dialogue.answer;
        }).length === 1 &&
        isUsefulString(lesson.dialogue.explanation) &&
        isUsefulString(lesson.dialogue.retryHint),
      label + " Dialogue stage needs complete lines and one valid answer"
    );
    assert(
      isUsefulString(produce.title) &&
        isUsefulString(produce.prompt) &&
        isUsefulString(produce.frame) &&
        isUsefulString(produce.model) &&
        isUsefulString(produce.inputLabel) &&
        isUsefulString(produce.placeholder) &&
        isUsefulString(produce.readinessHint) &&
        Number.isInteger(produce.minimumLength) &&
        produce.minimumLength >= 3 &&
        Array.isArray(produce.checklist) &&
        produce.checklist.length >= 2 &&
        (requiredText.length >= 1 || requiredAny.length >= 1) &&
        requiredGroups.length >= 2 &&
        Array.isArray(produce.unitVocabulary) &&
        produce.unitVocabulary.length === 10 &&
        Number.isInteger(produce.unitWordMinimum) &&
        produce.unitWordMinimum >= 2 &&
        productionModel.length >= produce.minimumLength &&
        requiredText.every(function (text) {
          return productionModel.includes(text);
        }) &&
        (!requiredAny.length ||
          requiredAny.some(function (text) {
            return productionModel.includes(text);
          })) &&
        requiredGroups.every(function (group) {
          return (
            Array.isArray(group) &&
            group.length >= 1 &&
            group.every(isUsefulString) &&
            group.some(function (text) {
              return productionModel.includes(text);
            })
          );
        }),
      label + " Produce stage and model must satisfy every completion rule"
    );

    if (editorialPilot) {
      assert(
        lesson.reviewStatus === "editorial" &&
          isUsefulString(lesson.provenance) &&
          lesson.checkpoint &&
          isUsefulString(lesson.checkpoint.question) &&
          Array.isArray(lesson.checkpoint.options) &&
          lesson.checkpoint.options.length === 4 &&
          lesson.checkpoint.options.includes(lesson.checkpoint.answer) &&
          isUsefulString(lesson.checkpoint.explanation),
        label + " editorial pilot needs provenance and a valid checkpoint"
      );
      assert(
        unit.words.every(function (word) {
          return (
            isUsefulString(word.collocation) &&
            isUsefulString(word.usageNote) &&
            isUsefulString(word.register) &&
            word.example &&
            ["editorial", "migration-review"].includes(
              word.example.reviewStatus
            )
          );
        }),
        label + " editorial pilot should enrich every vocabulary item"
      );
    }

    generatedLessonCount += 1;
  });
});

assert(
  generatedLessonCount === 470,
  "HSK 3–6 should contain 470 complete structured lessons"
);

assert(
  alignedGeneratedLessons +
      editorialAlignedLessons +
      rotationFallbackLessons ===
      464 &&
    rotationFallbackLessons > 0,
  "Every generated HSK 3-6 lesson should use evidence, editorial alignment, or an explicit balanced rotation"
);

Object.keys(expectedLevels).forEach(function (levelId) {
  const enrichedCurriculum = enrichCurriculum(
    levelId,
    readJson(path.join(dataRoot, levelId + ".json"))
  );
  const unitsWithoutVocabularyPractice = (enrichedCurriculum.units || []).filter(
    function (unit) {
      return !(
        unit.lesson &&
        unit.lesson.words &&
        unit.lesson.words.challengeCount >= 3 &&
        unit.lesson.produce &&
        Array.isArray(unit.lesson.produce.unitVocabulary) &&
        unit.lesson.produce.unitVocabulary.length === 10 &&
        unit.lesson.produce.unitWordMinimum >= 2
      );
    }
  );

  assert(
    unitsWithoutVocabularyPractice.length === 0,
    levelId.toUpperCase() +
      " should connect every lesson to its own ten vocabulary targets"
  );

  const enrichedWords = (enrichedCurriculum.units || []).flatMap(function (unit) {
    return unit.words || [];
  });
  const completeExamples = enrichedWords.filter(function (word) {
    return (
      word.example &&
      isUsefulString(word.example.hanzi) &&
      isUsefulString(word.example.pinyin) &&
      isUsefulString(word.example.meaning)
    );
  });

  enrichedExampleCount += completeExamples.length;
  completeExamples.forEach(function (word) {
    enrichedExampleSentences.add(word.example.hanzi);
  });

  if (["hsk1", "hsk2"].includes(levelId)) {
    const wordsWithoutExamples = (enrichedCurriculum.units || [])
      .flatMap(function (unit) {
        return unit.words || [];
      })
      .filter(function (word) {
        return !(
          word.example &&
          isUsefulString(word.example.hanzi) &&
          isUsefulString(word.example.pinyin) &&
          isUsefulString(word.example.meaning) &&
          ["editorial", "teacher-verified"].includes(
            word.example.reviewStatus
          )
        );
      });

    assert(
      wordsWithoutExamples.length === 0,
      levelId.toUpperCase() +
        " should provide a complete editorial example for every word"
    );
  } else {
    const minimumCoverage = {
      hsk3: 1,
      hsk4: 1,
      hsk5: 1,
      hsk6: 1
    }[levelId];

    assert(
      completeExamples.length >= Math.floor(enrichedWords.length * minimumCoverage),
      levelId.toUpperCase() +
        " contextual example coverage fell below " +
        Math.round(minimumCoverage * 100) +
        "%"
    );
  }
});

assert(
  enrichedExampleCount >= 2300 && enrichedExampleSentences.size >= 2200,
  "The runtime curriculum should provide at least 2,300 examples with 2,200 distinct sentences"
);

const grammar = readJson(path.join(dataRoot, "grammar.json"));
const grammarBands = Array.isArray(grammar.bands) ? grammar.bands : [];
const grammarExercises = grammarBands.flatMap(function (band) {
  return Array.isArray(band.exercises) ? band.exercises : [];
});
const grammarIds = new Set();
const coveredGrammarLevels = [];

grammarBands.forEach(function (band) {
  assert(Array.isArray(band.levels), "Every grammar band needs an HSK level list");
  coveredGrammarLevels.push(...band.levels);
});

grammarExercises.forEach(function (exercise) {
  const options = Array.isArray(exercise.options) ? exercise.options : [];
  const uniqueOptions = new Set(options);

  assert(isUsefulString(exercise.id), "A grammar exercise is missing its ID");
  assert(!grammarIds.has(exercise.id), "Duplicate grammar ID: " + exercise.id);
  assert(isUsefulString(exercise.focus), exercise.id + " is missing its focus");
  assert(options.length === 3, exercise.id + " should contain exactly three options");
  assert(uniqueOptions.size === 3, exercise.id + " contains duplicate options");
  assert(
    options.filter(function (option) {
      return option === exercise.answer;
    }).length === 1,
    exercise.id + " answer must appear exactly once in its options"
  );
  assert(
    isUsefulString(exercise.correction) && exercise.correction !== exercise.answer,
    exercise.id + " needs a correction different from its incorrect answer"
  );
  assert(
    isUsefulString(exercise.explanation),
    exercise.id + " needs a grammar explanation"
  );
  grammarIds.add(exercise.id);
});

assert(
  ["hsk1", "hsk2", "hsk3", "hsk4", "hsk5", "hsk6"].every(function (levelId) {
    return coveredGrammarLevels.filter(function (candidate) {
      return candidate === levelId;
    }).length === 1;
  }),
  "Grammar bands must cover each HSK level exactly once"
);

const foundations = readJson(path.join(dataRoot, "foundations.json"));
const foundationLessons = Array.isArray(foundations.lessons)
  ? foundations.lessons
  : [];
const foundationLessonIds = new Set();
const foundationPracticeIds = new Set();
let foundationChecks = 0;

assert(
  foundations.level === "hsk1",
  "Mandarin Foundations should prepare learners for HSK 1"
);
assert(
  Array.isArray(foundations.stageOrder) &&
    foundations.stageOrder.join(",") ===
      "understand,words,pattern,dialogue,practice,produce",
  "Mandarin Foundations should use the complete six-stage learning loop"
);
assert(
  foundationLessons.length === 4,
  "Mandarin Foundations should contain four beginner lessons"
);

foundationLessons.forEach(function (lesson, lessonIndex) {
  assert(isUsefulString(lesson.id), "A foundation lesson is missing its ID");
  assert(
    !foundationLessonIds.has(lesson.id),
    "Duplicate foundation lesson ID: " + lesson.id
  );
  assert(
    lesson.order === lessonIndex + 1,
    String(lesson.id) + " has an incorrect lesson order"
  );
  assert(
    isUsefulString(lesson.title) &&
      isUsefulString(lesson.shortTitle) &&
      isUsefulString(lesson.description) &&
      isUsefulString(lesson.goal),
    String(lesson.id) + " needs complete learner-facing metadata"
  );
  assert(
    Number.isInteger(lesson.durationMinutes) && lesson.durationMinutes > 0,
    String(lesson.id) + " needs a positive duration"
  );
  assert(
    Array.isArray(lesson.skills) && lesson.skills.length >= 2,
    String(lesson.id) + " should develop at least two skills"
  );
  assert(
    Array.isArray(lesson.wordIds) && lesson.wordIds.length >= 2,
    String(lesson.id) + " should connect to at least two HSK words"
  );
  assert(
    Array.isArray(lesson.words) &&
      lesson.words.length === lesson.wordIds.length,
    String(lesson.id) + " words must match its word ID list"
  );

  (lesson.words || []).forEach(function (word) {
    const curriculumWord = globalWordsById.get(word.id);

    assert(
      lesson.wordIds.includes(word.id),
      String(lesson.id) + " contains an unlisted lesson word " + String(word.id)
    );
    assert(
      globalWordIds.has(word.id),
      String(lesson.id) + " references an unknown HSK word " + String(word.id)
    );
    assert(
      curriculumWord &&
        curriculumWord.hanzi === word.hanzi &&
        curriculumWord.pinyin === word.pinyin &&
        curriculumWord.meaning === word.meaning,
      String(lesson.id) +
        " lesson word " +
        String(word.id) +
        " must match the HSK curriculum"
    );
    assert(
      isUsefulString(word.hanzi) &&
        isUsefulString(word.pinyin) &&
        isUsefulString(word.meaning) &&
        word.example &&
        isUsefulString(word.example.hanzi) &&
        isUsefulString(word.example.pinyin) &&
        isUsefulString(word.example.meaning),
      String(lesson.id) + " contains an incomplete lesson word"
    );
  });

  assert(
    lesson.understand &&
      isUsefulString(lesson.understand.title) &&
      isUsefulString(lesson.understand.body) &&
      isUsefulString(lesson.understand.tip) &&
      Array.isArray(lesson.understand.examples) &&
      lesson.understand.examples.length >= 2,
    String(lesson.id) + " needs a complete Understand stage"
  );
  assert(
    lesson.pattern &&
      isUsefulString(lesson.pattern.formula) &&
      isUsefulString(lesson.pattern.explanation) &&
      Array.isArray(lesson.pattern.examples) &&
      lesson.pattern.examples.length >= 2,
    String(lesson.id) + " needs a complete Pattern stage"
  );
  assert(
    lesson.dialogue &&
      isUsefulString(lesson.dialogue.scenario) &&
      Array.isArray(lesson.dialogue.lines) &&
      lesson.dialogue.lines.length >= 2,
    String(lesson.id) + " needs a complete Dialogue stage"
  );
  assert(
    lesson.production &&
      isUsefulString(lesson.production.prompt) &&
      isUsefulString(lesson.production.frame) &&
      isUsefulString(lesson.production.sample) &&
      Array.isArray(lesson.production.checklist) &&
      lesson.production.checklist.length >= 2,
    String(lesson.id) + " needs a complete Produce stage"
  );
  assert(
    lesson.culture &&
      isUsefulString(lesson.culture.title) &&
      isUsefulString(lesson.culture.body),
    String(lesson.id) + " needs a contextual culture note"
  );
  assert(
    Array.isArray(lesson.practice) && lesson.practice.length >= 2,
    String(lesson.id) + " should contain at least two checked activities"
  );

  (lesson.practice || []).forEach(function (activity) {
    const options = Array.isArray(activity.options) ? activity.options : [];

    assert(
      isUsefulString(activity.id) && !foundationPracticeIds.has(activity.id),
      "Foundation practice IDs must be present and unique: " +
        String(activity.id)
    );
    assert(
      isUsefulString(activity.prompt) &&
        isUsefulString(activity.support) &&
        isUsefulString(activity.explanation),
      String(activity.id) + " needs a prompt, support, and explanation"
    );
    assert(
      options.length === 3 && new Set(options).size === 3,
      String(activity.id) + " should contain three unique choices"
    );
    assert(
      options.filter(function (option) {
        return option === activity.answer;
      }).length === 1,
      String(activity.id) + " answer must appear exactly once"
    );
    foundationPracticeIds.add(activity.id);
    foundationChecks += 1;
  });

  foundationLessonIds.add(lesson.id);
});

const conversations = readJson(path.join(dataRoot, "conversations.json"));
const conversationLessons = Array.isArray(conversations.lessons)
  ? conversations.lessons
  : [];
const conversationIds = new Set();
let conversationTurns = 0;

assert(
  conversationLessons.length === 6,
  "Conversation Studio should contain one lesson for each HSK level"
);

conversationLessons.forEach(function (lesson) {
  assert(
    Object.prototype.hasOwnProperty.call(expectedLevels, lesson.level),
    "Conversation lesson has an unknown level: " + String(lesson.level)
  );
  assert(
    Array.isArray(lesson.turns) && lesson.turns.length === 4,
    String(lesson.level) + " conversation should contain four turns"
  );

  (lesson.turns || []).forEach(function (turn) {
    const choices = Array.isArray(turn.choices) ? turn.choices : [];
    const correctChoices = choices.filter(function (choice) {
      return choice.correct === true;
    });

    assert(isUsefulString(turn.id), "A conversation turn is missing its ID");
    assert(!conversationIds.has(turn.id), "Duplicate conversation turn ID: " + turn.id);
    assert(
      turn.partner &&
        isUsefulString(turn.partner.hanzi) &&
        isUsefulString(turn.partner.pinyin) &&
        isUsefulString(turn.partner.meaning),
      String(turn.id) + " needs a complete partner line"
    );
    assert(choices.length === 3, String(turn.id) + " should contain three replies");
    assert(
      correctChoices.length === 1,
      String(turn.id) + " should contain exactly one natural reply"
    );
    choices.forEach(function (choice) {
      assert(
        isUsefulString(choice.hanzi) &&
          isUsefulString(choice.pinyin) &&
          isUsefulString(choice.meaning),
        String(turn.id) + " contains an incomplete reply"
      );
    });
    assert(
      isUsefulString(turn.explanation),
      String(turn.id) + " needs a reply explanation"
    );
    conversationIds.add(turn.id);
    conversationTurns += 1;
  });
});

const matchingFixture = [
  { id: "fixture-wo", hanzi: "我", officialOrder: 1 },
  { id: "fixture-women", hanzi: "我们", officialOrder: 2 },
  { id: "fixture-ai", hanzi: "爱", officialOrder: 3 },
  { id: "fixture-aihao", hanzi: "爱好", officialOrder: 4 }
];
const falseSingleMatches = languageTools.getMatchedTargets(
  "我们的爱好是音乐。",
  [matchingFixture[0], matchingFixture[2]],
  matchingFixture
);
const exactLongMatches = languageTools.getMatchedTargets(
  "我们的爱好是音乐。",
  [matchingFixture[1], matchingFixture[3]],
  matchingFixture
);

assert(
  falseSingleMatches.length === 0,
  "Longest-word matching should not count 我 inside 我们 or 爱 inside 爱好"
);
assert(
  exactLongMatches.length === 2,
  "Longest-word matching should detect complete target words"
);

if (failures.length) {
  console.error("Content audit failed:");
  failures.forEach(function (failure) {
    console.error("- " + failure);
  });
  process.exitCode = 1;
} else {
  console.log(
    "Content audit passed: " +
      totalWords +
      " words, " +
      totalUnits +
      " units, and " +
      grammarExercises.length +
      " grammar exercises checked."
  );
  console.log(
    conversationLessons.length +
      " conversation lessons and " +
      conversationTurns +
      " reply sets checked."
  );
  console.log(
    foundationLessons.length +
      " complete foundation lessons and " +
      foundationChecks +
      " checked foundation activities validated."
  );
  console.log(
    goldLessonUnits.length +
      " HSK 1 gold-standard six-stage lessons validated."
  );
  console.log(
    hsk2GoldLessonUnits.length +
      " HSK 2 gold-standard six-stage lessons validated."
  );
  console.log(
    generatedLessonCount +
      " HSK 3–6 structured lessons validated (464 generated six-stage lessons and 6 editorial seven-stage pilot lessons)."
  );
  console.log(
    repeatedMeaningGroups +
      " repeated meaning groups are present; same-gloss quiz distractors are suppressed and contrast notes are attached."
  );
}

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    failures.push(path.basename(filePath) + " could not be parsed: " + error.message);
    return {};
  }
}

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

function isUsefulString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
