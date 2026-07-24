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
`);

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

const selectOverallSummary = database.prepare(`
  SELECT
    COUNT(*) AS total_sessions,
    COALESCE(SUM(score), 0) AS correct_answers,
    COALESCE(SUM(total), 0) AS total_questions,
    COALESCE(MAX(CAST(score AS REAL) / total), 0) AS best_rate
  FROM quiz_results
  WHERE learner_id = ?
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

const deleteResultsByLearner = database.prepare(`
  DELETE FROM quiz_results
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

function listQuizResults(learnerId, limit) {
  return selectRecentResults.all(learnerId, limit).map(normalizeResult);
}

function getProgressSummary(learnerId) {
  const overall = selectOverallSummary.get(learnerId);
  const totalQuestions = Number(overall.total_questions);

  return {
    totalSessions: Number(overall.total_sessions),
    totalQuestions: totalQuestions,
    correctAnswers: Number(overall.correct_answers),
    accuracy: calculateAccuracy(overall.correct_answers, totalQuestions),
    bestSessionPercentage: Math.round(Number(overall.best_rate) * 100),
    levels: buildGroupedSummary(selectLevelSummary.all(learnerId), "level"),
    questionModes: buildGroupedSummary(selectModeSummary.all(learnerId), "mode"),
    recentSessions: listQuizResults(learnerId, 5)
  };
}

function deleteQuizResults(learnerId) {
  const result = deleteResultsByLearner.run(learnerId);
  return Number(result.changes);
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

module.exports = {
  databasePath,
  deleteQuizResults,
  getProgressSummary,
  listQuizResults,
  saveQuizResult
};
