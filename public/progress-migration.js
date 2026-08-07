"use strict";

(function exposeProgressMigration(root, factory) {
  const migration = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = migration;
  }

  if (root) {
    root.CFZProgressMigration = migration;
  }
})(typeof window !== "undefined" ? window : null, function createMigration() {
  function buildWordIdMap(curriculum) {
    const idMap = new Map();

    if (!curriculum || !Array.isArray(curriculum.units)) {
      return idMap;
    }

    const declaredMap =
      curriculum.legacyMigration &&
      curriculum.legacyMigration.sameLevelIdMap;

    Object.entries(declaredMap || {}).forEach(function ([legacyId, officialId]) {
      idMap.set(legacyId, officialId);
    });

    curriculum.units.forEach(function (unit) {
      (unit.words || []).forEach(function (word) {
        (word.legacyIds || []).forEach(function (legacyId) {
          idMap.set(legacyId, word.id);
        });
      });
    });

    return idMap;
  }

  function buildMigrationContext(curriculum) {
    const idMap = buildWordIdMap(curriculum);
    const globalIdMap = new Map();
    const retiredMap = new Map();
    const migration =
      curriculum && curriculum.legacyMigration
        ? curriculum.legacyMigration
        : {};

    Object.entries(migration.globalIdMap || {}).forEach(function (
      [legacyId, target]
    ) {
      globalIdMap.set(legacyId, normalizeTarget(target));
    });

    if (!globalIdMap.size) {
      idMap.forEach(function (officialId, legacyId) {
        globalIdMap.set(legacyId, normalizeTarget(officialId));
      });
    }

    (migration.movedLegacyWords || []).forEach(function (word) {
      retiredMap.set(word.id, {
        ...word,
        migrationId: migration.migrationId,
        status: "moved-to-other-level"
      });
    });
    (migration.retiredLegacyWords || []).forEach(function (word) {
      retiredMap.set(word.id, {
        ...word,
        migrationId: migration.migrationId,
        status: "retired-from-official-curriculum"
      });
    });

    return { idMap, globalIdMap, retiredMap };
  }

  function migrateProgress(saved, curriculum) {
    const revision = curriculum && curriculum.curriculumRevision;
    const context = buildMigrationContext(curriculum);

    if (
      !saved ||
      !revision ||
      saved.curriculumRevision === revision
    ) {
      return {
        changed: false,
        ...context,
        progress: saved
      };
    }

    const archive = buildEvidenceArchive(
      saved.retiredWordEvidence,
      context.retiredMap
    );
    const seenWords = [];

    (Array.isArray(saved.seenWords) ? saved.seenWords : []).forEach(function (
      wordId
    ) {
      if (context.retiredMap.has(wordId)) {
        archive.add(wordId, "seen", true);
        return;
      }
      seenWords.push(context.idMap.get(wordId) || wordId);
    });

    const progress = {
      ...saved,
      curriculumRevision: revision,
      seenWords: Array.from(new Set(seenWords)),
      mistakes: migrateWordIdObject(
        saved.mistakes,
        context.idMap,
        true,
        context.retiredMap,
        function (wordId, value) {
          archive.add(wordId, "mistakes", value);
        }
      ),
      wordMastery: migrateWordIdObject(
        saved.wordMastery,
        context.idMap,
        false,
        context.retiredMap,
        function (wordId, value) {
          archive.add(wordId, "wordMastery", value);
        }
      ),
      retiredWordEvidence: archive.values()
    };

    return {
      changed: true,
      ...context,
      progress
    };
  }

  function migrateEvents(events, globalIdMap, retiredMap) {
    if (!Array.isArray(events)) {
      return events;
    }

    return events.map(function (event) {
      if (!event || !event.itemId) {
        return event;
      }

      const legacyLevel = levelFromId(event.itemId);
      if (event.level && legacyLevel && event.level !== legacyLevel) {
        return event;
      }

      const target =
        globalIdMap && globalIdMap.has(event.itemId)
          ? normalizeTarget(globalIdMap.get(event.itemId))
          : null;
      if (target) {
        return {
          ...event,
          level: target.level || event.level,
          itemId: target.id
        };
      }

      const retired =
        retiredMap && retiredMap.has(event.itemId)
          ? retiredMap.get(event.itemId)
          : null;
      if (!retired) {
        return event;
      }

      return {
        ...event,
        itemId: `retired:${legacyLevel || "unknown"}:${event.itemId}`,
        legacyItemId: event.itemId,
        legacyItemHanzi: retired.hanzi,
        curriculumStatus: retired.status || "retired",
        migrationId: retired.migrationId || null
      };
    });
  }

  function migrateStudyLibrary(library, globalIdMap, retiredMap) {
    if (!Array.isArray(library)) {
      return library;
    }

    return library.map(function (lesson) {
      return {
        ...lesson,
        concepts: Array.isArray(lesson.concepts)
          ? lesson.concepts.map(function (concept) {
              if (!concept || !concept.id) {
                return concept;
              }
              const target =
                globalIdMap && globalIdMap.has(concept.id)
                  ? normalizeTarget(globalIdMap.get(concept.id))
                  : null;
              if (target) {
                return {
                  ...concept,
                  id: target.id,
                  ...(target.level ? { level: target.level } : {})
                };
              }
              const retired =
                retiredMap && retiredMap.has(concept.id)
                  ? retiredMap.get(concept.id)
                  : null;
              return retired
                ? {
                    ...concept,
                    id: `retired:${levelFromId(concept.id) || "unknown"}:${concept.id}`,
                    legacyId: concept.id,
                    legacyHanzi: retired.hanzi,
                    curriculumStatus: retired.status || "retired"
                  }
                : concept;
            })
          : lesson.concepts
      };
    });
  }

  function migrateWordIdObject(
    value,
    idMap,
    sumNumbers,
    retiredMap,
    archive
  ) {
    const source = value && typeof value === "object" ? value : {};

    return Object.entries(source).reduce(function (result, [wordId, record]) {
      if (retiredMap && retiredMap.has(wordId)) {
        if (archive) {
          archive(wordId, record);
        }
        return result;
      }
      const officialId = idMap.get(wordId) || wordId;

      if (
        sumNumbers &&
        Number.isFinite(Number(record)) &&
        Number.isFinite(Number(result[officialId]))
      ) {
        result[officialId] = Number(result[officialId]) + Number(record);
      } else {
        result[officialId] = record;
      }

      return result;
    }, {});
  }

  function buildEvidenceArchive(existing, retiredMap) {
    const records = new Map();

    (Array.isArray(existing) ? existing : []).forEach(function (record) {
      if (record && record.legacyId) {
        records.set(record.legacyId, {
          ...record,
          evidence: { ...(record.evidence || {}) }
        });
      }
    });

    return {
      add: function add(legacyId, evidenceType, value) {
        const metadata = retiredMap.get(legacyId) || {};
        const record = records.get(legacyId) || {
          legacyId,
          legacyLevel: levelFromId(legacyId),
          hanzi: metadata.hanzi || null,
          pinyin: metadata.pinyin || null,
          meaning: metadata.meaning || null,
          status: metadata.status || "retired",
          migrationId: metadata.migrationId || null,
          ...(metadata.movedToLevel
            ? {
                movedToLevel: metadata.movedToLevel,
                movedToId: metadata.movedToId,
                movedToHanzi: metadata.movedToHanzi
              }
            : {}),
          evidence: {}
        };
        record.evidence[evidenceType] = value;
        records.set(legacyId, record);
      },
      values: function values() {
        return Array.from(records.values());
      }
    };
  }

  function normalizeTarget(target) {
    if (typeof target === "string") {
      return { id: target, level: levelFromId(target) };
    }
    return target && target.id
      ? { ...target, level: target.level || levelFromId(target.id) }
      : null;
  }

  function levelFromId(wordId) {
    const match = String(wordId || "").match(/^(hsk[1-6])-/);
    return match ? match[1] : null;
  }

  return {
    buildMigrationContext,
    buildWordIdMap,
    migrateEvents,
    migrateProgress,
    migrateStudyLibrary
  };
});
