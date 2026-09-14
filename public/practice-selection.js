(function (root, factory) {
  const tools = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = tools;
  }

  root.CFZPracticeSelection = tools;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function normalizeMeaning(value) {
    return String(value || "")
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[^a-z0-9\u3400-\u9fff]/gu, "");
  }

  function getRecentWordIds(sessionHistory, level, sessionLimit) {
    const limit = Number.isInteger(sessionLimit) ? sessionLimit : 2;
    const recentSessions = (Array.isArray(sessionHistory) ? sessionHistory : [])
      .slice()
      .reverse()
      .filter(function (session) {
        return (
          session &&
          session.level === level &&
          Array.isArray(session.wordIds) &&
          session.wordIds.length > 0
        );
      })
      .slice(0, limit);

    return new Set(
      recentSessions.flatMap(function (session) {
        return session.wordIds;
      })
    );
  }

  function rankWords(words, randomize, getPriorityScore) {
    return randomize(words.slice()).sort(function (left, right) {
      return getPriorityScore(right) - getPriorityScore(left);
    });
  }

  function selectSessionWords(sourceWords, allWords, count, options) {
    const settings = options || {};
    const recentWordIds =
      settings.recentWordIds instanceof Set
        ? settings.recentWordIds
        : new Set(settings.recentWordIds || []);
    const randomize =
      typeof settings.randomize === "function"
        ? settings.randomize
        : function (items) {
            return items;
          };
    const getPriorityScore =
      typeof settings.getPriorityScore === "function"
        ? settings.getPriorityScore
        : function () {
            return 0;
          };
    const requestedCount = Math.max(0, Number(count) || 0);
    const selected = [];
    const selectedIds = new Set();

    function addCandidates(candidates) {
      rankWords(candidates, randomize, getPriorityScore).forEach(function (word) {
        if (
          selected.length < requestedCount &&
          word &&
          word.id &&
          !selectedIds.has(word.id)
        ) {
          selected.push(word);
          selectedIds.add(word.id);
        }
      });
    }

    const source = Array.isArray(sourceWords) ? sourceWords : [];
    const completePool = Array.isArray(allWords) ? allWords : source;

    addCandidates(
      source.filter(function (word) {
        return !recentWordIds.has(word.id);
      })
    );
    addCandidates(
      source.filter(function (word) {
        return recentWordIds.has(word.id);
      })
    );
    addCandidates(
      completePool.filter(function (word) {
        return !recentWordIds.has(word.id);
      })
    );
    addCandidates(
      completePool.filter(function (word) {
        return recentWordIds.has(word.id);
      })
    );

    return selected;
  }

  function filterEquivalentMeaningCandidates(candidates, targetWord) {
    const targetMeaning = normalizeMeaning(targetWord && targetWord.meaning);

    return (Array.isArray(candidates) ? candidates : []).filter(function (
      candidate
    ) {
      return (
        candidate &&
        candidate.id !== targetWord.id &&
        normalizeMeaning(candidate.meaning) !== targetMeaning
      );
    });
  }

  return {
    filterEquivalentMeaningCandidates,
    getRecentWordIds,
    normalizeMeaning,
    selectSessionWords
  };
});
