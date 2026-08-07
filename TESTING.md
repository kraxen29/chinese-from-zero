# Chinese From Zero — HSK 1–6 and Grammar Testing

## Version 0.76.0 local Ollama Content Studio

| ID | Test | Expected result |
|---|---|---|
| C76-01 | Start Express while Ollama is stopped. | Content Studio reports that Ollama is unreachable and keeps Generate disabled. |
| C76-02 | Start Ollama without `qwen2.5:3b`. | Content Studio names the missing model and keeps Generate disabled. |
| C76-03 | Finish `ollama pull qwen2.5:3b`. | The open studio detects it within about ten seconds and enables generation. |
| C76-04 | Generate HSK 3 Unit 7. | The result remains an unapproved draft and receives a structural audit. |
| C76-05 | Save an invalid draft. | The server rejects it and the live curriculum remains unchanged. |
| C76-06 | Run `npm run audit:content-studio`. | Model detection, draft boundaries, routes, UI and validation pass. |

## Version 0.75.0 adaptive variety

Run:

```powershell
npm run audit:variety
```

| ID | Test | Expected result |
|---|---|---|
| V75-01 | Finish personalization with different activity-style and help-level choices. | Home explains a matching three-route session and the Profile shows both choices. |
| V75-02 | Choose Guided support, open a lesson, and inspect a hidden word. | The reveal action offers guided pinyin and meaning and the instruction invites support early. |
| V75-03 | Choose Chinese first and open a lesson or quiz. | Prompts ask for retrieval before hints or choices while all essential controls remain available. |
| V75-04 | Start the recommended Home mission, return Home, and refresh. | The activity family is saved and is less likely to lead the next session. |
| V75-05 | Select each of the three Home routes. | Discover opens learning, Recognize opens recall/repair, Build opens grammar, Understand opens context practice, and Produce opens roleplay or production practice as available. |
| V75-06 | Work offline after one successful online load. | The adaptive stylesheet, planner, and main script load from service-worker cache `cfz-shell-v75-0`. |

## Version 0.74.1 full diagnostic scoring repair

Run:

```powershell
npm run audit:assessment-scoring
```

| ID | Test | Expected result |
|---|---|---|
| A74-01 | Complete all 36 questions in the full HSK 1–6 diagnostic. | The final HSK 6 answer is accepted and the Scholar Profile opens. |
| A74-02 | Retry scoring after a temporary request failure. | The selected final answer is replaced rather than duplicated. |
| A74-03 | Run `npm run audit:assessment-scoring`. | All six assessment scoring checks pass. |

Run tests from:

```text
C:\Users\griff\OneDrive\Desktop\mandarin-quiz-app\mandarin-quiz-app\mandarin-quiz-v0\mandarin-quiz-v0
```

## Version 0.74.0 world, personalization, and speech checks

Run the static experience contract audit:

```powershell
npm run audit:experience
```

| ID | Test | Expected result |
|---|---|---|
| W74-01 | Reload Home as a learner who completed onboarding. | A single immersive gateway appears once per browser session and shows the correct name, realm, focus, time, quest, and reason. |
| W74-02 | Select Enter Jade Village or press Escape. | The gateway closes, focus moves to the primary mission, and the underlying app becomes interactive. |
| W74-03 | Use Today’s Quest, Speaking House, and Study Studio. | The controls open the recommended mission, guided conversation/Practice, and Scan respectively. |
| W74-04 | Select Quick, My plan, and Challenge. | Visible mission time and practice count update while the saved long-term daily preference remains unchanged. |
| W74-05 | Open an audio control with Azure configured. | Speaking Studio reports neural voice and coaching ready and follows Listen → Repeat → Improve. |
| W74-06 | Record but do not select Get coaching. | Local replay works and no recording is uploaded. |
| W74-07 | Select Get coaching. | Azure returns accuracy, fluency, completeness, and word feedback; the disclosure explains that Mandarin tone is not separately scored. |
| W74-08 | Test 390 × 844, desktop, keyboard navigation, and reduced motion. | The gateway, world destinations, session tuner, and Speaking Studio remain usable with no horizontal overflow. |

## Version 0.73.0 official HSK 2–6 migration checks

| ID | Test | Expected result |
|---|---|---|
| M73-01 | Run `npm run migrate:hsk2-6-official` twice. | The migration is idempotent and verifies all official positions on later runs. |
| M73-02 | Run `npm run audit:hsk-source -- --strict`. | All six extracted official hashes and all 5,000 live positions pass. |
| M73-03 | Run `npm run audit:hsk2-6-migration`. | Browser progress, cross-level evidence, retired evidence, Study Library data, lesson alignment, and SQLite migration pass. |
| M73-04 | Load old HSK 2 progress containing a same-level move, a cross-level move, and a retired word. | Same-level evidence follows the official word; moved and retired local evidence enters `retiredWordEvidence` and is never assigned to the replacement slot. |
| M73-05 | Start with old SQLite learning events. | Mapped events receive the official level/ID, retired events receive a `retired:` ID, and the transaction is recorded once. |
| M73-06 | Run `npm run audit:content`, `npm run audit:hsk3-pilot`, and `npm run audit:personalization`. | Existing lesson, pilot, offline, and personalization contracts pass after migration. |
| M73-07 | Open `outputs/hsk2-6-official-review/hsk2-6-content-review.xlsx`. | Five level sheets contain 4,850 official-order rows, source metadata, formula-driven review totals, and zero pre-approved rows. |

## Version 0.72.0 official HSK 1 migration checks

| ID | Test | Expected result |
|---|---|---|
| M72-01 | Run `node --check migrations/hsk1-official-2015.js`, `node --check public/progress-migration.js`, and `node --check hsk1-migration-audit.js`. | Migration, browser preservation, and audit files pass syntax validation. |
| M72-02 | Run `npm run migrate:hsk1-official` twice. | The first run aligns HSK 1; later runs are idempotent and only verify dependent Foundation IDs. |
| M72-03 | Run `npm run audit:hsk1-migration`. | All 150 official positions, IDs, lesson repairs, editorial references, Foundation references, offline assets, and progress-migration fixtures pass. |
| M72-04 | Run `npm run audit:hsk-source`. | HSK 1 is absent from the pending list; HSK 2–6 remain visible as migration-pending. |
| M72-05 | Run `npm run audit:hsk-source -- --strict`. | The strict command remains blocked until HSK 2–6 are aligned. |
| M72-06 | Load old HSK 1 progress containing `hsk1-074` and `hsk1-059`. | The app preserves the evidence under official IDs `hsk1-073` and `hsk1-131`, records the curriculum revision, and does not migrate it twice. |
| M72-07 | Open HSK 1 Units 3, 4, and 7. | Unit 3 teaches 一点儿, Unit 4 uses spoken-date 号, and Unit 7 asks and answers with 哪儿. |
| M72-08 | Open `outputs/hsk1-official-review/hsk1-content-review.xlsx`. | The workbook contains 150 official-order review rows, formula-driven approval totals, decision validation, source fingerprints, and zero pre-approved rows. |
| M72-08 | Run `npm run audit:content`, `npm run audit:curriculum`, `npm run audit:hsk1-pilot`, `npm run audit:learning-loop`, `npm run audit:personalization`, and `npm run audit:speech`. | Existing curriculum, learning, personalization, and audio contracts remain intact. |

## Version 0.71.0 official-source checks

| ID | Test | Expected result |
|---|---|---|
| S71-01 | Run `node --check official-hsk-source-audit.js`. | The source audit passes JavaScript syntax validation. |
| S71-02 | Run `npm run audit:hsk-source`. | Source metadata, the 5,000-word total, all six ID ranges, and current snapshot hashes pass. |
| S71-03 | Read the audit output. | Every unaligned level is honestly reported as `migration-pending`, including its normalized missing and extra counts. |
| S71-04 | Run `npm run audit:hsk-source -- --strict`. | The command exits non-zero because the current word membership has not yet been migrated to the official hashes. |
| S71-05 | Change a word, source URL, ID range, or current snapshot hash and rerun the normal audit. | The audit exits non-zero and identifies the drift. |
| S71-06 | Run `npm run audit:content` and `npm run audit:curriculum`. | Existing lesson and curriculum structure still pass; no word, lesson, or learner-progress migration occurred in this version. |
| S71-07 | Inspect `data/hsk-source-manifest.json`. | It records the official 2015 workbook URL, worksheet, retrieval date, workbook SHA-256, per-level official hashes, and the current legacy snapshot hashes. |

## Version 0.70.0 local Content Studio checks

| ID | Test | Expected result |
|---|---|---|
| C70-01 | Run `node --check content-studio.js`, `node --check content-studio-audit.js`, `node --check studio/content-studio.js`, and `node --check server.js`. | Every authoring and server integration file passes syntax validation. |
| C70-02 | Run `npm run audit:content-studio`. | Four-unit scope, seven-stage templates, 95-point validation, teacher-review boundary, routes, UI, and ignored-draft checks pass. |
| C70-03 | Start Express locally and open `/content-studio`. | The unit queue contains only HSK 3 Units 7–10 and opens Unit 7 first. |
| C70-04 | Open Unit 7 without enabling Ollama. | Manual editing, validation, and safe draft saving work; AI generation remains disabled with an explanation. |
| C70-05 | Request `/content-studio` with `NODE_ENV=production`. | HTTP 404 is returned and no studio asset or API is exposed. |
| C70-06 | Request a studio route from a non-loopback address. | HTTP 403 is returned. |
| C70-07 | Change the unit ID, remove a word, break an answer, or omit a required word note, then validate. | The quality panel identifies the structural problem and the draft cannot be saved. |
| C70-08 | Change either review status to `teacher-verified`, then save. | The server resets it to `generated-draft`; no internal or AI draft can self-approve. |
| C70-09 | Complete all automated fields. | The result is capped at 95, says `releaseReady: false`, and still displays the independent teacher-review warning. |
| C70-10 | Save a valid draft. | A local ignored JSON file appears under `content-drafts/`; `data/hsk3.json` and the learner-facing unit remain unchanged. |
| C70-11 | Enable a running local Ollama model and select Generate local draft. | Schema-constrained JSON appears as an unsaved draft with usage metadata; it is not published automatically. |
| C70-12 | Stop Ollama or return invalid model output. | An actionable error appears and the existing manual draft remains available. |

## Version 0.69.1 speech startup-recovery checks

| ID | Test | Expected result |
|---|---|---|
| A69-01 | Run `npm run audit:speech`. | Backend TTS, pronunciation, and frontend status-recovery contracts pass. |
| A69-02 | Load the page while Express is still starting, then select Hear model after the server becomes ready. | The frontend checks speech status again and uses Azure instead of remaining stuck on browser fallback. |
| A69-03 | Cause one temporary hosted-audio failure, then retry. | Azure remains retryable for the next attempt. |
| A69-04 | Request `POST /api/speech/tts` with valid Chinese. | HTTP 200 returns non-empty `audio/mpeg`. |

## Version 0.69.0 retrieval repair and HSK 3 Unit 6 checks

| ID | Test | Expected result |
|---|---|---|
| R69-01 | Run `npm run audit:learning-loop`. | Delayed repair, honest scoring, and persistent review-evidence checks pass. |
| R69-02 | Start a non-test vocabulary or grammar session and answer one original question incorrectly. | The feedback says the item will return, and one Memory repair question appears later in the session. |
| R69-03 | Answer that delayed repair correctly. | Memory recovered appears, but the original score and saved review count still include the first mistake. |
| R69-04 | Answer the delayed repair incorrectly. | It is not appended repeatedly; it stays in the future review queue. |
| R69-05 | Complete a test with a wrong answer. | No delayed repair is inserted and the test length remains fixed. |
| R69-06 | Finish practice after one or more delayed repairs. | Accuracy and skill evidence use only original questions; the personal note separately reports recovered retries. |
| R69-07 | Run `npm run audit:hsk3-pilot`. | Six HSK 3 editorial units and the complete Unit 6 content contract pass. |
| R69-08 | Open HSK 3 Unit 6. | The lesson uses all ten route words across a winter meeting scenario and follows Understand → Recall → Notice → Build → Communicate → Produce → Checkpoint. |
| R69-09 | Inspect `电梯` in Unit 6. | It means elevator/lift and distinguishes `扶梯` (escalator) and `楼梯` (stairs). |

## Version 0.68.0 Speaking V3 checks

