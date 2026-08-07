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
- The remaining 464 generated HSK 3–6 lessons have evidence-based or explicit
  editorial grammar alignment; no balanced-rotation fallback remains.
- Raw dictionary-style meanings found by the strict audit have been rewritten
  in learner-friendly English.
- Example provenance and review status remain visible to the audit.
- A local Content Studio now gives HSK 3 Units 7–10 a controlled path from the
  current generated lesson to an inspectable seven-stage draft. It validates
  structure and target-word coverage but does not promote those units into the
  learner curriculum.

The latest automated curriculum run reports **71.9/100 · release gate not
passed**. Structural checks passing is not the same as teacher verification.

## Work still required for 100/100

1. Extend the HSK 3 Units 1–6 editorial standard only after the pilot is
   reviewed. Use the local Content Studio to draft and inspect Units 7–10, then
   continue the same controlled process; write contextual examples for every
   remaining HSK 3–6 word.
2. Check each example against the intended sense of polysemous words.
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
Service materials. Dictionary or community datasets may help with pinyin and
draft definitions only when their source and licence are recorded. Example
sentences must not be copied from copyrighted courses or test papers.

AI may draft or flag content, but it cannot be the final reviewer. AI output
must retain `generated-draft` status until a qualified teacher verifies it.

## Content Studio boundary

`/content-studio` is an internal local tool, not a learner feature or a public
administration panel. It is disabled in production and saves only ignored draft
files. Its 95-point maximum means “all automated checks passed,” not “approved
Chinese content.” The final five points require independent evidence from a
qualified Mandarin teacher; no script or model can award them. It also cannot
change or certify the official HSK vocabulary baseline.
