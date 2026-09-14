# Chinese From Zero Content Quality Standard

This project does not use “10/10” as a visual rating. It is a release gate
backed by inspectable evidence.

Run:

```powershell
npm run audit:content
npm run audit:curriculum
npm run audit:hsk-source
npm run audit:content-studio
```

The official-source audit is a separate blocking gate. A high lesson-quality
score cannot compensate for a vocabulary list that differs from its declared
official baseline.

## The 100-point standard

| Dimension | Points | Pass condition |
|---|---:|---|
| Structural integrity | 25 | Every expected word, ID, order, unit, answer, and lesson object is valid and unique. |
| Learner-friendly definitions | 15 | Every definition is concise and contains no raw dictionary markup or unfinished notes. |
| Contextual examples | 25 | Every vocabulary entry has Hanzi, pinyin, a natural English meaning, and provenance. |
| Complete lessons | 20 | Every unit has Listen, Words, Pattern, Build, Dialogue, and Produce with valid answers. |
| Unit alignment | 10 | Every lesson’s grammar relationship is supported by vocabulary/topic evidence or an explicit editorial rationale. |
| Qualified review | 5 | Every unit has a named qualified reviewer, review date, and `teacher-verified` status. |

The gate passes only at 100/100. Generated text and internal editorial drafts
cannot satisfy the qualified-review requirement.

## Review status vocabulary

- `generated-draft` — produced by a reusable rule or model; useful for internal
  testing but not certified.
- `corpus-draft` — adapted from an attributed external sentence corpus and
  automatically checked for structure and target-word coverage, but not yet
  approved for sense, naturalness, or pedagogy.
- `editorial` — written or selected during an internal curriculum pass and
  covered by automated checks.
- `teacher-verified` — reviewed by a qualified Mandarin teacher for meaning,
  pinyin, naturalness, level appropriateness, and pedagogical usefulness.

No script may promote content to `teacher-verified`.

## Official-source alignment gate

The target baseline is the Chinese Test Service HSK Vocabulary List (2015)
workbook. All 5,000 positions now match the official per-level membership and
order. `npm run audit:hsk-source -- --strict` validates every extracted level
against its recorded official hash and then checks the live curriculum.

Every migration must preserve or explicitly archive stable IDs, repair
affected lesson references, migrate saved learner progress, and pass review.
The HSK 1–6 migrations now satisfy the source and progress-safety parts of that
process. Raw word reordering is not an acceptable shortcut.

Teacher-review queues are stored under `outputs/hsk1-official-review/` and
`outputs/hsk2-6-official-review/`. They deliberately start at 0% approval.
These workbooks are evidence for the human gate, not substitutes for it.

## Current completed passes

- The traditional six-level HSK counts and legacy ID ranges are preserved: 150,
  150, 300, 600, 1,300, and 2,500 additional words.
- HSK 1–6 have exact official membership and ordering plus tested browser and
  SQLite learner-evidence migrations.
- All 500 units have structurally complete lessons. Thirty HSK 1–2 lessons and
  464 HSK 3–6 lessons use six stages; the six-unit HSK 3 editorial pilot adds
  a seventh checkpoint stage.
- HSK 1 and HSK 2 now have a contextual example for all 300 words.
- All 60 words in HSK 3 Units 1–6 have an editorial contextual example,
  collocation, usage note, and unit-linked practice.
- The runtime curriculum now has examples for all 5,000 words, with 4,931
  distinct Chinese sentences. Its 2,685 corpus-backed examples remain
  `corpus-draft`, 1,953 examples remain `generated-draft`, and none is
  teacher-verified.
- HSK 3, HSK 4, HSK 5, and HSK 6 each have complete contextual coverage.
  All 66 former HSK 4 gap scaffolds have been replaced by individually authored
  direct-use examples for the intended HSK sense. Those examples remain
  `generated-draft`; deterministic HSK 5–6 gap examples remain coverage
  scaffolds, not proof of naturalness.
- The remaining 464 generated HSK 3–6 lessons use high-confidence vocabulary
  evidence, explicit editorial alignment, or a declared balanced-level
  rotation. Adjacent generated units do not repeat the same grammar blueprint.
- Every generated HSK 3–6 Listen stage now uses two distinct unit-linked
  examples. The 17 HSK 6 lines authored to close thin-context units remain
  `generated-draft` until qualified review.
- Quiz choices suppress identical normalized English glosses, and ordinary
  practice prefers words not seen in the preceding two sessions.
- Raw dictionary-style meanings found by the strict audit have been rewritten
  in learner-friendly English.
- Example provenance and review status remain visible to the audit.
- A local Content Studio now gives HSK 3 Units 7–10 a controlled path from the
  current generated lesson to an inspectable seven-stage draft. It validates
  structure and target-word coverage but does not promote those units into the
  learner curriculum.

The latest automated curriculum run reports **87/100 · release gate not
passed**. Structural checks passing is not the same as teacher verification.

## Work still required for 100/100

1. Extend the HSK 3 Units 1–6 editorial standard only after the pilot is
   reviewed. Use the local Content Studio to draft and inspect Units 7–10, then
   continue the same controlled process through HSK 6.
2. Review every `corpus-draft` and `generated-draft` example against the
   intended sense of polysemous words, attribution, translation quality, and
   natural Mandarin usage. Replace term-in-context scaffolds with direct usage
   examples during that pass.
3. Review pinyin, tone changes, neutral tones, classifiers, register, and
   collocations.
4. Check that every listening line, dialogue, build task, and production task
   matches its unit topic and level.
5. Have a qualified Mandarin teacher verify all 500 units and record:

```json
{
  "contentReview": {
    "status": "teacher-verified",
    "reviewer": "Reviewer name or stable reviewer ID",
    "reviewedAt": "YYYY-MM-DD",
    "standard": "Traditional six-level HSK",
    "notes": ""
  }
}
```

6. Re-run all audits and release only when the strict source gate passes and the
   content gate reports
   `100/100 · release gate passed`.

## HSK 3 Units 1–6 pilot boundary

The pilot demonstrates the intended authored structure without claiming the
entire curriculum has reached that quality:

- each unit uses all ten of its vocabulary targets in its own scenario;
- vocabulary entries include collocation, usage, register, confusion, and
  contextual-example fields;
- lessons use seven stages and finish with a scored checkpoint; and
- provenance is `Chinese From Zero HSK 3 editorial pilot; requires independent
  teacher review`.

`editorial` means internally authored and automatically checked. It does not
mean naturalness, pinyin, level appropriateness, or pedagogy has been approved
by a qualified Mandarin teacher.

## Source policy

Level counts and exam expectations must be checked against Chinese Test
Service materials. Dictionary or community datasets may help with pinyin,
draft definitions, and draft examples only when their source, licence, and
attribution are recorded. Community examples remain `corpus-draft` until
qualified review. Example sentences must not be copied from copyrighted
courses or test papers.

AI may draft or flag content, but it cannot be the final reviewer. AI output
must retain `generated-draft` status until a qualified teacher verifies it.

## Content Studio boundary

`/content-studio` is an internal local tool, not a learner feature or a public
administration panel. It is disabled in production and saves only ignored draft
files. Its 95-point maximum means “all automated checks passed,” not “approved
Chinese content.” The final five points require independent evidence from a
qualified Mandarin teacher; no script or model can award them. It also cannot
change or certify the official HSK vocabulary baseline.