| ID | Test | Expected result |
|---|---|---|
| S68-01 | Run `node --check pronunciation-service.js`, `node --check pronunciation-audit.js`, `node --check public/audio.js`, `node --check public/script.js`, and `node --check server.js`. | Every backend and browser integration file passes syntax validation. |
| S68-02 | Run `npm run audit:speech`. | TTS and pronunciation contracts pass, including WAV validation, server-only credentials, Azure request shape, score mapping, word feedback, and disabled fallback. |
| S68-03 | Request `GET /api/speech/status` with Azure configured. | TTS and `assessment.enabled` both report true; the response exposes no key. |
| S68-04 | Open any model-audio control. | Speaking Studio opens with normal/slow model playback, Record, My voice, and Analyze attempt controls. |
| S68-05 | Record on HTTPS or localhost. | Recording stops after at most 15 seconds, local replay works, and Analyze attempt becomes available when Azure assessment is enabled. |
| S68-06 | Record without selecting Analyze attempt. | No recording is uploaded; local replay remains usable. |
| S68-07 | Select Analyze attempt. | The backend returns overall, accuracy, fluency, completeness, word, and phoneme evidence without storing audio. |
| S68-08 | Submit invalid, oversized, non-WAV, stereo, or non-16 kHz audio. | HTTP 400 rejects it before any Azure request. |
| S68-09 | Submit silence or unclear speech. | The interface gives an actionable retry message and does not invent a score. |
| S68-10 | Complete two scored attempts. | The second result reports improvement, decline, or no change relative to the first attempt. |
| S68-11 | Inspect the disclosure. | It explains the explicit Azure upload, in-memory processing, no storage, and lack of a separate Mandarin tone score. |
| S68-12 | Test the studio at 390 x 844 and desktop width with reduced motion. | Controls and score cards fit without horizontal overflow; motion can be disabled without hiding feedback. |

## Version 0.67.0 personalization and visual checks

| ID | Test | Expected result |
|---|---|---|
| P67-01 | Run `node --check public/script.js`, `node --check personalization-v3-audit.js`, and `npm run audit:personalization`. | Syntax and both personalization contracts pass. |
| P67-02 | Open Home with due HSK vocabulary. | The primary mission is the due-word repair action, not an unrelated foundation lesson. |
| P67-03 | Inspect the evidence strip below the mission progress bar. | Why now, learner fit, goal, and the following action are visible and match the recommendation. |
| P67-04 | Complete the primary mission and return Home. | The completion state appears and the plan can recalculate from the new evidence. |
| P67-05 | Open Personalize your Journey and select different options. | Selected cards are unmistakable and the dark live-plan summary updates. |
| P67-06 | Open Progress with practice records that use `displayScore` or `masteryScore`. | A finite mastery percentage appears; `undefined%` never appears. |
| P67-07 | Test Home, Personalization, and Progress at 390 x 844 and desktop width. | Text remains readable, evidence cards do not overflow, and the bottom navigation does not cover the final action. |
| P67-08 | Enable reduced motion in the operating system and reload. | The decorative shimmer and option transitions stop without hiding information. |

## Version 0.66.0 HSK 1 editorial pilot checks

| ID | Test | Expected result |
|---|---|---|
| H66-01 | Run `node --check lesson-engine.js`, `node --check hsk1-pilot-audit.js`, and `node --check public/script.js`. | Every pilot and frontend integration file passes syntax validation. |
| H66-02 | Run `npm run audit:hsk1-pilot`. | Five units, 50 enriched vocabulary entries, 15 learning objectives, and five complete lesson loops pass. |
| H66-03 | Request `GET /api/hsk1/units/unit-01`. | The response includes the current `hsk1-pilot-2` revision, the Jade Village scenario, three objectives, and enriched word guidance. |
| H66-04 | Open HSK 1 Unit 1 and complete the three Understand audio actions. | Recall unlocks without changing existing saved-stage behavior. |
| H66-05 | Select 你 in Recall. | The card opens to show 你好吗？, pinyin, meaning, 你好, a usage note, and a contrast with 你们. |
| H66-06 | Select a second word after 你. | The second word opens and 你 returns to a compact learned state. |
| H66-07 | Complete Recall and continue through the lesson. | Notice, Build, Communicate, and Produce retain their authored content and completion rules. |
| H66-08 | Inspect HSK 1 Units 1–5 metadata. | Content is labelled `editorial` with provenance; no unit is labelled `teacher-verified`. |

## Version 0.65.0 Speech Foundation V1 checks

| ID | Test | Expected result |
|---|---|---|
| S65-01 | Run `node --check speech-service.js`, `node --check speech-audit.js`, `node --check public/audio.js`, `node --check public/script.js`, and `node --check server.js`. | Every speech and integration file passes syntax validation. |
| S65-02 | Run `npm run audit:speech`. | Input validation, SSML escaping, server-only credentials, Azure request shape, disabled fallback, and memory caching pass without contacting Azure. |
| S65-03 | With speech disabled, request `GET /api/speech/status`. | HTTP 200 reports browser fallback and exposes no key. |
| S65-04 | With speech disabled, submit Chinese to `POST /api/speech/tts`. | HTTP 503 returns `SPEECH_DISABLED`; browser playback remains available. |
| S65-05 | Submit English-only or more than 300 characters to `POST /api/speech/tts`. | HTTP 400 returns `SPEECH_INVALID_INPUT` before a provider request is attempted. |
| S65-06 | On a device with a Mandarin voice, select any lesson speaker button. | The Mandarin voice plays and the visible status names the selected voice. |
| S65-07 | On a device without a Mandarin voice and with Azure disabled, select a speaker button. | The app explains that no Mandarin voice is installed instead of failing silently. |
| S65-08 | Configure Azure speech in `.env`, restart Express, and request speech twice for the same phrase. | Both responses are MP3; the second response reports `X-Speech-Cache: hit`. |
| S65-09 | Start a lesson speaking exercise over HTTPS or localhost and allow microphone access. | The existing recognition exercise can hear the learner; denying permission gives an actionable browser error and does not affect lesson audio. |
| S65-10 | Inspect speaking feedback. | Recognition is described as word/transcript matching, never as tone, phoneme, fluency, or pronunciation scoring. |

## Version 0.64.0 Personalization V2 checks

| ID | Test | Expected result |
|---|---|---|
| P64-01 | Run `npm run audit:learner` and `npm run audit:personalization`. | Level scoping, legacy migration, target separation, deadline urgency, contextual recommendations, and learning-event normalization pass. |
| P64-02 | Open calibration for a new or returning learner. | Six steps appear, including a separate HSK target and optional exam date. |
| P64-03 | Choose Everyday Chinese. | The HSK target and exam date are cleared and recommendations remain conversation-oriented. |
| P64-04 | Choose HSK 5 as a target while studying HSK 3. | Current course remains HSK 3; HSK 5 is shown only as the destination. |
| P64-05 | Load an HSK 6 placement profile while studying HSK 3. | The placement is shown separately and does not contribute HSK 3 skill evidence. |
| P64-06 | Complete fewer than three attempts in a skill. | The signal remains Early and no mastery percentage is treated as reliable. |
| P64-07 | Complete at least three low-scoring attempts in one HSK 3 skill. | The next HSK 3 recommendation names that skill, the matching evidence, and its source. |
| P64-08 | Set an exam date within 30 days. | The recommendation identifies the exam window without changing the selected course. |
| P64-09 | Stop Express, complete practice, then restart it and reload. | Practice continues offline; queued learning events sync after the server returns. |
| P64-10 | Save the same client event twice through `POST /api/learner/events`. | SQLite stores one event because learner ID and client event ID are idempotent. |
| P64-11 | Request `/api/learner/state?level=hsk3` with `X-Learner-Id`. | The response contains schema version 2, the anonymous profile, HSK 3 progress, and level-filtered events. |
| P64-12 | Test calibration at 390 × 844 and desktop width. | Target controls stack on mobile, remain keyboard accessible, and do not overflow. |
| P64-13 | Request `/api/progress/summary?level=hsk3`. | `scopeLevel` is `hsk3`; overall, modes, and recent sessions contain only HSK 3 evidence while the level rollup remains available. |
| P64-14 | Give HSK 3 one or two attempts in a skill. | The skill is labelled Early and no precise mastery percentage is shown. |
| P64-15 | Give HSK 3 three, four, then five matching attempts. | The skill moves from Building to Reliable only at five attempts. |
| P64-16 | Add strong HSK 6 evidence while HSK 3 is selected. | The HSK 3 recommended action and evidence remain unchanged. |
| P64-17 | Add due HSK 3 review material. | Practice promotes one recommended review action above the optional activity cards and explains the evidence. |
| P64-18 | Open HSK 3 Units 1–6. | Each unit has its own topic, all ten unit words, and Understand, Recall, Notice, Build, Communicate, Produce, and Checkpoint stages. |
| P64-19 | Open HSK 3 Unit 7. | It remains a generated six-stage lesson; the editorial pilot does not silently expand beyond Units 1–6. |
| P64-20 | Choose a wrong checkpoint answer. | The lesson explains the error and remains on Checkpoint until the correct answer is selected. |
| P64-21 | Complete a quiz with mistakes. | Results show the cause, correction or model, variation task, review-queue effect, and exact weak-question retry. |
| P64-22 | Start an old saved HSK 3 Unit 1–6 lesson. | Compatible progress migrates to the editorial lesson version without awarding unfinished stages. |

Run the level-scope and evidence-threshold contract directly with:

```powershell
npm run audit:learner
```

The six-unit pilot is an editorial implementation baseline, not a
teacher-verification claim.

## Version 0.63.0 content-quality checks

| ID | Test | Expected result |
|---|---|---|
| Q63-01 | Run `npm run audit:content`. | All 5,000 words, 500 units, answer integrity rules, 30 HSK 1–2 authored lessons, 6 HSK 3 editorial lessons, and 464 generated HSK 3–6 lessons pass. |
| Q63-02 | Run `npm run audit:curriculum`. | The strict score, six component scores, example coverage, alignment totals, and qualified-teacher queue are reported. |
| Q63-03 | Inspect HSK 1 and HSK 2 through the API. | Every one of the 300 words has a Hanzi, pinyin, meaning, contextual example, provenance, and editorial review status. |
| Q63-04 | Inspect HSK 3–6 lesson alignment metadata. | All 464 generated lessons use vocabulary/topic evidence or an explicit editorial rationale, and six HSK 3 lessons are editorial; no balanced rotation fallback remains. |
| Q63-05 | Search all meanings for raw dictionary artifacts and meanings longer than 90 characters. | The strict audit reports no remaining learner-definition issue. |
| Q63-06 | Inspect an editorial example. | It is labelled `editorial`, never `teacher-verified`. |
| Q63-07 | Add a unit review record without reviewer name or review date. | The strict release gate remains blocked. |
| Q63-08 | Open HSK 1 and HSK 2 Words stages in the browser. | Contextual examples render without changing lesson completion or saved progress. |

## Version 0.62.0 optional AI-tutor checks

| ID | Test | Expected result |
|---|---|---|
| A62-01 | Run `node --check ai-tutor.js`, `node --check tutor-audit.js`, `node --check server.js`, and `node --check public/script.js`. | Every file passes syntax validation. |
| A62-02 | Run `npm run audit:tutor`. | Disabled fallback, structured Ollama request, prompt isolation, normalization, usage metadata, and invalid-response handling pass without contacting a model. |
| A62-03 | Start the app with `AI_TUTOR_PROVIDER=disabled`, then request `GET /api/tutor/status`. | HTTP 200 reports `enabled: false`; no model or secret is exposed. |
| A62-04 | With AI disabled, submit a valid body to `POST /api/tutor/correct`. | HTTP 503 returns the safe `AI_TUTOR_DISABLED` error. |
| A62-05 | Reach Produce in any HSK 1–6 lesson. | The offline checker still works and an optional AI-tutor panel explains that AI is not configured. |
| A62-06 | Configure a running Ollama model in `.env`, restart Express, and reload Produce. | The panel shows the exact local model and enables **Check with AI tutor** after text is entered. |
| A62-07 | Request feedback for an incorrect Chinese sentence. | The panel shows a verdict, correction, natural alternative, explanation, repair categories, and follow-up exercise. |
| A62-08 | Edit the sentence after feedback appears. | The old feedback disappears so it cannot be mistaken for feedback on the new sentence. |
| A62-09 | Stop Ollama and request feedback. | A non-blocking error appears; offline checks and lesson completion remain available. |
| A62-10 | Reload after receiving AI feedback and inspect quiz history/SQLite. | The AI sentence and response are not restored or added to history. |

## Version 0.61.0 adaptive-mastery checks

| ID | Test | Expected result |
|---|---|---|
| M61-01 | Run `npm run audit:mastery`. | Weighted mastery, evidence confidence, mistake taxonomy, and adaptive skill priority pass. |
| M61-02 | Complete at least six questions in one skill with several mistakes. | Profile shows a mastery percentage, evidence-confidence label, and recent attempt count. |
| M61-03 | Answer questions slowly and quickly. | Response time is saved as supporting evidence, but a correct thoughtful answer remains positive evidence. |
| M61-04 | Miss listening, Hanzi, meaning, pinyin, and grammar questions. | Result review names the relevant error category and explains its repair. |
| M61-05 | Finish a session in a weaker skill. | The result card shows the plan before the session and the recalculated next route afterward. |
| M61-06 | Select the result’s recommended-next button. | The app opens the activity selected from the updated mastery evidence. |
| M61-07 | Include a grammar question in a mixed test. | The answer records grammar evidence without attempting to access a missing vocabulary word. |
| M61-08 | Reload the application. | Detailed device-local mastery evidence and adaptive recommendations remain available. |

