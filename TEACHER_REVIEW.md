# Chinese curriculum review standard

Automated checks can verify structure, answer integrity, exact vocabulary
matching, and whether a lesson is connected to its unit. They cannot certify
that every sentence sounds natural to a native speaker.

Before calling a group of lessons production-ready, a qualified Chinese
teacher should review each unit against this checklist:

1. The title and scenario describe a real communicative topic, not only a
   vocabulary-number range.
2. Every vocabulary item has accurate Hanzi, tone-marked pinyin, a
   learner-friendly meaning, and at least one natural usage example.
3. Listening sentences sound natural when spoken and use the unit vocabulary
   in a plausible context.
4. The grammar pattern is appropriate for the HSK level and the unit topic.
5. Incorrect options are clearly wrong without being nonsensical.
6. English translations preserve the intended Chinese meaning.
7. Production prompts allow several valid answers and do not imply that the
   offline checker can judge every natural sentence.
8. Cultural notes are specific, accurate, and avoid stereotypes.

Use `npm run audit:curriculum` to see the current review summary. Use
`npm run audit:curriculum -- --json` for the complete machine-readable queue.

Teacher approval should be recorded outside the generated HSK data until an
editorial workflow and named reviewer field are added. Do not mark generated
lessons as teacher-approved automatically.

## Immediate review queue: HSK 3 Units 1–5

These five units are the editorial pilot and should be reviewed before the
same method is expanded:

1. `hsk3-unit-01` — Move to a Quieter Office — 把
2. `hsk3-unit-02` — Prepare for a Northern Race — 被
3. `hsk3-unit-03` — Join a Hotel Spring Show — 才
4. `hsk3-unit-04` — Shop in a New City — 除了
5. `hsk3-unit-05` — Plan a Spring Gathering — 虽然…但是…

For each pilot unit, review all ten vocabulary records, the three listening
lines, grammar explanation and examples, both sentence-building tasks, guided
dialogue, production prompt/model, and checkpoint distractors. Record concrete
corrections; do not approve a whole unit only because its automated audit
passes.

The current pilot provenance is:

```text
Chinese From Zero HSK 3 editorial pilot; requires independent teacher review
```

Keep `reviewStatus: editorial` until a qualified reviewer provides a name or
stable reviewer ID, review date, standard, and notes. No content in the current
repository is qualified-teacher verified.
