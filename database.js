"use strict";

const fs = require("fs");
const path = require("path");
const { DatabaseSync } = require("node:sqlite");

const dataFolder = path.join(__dirname, "data");
const databasePath =
  process.env.DATABASE_PATH || path.join(dataFolder, "progress.db");

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const database = new DatabaseSync(databasePath);

database.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS quiz_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    learner_id TEXT NOT NULL,
    level TEXT NOT NULL,
    score INTEGER NOT NULL,
    total INTEGER NOT NULL,
    mode TEXT NOT NULL,
    scope TEXT NOT NULL,
    is_review INTEGER NOT NULL DEFAULT 0,
    completed_at TEXT NOT NULL
  );
`);

const resultColumns = database.prepare("PRAGMA table_info(quiz_results)").all();
const hasLearnerIdColumn = resultColumns.some(function (column) {
  return column.name === "learner_id";
});

if (!hasLearnerIdColumn) {
  database.exec(`
    ALTER TABLE quiz_results
    ADD COLUMN learner_id TEXT NOT NULL DEFAULT 'legacy_local';
  `);
}

database.exec(`
  CREATE INDEX IF NOT EXISTS quiz_results_learner_id_index
  ON quiz_results (learner_id, id DESC);

  CREATE TABLE IF NOT EXISTS learner_profiles (
    learner_id TEXT PRIMARY KEY,
    schema_version INTEGER NOT NULL,
    profile_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS learning_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    learner_id TEXT NOT NULL,
    client_event_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    skill TEXT NOT NULL,
    level TEXT NOT NULL,
    item_id TEXT,
    correct INTEGER NOT NULL,
    response_time_ms INTEGER,
    source TEXT NOT NULL,
    mode TEXT,
    mistake_type TEXT,
    occurred_at TEXT NOT NULL,
    UNIQUE (learner_id, client_event_id)
  );

  CREATE INDEX IF NOT EXISTS learning_events_learner_index
  ON learning_events (learner_id, id DESC);

  CREATE INDEX IF NOT EXISTS learning_events_skill_index
  ON learning_events (learner_id, skill, occurred_at DESC);

  CREATE TABLE IF NOT EXISTS schema_migrations (
    id TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL
  );