## Version 0.60.0 learning-quality checks

| ID | Test | Expected result |
|---|---|---|
| Q60-01 | Run `node --check` for `assessment.js`, `brain.js`, `lesson-engine.js`, `curriculum-review.js`, `content-audit.js`, `public/language-tools.js`, `public/script.js`, and `server.js`. | Every file passes syntax validation. |
| Q60-02 | Run `npm run audit:content`. | The 5,000-word content audit passes, including longest-word false-match fixtures. |
| Q60-03 | Run `npm run audit:curriculum`. | A level summary, blueprint-alignment totals, and teacher-review queue are printed without modifying curriculum data. |
| Q60-04 | Request `/api/assessment?mode=diagnostic&path=existing&level=hsk3`. | The response contains 36 questions: six skills at each HSK 1–6 level. |
| Q60-05 | Request `/api/assessment?mode=diagnostic&path=beginner&level=hsk1`. | The response contains 12 HSK 1–2 questions. |
| Q60-06 | In Produce, enter `我们的爱好是音乐。` when `我` and `爱` are single-character targets and `我们` / `爱好` are known words. | The shorter targets are not falsely highlighted. |
| Q60-07 | Type a generated two-sentence response one requirement at a time. | The structure checklist updates live and names the missing marker, idea group, sentence, or exact unit word. |
| Q60-08 | Use the speech-transcript button in a supporting browser. | Microphone permission is requested, the recognized Chinese transcript and text similarity appear, and the UI says tones are not scored. |
| Q60-09 | Deny microphone permission or use an unsupported browser. | A clear non-blocking explanation appears; lesson progress remains usable. |
| Q60-10 | Scan text containing `虽然…但是…`, `一边…一边…`, `之所以…是因为…`, and `无论…都…`. | Each offline grammar relationship appears with its form and explanation. |
| Q60-11 | Install the site from a supported browser, open one level online, then reopen it offline. | The name, jade icon, theme color, application shell, and previously opened curriculum load. OCR, private history, and uncached levels still require the server. |
| Q60-12 | Export a device backup from Profile, then import it in a clean browser profile. | Only `chinese-from-zero-` local records are restored after confirmation. |
| Q60-13 | Open one HSK 5 and HSK 6 unit. | The unit has a topic-based learner-facing title while retaining its original word IDs and source order. |
| Q60-14 | Test Produce at 390 × 844 and desktop width. | Unit context, exact word chips, structure checklist, speech controls, and self-checks fit without horizontal overflow. |

## Version 0.59.0 HSK 1–6 curriculum checks

| ID | Test | Expected result |
|---|---|---|
| C59-01 | Request every `/api/hsk1` through `/api/hsk6` curriculum. | All 500 units contain lessons and every Produce stage contains its own ten vocabulary targets with a two-word minimum. |
| C59-02 | Compare at least twelve HSK 3 units. | Twelve distinct intermediate grammar relationships appear before the cycle repeats. |
| C59-03 | Compare at least twelve HSK 4 units. | Twelve distinct intermediate relationships appear in a different progression from HSK 3. |
| C59-04 | Compare at least twelve HSK 5 and HSK 6 units. | Each level exposes twelve distinct advanced relationships rather than two repeated templates. |
| C59-05 | Open a generated HSK 3–6 unit from Learn. | The path labels it Complete lesson and opens Listen, Words, Pattern, Build, Dialogue, and Produce. |
| C59-06 | Reach Produce in any HSK 1–6 lesson. | Ten current-unit word chips and a two-word target appear. |
| C59-07 | Type a response containing no target word, then one target word. | The detector updates while typing and the checkpoint remains disabled. |
| C59-08 | Type a valid response containing two or more target words and complete both checks. | Matching chips highlight and the adaptive checkpoint enables. |
| C59-09 | Reload a version-2 generated lesson after beginning it. | The same stage and valid interactions resume; stale version-1 generated state is not reused. |
| C59-10 | Run `npm run audit:content`. | 5,000 words, 500 units, 30 authored lessons, 470 generated lessons, vocabulary targets, grammar diversity, tokens, and answers pass. |
| C59-11 | Run JavaScript syntax checks. | `grammar-blueprints.js`, `lesson-engine.js`, `server.js`, `content-audit.js`, and `public/script.js` pass. |
| C59-12 | Test Produce at 390 × 844 and desktop width. | The vocabulary challenge wraps cleanly without horizontal overflow. |

## Version 0.58.0 Learning Journey checks

| ID | Test | Expected result |
|---|---|---|
| J58-01 | Open Home with no dependable practice evidence. | One recommended action is shown and its reason names the learner preference or early assessment signal without claiming a verified score. |
| J58-02 | Complete at least four questions in a weak skill and return Home. | The recommended action uses the weakest dependable practice evidence and names its accuracy and evidence source. |
| J58-03 | Compare the selected course, placement result, preference, and recommended focus in Progress/Profile. | All four labels remain separate and do not contradict each other. |
| J58-04 | Open Home, Learn, Practice, Scan, and Progress. | Home has one best action; Learn has curriculum; Practice has drills; Scan has the material flow; Progress has analytics. Duplicate mission boards are hidden. |
| J58-05 | Open one unit in every HSK level. | The compact lesson heading is followed immediately by Listen, Words, Pattern, Build, Dialogue, and Produce. |
| J58-06 | Open a mastery realm. | Five stages appear and recommended, optional, checkpoint, completed, and locked states are visually distinct. |
| J58-07 | Complete all five stages in a realm. | The realm reward enables and opens a bonus conversation. |
| J58-08 | Complete a practice session with mistakes. | Results show skill breakdown, previous-attempt comparison, exact queue count, correction, cause, and a retry button for only the missed questions. |
| J58-09 | Complete the same mode twice. | The second result shows the point change from the previous comparable attempt. |
| J58-10 | Open Scan. | Choose material, Check text, Understand, Practise, and Save remain available as a dedicated flow. |

## Version 0.57.0 Complete HSK 3-6 checks

| ID | Test | Expected result |
|---|---|---|
| L57-01 | Open one unit in each of HSK 3, 4, 5, and 6. | Every unit opens Listen, Words, Pattern, Build, Dialogue, and Produce. |
| L57-02 | Move between several units in one level. | Each unit retains its own title, ten vocabulary words, and unique activity IDs. |
| L57-03 | Complete both Build activities. | Only a valid Chinese token order passes. |
| L57-04 | Select each Dialogue option. | Four distinct choices appear and only the intended response completes the stage. |
| L57-05 | Use the production model. | The model passes its minimum length, required phrases, required idea groups, and two self-checks. |
| L57-06 | Compare two consecutive HSK 3-6 units. | The level alternates between two appropriate grammar cycles while the active vocabulary unit changes. |
| L57-07 | Switch from HSK 3 to HSK 6 and back. | The selected curriculum and saved unit progress remain separate. |
| L57-08 | Request `/api/hsk3`, `/api/hsk4`, `/api/hsk5`, and `/api/hsk6`. | The APIs return 30, 60, 130, and 250 lesson-enabled units. |
| L57-09 | Run `npm run audit:content`. | All 5,000 words, 500 units, 30 authored HSK 1-2 lessons, and 470 generated HSK 3-6 lessons pass. |
| L57-10 | Run JavaScript syntax checks. | `lesson-engine.js`, `server.js`, `content-audit.js`, and `public/script.js` pass. |

## Version 0.56.0 Complete HSK 2 checks

| ID | Test | Expected result |
|---|---|---|
| L56-01 | Open HSK 2 units 1–15. | Every unit opens Listen, Words, Pattern, Build, Dialogue, and Produce. |
| L56-02 | Complete each Listen stage. | Every unit contains three unique complete phrases with Hanzi, pinyin, and meaning. |
| L56-03 | Open each Pattern stage. | Each unit teaches one HSK 2 relationship with three complete examples. |
| L56-04 | Complete all Build activities. | Each answer uses only the available tokens and requires natural Chinese order. |
| L56-05 | Choose a wrong Dialogue reply. | The learner receives a relationship-specific retry hint rather than a generic failure. |
| L56-06 | Enter each provided production model. | Every model satisfies its minimum length and all required word groups. |
| L56-07 | Complete HSK 2 unit 1. | The lesson distinguishes A 比 B + adjective from a normal 很 description. |
| L56-08 | Complete units 9–10. | 让 and 因为…所以… remain separate and are applied to coherent situations. |
| L56-09 | Complete units 14–15. | 再 is used for future repetition; 正在 and 着 distinguish an active process from a continuing state. |
| L56-10 | Run `npm run audit:content`. | All 5,000 words, 500 units, and all 30 complete HSK 1–2 lessons pass. |
| L56-11 | Reload during an HSK 2 lesson. | The current six-stage progress resumes for the same unit. |
| L56-12 | Switch between HSK 1 and HSK 2. | Each level retains its own curriculum, path, and saved unit progress. |

## Version 0.55.0 Complete HSK 1 checks

| ID | Test | Expected result |
|---|---|---|
| L55-01 | Open every HSK 1 unit from 1 through 15. | Every unit opens the six-stage Listen, Words, Pattern, Build, Dialogue, Produce experience. |
| L55-02 | Complete the Listen stage in units 8–15. | Each stage contains three complete, unique, playable Mandarin phrases. |
| L55-03 | Complete the Words stage. | All ten unit words must be actively explored before continuing. |
| L55-04 | Open the Pattern stage in units 8–15. | Each unit teaches one focused relationship with at least three checked examples. |
| L55-05 | Complete both Build activities in each new lesson. | Only the exact natural Chinese order passes; repeated tokens cannot exceed the available pieces. |
| L55-06 | Choose an incorrect Dialogue reply. | The app explains what relationship to look for and keeps the learner in the roleplay. |
| L55-07 | Enter the provided production model. | The model satisfies every required word group and allows completion after both self-checks. |
| L55-08 | Start a vocabulary quiz for one HSK unit. | The three distractors come from the current unit whenever three unique options are available. |
| L55-09 | Answer a vocabulary question incorrectly. | Feedback shows the selected answer, correct Hanzi, pinyin, meaning, and available example sentence. |
| L55-10 | Test meaning, Hanzi, pinyin, and listening directions. | Each direction gives a mode-specific explanation and four normalized unique choices. |
| L55-11 | Run `npm run audit:content`. | All 5,000 words, 500 units, 36 grammar exercises, and 15 complete HSK 1 lessons pass. |
| L55-12 | Reload after beginning a new HSK 1 lesson. | Existing per-unit lesson progress resumes without resetting earlier completed units. |

## Version 0.54.0 Clear Learning Journey checks

| ID | Test | Expected result |
|---|---|---|
| J54-01 | Open the app after onboarding. | The bottom navigation contains Home, Learn, Practice, Scan, and Progress with no overlapping Path, Mission, Insights, or Profile destinations. |
| J54-02 | Choose HSK 1 while an older placement result estimates HSK 6. | Progress says Current course: HSK 1 and separately labels the HSK 6 value as a placement estimate. |
| J54-03 | Open Progress with assessment scores but no detailed practice events. | Each skill says Estimate and shows its placement item count; no skill is presented as verified 100% mastery. |
| J54-04 | Record one to three attempts in a skill. | Progress calls the signal Building and does not describe it as reliable improvement or weakness. |
| J54-05 | Record at least four attempts in a skill. | The skill shows verified practice accuracy and can influence the strongest-skill or needs-attention guidance. |
| J54-06 | Open Scan from any primary screen. | The offline material workflow opens directly from the bottom navigation. |
| J54-07 | Open a recommended lesson. | The learning task is visible first and the detailed adaptation explanation is collapsed under See how this lesson adapts to you. |
| J54-08 | Start a quiz. | The question is visible without a large briefing; the selection explanation remains available in the collapsed mission summary. |
| J54-09 | Finish a perfect quiz. | No mistake-repair button appears. |
| J54-10 | Finish a quiz with missed vocabulary answers. | Review missed words now appears and starts a focused review using saved mistakes. |
| J54-11 | Finish a quiz with missed grammar answers. | Repair missed grammar now appears and starts the grammar mistake review. |
| J54-12 | Test Home, Learn, Practice, Scan, Progress, lesson, quiz, and result at 390 × 844. | Navigation labels remain readable, primary content appears before supporting detail, and no horizontal overflow appears. |
| J54-13 | Use an older saved profile without skillEvidence. | The app loads safely and labels the available assessment score as an estimate. |
| J54-14 | Enable reduced motion. | Navigation, expandable explanations, lessons, quizzes, and result actions remain usable without motion. |

## Version 0.53.0 Adaptive Today Plan checks

