"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { enrichCurriculum } = require("./lesson-engine");

const levels = ["hsk1", "hsk2", "hsk3", "hsk4", "hsk5", "hsk6"];
const report = {
  generatedAt: new Date().toISOString(),
  summary: {
    levels: levels.length,
    units: 0,
    words: 0,
    generatedLessons: 0,
    authoredLessons: 0,
    alignedLessons: 0,
    rotationFallbacks: 0,
    completeLessons: 0,
    completeExamples: 0,
    editorialExamples: 0,
    generatedDraftExamples: 0,
    corpusDraftExamples: 0,
    verifiedExamples: 0,
    definitionIssues: 0,
    verifiedUnits: 0,
    invalidWordEntries: 0,
    qualityScore: 0,
    teacherReviewItems: 0
  },
  levels: {},
  teacherReviewQueue: []
};

levels.forEach(function (level) {
  const curriculum = enrichCurriculum(
    level,
    JSON.parse(
      fs.readFileSync(path.join(__dirname, "data", level + ".json"), "utf8")
    )
  );
  const levelReport = {
    units: curriculum.units.length,
    words: curriculum.units.reduce(function (total, unit) {
      return total + unit.words.length;
    }, 0),
    generatedLessons: 0,
    authoredLessons: 0,
    alignedLessons: 0,
    rotationFallbacks: 0,
    completeLessons: 0,
    completeExamples: 0,
    editorialExamples: 0,
    generatedDraftExamples: 0,
    corpusDraftExamples: 0,
    verifiedExamples: 0,
    definitionIssues: 0,
    verifiedUnits: 0,
    invalidWordEntries: 0,
    patternDistribution: {}
  };

  curriculum.units.forEach(function (unit) {
    const lesson = unit.lesson;
    const reviewReasons = [];
    const generatedLesson = Boolean(
      lesson &&
        String(lesson.generatedBy || "").startsWith("level-blueprint")
    );
    const completeLesson = Boolean(
      lesson &&
        Array.isArray(lesson.stageOrder) &&
        ["listen", "words", "pattern", "build", "dialogue", "produce"].every(
          function (stageId) {
            return lesson.stageOrder.includes(stageId) && lesson[stageId];
          }
        )
    );

    if (!lesson) {
      reviewReasons.push("No structured lesson is attached");
    } else {
      levelReport.generatedLessons += Number(generatedLesson);
      levelReport.authoredLessons += Number(!generatedLesson);
      levelReport.completeLessons += Number(completeLesson);
      levelReport.patternDistribution[lesson.blueprint || "authored"] =
        (levelReport.patternDistribution[lesson.blueprint || "authored"] || 0) +
        1;

      if (generatedLesson) {
        if (
          lesson.alignment &&
          [
            "unit-vocabulary-and-topic",
            "editorial-unit-alignment"
          ].includes(lesson.alignment.method)
        ) {
          levelReport.alignedLessons += 1;
        } else {
          levelReport.rotationFallbacks += 1;
          reviewReasons.push(
            "Grammar blueprint uses balanced rotation because no strong unit-topic match was found"
          );
        }
      }

      if (
        !lesson.produce ||
        !Array.isArray(lesson.produce.unitVocabulary) ||
        lesson.produce.unitVocabulary.length !== unit.words.length
      ) {
        reviewReasons.push("Production task is not connected to all unit words");
      }
    }

    if (/→/u.test(unit.title)) {
      reviewReasons.push(
        "Unit title is a vocabulary range and needs a teacher-authored topic"
      );
    }

    const invalidWords = unit.words.filter(function (word) {
      return !(
        word &&
        word.id &&
        Number.isInteger(word.officialOrder) &&
        word.hanzi &&
        word.pinyin &&
        word.meaning
      );
    });
    levelReport.invalidWordEntries += invalidWords.length;

    const definitionIssues = unit.words.filter(function (word) {
      return (
        word.meaning.length > 90 ||
        /\b(?:sb|sth|fig|lit)\.\b|\[[^\]]+\]|\.\.\./iu.test(word.meaning)
      );
    });
    levelReport.definitionIssues += definitionIssues.length;
    if (definitionIssues.length) {
      reviewReasons.push(
        definitionIssues.length +
          " dictionary meanings still need learner-friendly wording"
      );
    }

    const completeExamples = unit.words.filter(function (word) {
      return Boolean(
        word.example &&
        word.example.hanzi &&
        word.example.pinyin &&
        word.example.meaning
      );
    });
    const missingExamples = unit.words.filter(function (word) {
      return !completeExamples.includes(word);
    });
    const generatedDraftExamples = completeExamples.filter(function (word) {
      return word.example.reviewStatus === "generated-draft";
    });
    const editorialExamples = completeExamples.filter(function (word) {
      return word.example.reviewStatus === "editorial";
    });
    const corpusDraftExamples = completeExamples.filter(function (word) {
      return word.example.reviewStatus === "corpus-draft";
    });
    const verifiedExamples = completeExamples.filter(function (word) {
      return word.example.reviewStatus === "teacher-verified";
    });
    levelReport.completeExamples += completeExamples.length;
    levelReport.generatedDraftExamples += generatedDraftExamples.length;
    levelReport.editorialExamples += editorialExamples.length;
    levelReport.corpusDraftExamples += corpusDraftExamples.length;
    levelReport.verifiedExamples += verifiedExamples.length;

    if (missingExamples.length) {
      reviewReasons.push(
        missingExamples.length +
          " vocabulary entries still need contextual usage examples"
      );
    }
    if (generatedDraftExamples.length) {
      reviewReasons.push(
        generatedDraftExamples.length +
          " contextual examples are generated drafts, not teacher-verified"
      );
    }
    if (corpusDraftExamples.length) {
      reviewReasons.push(
        corpusDraftExamples.length +
          " attributed corpus examples are drafts, not teacher-verified"
      );
    }

    const ambiguousSingles = unit.words.filter(function (word) {
      return (
        Array.from(word.hanzi).length === 1 &&
        !(
          word.example &&
          word.example.hanzi &&
          word.example.pinyin &&
          word.example.reviewStatus === "teacher-verified"
        )
      );
    });
    if (ambiguousSingles.length >= 4) {
      reviewReasons.push(
        ambiguousSingles.length +
          " single-character examples need qualified-teacher verification"
      );
    }

    const verifiedUnit = Boolean(
      unit.contentReview &&
        unit.contentReview.status === "teacher-verified" &&
        unit.contentReview.reviewer &&
        unit.contentReview.reviewedAt
    );
    levelReport.verifiedUnits += Number(verifiedUnit);
    if (!verifiedUnit) {
      reviewReasons.push(
        "No qualified-teacher verification record is attached to this unit"
      );
    }

    if (reviewReasons.length) {
      report.teacherReviewQueue.push({
        level: level.toUpperCase(),
        unitId: unit.id,
        unitOrder: unit.order,
        title: unit.title,
        reasons: reviewReasons
      });
    }
  });

  report.levels[level] = levelReport;
  report.summary.units += levelReport.units;
  report.summary.words += levelReport.words;
  report.summary.generatedLessons += levelReport.generatedLessons;
  report.summary.authoredLessons += levelReport.authoredLessons;
  report.summary.alignedLessons += levelReport.alignedLessons;
  report.summary.rotationFallbacks += levelReport.rotationFallbacks;
  report.summary.completeLessons += levelReport.completeLessons;
  report.summary.completeExamples += levelReport.completeExamples;
  report.summary.editorialExamples += levelReport.editorialExamples;
  report.summary.generatedDraftExamples +=
    levelReport.generatedDraftExamples;
  report.summary.corpusDraftExamples += levelReport.corpusDraftExamples;
  report.summary.verifiedExamples += levelReport.verifiedExamples;
  report.summary.definitionIssues += levelReport.definitionIssues;
  report.summary.verifiedUnits += levelReport.verifiedUnits;
  report.summary.invalidWordEntries += levelReport.invalidWordEntries;
});