`);

applyOfficialHskWordMigration();

const insertResult = database.prepare(`
  INSERT INTO quiz_results (
    learner_id,
    level,
    score,
    total,
    mode,
    scope,
    is_review,
    completed_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const selectResultById = database.prepare(`
  SELECT id, level, score, total, mode, scope, is_review, completed_at
  FROM quiz_results
  WHERE id = ? AND learner_id = ?
`);

const selectRecentResults = database.prepare(`
  SELECT id, level, score, total, mode, scope, is_review, completed_at
  FROM quiz_results
  WHERE learner_id = ?
  ORDER BY id DESC
  LIMIT ?
`);

const selectRecentResultsByLevel = database.prepare(`
  SELECT id, level, score, total, mode, scope, is_review, completed_at
  FROM quiz_results
  WHERE learner_id = ? AND level = ?
  ORDER BY id DESC
  LIMIT ?
`);

const selectOverallSummary = database.prepare(`
  SELECT
    COUNT(*) AS total_sessions,
    COALESCE(SUM(score), 0) AS correct_answers,
    COALESCE(SUM(total), 0) AS total_questions,
    COALESCE(MAX(CAST(score AS REAL) / total), 0) AS best_rate
  FROM quiz_results
  WHERE learner_id = ?
`);

const selectOverallSummaryByLevel = database.prepare(`
  SELECT
    COUNT(*) AS total_sessions,
    COALESCE(SUM(score), 0) AS correct_answers,
    COALESCE(SUM(total), 0) AS total_questions,
    COALESCE(MAX(CAST(score AS REAL) / total), 0) AS best_rate
  FROM quiz_results
  WHERE learner_id = ? AND level = ?
`);

const selectLevelSummary = database.prepare(`
  SELECT
    level,
    COUNT(*) AS sessions,
    SUM(score) AS correct_answers,
    SUM(total) AS total_questions
  FROM quiz_results
  WHERE learner_id = ?
  GROUP BY level
  ORDER BY level
`);

const selectModeSummary = database.prepare(`
  SELECT
    mode,
    COUNT(*) AS sessions,
    SUM(score) AS correct_answers,
    SUM(total) AS total_questions
  FROM quiz_results
  WHERE learner_id = ?
  GROUP BY mode
  ORDER BY mode
`);

const selectModeSummaryByLevel = database.prepare(`
  SELECT
    mode,
    COUNT(*) AS sessions,
    SUM(score) AS correct_answers,
    SUM(total) AS total_questions
  FROM quiz_results
  WHERE learner_id = ? AND level = ?
  GROUP BY mode
  ORDER BY mode
`);

const deleteResultsByLearner = database.prepare(`
  DELETE FROM quiz_results
  WHERE learner_id = ?
`);

const upsertLearnerProfile = database.prepare(`
  INSERT INTO learner_profiles (
    learner_id,
    schema_version,
    profile_json,
    updated_at
  ) VALUES (?, ?, ?, ?)
  ON CONFLICT(learner_id) DO UPDATE SET
    schema_version = excluded.schema_version,
    profile_json = excluded.profile_json,
    updated_at = excluded.updated_at
`);

const selectLearnerProfile = database.prepare(`
  SELECT learner_id, schema_version, profile_json, updated_at
  FROM learner_profiles
  WHERE learner_id = ?
`);

const insertLearningEvent = database.prepare(`
  INSERT OR IGNORE INTO learning_events (
    learner_id,
    client_event_id,
    event_type,
    skill,
    level,
    item_id,
    correct,
    response_time_ms,
    source,
    mode,
    mistake_type,
    occurred_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const selectLearningEvents = database.prepare(`
  SELECT
    id,
    client_event_id,
    event_type,
    skill,
    level,
    item_id,
    correct,
    response_time_ms,
    source,
    mode,
    mistake_type,
    occurred_at
  FROM learning_events
  WHERE learner_id = ?
  ORDER BY id DESC
  LIMIT ?
`);

const selectLearningEventsByLevel = database.prepare(`
  SELECT
    id,
    client_event_id,
    event_type,
    skill,
    level,
    item_id,
    correct,
    response_time_ms,
    source,
    mode,
    mistake_type,
    occurred_at
  FROM learning_events
  WHERE learner_id = ? AND level = ?
  ORDER BY id DESC
  LIMIT ?
`);

const selectLearningEventCount = database.prepare(`
  SELECT COUNT(*) AS total
  FROM learning_events
  WHERE learner_id = ?
`);

function saveQuizResult(result) {
  const completedAt = new Date().toISOString();
  const databaseResult = insertResult.run(
    result.learnerId,
    result.level,
    result.score,
    result.total,
    result.mode,
    result.scope,
    result.review ? 1 : 0,
    completedAt
  );

  return normalizeResult(
    selectResultById.get(databaseResult.lastInsertRowid, result.learnerId)
  );
}

function listQuizResults(learnerId, limit, level) {
  const rows = level
    ? selectRecentResultsByLevel.all(learnerId, level, limit)
    : selectRecentResults.all(learnerId, limit);

  return rows.map(normalizeResult);
}

function getProgressSummary(learnerId, level) {
  const overall = level
    ? selectOverallSummaryByLevel.get(learnerId, level)
    : selectOverallSummary.get(learnerId);
  const totalQuestions = Number(overall.total_questions);
  const modeRows = level
    ? selectModeSummaryByLevel.all(learnerId, level)
    : selectModeSummary.all(learnerId);

  return {
    scopeLevel: level || null,
    totalSessions: Number(overall.total_sessions),
    totalQuestions: totalQuestions,
    correctAnswers: Number(overall.correct_answers),
    accuracy: calculateAccuracy(overall.correct_answers, totalQuestions),
    bestSessionPercentage: Math.round(Number(overall.best_rate) * 100),
    levels: buildGroupedSummary(selectLevelSummary.all(learnerId), "level"),
    questionModes: buildGroupedSummary(modeRows, "mode"),
    recentSessions: listQuizResults(learnerId, 20, level)
  };
}

function deleteQuizResults(learnerId) {
  const result = deleteResultsByLearner.run(learnerId);
  return Number(result.changes);
}

function saveLearnerProfile(learnerId, profile) {
  const updatedAt = new Date().toISOString();
  const schemaVersion = Math.max(
    Math.round(Number(profile && profile.schemaVersion) || 1),
    1
  );
  const storedProfile = {
    ...profile,
    schemaVersion: schemaVersion,
    metadata: {
      ...(profile && profile.metadata ? profile.metadata : {}),
      updatedAt: updatedAt
    }
  };

  upsertLearnerProfile.run(
    learnerId,
    schemaVersion,
    JSON.stringify(storedProfile),
    updatedAt
  );

  return getLearnerProfile(learnerId);
}

function getLearnerProfile(learnerId) {
  const row = selectLearnerProfile.get(learnerId);

  if (!row) {
    return null;
  }

  try {
    const profile = JSON.parse(row.profile_json);

    return {
      ...profile,
      schemaVersion: Number(row.schema_version),
      metadata: {
        ...(profile.metadata || {}),
        updatedAt: row.updated_at
      }
    };
  } catch (error) {
    return null;
  }
}

function saveLearningEvents(learnerId, events) {
  const safeEvents = Array.isArray(events) ? events : [];
  const savedIds = [];

  database.exec("BEGIN IMMEDIATE");

  try {
    safeEvents.forEach(function (event) {
      const result = insertLearningEvent.run(
        learnerId,
        event.clientEventId,
        event.eventType,
        event.skill,
        event.level,
        event.itemId,
        event.correct ? 1 : 0,
        event.responseTimeMs,
        event.source,
        event.mode,
        event.mistakeType,
        event.occurredAt
      );

      savedIds.push(event.clientEventId);

      if (Number(result.changes) > 1) {
        throw new Error("Unexpected learning-event write count");
      }
    });

    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }

  return {
    acceptedEventIds: savedIds,
    totalStoredEvents: Number(
      selectLearningEventCount.get(learnerId).total
    )
  };
}

function listLearningEvents(learnerId, limit, level) {
  const rows = level
    ? selectLearningEventsByLevel.all(learnerId, level, limit)
    : selectLearningEvents.all(learnerId, limit);

  return rows.map(normalizeLearningEventRow);
}

function buildGroupedSummary(rows, keyName) {
  return rows.reduce(function (summary, row) {
    const totalQuestions = Number(row.total_questions);

    summary[row[keyName]] = {
      sessions: Number(row.sessions),
      totalQuestions: totalQuestions,
      correctAnswers: Number(row.correct_answers),
      accuracy: calculateAccuracy(row.correct_answers, totalQuestions)
    };

    return summary;
  }, {});
}

function calculateAccuracy(correctAnswers, totalQuestions) {
  if (!totalQuestions) {
    return 0;
  }

  return Number((Number(correctAnswers) / totalQuestions).toFixed(4));
}

function normalizeResult(row) {
  return {
    id: Number(row.id),
    level: row.level,
    score: Number(row.score),
    total: Number(row.total),
    mode: row.mode,
    scope: row.scope,
    review: Boolean(row.is_review),
    completedAt: row.completed_at
  };
}

function normalizeLearningEventRow(row) {
  return {
    id: Number(row.id),
    clientEventId: row.client_event_id,
    eventType: row.event_type,
    skill: row.skill,
    level: row.level,
    itemId: row.item_id || null,
    correct: Boolean(row.correct),
    responseTimeMs:
      row.response_time_ms === null ? null : Number(row.response_time_ms),
    source: row.source,
    mode: row.mode || null,
    mistakeType: row.mistake_type || null,
    occurredAt: row.occurred_at
  };
}

function applyOfficialHskWordMigration() {
  const migrationPath = path.join(
    dataFolder,
    "hsk-official-migration-map.json"
  );

  if (!fs.existsSync(migrationPath)) {
    return;
  }

  const migration = JSON.parse(fs.readFileSync(migrationPath, "utf8"));
  const alreadyApplied = database
    .prepare("SELECT id FROM schema_migrations WHERE id = ?")
    .get(migration.migrationId);

  if (alreadyApplied) {
    return;
  }

  const stageEvent = database.prepare(`
    UPDATE learning_events
    SET item_id = ?
    WHERE level = ? AND item_id = ?
  `);
  const finishMappedEvent = database.prepare(`
    UPDATE learning_events
    SET level = ?, item_id = ?
    WHERE item_id = ?
  `);
  const finishRetiredEvent = database.prepare(`
    UPDATE learning_events
    SET item_id = ?
    WHERE item_id = ?
  `);
  const insertMigration = database.prepare(`
    INSERT INTO schema_migrations (id, applied_at)
    VALUES (?, ?)
  `);
  const stagedMappings = [];
  const stagedRetired = [];

  database.exec("BEGIN IMMEDIATE");

  try {
    (migration.mappings || []).forEach(function (mapping, index) {
      const temporaryId = `__cfz_hsk_migration__mapped_${index}`;
      stageEvent.run(temporaryId, mapping.oldLevel, mapping.oldId);
      stagedMappings.push({ temporaryId, mapping });
    });

    (migration.retired || []).forEach(function (word, index) {
      const temporaryId = `__cfz_hsk_migration__retired_${index}`;
      stageEvent.run(temporaryId, word.level, word.id);
      stagedRetired.push({ temporaryId, word });
    });

    stagedMappings.forEach(function ({ temporaryId, mapping }) {
      finishMappedEvent.run(
        mapping.newLevel,
        mapping.newId,
        temporaryId
      );
    });
    stagedRetired.forEach(function ({ temporaryId, word }) {
      finishRetiredEvent.run(
        `retired:${word.level}:${word.id}`,
        temporaryId
      );
    });

    insertMigration.run(migration.migrationId, new Date().toISOString());
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

module.exports = {
  databasePath,
  deleteQuizResults,
  getLearnerProfile,
  getProgressSummary,
  listLearningEvents,
  listQuizResults,
  saveLearnerProfile,
  saveLearningEvents,
  saveQuizResult
};