| ID | Test | Expected result |
|---|---|---|
| T53-01 | Open Journey with no missions completed today. | Focus, Repair, and Grow appear in one ordered plan with 0/3 and 0/180 XP. |
| T53-02 | Change the personalized priority skill. | Focus changes to the matching vocabulary, listening, reading, grammar, Hanzi, or production activity. |
| T53-03 | Create saved grammar mistakes, due words, or vocabulary mistakes. | Repair chooses the strongest available repair signal in that order. |
| T53-04 | Open Journey as a complete beginner. | Focus opens the next foundation and Grow offers the guided conversation when available. |
| T53-05 | Open Journey as an existing learner. | Grow opens the next incomplete HSK unit; a completed level receives a mastery challenge. |
| T53-06 | Finish the Focus quiz or conversation. | Focus changes to Cleared, the route becomes 1/3, and 60 XP is recorded once. |
| T53-07 | Finish the Repair quiz. | Repair changes to Cleared and saved review behavior remains intact. |
| T53-08 | Finish a foundation activity started from Focus. | The linked Focus mission is cleared after the foundation lesson is completed. |
| T53-09 | Start Grow, open an HSK unit, and finish its practice. | Grow is cleared when the linked unit practice finishes. |
| T53-10 | Repeat an already cleared mission. | The activity can be repeated, but the 60 XP mission reward is not awarded twice. |
| T53-11 | Use Start next mission from the Mission tab. | The first unfinished Focus, Repair, or Grow activity opens. |
| T53-12 | Exit or complete a Today-plan quiz. | Navigation returns to Journey instead of the generic Practice or Path screen. |
| T53-13 | Reload during the same day. | Cleared mission states and earned route XP remain visible. |
| T53-14 | Simulate a new calendar day. | Focus, Repair, and Grow reset to Ready while long-term learning progress remains. |
| T53-15 | Test Journey at 390 × 844 and desktop width. | Cards remain readable, buttons remain touch-friendly, and no horizontal overflow appears. |
| T53-16 | Enable reduced motion. | Card entry and progress transitions stop without changing mission behavior. |

## Version 0.52.0 Adaptive Mission Layer checks

| ID | Test | Expected result |
|---|---|---|
| A52-01 | Start the recommended mission from Journey or Profile. | The quiz briefing shows the same evidence source, focus, reason, goal, context, and rhythm as the active plan. |
| A52-02 | Start a practice mode manually. | The briefing says Self-directed mission and does not falsely claim that the adaptive plan selected it. |
| A52-03 | Move through a five-, ten-, or fifteen-question quiz. | Recall, Focus, and Apply become active in sequence; earlier stages receive a completed state. |
| A52-04 | Inspect the first, midpoint, and final questions. | Lóng's coach text acknowledges the personalized route while preserving mode-specific advice. |
| A52-05 | Complete a quiz with 100% accuracy. | Plan Response reports clean evidence and recommends advancing or changing question direction. |
| A52-06 | Complete a quiz at 80–99% accuracy. | Plan Response recommends a short repair before advancing. |
| A52-07 | Complete a quiz at 60–79% accuracy. | Plan Response recommends strengthening and repeating the route. |
| A52-08 | Complete a quiz below 60% accuracy. | Plan Response recommends relearning before retrying. |
| A52-09 | Finish with incorrect vocabulary or grammar answers. | Existing mistake storage and the Mistake Workshop still show the missed material. |
| A52-10 | Test quiz and result at 390 × 844 and desktop width. | The mission route, meta cards, question controls, and three-part Plan Response fit without horizontal overflow. |
| A52-11 | Enable reduced motion. | Mission-stage state still changes but its transition is removed. |
| A52-12 | Repeat a recommended practice session. | The repeated session preserves its personalized mission source and still records a new result. |

## Version 0.51.0 Scholar Calibration checks

| ID | Test | Expected result |
|---|---|---|
| C51-01 | Begin personalization as a new learner. | Step 1 of 5 opens with the identity choices and live Scholar Potential panel. |
| C51-02 | Use Continue and Back through all five steps. | One decision appears at a time, progress updates correctly, and previous selections remain. |
| C51-03 | Change goal, time, focus, and context. | Scholar Potential and the Live Plan summary update immediately. |
| C51-04 | Choose 5, 10, and 20 minutes. | The first-route preview changes to a matching total duration. |
| C51-05 | Choose Use recommended. | Recommended defaults are selected and the final route preview opens. |
| C51-06 | Select Take 2-minute placement during onboarding. | The existing assessment begins and produces the Scholar Profile reveal. |
| C51-07 | Select Use my choices during onboarding. | The path reveal opens without requiring the assessment. |
| C51-08 | Open calibration from Journey or Profile. | Saving returns to Journey and does not force another assessment. |
| C51-09 | Test at 390 × 844 and desktop width. | Controls remain readable, touch targets are usable, and no horizontal overflow appears. |
| C51-10 | Enable reduced motion. | Decorative movement and animated transitions stop without affecting navigation. |
| C51-11 | Clear site storage and reload. | Welcome and the goal choice appear; the default goal does not bypass them. |
| C51-12 | Reload after choosing a goal or starting point but before finishing setup. | The unfinished onboarding stage resumes instead of opening Journey. |
| C51-13 | Choose I am completely new and finish calibration. | Build my beginner path appears and no placement test is forced. |
| C51-14 | Choose an existing level and take placement. | Exactly ten questions appear from easier calibration evidence to harder evidence. |
| C51-15 | Skip placement as an existing learner. | The route is labelled as choice-based and does not invent an assessment weakness. |
| C51-16 | Use Start my first lesson on the route reveal. | The recommended Foundations, unit, listening, grammar, or conversation activity opens immediately. |

## Version 0.50.0 personalization checks

| ID | Test | Expected result |
|---|---|---|
| P50-01 | Open Journey as a returning learner. | A visible Active Plan control shows the session time, active skill, and evidence source. |
| P50-02 | Open Active Plan and choose Everyday Chinese, 5 minutes, and Speaking. | The preview reflects all three choices before saving. |
| P50-03 | Save the speaking plan. | Journey changes its primary mission to a guided conversation and displays a five-minute Sentence production plan. |
| P50-04 | Open Profile. | The active plan appears before the skill map with its reason, evidence, three steps, Edit, and Start controls. |
| P50-05 | Use a profile with perfect assessment scores but no detailed practice events. | The learner's chosen focus remains active; the app does not label a 100% skill as a weakness. |
| P50-06 | Record at least four attempts for one skill below 85% accuracy. | The plan source becomes Practice-adapted and that skill becomes the active priority. |
| P50-07 | Use assessment evidence below 90% without enough practice evidence. | The plan source becomes Assessment-adapted and explains the assessment score. |
| P50-08 | Open Insights without detailed practice events. | It asks for a first baseline and never claims “100% across 0 verified attempts.” |
| P50-09 | Open personalization or a lesson while scrolled down another screen. | The destination opens immediately at the top. |
| P50-10 | Reload the app. | Saved goal, time, skill focus, context, name, and profile symbol return. |

## Version 0.49.0 Render deployment checks

| ID | Test | Expected result |
|---|---|---|
| RD01 | Inspect `render.yaml`. | It defines one free Node web service using `npm ci`, `npm start`, and `/api/health`. |
| RD02 | Inspect `render.yaml` environment values. | Only non-secret `NODE_ENV=production` and `TRUST_PROXY=1` values are present. |
| RD03 | Inspect `.gitignore`. | Dependencies, `.env` files, SQLite files, logs, local OCR data, reference screenshots, and artifacts are excluded. |
| RD04 | Start with `HOST=127.0.0.1`, `PORT=3100`, `NODE_ENV=production`, and `TRUST_PROXY=1`. | The server starts and `/api/health` returns `{ "status": "ok" }`. |
| RD05 | Inspect `/` in production mode. | Static files load and Strict Transport Security is returned. |
| RD06 | Request an HSK curriculum endpoint in production mode. | The complete curriculum JSON remains available. |
| RD07 | Stop and restart without a persistent Render disk. | Browser progress remains device-local; server SQLite history is documented as temporary. |
| RD08 | Configure a paid `/var/data` disk and `DATABASE_PATH=/var/data/progress.db`. | SQLite history is written under the persistent mount. |

## Version 0.48.0 Jade Route checks

| ID | Test | Expected result |
|---|---|---|
| R01 | Master HSK 1 Unit 6 and open Unit 7. | Places and Travel opens as a complete six-stage lesson. |
| R02 | Complete the listening cards and ten vocabulary cards. | Jade Route Map unlocks only after the required exploration. |
| R03 | Choose “Study” and select an incorrect place. | The purpose stays selected and corrective feedback appears. |
| R04 | Match “Study” with 学校. | The purpose and destination turn green and pronunciation plays. |
| R05 | Refresh with a selected purpose and completed routes. | The selection and all discovered routes return. |
| R06 | Discover all six routes. | Continue to Build becomes available. |
| R07 | Build `我住在北京。` and `我们坐出租车去火车站。`. | Both sentences require natural Chinese order. |
| R08 | Answer `你住在哪儿？`. | Only `我住在北京。` unlocks Produce. |
| R09 | Omit a home, transport, or destination in Produce. | The adaptive checkpoint remains disabled. |
| R10 | Complete both route sentences and both checks. | The Unit 7 adaptive checkpoint starts. |

## Version 0.47.0 Jade Tea House checks

| ID | Test | Expected result |
|---|---|---|
| M01 | Master HSK 1 Unit 5 and open Unit 6. | Food and Drink opens as a complete six-stage lesson. |
| M02 | Complete the listening cards and ten vocabulary cards. | Jade Tea House unlocks only after the required exploration. |
| M03 | Choose 吃 and select water or tea. | The action stays selected and corrective feedback appears. |
| M04 | Choose 喝 and select tea. | Tea turns green, pronunciation plays, and 喝茶 appears on the order slip. |
| M05 | Refresh with a selected action and completed items. | The action and all correctly served menu items return. |
| M06 | Correctly serve all six menu items. | Continue to Build becomes available. |
| M07 | Build `我喝茶。` and `我吃米饭和菜。`. | Both sentences are accepted only in natural Chinese order. |
| M08 | Answer the restaurant roleplay. | Only `我吃米饭和菜，喝茶。` unlocks Produce. |
| M09 | Write an order without both a food and drink. | The adaptive checkpoint remains disabled. |
| M10 | Include 吃, 喝, one food, one drink, and both checks. | The Unit 6 adaptive checkpoint starts. |

## Version 0.46.0 Weather Timeline checks

| ID | Test | Expected result |
|---|---|---|
| W01 | Master HSK 1 Unit 4 and open Unit 5. | Days and Weather opens as a complete six-stage lesson. |
| W02 | Complete the three listening cards and ten vocabulary cards. | Weather Timeline unlocks only after the required exploration. |
| W03 | Choose a day and an incorrect forecast. | The day stays selected and corrective feedback appears. |
| W04 | Match a day correctly. | The day and forecast turn green and pronunciation plays. |
| W05 | Refresh during Weather Timeline. | Completed forecasts and the selected unmatched day return. |
| W06 | Match yesterday, today, and tomorrow. | Continue unlocks and the time → weather sentence order remains visible. |
| W07 | Build `今天天气很好。`. | Today appears before the weather description and the answer is accepted. |
| W08 | Build `明天下午下雨。`. | Day → part of day → weather is accepted. |
| W09 | Answer `明天天气怎么样？`. | Only `明天下午下雨。` unlocks Produce. |
| W10 | Omit yesterday, today, or tomorrow in Produce. | The adaptive checkpoint remains disabled. |
| W11 | Include 昨天, 今天, and 明天 and complete both checks. | The Unit 5 adaptive checkpoint starts. |

## Version 0.45.0 Clock Pavilion checks

| ID | Test | Expected result |
|---|---|---|
| T01 | Unlock and open HSK 1 Unit 4. | Counting and Time opens as a complete six-stage lesson. |
| T02 | Complete the three listening cards and ten vocabulary cards. | Clock Pavilion unlocks only after the required exploration. |
| T03 | Select a clock and an incorrect Chinese time. | The clock stays selected and corrective feedback appears. |
| T04 | Match a clock correctly. | The clock and Chinese time turn green and pronunciation plays. |
| T05 | Refresh during Clock Pavilion. | Completed matches and the selected unmatched clock return. |
| T06 | Match all four clocks. | Continue unlocks; `几` and `多少` guidance remains visible. |
| T07 | Build 3:10 in Chinese order. | `三点十分` is accepted and explained. |
| T08 | Build May 8, 2026 in Chinese order. | `二零二六年五月八日` is accepted as year → month → day. |
| T09 | Answer `你几岁？`. | Only `我九岁。` unlocks Produce. |
| T10 | Omit one required date or time marker in Produce. | The checkpoint remains disabled. |
| T11 | Include 年, 月, 日, 点, and 分 and complete both checks. | The Unit 4 adaptive checkpoint starts. |

## Version 0.44.0 Number Forge checks