report.summary.teacherReviewItems = report.teacherReviewQueue.length;
const breakdown = {
  structuralIntegrity: scorePart(
    report.summary.words - report.summary.invalidWordEntries,
    report.summary.words,
    25
  ),
  learnerFriendlyDefinitions: scorePart(
    report.summary.words - report.summary.definitionIssues,
    report.summary.words,
    15
  ),
  contextualExamples: scorePart(
    report.summary.completeExamples,
    report.summary.words,
    25
  ),
  completeLessons: scorePart(
    report.summary.completeLessons,
    report.summary.units,
    20
  ),
  unitAlignment: scorePart(
    report.summary.authoredLessons + report.summary.alignedLessons,
    report.summary.units,
    10
  ),
  qualifiedReview: scorePart(
    report.summary.verifiedUnits,
    report.summary.units,
    5
  )
};
report.quality = {
  score:
    Math.round(
      Object.values(breakdown).reduce(function (total, value) {
        return total + value;
      }, 0) * 10
    ) / 10,
  maximum: 100,
  breakdown,
  releaseGate:
    report.summary.definitionIssues === 0 &&
    report.summary.completeExamples === report.summary.words &&
    report.summary.completeLessons === report.summary.units &&
    report.summary.authoredLessons + report.summary.alignedLessons ===
      report.summary.units &&
    report.summary.verifiedUnits === report.summary.units
      ? "passed"
      : "not-passed"
};
report.summary.qualityScore = report.quality.score;

console.log("Chinese From Zero curriculum review");
console.log("-----------------------------------");
console.log(
  report.summary.units +
    " units · " +
    report.summary.words +
    " words · " +
    report.summary.generatedLessons +
    " generated lessons"
);
console.log(
  report.summary.alignedLessons +
    " generated lessons selected from unit evidence · " +
    report.summary.rotationFallbacks +
    " rotation fallbacks"
);
console.log(
  report.summary.teacherReviewItems +
    " units remain in the teacher review queue"
);
console.log(
  report.summary.completeExamples +
    " of " +
    report.summary.words +
    " words have contextual examples · " +
    report.summary.generatedDraftExamples +
    " generated drafts · " +
    report.summary.corpusDraftExamples +
    " corpus drafts · " +
    report.summary.verifiedExamples +
    " teacher-verified"
);
console.log(
  "Strict content quality: " +
    report.quality.score +
    "/100 · release gate " +
    report.quality.releaseGate
);

Object.entries(report.levels).forEach(function ([level, detail]) {
  console.log(
    level.toUpperCase() +
      ": " +
      detail.units +
      " units, " +
      detail.alignedLessons +
      " evidence-aligned, " +
      detail.rotationFallbacks +
      " fallbacks"
  );
});

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(report, null, 2));
} else if (report.teacherReviewQueue.length) {
  console.log("\nHighest-priority teacher review items:");
  report.teacherReviewQueue.slice(0, 20).forEach(function (item) {
    console.log(
      "- " +
        item.level +
        " Unit " +
        item.unitOrder +
        " · " +
        item.title +
        ": " +
        item.reasons.join("; ")
    );
  });
  console.log("\nRun `npm run audit:curriculum -- --json` for the full queue.");
}

function scorePart(complete, total, maximum) {
  if (!total) {
    return 0;
  }

  return Math.round((Math.max(0, complete) / total) * maximum * 10) / 10;
}
