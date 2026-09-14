(function (root, factory) {
  const tools = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = tools;
  }

  root.CfzLanguageTools = tools;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const punctuationPattern = /[\s，。！？、；：,.!?;:“”"'（）()《》〈〉—…·]/u;

  function normalizeText(value) {
    return String(value || "")
      .normalize("NFKC")
      .replace(/\s+/gu, "");
  }

  function normalizeMeaning(value) {
    return String(value || "")
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[^a-z0-9\u3400-\u9fff]/gu, "");
  }

  function uniqueVocabulary(words) {
    const byHanzi = new Map();

    (Array.isArray(words) ? words : []).forEach(function (word, index) {
      if (!word || typeof word.hanzi !== "string" || !word.hanzi.trim()) {
        return;
      }

      const hanzi = normalizeText(word.hanzi);
      const existing = byHanzi.get(hanzi);

      if (!existing || Number(word.officialOrder || index) < Number(existing.officialOrder || index)) {
        byHanzi.set(hanzi, { ...word, hanzi });
      }
    });

    return Array.from(byHanzi.values());
  }

  function buildVocabularyIndex(words) {
    const index = new Map();

    uniqueVocabulary(words).forEach(function (word) {
      const candidates = index.get(word.hanzi[0]) || [];
      candidates.push(word);
      index.set(word.hanzi[0], candidates);
    });

    index.forEach(function (candidates) {
      candidates.sort(function (left, right) {
        return (
          right.hanzi.length - left.hanzi.length ||
          Number(left.officialOrder || 0) - Number(right.officialOrder || 0)
        );
      });
    });

    return index;
  }

  function segmentVocabulary(text, words) {
    const source = normalizeText(text);
    const index = buildVocabularyIndex(words);
    const matches = [];
    let cursor = 0;

    while (cursor < source.length) {
      const character = source[cursor];

      if (punctuationPattern.test(character)) {
        cursor += 1;
        continue;
      }

      const match = (index.get(character) || []).find(function (word) {
        return source.startsWith(word.hanzi, cursor);
      });

      if (!match) {
        cursor += 1;
        continue;
      }

      matches.push({
        ...match,
        start: cursor,
        end: cursor + match.hanzi.length
      });
      cursor += match.hanzi.length;
    }

    return matches;
  }

  function getMatchedTargets(text, targets, vocabulary) {
    const targetList = uniqueVocabulary(targets);
    const targetHanzi = new Set(
      targetList.map(function (word) {
        return word.hanzi;
      })
    );
    const targetByHanzi = new Map(
      targetList.map(function (word) {
        return [word.hanzi, word];
      })
    );
    const combined = uniqueVocabulary(
      (Array.isArray(vocabulary) ? vocabulary : []).concat(targetList)
    );
    const seen = new Set();

    return segmentVocabulary(text, combined)
      .filter(function (match) {
        if (!targetHanzi.has(match.hanzi) || seen.has(match.hanzi)) {
          return false;
        }

        seen.add(match.hanzi);
        return true;
      })
      .map(function (match) {
        return targetByHanzi.get(match.hanzi);
      });
  }

  function countOccurrences(text, token) {
    const source = normalizeText(text);
    const target = normalizeText(token);
    let count = 0;
    let cursor = 0;

    if (!target) {
      return 0;
    }

    while ((cursor = source.indexOf(target, cursor)) >= 0) {
      count += 1;
      cursor += target.length;
    }

    return count;
  }

  function countSentences(text) {
    const source = String(text || "").trim();

    if (!source) {
      return 0;
    }

    const punctuated = source.match(/[^。！？!?]+[。！？!?]+/gu) || [];
    const remainder = source.replace(/[^。！？!?]+[。！？!?]+/gu, "").trim();

    return punctuated.length + (remainder ? 1 : 0);
  }

  function analyzeProduction(text, stage, vocabulary) {
    const settings = stage && typeof stage === "object" ? stage : {};
    const normalized = normalizeText(text);
    const targets = Array.isArray(settings.unitVocabulary)
      ? settings.unitVocabulary
      : [];
    const matchedWords = getMatchedTargets(text, targets, vocabulary);
    const minimumLength = Number.isInteger(settings.minimumLength)
      ? settings.minimumLength
      : 4;
    const inferredSentenceCount = Math.max(
      countSentences(settings.frame || ""),
      countSentences(settings.model || "")
    );
    const minimumSentences = Number.isInteger(settings.minimumSentences)
      ? settings.minimumSentences
      : Math.max(1, Math.min(inferredSentenceCount, 2));
    const requiredText = Array.isArray(settings.requiredText)
      ? settings.requiredText
      : [];
    const requiredAny = Array.isArray(settings.requiredAny)
      ? settings.requiredAny
      : [];
    const requiredGroups = Array.isArray(settings.requiredGroups)
      ? settings.requiredGroups
      : [];
    const requiredOccurrences =
      settings.requiredOccurrences &&
      typeof settings.requiredOccurrences === "object"
        ? settings.requiredOccurrences
        : {};
    const requiredCharacters = Array.isArray(settings.requiredCharacters)
      ? settings.requiredCharacters
      : [];
    const minimumCharacterCount = Number.isInteger(settings.minimumCharacterCount)
      ? settings.minimumCharacterCount
      : 0;
    const minimumUnitWords = Number.isInteger(settings.unitWordMinimum)
      ? Math.min(settings.unitWordMinimum, targets.length)
      : 0;
    const checks = [];

    checks.push({
      id: "length",
      label: "Complete response",
      passed: normalized.length >= minimumLength,
      detail:
        normalized.length +
        "/" +
        minimumLength +
        " Chinese characters or letters"
    });

    checks.push({
      id: "sentences",
      label:
        minimumSentences === 1
          ? "Sentence structure"
          : minimumSentences + " complete sentences",
      passed: countSentences(text) >= minimumSentences,
      detail:
        countSentences(text) +
        "/" +
        minimumSentences +
        " sentence" +
        (minimumSentences === 1 ? "" : "s") +
        " detected"
    });

    requiredText.forEach(function (token) {
      const expectedCount = Math.max(
        1,
        Number(requiredOccurrences[token]) || 1
      );
      const actualCount = countOccurrences(normalized, token);

      checks.push({
        id: "required-" + token,
        label: "Use " + token,
        passed: actualCount >= expectedCount,
        detail:
          expectedCount > 1
            ? actualCount + "/" + expectedCount + " uses"
            : actualCount
              ? "Found in your response"
              : "Still missing"
      });
    });

    if (requiredAny.length) {
      const found = requiredAny.filter(function (token) {
        return normalized.includes(normalizeText(token));
      });

      checks.push({
        id: "required-any",
        label: "Use one target marker",
        passed: found.length > 0,
        detail: found.length ? "Found " + found.join(" / ") : requiredAny.join(" / ")
      });
    }

    requiredGroups.forEach(function (group, index) {
      const found = (Array.isArray(group) ? group : []).filter(function (token) {
        return normalized.includes(normalizeText(token));
      });

      checks.push({
        id: "group-" + index,
        label: "Required idea group " + (index + 1),
        passed: found.length > 0,
        detail: found.length ? "Found " + found.join(" / ") : group.join(" / ")
      });
    });

    if (minimumCharacterCount) {
      const characterCount = Array.from(normalized).filter(function (character) {
        return requiredCharacters.includes(character);
      }).length;

      checks.push({
        id: "characters",
        label: "Target characters",
        passed: characterCount >= minimumCharacterCount,
        detail: characterCount + "/" + minimumCharacterCount + " detected"
      });
    }

    if (targets.length) {
      checks.push({
        id: "unit-vocabulary",
        label: "Unit vocabulary",
        passed: matchedWords.length >= minimumUnitWords,
        detail:
          matchedWords.length +
          "/" +
          minimumUnitWords +
          " exact word matches"
      });
    }

    return {
      normalized,
      matchedWords,
      sentenceCount: countSentences(text),
      checks,
      ready: checks.every(function (check) {
        return check.passed;
      }),
      limitation:
        "Offline checks verify visible structure and target vocabulary. They do not certify naturalness, tones, or pronunciation."
    };
  }

  function compareTranscript(expected, heard) {
    const expectedText = normalizeText(expected);
    const heardText = normalizeText(heard);
    const expectedCharacters = Array.from(expectedText);
    const heardCharacters = Array.from(heardText);
    const matrix = Array.from(
      { length: expectedCharacters.length + 1 },
      function () {
        return Array(heardCharacters.length + 1).fill(0);
      }
    );

    for (let row = 0; row <= expectedCharacters.length; row += 1) {
      matrix[row][0] = row;
    }
    for (let column = 0; column <= heardCharacters.length; column += 1) {
      matrix[0][column] = column;
    }
    for (let row = 1; row <= expectedCharacters.length; row += 1) {
      for (let column = 1; column <= heardCharacters.length; column += 1) {
        matrix[row][column] = Math.min(
          matrix[row - 1][column] + 1,
          matrix[row][column - 1] + 1,
          matrix[row - 1][column - 1] +
            (expectedCharacters[row - 1] === heardCharacters[column - 1]
              ? 0
              : 1)
        );
      }
    }

    const longest = Math.max(expectedCharacters.length, heardCharacters.length);
    const similarity = longest
      ? Math.max(0, Math.round((1 - matrix[expectedCharacters.length][heardCharacters.length] / longest) * 100))
      : 0;

    return {
      expected: expectedText,
      heard: heardText,
      similarity,
      matched: similarity >= 80
    };
  }

  return {
    analyzeProduction,
    compareTranscript,
    countSentences,
    getMatchedTargets,
    normalizeMeaning,
    normalizeText,
    segmentVocabulary
  };
});