| ID | Test | Expected result |
|---|---|---|
| N01 | Unlock and open HSK 1 Unit 3. | Numbers 0–9 opens as a complete six-stage lesson. |
| N02 | Play the three listening cards. | Continue unlocks only after all three sequences have played. |
| N03 | Explore all ten number words. | Every character plays aloud and the matching stage unlocks. |
| N04 | Choose a digit and an incorrect Hanzi. | The chosen digit stays selected and corrective feedback appears. |
| N05 | Match a digit correctly. | Both tiles turn green, pronunciation plays, and the pair is saved. |
| N06 | Refresh during Number Forge. | Matched pairs and the currently selected unmatched digit return. |
| N07 | Match all ten digit-character pairs. | Continue to Build becomes available. |
| N08 | Complete the ascending and descending sequences. | Each checked sequence gives order-specific feedback. |
| N09 | Choose the correct four-digit listening answer. | The 2089 explanation appears and Produce unlocks. |
| N10 | Enter fewer than three number characters. | The adaptive checkpoint remains disabled. |
| N11 | Enter at least three number characters and complete both checks. | The Unit 3 adaptive checkpoint starts. |

## Version 0.43.0 mastery unlock checks

| ID | Test | Expected result |
|---|---|---|
| M01 | Open a new HSK 1 path. | Unit 1 shows Start complete lesson and untouched later stages are locked. |
| M02 | Complete at least one Unit 1 lesson action and return to Path. | Unit 1 shows Saved and Resume with the correct stage number. |
| M03 | Leave the Unit 1 checkpoint before finishing it. | Unit 1 remains resumable at Produce and is not marked mastered. |
| M04 | Finish the checkpoint below 80 percent. | Unit 1 remains incomplete and missed words appear in Review. |
| M05 | Finish the checkpoint at 80 percent or above. | Unit 1 becomes Mastered, +120 XP appears, and Unit 2 unlocks. |
| M06 | Select Start Unit 2 on the result screen. | The complete People and Family lesson opens directly. |
| M07 | Reopen the Mastery Path. | Unit 1 shows Reward claimed and Unit 2 is the highlighted current quest. |
| M08 | Use existing progress from a later HSK 1 unit. | Started later units remain accessible instead of becoming newly blocked. |

## Version 0.42.0 resume and Unit 2 checks

| ID | Test | Expected result |
|---|---|---|
| R01 | Complete one or more actions in Unit 1, refresh, and reopen Unit 1. | The correct stage and completed actions return with a Saved status. |
| R02 | Begin a sentence-order activity, leave the unit, and reopen it. | The selected pieces and current activity are restored safely. |
| R03 | Type part of a production response, leave, and return. | The response and completed self-checks are restored. |
| R04 | Use older saved progress without a `lessonProgress` field. | The app loads normally and starts the lesson from Stage 1. |
| U201 | Open HSK 1 Unit 2, People and Family. | The complete six-stage lesson opens instead of the old word quest. |
| U202 | Complete Listen and Words. | Three phrases and ten words must be actively explored before Pattern unlocks. |
| U203 | Complete the identity pattern and both sentence builds. | Dialogue unlocks only after both checked sentences are correct. |
| U204 | Choose an incorrect relationship reply. | Corrective feedback appears and the stage stays locked. |
| U205 | Choose `她是我的同学。` and complete Produce with a Unit 2 word. | The adaptive ten-question Unit 2 checkpoint begins. |

## Version 0.41.0 HSK 1 Unit 1 checks

| ID | Test | Expected result |
|---|---|---|
| G01 | Select HSK 1 and open Unit 1, Meet and Greet. | The six-stage lesson opens at Listen; the older word quest is hidden. |
| G02 | Try to continue before hearing every phrase. | Continue remains disabled until all three phrase cards have played. |
| G03 | Continue to Words and tap each word card. | Every word plays aloud, changes to Learned, and Continue unlocks after all ten. |
| G04 | Confirm the `Person + 叫 + name` pattern. | The confirmation becomes complete and the Build stage unlocks. |
| G05 | Build a sentence in the wrong order. | The lesson asks the learner to try again without advancing. |
| G06 | Complete both sentence-order activities correctly. | Both activities show natural Chinese and Dialogue unlocks. |
| G07 | Choose an unnatural dialogue reply. | The choice is marked incorrect and Continue stays disabled. |
| G08 | Choose the natural `我叫…` reply. | The complete exchange appears with an explanation and Produce unlocks. |
| G09 | Enter an introduction without checking both speaking checks. | The checkpoint button remains disabled. |
| G10 | Enter an introduction using `我叫`, complete both checks, and continue. | A ten-question mixed checkpoint starts and uses the existing result and mistake flows. |

## Version 0.37.0 Mastery Realm checks

- Open Path and scroll from the realm banner to the Dragon Gate.
- Confirm the current stage glows and includes Lóng's coach prompt.
- Confirm completed stages use jade completion styling and claimed rewards.
- Confirm upcoming stages remain readable and clickable.
- Change chapters and confirm the realm title, unit range, progress, landmarks,
  and final gate all refresh.
- At 390 × 844, confirm cards remain within the viewport and alternate along
  the visible river route.
- Enable reduced motion and confirm clouds, lantern, coach, and current-stage
  looping animations stop.

## Version 0.36.0 verified checks

The complete Jade Village product system now includes eight coordinated
destinations: Welcome, Assessment, Scholar Profile, Journey, Daily Mission,
Learning Path, Insights, and Lesson. Automated checks verify the new DOM
targets, browser JavaScript syntax, generated runtime assets, Express health,
HSK 6 curriculum, assessment API, and the complete 5,000-word content audit.

Manual visual verification should cover:

- 390 × 844 mobile layout with no horizontal overflow
- 1280 × 900 desktop layout with readable content widths
- Journey → Path → Mission → Insights → Profile navigation
- Path and Profile → Scan/OCR entry
- Profile personalization and assessment actions
- reduced-motion mode with no looping decorative animation

The Jade Village remake was checked at a 390 × 844 mobile viewport and a
1280 × 900 desktop viewport. The app kept a 390-pixel document width on
mobile with no horizontal overflow. The daily mission, weakest-skill signal,
next unlock, five-destination navigation, generated artwork, and local
curriculum all rendered successfully.

The assessment API was also verified to return public questions without
`answerIndex`, accept submitted answers, and return deterministic readiness
and six skill scores. Browser QA reported no application errors; the only
headless-browser message was an informational lazy-image intervention.

Reference captures:

- `artifacts/jade-village-mobile.png`
- `artifacts/jade-village-desktop.png`

## Automated syntax checks

```powershell
node --check server.js
node --check assessment.js
node --check database.js
node --check brain.js
node --check ocr.js
node --check public\script.js
node --check public\analytics.js
node --check public\motion.js
```

All commands should finish without an error.

## Content reliability audit

Run:

```powershell
npm run audit:content
```

Expected result:

- 5,000 vocabulary entries across HSK 1–6
- 500 ten-word units
- 36 grammar exercises with three unique choices and exactly one stored answer
- Six conversation lessons and 24 reply sets with exactly one natural reply each
- Seven validated six-stage HSK 1 gold-standard lessons, including number, clock, weather, menu, and route mappings
- No collapsed dictionary self-references such as `variant of 胡同`

## Complete beginner lesson checklist

The content audit also validates four complete foundation lessons and eight
checked learning activities.

| ID | Test | Expected result |
|---|---|---|
| FL01 | Complete onboarding as a brand-new learner. | Journey shows Foundation 1 with `0/4` real completion progress. |
| FL02 | Open the foundation roadmap. | Four lessons appear; only Lesson 1 is initially available. |
| FL03 | Move through Understand, Vocabulary, Pattern, and Dialogue. | Stage status advances while pronunciation controls remain available. |
| FL04 | Reach Practice without answering. | Continue to Produce remains disabled. |
| FL05 | Choose an incorrect practice answer. | The choice is marked incorrect and a useful explanation appears. |
| FL06 | Correct both practice activities. | Continue to Produce becomes available. |
| FL07 | Reach Produce without completing its self-checks. | Complete quest remains disabled. |
| FL08 | Complete both production self-checks and finish the quest. | Progress becomes `1/4`, Lesson 2 unlocks, and two Foundation 1 words enter review. |
| FL09 | Reload the browser. | Journey keeps `1/4` progress and identifies Greetings and names as the next quest. |
| FL10 | Inspect at 390 × 844. | Roadmap, stages, cards, dialogue, choices, and speaking controls have no horizontal overflow. |
| FL11 | Request `/api/foundations/foundation-02`. | The API returns Greetings and names with all six lesson components. |
| FL12 | Request an unknown foundation lesson ID. | The API returns HTTP 404 with a JSON error. |

## Grammar question reliability checklist

| ID | Test | Expected result |
|---|---|---|
| GQ01 | Start grammar practice at HSK 5. | The instruction fits comfortably in the quiz card instead of appearing as an oversized display heading. |
| GQ02 | Inspect a grammar question. | The focus is shown in a separate chip and choices are labelled A, B, and C. |
| GQ03 | Select the deliberately incorrect sentence. | The selected answer is accepted and the feedback names the sentence, correction, and rule. |
| GQ04 | Select a grammatically correct sentence. | The incorrect selection and actual sentence needing correction are visually distinct. |
| GQ05 | Repeat at HSK 1–6. | Each level loads the correct beginner, intermediate, or advanced grammar band. |
| GQ06 | Inspect at desktop and 390 x 844. | The prompt, focus chip, and complete Chinese sentences remain readable with no horizontal overflow. |
| GQ07 | Run `npm run audit:content`. | Every vocabulary, grammar, and conversation structural check passes. |

## Learner identity and adaptive path checklist

| ID | Test | Expected result |
|---|---|---|
| LP01 | Complete the goal and starting-point steps as a new learner. | The personalization screen opens before Journey. |
| LP02 | Enter a learner name and choose one of the four profile symbols. | The selected symbol, name, and plan preview update immediately. |
| LP03 | Choose a daily time, focus skill, and interest, then build the path. | A Jade Path reveal summarizes the starting point, goal, time, focus, and interest. |
| LP04 | Enter Journey. | The learner name appears in the guide, Scholar Status label, and daily quest-line title. |
| LP05 | Reload the browser. | The saved learner goes directly to Journey without repeating onboarding. |
| LP06 | Select Customize my path from Journey. | Saved identity and preferences reopen and can be changed without showing the path reveal again. |
| LP07 | Select Change starting point from Journey. | Starting point and personalization can be revised before returning to Journey. |
| LP08 | Inspect setup, reveal, and Journey at 390 x 844. | All profile choices and controls remain readable with no horizontal overflow. |
| LP09 | Enable reduced motion. | The synchronized signal stops animating while all information remains available. |
| LP10 | Inspect browser diagnostics and reload. | No frontend errors appear and saved personalization remains valid. |

## Jade Ascension interface checklist

| ID | Test | Expected result |
|---|---|---|
| JA01 | Open Journey. | The screen uses a dark jade system background while the dragon artwork remains the cultural focal point. |
| JA02 | Inspect the first viewport. | Jade System Online, the dragon guide, rank, level, XP, and personalized status are visually prominent. |
| JA03 | Scroll to Daily Directive. | Daily objective progress and three stacked quest directives appear with visible XP rewards. |
| JA04 | Complete tracked words, a quiz, or a grammar review. | The daily objective count and luminous progress bar reflect the existing daily counters. |
| JA05 | Change the personalization focus. | The matching quest moves to the priority position and receives the luminous priority treatment. |
| JA06 | Open Customize my path. | The setup screen uses the same dark system language without changing its controls. |
| JA07 | Inspect the long-term route and bottom navigation. | Both use the same jade HUD styling and remain readable. |
| JA08 | Inspect at 390 x 844 and desktop width. | Content has no horizontal overflow and quest controls remain reachable. |
| JA09 | Enable reduced motion. | System signal and scan-line motion stop while all information remains visible. |
| JA10 | Inspect console and backend diagnostics. | No frontend errors appear and the health endpoint remains successful. |

## Personalized Scholar System checklist

| ID | Test | Expected result |
|---|---|---|
| PS01 | Open Journey after onboarding. | Scholar rank, level, XP, path, daily time, focus, explored words, and due reviews appear. |
| PS02 | Select Customize my path. | A focused setup screen opens with time, skill, and interest choices. |
| PS03 | Choose 5 minutes, Listening, and Travel. | Selected states and the plan preview update immediately. |
| PS04 | Save the personalized path. | Journey returns with a 5-minute title, Listening · Travel summary, and conversation prioritized first. |
| PS05 | Reload the browser. | The saved personalization remains on this device. |
| PS06 | Select Grammar as the focus. | Grammar Repair becomes the first priority and launches grammar practice. |
| PS07 | Select a 20-minute plan with due words. | The review action offers up to 15 words rather than the default 10. |
| PS08 | Inspect at 390 x 844. | Status statistics, setup choices, quest cards, and navigation have no horizontal overflow. |
| PS09 | Enable reduced motion. | Status entrance and choice transitions are disabled without hiding content. |
| PS10 | Inspect browser diagnostics. | Personalization produces no console errors and all existing navigation still works. |

## Jade Dragon interface checklist

| ID | Test | Expected result |
|---|---|---|
| JD01 | Open Journey as a complete beginner. | The jade-dragon hero, foundation-specific guide message, and first sound quest appear. |
| JD02 | Open Journey as an existing HSK learner. | The guide message names the selected HSK path and current unit. |
| JD03 | Inspect the hero artwork at desktop width. | The learner, dragon, lantern street, bamboo, and glowing path remain visible without distortion. |
| JD04 | Inspect Journey at 390 x 844. | The dragon guide card, progress orb, quest heading, and bottom navigation fit without horizontal overflow. |
| JD05 | Observe the Journey entrance. | Hero, guide, quest cards, sparkles, and progress use gentle motion without blocking interaction. |
| JD06 | Hover or focus quest controls on a pointer device. | Icons and buttons respond subtly without moving surrounding content. |
| JD07 | Enable reduced-motion preferences and reload. | Every new decorative animation is removed while all content remains visible. |
| JD08 | Open the full realm map. | The new dragon artwork appears while existing rank, XP, course progress, and units remain functional. |
| JD09 | Inspect the lighter long-term route card. | Text and progress remain readable against the cream-and-jade surface. |
| JD10 | Inspect network and console diagnostics. | The compressed dragon hero returns HTTP 200 and no errors or warnings appear. |

## Journey-led customer experience checklist

| ID | Test | Expected result |
|---|---|---|
| CJ01 | Complete onboarding as a new learner. | Journey opens with Foundations as the current realm and a first-phrase mastery gate. |
| CJ02 | Complete onboarding as an existing learner. | Journey opens at the chosen HSK level with its next unit and mastery gate. |
| CJ03 | Inspect the bottom navigation. | Only Journey, Practice, Scan, and Profile appear. |
| CJ04 | Choose Journey from another primary destination. | One current mission appears first, followed by two optional practice choices. |
| CJ05 | Choose Explore the full journey. | Beginners open Foundations; existing learners open the current HSK realm map. |
| CJ06 | Choose Back to Journey from the realm map. | The Journey dashboard returns without changing progress. |
| CJ07 | Choose Practice in the bottom navigation. | The complete Skill Gym opens directly and Practice is marked active. |
| CJ08 | Choose Back to Journey from Practice. | Journey returns instead of opening the realm map. |
| CJ09 | Inspect the long-term route after changing HSK level. | Its rank, current unit, gate, button label, and progress match the selected level. |
| CJ10 | Use Scan and Profile after the restructure. | Existing Scan lessons, saved progress, and backend history still work unchanged. |

## Jade Journey mobile visual checklist

| ID | Test | Expected result |
|---|---|---|
| JJ01 | Open Journey at a 390 x 844 viewport. | The Jade Journey artwork, current quest, and today's quest line create one clear visual sequence. |
| JJ02 | Inspect the page width on Journey, Practice, Scan, and Profile. | No horizontal scrollbar or clipped content appears. |
| JJ03 | Inspect the sticky header. | The brand, current path, and level control fit without covering the page content. |
| JJ04 | Open the beginner primary action. | Start the sound quest opens Mandarin Foundations. |
| JJ05 | Choose Preview the HSK 1 path. | The realm map opens with the Jade Journey artwork, mastery rank, XP, and course progress. |
| JJ06 | Choose Practice. | The complete six-area practice screen opens and Practice remains active. |
| JJ07 | Use the bottom navigation. | Journey, Practice, Scan, and Profile all open their existing destinations. |
| JJ08 | Disable animation through reduced-motion preferences. | Decorative image reveal and interface motion are effectively removed. |
| JJ09 | Inspect the browser console while navigating. | No errors or warnings appear. |
| JJ10 | Inspect the hero network request. | `assets/jade-journey-hero.jpg` returns HTTP 200 and has a non-zero natural width. |

## Focused Journey and lesson UX checklist

| ID | Test | Expected result |
|---|---|---|
| UX01 | Open Journey at a 390 x 844 viewport. | The compact guide, rank strip, current mission, and its single primary button fit without horizontal overflow. |
| UX02 | Inspect the practice area below the mission. | The action already promoted as the primary mission is omitted; only two optional choices remain. |
| UX03 | Personalize for Grammar. | The Journey mission and primary button launch grammar practice. |
| UX04 | Personalize for Listening or Speaking. | The Journey mission and primary button launch the guided conversation. |
| UX05 | Start a Foundation lesson. | The global header and bottom navigation disappear and a compact lesson header appears. |
| UX06 | Use View path in a Foundation lesson. | The four-lesson roadmap opens, the control changes to Hide path, and the current lesson remains available below it. |
| UX07 | Select an unlocked roadmap lesson. | The roadmap collapses and the selected lesson opens at Understand. |
| UX08 | Move through Foundation stages. | The stage label, six-step tracker, content, and sticky Continue control update together. |
| UX09 | Choose Journey from the focused lesson header. | Journey returns without changing lesson progress. |
| UX10 | Inspect browser diagnostics throughout the flow. | No errors or warnings appear. |

## Coach-led lesson, quiz, and result checklist

| ID | Test | Expected result |
| --- | --- | --- |
| LQ01 | Open a Foundation lesson on a phone-sized screen. | The compact Long guidance banner, lesson title, stage tracker, and first learning task are visible without an oversized hero. |
| LQ02 | Start vocabulary meaning practice. | The Jade Training shell shows the meaning emblem, recall guidance, progress, and consistent A-D answer choices. |
| LQ03 | Start Hanzi, pinyin, listening, and grammar practice. | Each mode receives the correct emblem and contextual coach guidance without changing its questions. |
| LQ04 | Answer a normal practice question correctly. | The selected answer and feedback use the positive jade treatment and explain the word. |
| LQ05 | Answer a grammar question incorrectly. | The feedback identifies the sentence, correction, and rule in a readable repair panel. |
| LQ06 | Complete a practice session. | The result shows accuracy, correct count, review count, next step, and working repeat/return controls. |
| LQ07 | Complete a test session. | Answers remain hidden during the test and the Mistake Workshop appears on the result screen. |
| LQ08 | Complete a perfect session. | The result ring reaches 100% and the workshop reports that nothing needs review. |
| LQ09 | Check the flow at 390px width. | No text, answer, feedback, result statistic, or action overflows horizontally. |

## Personalized lesson coach checklist

| ID | Test | Expected result |
| --- | --- | --- |
| PL01 | Open a unit without an assessment or previous practice. | The lesson explains that its recommendation uses the selected level, goal, focus, interest, and daily rhythm. |
| PL02 | Complete the Awakening Assessment, then open a unit. | The lowest verified skill becomes the lesson's primary focus and changes the four-step route. |
| PL03 | Miss vocabulary questions, then reopen the same HSK 1 unit. | The affected words move to the beginning of the guided lesson. |
| PL04 | Start the unit checkpoint after recording mistakes. | Weak words receive priority before other unit words. |
| PL05 | Select Listening, Speaking, Grammar, or Characters in personalization. | The lesson route and coaching copy reflect the selected skill until stronger assessment evidence exists. |
| PL06 | Change the study time between 5, 10, and 20 minutes. | The personal lesson briefing displays the matching daily rhythm. |
| PL07 | Complete a quiz with mistakes. | The result explains that missed items have been promoted into the next priority practice. |
| PL08 | Complete a perfect quiz. | The result recommends changing question direction rather than repeating identical recall. |
| PL09 | Inspect the personalized lesson at 390px width. | The signals, route, explanation, and controls stack without horizontal overflow. |

## Culture-rich Word Quest checklist

| ID | Test | Expected result |
|---|---|---|
| WQ01 | Open HSK 1 Unit 1. | The guided Word Quest shows four lesson stages: Listen, Understand, Use, and Check. |
| WQ02 | Inspect the unrevealed word. | Listen is current, the Hanzi and audio action are visible, and Next remains disabled. |
| WQ03 | Reveal the word. | Pinyin, meaning, the example sentence, and the memory check appear. |
| WQ04 | Inspect the Unit 1 culture note. | It explains Chinese family-name order with 王明 as a concrete example. |
| WQ05 | Choose Study again. | The word stays in the near-term review queue, feedback appears, and Next becomes available. |
| WQ06 | Choose I remembered on another word. | The word advances in spaced repetition, feedback appears, and the choice cannot be counted twice. |
| WQ07 | Return to a previously rated word during the same quest. | Its selected confidence choice and completed stages remain visible. |
| WQ08 | Explore all ten words. | A Word quest complete reward appears and the checkpoint gate becomes available. |
| WQ09 | Use the example audio control. | The browser speaks the complete Mandarin example sentence. |
| WQ10 | Inspect the lesson at phone width. | The stage tracker, culture note, rating actions, and navigation fit without horizontal overflow. |

## Curriculum integrity

```powershell
node -e "const d=require('./data/hsk1.json'); const w=d.units.flatMap(u=>u.words); console.log({units:d.units.length,words:w.length,unique:new Set(w.map(x=>x.id)).size})"
node -e "const d=require('./data/hsk2.json'); const w=d.units.flatMap(u=>u.words); console.log({units:d.units.length,words:w.length,unique:new Set(w.map(x=>x.id)).size})"
node -e "const d=require('./data/hsk3.json'); const w=d.units.flatMap(u=>u.words); console.log({units:d.units.length,words:w.length,unique:new Set(w.map(x=>x.id)).size})"
node -e "const d=require('./data/hsk4.json'); const w=d.units.flatMap(u=>u.words); console.log({units:d.units.length,words:w.length,unique:new Set(w.map(x=>x.id)).size})"
node -e "const d=require('./data/hsk5.json'); const w=d.units.flatMap(u=>u.words); console.log({units:d.units.length,words:w.length,unique:new Set(w.map(x=>x.id)).size})"
node -e "const d=require('./data/hsk6.json'); const w=d.units.flatMap(u=>u.words); console.log({units:d.units.length,words:w.length,unique:new Set(w.map(x=>x.id)).size})"
```

Expected result:

```text
units: 15
words: 150
unique: 150
```

The first two commands should report 15 units, 150 words, and 150 unique IDs.
HSK 3 should report 30 units, 300 words, and 300 unique IDs. HSK 4 should report
60 units, 600 words, and 600 unique IDs. Official positions must cover 1 through
150, 151 through 300, 301 through 600, 601 through 1200, 1201 through 2500,
and 2501 through 5000 without gaps or duplicates. HSK 5 should report 130
units and 1,300 words; HSK 6 should report 250 units and 2,500 words.

## Offline Study Brain checklist

| ID | Test | Expected result |
|---|---|---|
| SB01 | Open Brain. | The paste area states that analysis is offline and local. |
| SB02 | Submit an empty paste area. | A helpful validation message appears without an API request. |
| SB03 | Use the example text and build the map. | The local API returns sentences, concepts, HSK levels, and occurrence counts. |
| SB04 | Analyse `我们学习汉语。`. | `我们` is matched as one longest word; `我` is not separately matched. |
| SB05 | Inspect the concept map. | Concepts are grouped beneath their detected HSK levels. |
| SB06 | Inspect source connections. | Every sentence shows the HSK concepts detected inside it. |
| SB07 | Use a concept audio control. | The browser speaks the selected Mandarin word. |
| SB08 | Analyse text containing a name or unmatched character. | Unmatched Chinese characters are listed separately. |
| SB09 | Analyse text with current-level matches. | A focused practice button reports the correct word count. |
| SB10 | Start detected-word practice. | A quiz opens using only detected words from the selected HSK level. |
| SB11 | Exit detected-word practice. | Brain returns with the existing map intact. |
| SB12 | Switch from HSK 1 to HSK 2 after analysis. | The map remains and the practice set changes to HSK 2 matches. |
| SB13 | POST no text to `/api/brain/analyze`. | HTTP 400 returns a JSON validation error. |
| SB14 | POST more than 5,000 characters. | HTTP 413 returns a JSON size error. |

## Photo-to-lesson OCR checklist

| ID | Test | Expected result |
|---|---|---|
| OCR01 | Open Brain on a phone-width viewport. | The photo action is prominent, usable with one column, and does not overflow. |
| OCR02 | Choose a JPEG, PNG, or WebP image. | A contained preview, filename, size, Read action, and Remove action appear. |
| OCR03 | Choose a file over 12 MB. | Client validation rejects it before an API request. |
| OCR04 | Read a clear image containing printed Simplified Chinese. | Local OCR inserts editable Chinese text and reports recognition confidence. |
| OCR05 | Read a blurry or non-Chinese image. | The learner receives a useful retry/review message without losing the selected image. |
| OCR06 | Edit an OCR mistake in the text area. | The character count updates and the corrected text is used for analysis. |
| OCR07 | Build a map from corrected OCR text. | The existing HSK map and detected-word practice behave normally. |
| OCR08 | Remove the selected photo. | The preview and file input reset without clearing already reviewed text. |
| OCR09 | POST invalid or mismatched image data to `/api/brain/ocr`. | A JSON 400 or 415 validation error is returned. |
| OCR10 | Inspect the project and network activity during OCR. | The photo is processed by the local server, is not saved, and no external AI/OCR request occurs. |

## Simplified mobile navigation checklist

| ID | Test | Expected result |
|---|---|---|
| IA01 | Inspect the bottom navigation. | Only Journey, Practice, Scan, and Profile appear. |
| IA02 | Open Journey. | The current quest is primary and an action to explore the full route is visible. |
| IA03 | Open Practice. | All six existing practice modes remain available and Practice stays selected in navigation. |
| IA04 | Use the Back to Journey action. | The learner returns to Journey without losing progress. |
| IA05 | Open Scan for the first time. | Only Choose and the photo/text source choices are shown. |
| IA06 | Choose In text. | Check shows one editable text area and one Create my lesson action. |
| IA07 | Read a selected photo. | Successful OCR moves automatically to Check and shows confidence in plain language. |
| IA08 | Create a lesson. | Understand replaces the editor with the overview, guided reading, grammar, and knowledge map. |
| IA09 | Continue through Practise and Save. | Generated material exercises appear before the local review plan. |
| IA10 | Choose Edit text or Study new material. | Edit returns with text preserved; new material resets the workflow. |

## Offline photo-to-mini-lesson checklist

| ID | Test | Expected result |
|---|---|---|
| ML01 | Analyse the built-in example. | The API returns `offline-structured-hsk-analysis-v2`. |
| ML02 | Inspect the overview. | A likely topic, estimated HSK difficulty, vocabulary coverage, and concrete goals appear. |
| ML03 | Inspect Guided Reading. | The text is split into three sentences and longest-matched HSK words are highlighted as tappable groups. |
| ML04 | Tap a highlighted word and Hear sentence. | Word audio and complete-sentence audio use the browser's Mandarin voice. |
| ML05 | Inspect a sentence with a confident basic structure. | Subject, action, and object/detail roles appear; unsupported roles are not invented. |
| ML06 | Analyse text containing `因为` and `正在`. | Cause/result and action-in-progress grammar discoveries appear with explanations. |
| ML07 | Inspect the knowledge map. | Each source sentence connects to its grammar patterns and HSK vocabulary before the level-grouped word map. |
| ML08 | Open Practise. | Up to five activities use exact words and sentences from the checked material. |
| ML09 | Answer a multiple-choice task incorrectly. | The selected option is marked incorrect, the correct option is shown, and the explanation appears. |
| ML10 | Reveal sentence order, grammar, or production help. | A deterministic answer and cautious explanation appear without an external request. |
| ML11 | Open Save. | The plan reports current-level words, grammar patterns, and source sentences. |
| ML12 | Save the lesson. | The lesson stays in browser storage and new current-level mastery records enter the review queue. |
| ML13 | Save more than 20 materials. | Only the 20 newest local lesson records are retained. |
| ML14 | Inspect network activity for analysis and saving. | Analysis uses the local Express API; saving does not contact an external service. |

## Backend checklist

| ID | Test | Expected result |
|---|---|---|
| B01 | Run `npm.cmd start`. | Server remains running on port 3000. |
| B02 | Request `/api/health`. | HTTP 200 and `{ "status": "ok" }`. |
| B03 | Request `/api/hsk1`. | HTTP 200 with 15 units and 150 words. |
| B04 | Request `/api/hsk1/units`. | HTTP 200 with 15 summaries. |
| B05 | Request `/api/hsk1/units/unit-01`. | HTTP 200 with 10 words. |
| B06 | Request `/api/hsk1/units/not-real`. | HTTP 404 with JSON error. |
| B07 | Request `/api/hsk1/words`. | HTTP 200 with 150 words. |
| B08 | Request `/api/hsk1/words?q=teacher`. | Response includes 老师. |
| B09 | Open `/`. | Application HTML loads successfully. |
| B10 | Request `/style.css` and `/script.js`. | Both assets return HTTP 200. |
| B11 | Request `/api/hsk2`. | HTTP 200 with 15 units and 150 additional words. |
| B12 | Request `/api/hsk2/units`. | HTTP 200 with 15 summaries. |
| B13 | Request `/api/hsk2/units/hsk2-unit-01`. | HTTP 200 with 10 words. |
| B14 | Request `/api/hsk2/words?q=football`. | Response includes 踢足球. |
| B15 | Request `/api/hsk3`. | HTTP 200 with 30 units and 300 additional words. |
| B16 | Request `/api/hsk3/units`. | HTTP 200 with 30 summaries. |
| B17 | Request `/api/hsk3/units/hsk3-unit-01`. | HTTP 200 with 10 words. |
| B18 | Request `/api/hsk3/units/not-real`. | HTTP 404 with JSON error. |
| B19 | Request `/api/hsk3/words?q=principal`. | Response includes 校长. |
| B20 | POST a valid session to `/api/results` with a valid `X-Learner-Id` header. | HTTP 201 with the stored result and generated result ID. |
| B21 | POST a score greater than its total with a valid learner header. | HTTP 400 with a JSON validation error. |
| B22 | Request `/api/results` with a valid learner header. | HTTP 200 with only that learner's saved sessions ordered newest first. |
| B23 | Request `/api/results?limit=1` with a valid learner header. | At most one saved session for that learner is returned. |
| B24 | Request `/api/progress/summary` with a valid learner header. | That learner's totals, accuracy, level breakdown, mode breakdown, and recent sessions are returned. |
| B25 | Stop and restart the server, then request history with the same learner header. | That learner's previously saved sessions remain available. |
| B26 | Finish a browser quiz. | The completed session is automatically POSTed and appears in backend history. |
| B27 | Finish a 40-question mixed test. | A result with mode `mixed` and total `40` is saved. |
| B28 | Request `/api/hsk4`. | HTTP 200 with 60 units and 600 additional words. |
| B29 | Request `/api/hsk4/units`. | HTTP 200 with 60 summaries. |
| B30 | Request `/api/hsk4/units/hsk4-unit-01`. | HTTP 200 with 10 words. |
| B31 | Request `/api/hsk4/units/not-real`. | HTTP 404 with JSON error. |
| B32 | Request `/api/hsk4/words?q=romance`. | Response includes 爱情. |
| B33 | Request `/api/hsk5` and `/api/hsk6`. | HTTP 200 with 130/250 units and 1,300/2,500 words. |
| B34 | Request HSK 5/6 unit and word-search routes. | Valid requests return data; unknown units return HTTP 404. |
| B35 | Request `/api/grammar?level=hsk1` and `level=hsk6`. | Each returns the correct band and 12 exercises. |
| B36 | Request `/api/grammar` without a valid level. | HTTP 400 with a JSON validation error. |
| B37 | POST a ten-question result with mode `grammar`. | HTTP 201 and the summary includes Grammar. |
| B38 | Request `/api/conversations/hsk1` through `hsk6`. | Every response contains the matching level and four dialogue turns. |
| B39 | Request `/api/conversations/hsk7`. | HTTP 404 with a JSON error. |
| B40 | Request a result or progress route without `X-Learner-Id`. | HTTP 400 with an anonymous learner ID validation error. |
| B41 | Save two sessions for learner A and one for learner B, then request both summaries. | Learner A sees two sessions and learner B sees one; neither summary includes the other learner. |
| B42 | Reload the same browser profile and finish another quiz. | The existing anonymous ID is reused and history continues under the same learner. |
| B43 | Open the app in a different browser profile. | A different anonymous ID is created and the backend summary begins separately. |
| B44 | Start the server with a pre-0.29 SQLite file. | The `learner_id` column and index are added without deleting existing legacy rows. |
| B45 | Inspect response headers for `/`. | A content-security policy, clickjacking protection, content-type protection, and referrer policy are present. |
| B46 | Inspect response headers for `/`. | `X-Powered-By` is not exposed. |
| B47 | Start with `NODE_ENV=production` and inspect `/`. | Strict Transport Security is present. |
| B48 | Temporarily set `RESULT_RATE_LIMIT_MAX=2`, then submit three results for one learner. | The first two return HTTP 201 and the third returns HTTP 429 with a readable retry message. |
| B49 | After B48, submit a result for another learner. | The other learner still receives HTTP 201. |
| B50 | Temporarily set `BRAIN_RATE_LIMIT_MAX=2` and send three analysis requests for one learner. | The third request returns HTTP 429. |
| B51 | Temporarily set `OCR_RATE_LIMIT_MAX=2` and send three OCR requests for one learner. | The third request returns HTTP 429 before another OCR task starts. |
| B52 | POST malformed JSON to an API endpoint. | HTTP 400 with `Request body must be valid JSON`. |
| B53 | POST a body larger than the Express JSON limit. | HTTP 413 with `Request body is too large`. |
| B54 | Request an unknown `/api/*` URL. | HTTP 404 with `{ "error": "API endpoint not found" }`. |
| B55 | Request an unknown public URL. | HTTP 404 with the branded page-not-found screen and a link back to Journey. |
| B56 | Save sessions for learner A and learner B, then `DELETE /api/results` as learner A. | HTTP 200 reports only learner A's deleted row count. |
| B57 | Request summaries for both learners after B56. | Learner A has zero sessions while learner B's history is unchanged. |
| B58 | Request `DELETE /api/results` without a valid learner header. | HTTP 400 and no learner records are deleted. |

For isolated API testing, set `DATABASE_PATH` to a temporary `.db` file before
starting the server. The normal application stores personal history in
`data/progress.db`.

## Privacy and data-control checklist

| ID | Test | Expected result |
|---|---|---|
| PD01 | Open Profile. | A single Privacy & Data section clearly separates device progress from server history. |
| PD02 | Open the privacy notice from Profile. | `/privacy.html` explains browser storage, SQLite history, Scan processing, retention, and deletion. |
| PD03 | Open the privacy notice on a mobile viewport. | All sections remain readable without horizontal scrolling. |
| PD04 | Choose Delete saved practice history and cancel the confirmation. | No request is sent and saved history remains unchanged. |
| PD05 | Confirm Delete saved practice history. | A success message reports the deleted count and the backend summary refreshes to zero sessions. |
| PD06 | Confirm deletion when no sessions exist. | The interface reports that there was no saved history to delete. |
| PD07 | Choose Reset this HSK level and cancel. | Browser-local course progress remains unchanged. |
| PD08 | Request an unknown page and open Privacy & Data from the recovery screen. | The privacy notice opens successfully. |

## Level selector checklist

| ID | Test | Expected result |
|---|---|---|
| S01 | Open the app. | HSK 1 is selected and its 15 units appear. |
| S02 | Choose HSK 2. | Labels update to HSK 2 and 15 HSK 2 units appear. |
| S03 | Search `football` in HSK 2. | 踢足球 appears. |
| S04 | Mark one HSK 2 unit complete, then choose HSK 1. | HSK 1 progress is unchanged. |
| S05 | Return to HSK 2. | The completed HSK 2 unit remains stored. |
| S06 | Refresh while HSK 2 is selected. | The app safely starts at HSK 1; choosing HSK 2 restores its progress. |
| S07 | Choose HSK 3. | Labels update to HSK 3 and 30 HSK 3 units appear. |
| S08 | Search `principal` in HSK 3. | 校长 appears. |
| S09 | Complete one HSK 3 unit, then choose HSK 1. | HSK 1 progress is unchanged. |
| S10 | Return to HSK 3. | The completed HSK 3 unit remains stored. |
| S11 | Choose HSK 4. | Labels update to HSK 4 and 60 HSK 4 units appear. |
| S12 | Search `romance` in HSK 4. | 爱情 appears. |
| S13 | Complete one HSK 4 unit, then choose HSK 1. | HSK 1 progress is unchanged. |
| S14 | Return to HSK 4. | The completed HSK 4 unit remains stored. |
| S15 | Choose HSK 5. | Labels update and 130 HSK 5 unit cards appear. |
| S16 | Choose HSK 6. | Labels update and 250 HSK 6 unit cards appear. |

## Learner starting-point checklist

| ID | Test | Expected result |
|---|---|---|
| O01 | Finish goal selection without a saved learner route. | The app asks whether the learner is completely new or already knows some Chinese. |
| O02 | Choose **I am completely new**. | HSK 1 loads and Mandarin Foundations opens. |
| O03 | Inspect Foundations. | Four foundation modules, four tone controls, and three first phrases are present. |
| O04 | Use a tone or phrase audio control. | The device speaks the corresponding Mandarin item. |
| O05 | Return to Today as a beginner. | Today prioritises Foundations instead of the next HSK vocabulary unit. |
| O06 | Open Course as a beginner. | Course opens Mandarin Foundations. |
| O07 | Inspect the header as a beginner. | The HSK selector is disabled; **Change starting point** remains available. |
| O08 | Choose **I already know some Chinese**. | The starting-level setup offers HSK 1 through HSK 6. |
| O09 | Choose HSK 3 and confirm. | HSK 3 loads and the goal-driven Journey screen opens. |
| O10 | Reload either configured route. | The learner route and selected starting level are restored. |
| O11 | Change from an existing learner to a beginner. | The app returns to HSK 1 Foundations without deleting existing HSK progress. |
| O12 | Change from a beginner to an existing learner. | The level selector is re-enabled and the chosen HSK path opens. |

## Goal and Journey dashboard checklist

| ID | Test | Expected result |
|---|---|---|
| D01 | Open the app before a learning goal has been saved. | The goal setup offers Everyday Chinese, HSK preparation, and Both. |
| D02 | Choose Everyday Chinese. | Journey prioritises the level's scripted conversation. |
| D03 | Choose HSK preparation. | Journey prioritises the next incomplete course unit. |
| D04 | Choose Both. | Journey presents a balanced course-and-communication path. |
| D05 | Use **Change goal** after making progress. | The goal changes without deleting completed units or explored words. |
| D06 | Reload after choosing a goal. | The saved goal opens directly on Journey. |
| D07 | Choose the Journey course action. | The next incomplete unit opens. |
| D08 | Choose the Journey review action. | Due words start when available; otherwise Practice opens. |
| D09 | Choose the Journey conversation action. | The selected HSK level's scripted conversation opens. |
| D10 | Inspect the bottom navigation. | Journey, Practice, Scan, and Profile are available. |

## Skill Gym checklist

| ID | Test | Expected result |
|---|---|---|
| SG01 | Open Practice. | Six focused areas appear: Vocabulary, Listening, Grammar, Conversation, HSK Test, and Mistake Review. |
| SG02 | Change the selected HSK level. | The Skill Gym level, vocabulary count, grammar, conversation, and test labels update. |
| SG03 | Start Vocabulary practice. | A ten-question session opens with the selected scope and direction. |
| SG04 | Start Listening practice. | A ten-question audio-first session opens without displaying the tested characters. |
| SG05 | Use the audio control in Listening. | The current Mandarin word is spoken and can be replayed. |
| SG06 | Start Grammar practice. | The level-appropriate ten-question sentence-repair challenge opens. |
| SG07 | Start Conversation. | The selected level's four-turn guided roleplay opens. |
| SG08 | Start the HSK Test. | A forty-question mixed session opens with scoring hidden. |
| SG09 | Open Mistake Review with saved vocabulary errors. | A focused vocabulary review session opens. |
| SG10 | Open Mistake Review with saved grammar errors. | A focused grammar review session opens. |
| SG11 | Open Mistake Review with no saved errors. | The corresponding review action remains disabled with an explanation. |
| SG12 | Exit any Skill Gym activity. | Practice returns without losing progress or changing the selected HSK level. |

## Learn checklist

| ID | Test | Expected result |
|---|---|---|
| L01 | Open the full HSK 1 realm map from Journey. | The map opens with 15 unit cards. |
| L02 | Inspect the course summary. | It says 150 words and 15 units. |
| L03 | Open Unit 1. | Ten Meet and Greet words appear. |
| L04 | Use a pronunciation button. | The device attempts Mandarin speech. |
| L05 | Mark Unit 1 complete. | Progress becomes 1 of 15. |
| L06 | Reload the page. | Unit completion remains stored. |
| L07 | Mark Unit 1 incomplete. | Progress returns to 0 of 15. |
| L08 | Search `teacher`. | 老师 appears. |
| L09 | Search `lǎoshī`. | 老师 appears. |
| L10 | Search `老师`. | 老师 appears. |
| L11 | Search an unknown word. | An empty-result message appears. |
| L12 | Inspect the Learn screen. | The current realm shows up to ten circular nodes on a winding jade path with one highlighted current quest. |
| L13 | Use the previous and next realm arrows. | One realm loads at a time and the unit range updates without reloading the page. |
| L14 | Browse away from the current realm and choose **Return to current quest**. | The path returns to the realm containing the next incomplete unit. |
| L15 | Open HSK 1 Realm 1. | Mixed Word Quest, Listening Gate, Recall Challenge, Meaning Sprint, Grammar Repair, Memory Camp, and Realm Trial nodes appear. |
| L16 | Start Listening Gate. | A ten-question audio-first session opens with a Mandarin replay button. |
| L17 | Start Recall Challenge. | English prompts ask for the correct Chinese characters. |
| L18 | Start Grammar Repair. | The HSK 1–2 incorrect-sentence challenge opens. |
| L19 | Start Memory Camp. | Ten mixed-direction questions use vocabulary from Realm 1. |
| L20 | Start Realm Trial. | A twenty-question mixed checkpoint uses vocabulary from all ten Realm 1 units. |
| L21 | Use **Explore Unit words** below a special node. | The original ten-word vocabulary unit opens. |
| L22 | Exit a journey activity. | The Learn view and First Spark realm return. |
| L23 | Open an HSK 1 Realm 1 unit. | A guided Word Quest opens at the first unseen word with its answer hidden. |
| L24 | Reveal a guided word. | Its pinyin and meaning appear, Next becomes available, and only that word is recorded as explored. |
| L25 | Reveal a word in HSK 1 Unit 1. | A matching Chinese example sentence, pinyin, and English translation appear below the word meaning. |
| L26 | Use **Hear sentence** on an HSK 1 Unit 1 example. | The browser speaks the complete Mandarin sentence. |
| L27 | Move to the next guided word. | The counter advances and an unseen word starts hidden. |
| L28 | Use **Show all words**. | The complete ten-word list appears without replacing the guided card. |
| L29 | Reach the final guided word. | The Next action becomes **Start unit checkpoint**. |
| L30 | Open a standard unit outside HSK 1 Realm 1. | The original full ten-word unit interface remains available. |
| L31 | Complete a quiz. | The challenge mission completes and XP increases. |
| L32 | Complete a grammar review with a correct answer. | The grammar-repair mission completes. |
| L33 | Reload on the same date. | XP, rank, and mission progress remain available. |
| L34 | Open a standard unit. | Its ten words enter Due Today and both unit requirements are shown. |
| L35 | Score below 80% in unit practice. | The best score updates but the stage remains incomplete. |
| L36 | Score at least 80% in unit practice. | The stage is mastered automatically and the next stage is highlighted. |

## Spaced-repetition checklist

| ID | Test | Expected result |
|---|---|---|
| SR01 | Open a previously unseen unit. | Ten words appear in Due Today. |
| SR02 | Start Due Today. | The session contains only scheduled words and at most ten questions. |
| SR03 | Answer a due word correctly. | Its stage advances and its next review date moves forward. |
| SR04 | Answer a due word incorrectly. | It remains due today and its lapse count increases. |
| SR05 | Reload the application. | Review stages and dates remain stored for the selected HSK level. |
| SR06 | Switch HSK levels. | Each level has an independent review queue. |

## Practice checklist

| ID | Test | Expected result |
|---|---|---|
| P01 | Start all-word Chinese → English practice. | Ten questions begin. |
| P02 | Start a single-unit practice. | Questions use that unit's words. |
| P03 | Select English → Chinese. | English prompts show Chinese choices. |
| P04 | Select Chinese → Pinyin. | Chinese prompts show pinyin choices. |
| P05 | Click one answer twice. | Only the first action is scored. |
| P06 | Answer correctly. | Correct choice and explanation appear. |
| P07 | Answer incorrectly. | Chosen and correct choices are distinguished. |
| P08 | Complete ten questions. | Result shows score out of ten. |
| P09 | Make a mistake. | Review mistakes becomes available. |
| P10 | Complete focused review. | Difficult words are prioritised. |

## Test mode checklist

| ID | Test | Expected result |
|---|---|---|
| T01 | Open Practice. | A separate HSK Test Mode card appears. |
| T02 | Change the selected HSK level. | The test card names the selected level. |
| T03 | Start Test Mode. | A 40-question session begins using the whole level. |
| T04 | Inspect several questions. | Meaning, hanzi, and pinyin directions are mixed. |
| T05 | Answer a question. | The selected option is recorded without revealing correctness. |
| T06 | Continue the test. | The score remains hidden and progress reaches question 40. |
| T07 | Finish the test. | The final score out of 40 is shown. |
| T08 | Review the result. | Every incorrect response shows the chosen and correct answers. |
| T09 | Choose Take another test. | A fresh randomized 40-question test begins. |
| T10 | Open Progress after testing. | The backend summary includes a Mixed test result. |

## Grammar challenge checklist

| ID | Test | Expected result |
|---|---|---|
| R01 | Open Practice. | A Sentence Lab card names the selected HSK level. |
| R02 | Start the grammar challenge. | Ten sentence-comparison questions begin. |
| R03 | Choose a sentence. | The incorrect sentence is identified immediately. |
| R04 | Inspect feedback. | A corrected sentence and short grammar explanation appear. |
| R05 | Finish the challenge. | Score and missed-sentence review appear. |
| R06 | Switch between HSK 2, 4, and 6. | Beginner, intermediate, and advanced exercise bands load. |
| R07 | Answer a grammar question incorrectly, then return to Practice. | Review grammar mistakes is enabled and reports one rule. |
| R08 | Reload the page and return to the same level. | The grammar review item is still available. |
| R09 | Answer the saved grammar exercise correctly in review. | Its mistake signal decreases and the item leaves the list at zero. |

## Conversation Studio checklist

| ID | Test | Expected result |
|---|---|---|
| C01 | Open Practice in HSK 1. | Conversation Studio shows **Meet a New Classmate**. |
| C02 | Start the HSK 1 conversation. | Turn 1 displays Chinese, pinyin, translation, audio, and three replies. |
| C03 | Choose an unsuitable reply. | The natural reply and its explanation appear immediately. |
| C04 | Use **Hear prompt** and **Hear best reply**. | The browser speaks the matching Mandarin lines. |
| C05 | Continue after answering. | The corrected exchange enters the transcript and the next prompt appears. |
| C06 | Complete all four turns. | A score out of four and replay controls appear. |
| C07 | Replay the lesson. | The transcript, score, and turn counter restart cleanly. |
| C08 | Switch through HSK 1–6. | Each level loads its own title, scenario, partner, and four turns. |
| C09 | Complete HSK 6 with every natural reply. | The result is 4/4 and the transcript contains eight bubbles. |
| C10 | Exit a conversation. | Practice returns without changing quiz history or local mastery progress. |

## Progress checklist

| ID | Test | Expected result |
|---|---|---|
| G01 | Open Progress before studying. | Empty statistics are shown safely. |
| G02 | Open one unit. | Explored words increases by ten. |
| G03 | Finish a quiz. | Accuracy and best session update. |
| G04 | Make mistakes. | Difficult words appear with mistake counts. |
| G05 | Refresh. | Statistics remain stored locally. |
| G06 | Reset progress and cancel. | Nothing is deleted. |
| G07 | Reset progress and confirm. | Local progress returns to zero. |
| G08 | Open Progress after completing backend-saved quizzes. | Practice summary shows the correct totals, comparisons, and recent sessions. |
| G09 | Open Progress with no backend history. | A helpful empty-history message is shown. |
| G10 | Stop the server while Progress is open, then choose Refresh. | A backend-unavailable message is shown without breaking browser-local progress. |
| G11 | Restart the server and choose Refresh. | The saved SQLite summary appears again. |

## Accessibility and responsive checklist

| ID | Test | Expected result |
|---|---|---|
| A01 | Use only the keyboard. | Controls are reachable with visible focus. |
| A02 | Answer with a screen reader. | Feedback is announced by the live region. |
| A03 | Test at 320px width. | No horizontal page scrolling occurs. |
| A04 | Test tablet and desktop widths. | Cards expand into appropriate grids. |
| A05 | Enable reduced motion. | Non-essential animation is removed. |

## Acceptance result

- Syntax checks: ___
- Curriculum integrity: ___
- Backend tests passed: ___ / 58
- Privacy/data-control tests passed: ___ / 8
- Level selector tests passed: ___ / 16
- Learner starting-point tests passed: ___ / 12
- Goal and Today tests passed: ___ / 10
- Skill Gym tests passed: ___ / 12
- Offline Study Brain tests passed: ___ / 14
- Photo-to-lesson OCR tests passed: ___ / 10
- Simplified navigation tests passed: ___ / 10
- Learn tests passed: ___ / 19
- Spaced-repetition tests passed: ___ / 6
- Practice tests passed: ___ / 10
- Test mode tests passed: ___ / 10
- Grammar challenge tests passed: ___ / 9
- Progress tests passed: ___ / 11
- Accessibility tests passed: ___ / 5
- Critical failures: ___
- Browser/device: ___
- Date: ___
# Speaking & Audio V2

| ID | Action | Expected result |
| --- | --- | --- |
| S662-01 | Select any Mandarin audio button. | The shared pronunciation studio opens and identifies the model phrase. |
| S662-02 | Select Normal and Slow. | The same phrase plays at the selected speed with visible playback state. |
| S662-03 | Start and stop recording on HTTPS or localhost. | The microphone records for at most 15 seconds and enables private replay. |
| S662-04 | Deny microphone permission. | The lesson remains usable and explains how to allow microphone access. |
| S662-05 | Replay the learner recording. | The recording plays locally and is never submitted to the server. |
| S662-06 | Inspect the disclosure. | The UI explicitly says self-comparison does not score tones or fluency. |
| S662-07 | Enable reduced motion. | Studio transitions and recording pulses are disabled. |
