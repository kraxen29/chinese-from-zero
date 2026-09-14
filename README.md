# Chinese From Zero — HSK 1–6 Package

Chinese From Zero is a mobile-first learning and practice application for the
traditional six-level HSK system. It covers the 150 HSK 1 words, the 150
additional HSK 2 words, 300 additional HSK 3 words, 600 additional HSK 4
words, 1,300 additional HSK 5 words, and 2,500 additional HSK 6 words. The
complete traditional six-level path contains 5,000 cumulative words.

The app is intentionally built with plain HTML, CSS, browser JavaScript,
Node.js, and Express so each layer remains understandable.

## Version 0.96.0 competitive Home refinement

Home now keeps its premium learner-dashboard identity while adopting the calmer
hierarchy of leading Mandarin products. The hero greets the learner instead of
repeating the selected HSK level, the recommendation names the exact lesson and
word position, and Lóng reports a real review or skill signal. Supporting
momentum uses a lighter paper surface and the wide-screen navigation is slimmer,
without adding another decision or CTA. The final layer lives in
`public/competitive-home-refinement-v1.css`.

## Version 0.95.0 premium learner home

Home is now a focused learning dashboard rather than a blank continuation card.
The hero combines the current HSK path, streak, XP, course position, and a
personal Lóng insight; the main area pairs one unambiguous lesson CTA with a
read-only learning-momentum rail. The design deliberately adds evidence and
identity without adding competing actions. Responsive behavior and the final
visual system live in `public/premium-home-v1.css`.

## Version 0.94.0 professional interface refinement

The home screen now presents the next lesson as a compact recommendation rather
than an oversized feature panel. Lesson navigation stays in document flow,
groups Back separately from the quieter `Ask AI` and Home utilities, and no
longer covers lesson content while scrolling. The hidden lesson seal no longer
reserves an empty icon column, so headings and instructions retain a readable
measure at every stage. These final overrides live in
`public/professional-interface-v1.css` and are included in the offline shell.

## Version 0.93.0 activity-aware AI coach

One `AI coach` control now follows the learner through foundation lessons,
HSK 1–6 units, vocabulary, listening, grammar, conversation, and results. The
coach receives only the current bounded activity context plus learning
preferences and returns concise guidance, a natural example, a memory cue, and
one next action.

Before an exercise is answered, the coach is restricted to a hint and receives
no verified answer. After answering, the curriculum answer is displayed as the
verified source of truth before the model explanation. Scored HSK tests keep the
coach locked until results. If the model is unavailable or slow, the same panel
shows an immediate deterministic coaching response, so the learning activity is
never blocked.

The coach supports local Ollama and hosted Qwen through
`POST /api/tutor/activity`. For Mandarin and reliable structured JSON, a Qwen2.5
Ollama model is recommended instead of the older Llama 2 model. The responsive
interface lives in `public/activity-ai-coach-v1.css` and the offline shell is
`cfz-shell-v93-0`.

## Version 0.92.0 clear learning flow

Home now leads with one `Continue learning` decision and opens the first
unfinished course lesson directly. Returning learners no longer pass through an
extra entrance dialog, and the floating guided-session dock no longer covers
lesson or quiz controls.

Vocabulary lessons, quizzes, and results expose persistent Back and Home
controls. Answers explicitly label `Correct answer` and `Your choice`, the
primary action says `Next word`, and missed words are saved for later review
instead of being appended to the same session. Starting another vocabulary
round excludes recently answered words, while guided lessons save the learner's
current word position.

The final flow layer lives in `public/clear-learning-flow-v1.css` and is cached
by `cfz-shell-v92-0`.

## Version 0.91.0 scholar canvas

The Home workspace now uses the full width of large displays and replaces the
plain cream field with a layered rice-paper canvas, quiet grid lines, ink-ring
watermarks, and focus-colored editorial details. The learning-picture layout no
longer inherits the obsolete empty second column.

On desktop, the milestone card becomes a sticky dark route observatory so useful
progress context remains visible while the learner moves through a longer plan.
The evidence cards and weekly route share one balanced composition, while tablet
and phone layouts return to a simple single-column reading order.

The final canvas layer lives in `public/scholar-canvas-v1.css` and is available
offline through `cfz-shell-v91-0`.

## Version 0.90.0 personalized studio atmosphere

Inkstone Studio now responds visually to the learner instead of presenting one
fixed theme. Vocabulary, listening, grammar, speaking, and character-focused
plans receive distinct accent colors, while morning, afternoon, and evening
sessions receive restrained changes in ambient lighting.

Lóng now appears as a compact personal-coach strip with guidance generated from
the current learning evidence. Gateway, dashboard, path, progress, and exercise
states use purposeful entrance, progress, coach, and answer-feedback motion.
Reduced-motion preferences still disable the animated layer.

The personalized layer lives in `public/personalized-studio-v1.css`; the
application applies its `data-studio-focus`, `data-studio-daypart`, and
`data-studio-avatar` state in `public/script.js`.

Run:

```powershell
npm run audit:theme
npm run audit:release
```

## Version 0.89.0 Inkstone Studio theme

The interface now uses one original visual system across the returning-learner
gateway, Home, the HSK path, lessons, Practice, quizzes, Scan, and Progress.
Inkstone Studio replaces the crowded fantasy presentation with deep-ink
navigation, porcelain work surfaces, cinnabar actions, clearer type hierarchy,
compact progress signals, and restrained Chinese editorial details.

The redesign keeps the learning flow intact while making the next action easier
to recognize. Desktop navigation now sits to the left of the study canvas, phone
navigation becomes a compact bottom dock, and the full system honors reduced
motion. The installed-app icon, browser chrome, and offline cache use the same
palette.

Run the focused visual-system checks:

```powershell
npm run audit:theme
npm run audit:release
```

## Version 0.88.0 repetition control and contextual practice

HSK 3–6 generated lessons now rotate across the full grammar blueprint set,
avoid repeating the previous unit's pattern, and use high-confidence vocabulary
evidence only when it is genuinely relevant. Every one of the 5,000 official
words now has an example, and 4,931 Chinese sentences are distinct. All
generated HSK 3–6 units receive two different unit-linked listening lines.

The completion is deliberately transparent: 2,685 runtime examples are
attributed `corpus-draft` material and 1,953 are `generated-draft` examples.
All 66 former HSK 4 gap scaffolds now use individually authored, direct-use
sentences; the remaining 1,846 generic scaffolds belong only to HSK 5–6. All
drafts must pass qualified-teacher review before release, so complete automated
coverage is not presented as complete editorial verification.

Practice also excludes answer choices with the same normalized English gloss
and ordinary sessions prefer vocabulary not used in the previous two sessions.
Review, spaced-repetition, test, and trial sessions keep their intentional
selection rules.

Run the focused regression check:

```powershell
npm run audit:repetition
```

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for corpus attribution and
[CONTENT_QUALITY.md](CONTENT_QUALITY.md) for the remaining editorial gate.

## Version 0.87.2 release-readiness hardening

The offline shell now precaches the Jade Village artwork used by onboarding,
lessons, progress, and the main journey. Narrow lesson screens keep all six
stages visible, wide-screen navigation sits beside rather than over the
learning canvas, and layered screen entrances complete faster.

Run the focused release check:

```powershell
npm run audit:release
```

## Version 0.87 optional AI conversation partner

Practice now offers two distinct conversation modes:

- **Guided roleplay** uses curated HSK 1–6 prompts and choices and always works
  without AI.
- **AI conversation** accepts a learner-written Chinese reply and uses the
  configured Ollama or Qwen provider for contextual feedback and continuation.

The live mode is intentionally limited to five turns and one retry per
mistake. Express validates a short scenario, no more than ten recent messages,
and a 300-character learner reply before calling the provider. Application
code controls completion, and generated dialogue cannot become official HSK
content or correctness evidence.

For local use, configure `.env` with `AI_TUTOR_PROVIDER=ollama`, an exact model
from `ollama list`, and the local Ollama URL. Restart Express after changing
the file. The browser never receives a provider credential, and raw live
dialogue is not saved to SQLite.

Run the deterministic provider checks:

```powershell
npm run audit:tutor
```

## Version 0.85 connected guided session

Home now conducts a complete learning loop instead of sending the learner into
separate features without a return path:

```text
Learn or target one need
-> retrieve it without support
-> use it in a guided response
-> repair mistakes from the session
-> save evidence and update the next recommendation
```

True beginners see Understand, Recognise, Use, Repair, and Review. Learners who
already selected an HSK route see Target, Recall, Use, Repair, and Review. The
underlying activities remain the existing Foundation/HSK lessons, quizzes,
conversation roleplay, and mistake review; the new conductor connects them and
only advances after the expected activity reports completion.

The current session is stored on this device. Existing activity evidence still
uses the app’s normal progress systems, but the connected session itself does
not yet synchronize across devices without an account.

Run the focused workflow check:

```powershell
npm run audit:session
```

## Version 0.84 natural personalized journey

The main Journey now answers four learner questions in order:

```text
What should I do now?
-> Why was it selected?
-> What does my real practice show?
-> Where does this lead next?
```

Home presents one primary recommendation. Detailed evidence can be expanded,
session length can still be tuned, and two connected alternatives remain
available without competing for attention. The six-skill learning compass only
shows a percentage when enough practice evidence produces a display score;
otherwise it says Building, Placement signal, or No evidence yet.

The three-part route uses the recommended activity for Today, the repair route
for Next session, and the learner's actual Foundation or HSK progression for
This week. Existing lessons, reviews, Scan, speaking, learner data, and Express
APIs remain unchanged.

Run the focused interface check:

```powershell
npm run audit:journey-interface
```

## Version 0.83 HSK 1 Unit 4 Clock and Calendar Pavilion

HSK 1 Unit 4 is now a practical time-and-date route rather than another
generic card lesson:

```text
Hear time groups -> explore 10 time words -> match four analogue clocks
-> compare clock time, duration, and quantity questions -> build time and date
-> ask and answer age -> make one personal schedule sentence
-> review exact evidence -> take an adaptive checkpoint
```

Clock Pavilion connects 3:00, 6:20, 8:05, and 9:15 to their Chinese forms.
The lesson separately explains 点/分 for a clock, 分钟 for duration, and the
different expectations created by 几 and 多少. Four editable calendar models
help learners produce a complete year-month-day and time sentence.

The result retains a learner's first clock mismatch after correction, reports
time-and-date evidence separately, and reopens the earliest weak clock, build,
or dialogue stage. All 22 authored examples and deliberate distractors have
editorial records. Pinyin, translation, date conventions, age usage, and
naturalness still require independent qualified-teacher verification.

Run the focused contract check:

```powershell
npm run audit:hsk1-unit4
```

## Version 0.82 HSK 1 Unit 3 Quantity Forge

HSK 1 Unit 3 now treats numbers and 一点儿 as two related but different
communication tools:

```text
Hear number groups -> explore 10 quantity words -> match exact values
-> match three small-amount phrases -> build rising and falling sequences
-> take both tea-house roles -> produce two personal sentences
-> review exact evidence -> take an adaptive checkpoint
```

The Quantity Forge makes the contrast visible: a known count uses a number and
normally a measure word before a noun, while 一点儿 follows the action and comes
before an uncounted thing. Learners match 3, 6, and 9 to 三, 六, and 九, then
connect water, rice, and Chinese to natural small-amount phrases.

The result preserves first mistakes from exact values, small amounts, sequence
building, and dialogue. It displays the learner's two usable sentences and
reopens only weak stages when Retry is selected. Twenty authored examples and
deliberate distractors have editorial records; pinyin, tone-change guidance,
measure-word guidance, translations, and naturalness still require independent
qualified-teacher verification.

Run the focused contract check:

```powershell
npm run audit:hsk1-unit3
```

## Version 0.81 HSK 1 Unit 2 People and Family

HSK 1 Unit 2 now uses a different learning route from Unit 1:

```text
Hear introductions -> explore 10 people words -> map four relationships
-> build 是 sentences -> ask and answer 谁 -> introduce someone personally
-> review exact evidence -> take an adaptive checkpoint
```

The relationship map teaches roles such as 老师 and 学生, personal
relationships such as 我的同学, and the natural omission of 的 in close-family
phrases such as 我妈妈. Learners can choose a mother, father, classmate, or
teacher sentence as an editable production starting point.

The result preserves first mistakes from the map, sentence builder, and
roleplay; explains the natural repair; shows the personal introduction; and
places all ten Unit 2 words into review. Thirteen authored examples and
deliberate distractors have editorial review records. Pinyin, translation,
social nuance, and naturalness still require independent qualified-teacher
verification.

Run the focused contract check:

```powershell
npm run audit:hsk1-unit2
```

## Version 0.80 HSK 1 Unit 1 reference lesson

HSK 1 Unit 1 now sets the standard for later curriculum work. Its official
ten-word sequence and existing six lesson stages remain intact, but the learner
experience is more evidence-based:

```text
Listen in phrase groups -> explore all 10 words -> notice a pattern
-> build sentences -> switch dialogue roles -> make a personal introduction
-> review evidence -> take an adaptive checkpoint
```

The lesson preserves first mistakes after the learner corrects them. Its result
separately reports listening, vocabulary, sentence order, and production
evidence; displays the learner's usable Chinese; explains exact repairs; and
places all ten words into the visible review queue. It never labels this
activity evidence as an HSK certificate or automatic pronunciation score.

Fourteen authored Chinese examples now have a visible editorial review record.
This is deliberately not presented as teacher approval: independent
qualified-teacher verification of pinyin, translations, explanations, and
naturalness remains pending.

Run the focused contract check:

```powershell
npm run audit:hsk1-unit1
```

## Version 0.79 varied Foundation journeys

Foundation Lessons 2-4 now continue the evidence-based quality of Lesson 1
without repeating its activity sequence:

- Lesson 2 hears a name exchange, maps its sentence parts, takes a dialogue
  turn, and creates an introduction using the learner's own name.
- Lesson 3 adds a number echo sprint, makes 个 visible as the measure-word
  bridge, and lets the learner choose a quantity for their own sentence.
- Lesson 4 transforms a statement into a 吗 question, switches both dialogue
  roles, and builds a personal identity question and answer.

Each lesson now requires three checkpoint answers, model-listening evidence,
a completed personal production choice, and an honest self-check. Its result
preserves first mistakes, shows the learner's usable sentence, saves lesson
words for review, and leads to the next Foundation mission. Completed lessons
reopen the same checkpoint during replay without awarding completion XP twice.

Run the focused contract check:

```powershell
npm run audit:foundation
```

## Version 0.78 Foundation first-win checkpoint

Foundation Lesson 1 now teaches one greeting through a visible six-part loop:

```text
Listen -> Understand -> Build -> Repeat -> Answer -> Produce -> Checkpoint
```

The checkpoint reports activity evidence instead of inventing an HSK or
pronunciation score. It preserves each learner's first answers, explains exact
mistakes, shows which lesson words entered spaced review, and recommends the
next mission. Learners can retry only weak questions without erasing the
original mistake evidence. Replaying the lesson also reopens the checkpoint
without awarding the first-completion reward again.

Run the Foundation experience contract check:

```powershell
npm run audit:foundation
```

## Version 0.77 first-time journey

New learners now enter through a focused three-step setup:

```text
Purpose -> Starting point -> Daily plan -> First mission
```

The setup asks only for the decisions needed to make the first lesson useful:
learning purpose, starting level, realistic daily time, and preferred context.
The mission preview updates immediately, advanced preferences stay optional,
and all choices remain editable later from Profile. Existing HSK 1-6 lessons,
assessment scoring, SQLite progress, speaking, Scan, and Express APIs remain in
place.

Run the onboarding contract check:

```powershell
npm run audit:onboarding
```

## Version 0.76 local AI Content Studio

The local-only HSK Content Studio can use Ollama with `qwen2.5:3b` to draft
HSK 3 Units 7-10. The status endpoint verifies that Ollama is reachable and
that the exact configured model is installed before enabling generation. The
page checks again automatically while a model is downloading.

AI output stays in `content-drafts/`, remains labelled `generated-draft`, and
cannot overwrite the learner curriculum or claim teacher approval.

```powershell
ollama pull qwen2.5:3b
npm start
```

Then open `http://localhost:3000/content-studio`.

## Version 0.75 adaptive variety

The app now shapes each Home session from five learning families:

```text
Discover -> Recognize -> Build -> Understand -> Produce
```

It selects three routes using the learner's goal, weakest skill, chosen
activity style, review evidence, available conversation content, and recently
started activities. Recent activities receive a penalty so the learner does
not see the same type of practice every time.

Personalization now also records:

- activity style: guided learning, real-world immersion, exam challenge, or
  balanced variety
- help level: guided support, smart hints, or Chinese first

The help level changes real lesson and quiz guidance. These decisions are
rule-based and run locally; they do not require an AI subscription.

Run the focused contract check:

```powershell
npm run audit:variety
```

## Version 0.74 experience

Returning learners now enter through an immersive Jade Village gateway that
explains their current realm, today's focus, and why the recommended quest was
selected. Home exposes three clear destinations—Today, Speaking, and Scan—
without replacing the five-part product navigation.

The session tuner lets a learner choose a five-minute reset, their normal plan,
or a longer challenge. This is temporary session context: it adjusts the
visible time and practice count, but it does not overwrite the learner's saved
goal or profile.

Speaking Studio now presents one explicit loop:

```text
Listen → repeat → receive coaching → try again
```

It also reports neural-voice, microphone, and Azure coaching readiness. Azure
remains optional; credentials stay server-side and recordings are assessed in
memory only after the learner selects Get coaching.

## Official HSK source status

Version 0.73 establishes the Chinese Test Service **HSK Vocabulary List
(2015)** workbook as the target baseline for the traditional HSK 1–6
curriculum:

```text
https://admin.chinesetest.cn/userfiles/file/HSK/HSK-2015.xlsx
```

The package now matches all 5,000 official workbook positions exactly, with
the per-level totals 150, 150, 300, 600, 1,300, and 2,500. The themed
500-unit learning path is preserved.

The controlled HSK 2–6 migration maps 4,653 legacy words, retires 197 legacy
entries that are not official targets, and handles 307 cross-level moves.
Browser progress and SQLite learning events are migrated without attaching old
mastery to a different word that inherited the same slot. Retired evidence is
kept in an explicit archive instead of being discarded.

Run the reproducible local integrity check:

```powershell
npm run audit:hsk-source
```

This verifies the extracted official source for every level, all six level
ranges, and the current curriculum hashes. The strict source gate is:

```powershell
npm run audit:hsk-source -- --strict
```

Strict mode now passes. The official workbook provides level membership and
Hanzi order only; pinyin, definitions, examples, teaching sequences, and
explanations remain a separate editorial and qualified-teacher-review
responsibility.

The reproducible HSK 1 migration and its dedicated regression check are:

```powershell
npm run migrate:hsk1-official
npm run audit:hsk1-migration
npm run migrate:hsk2-6-official
npm run audit:hsk2-6-migration
```

The teacher-review handoffs are:

```text
outputs/hsk1-official-review/hsk1-content-review.xlsx
outputs/hsk2-6-official-review/hsk2-6-content-review.xlsx
```

The workbooks expose official-order words beside the app's pinyin, meanings,
examples, lexical source, and review fields. Their approval totals are
formula-driven and no row begins as approved. A qualified Mandarin teacher
must identify themselves, record corrections, and approve the content before
it may be described as `teacher-verified`.

## Local HSK Content Studio

Version 0.70 adds a separate authoring workspace for improving HSK 3 Units
7–10 without placing unreviewed text into the learner app.

Start Express and open:

```text
http://localhost:3000/content-studio
```

The workflow is:

```text
Choose unit → inspect ten target words → edit lesson JSON → validate → save draft
```

Each unit starts from the current generated lesson and exposes one seven-stage
draft covering Listen, Words, Pattern, Build, Dialogue, Produce, and
Checkpoint. The quality panel checks exact vocabulary identity, complete word
guidance, contextual examples, activity structure, answer integrity, and target
word coverage. A complete automated draft can score at most 95/95; it always
remains `generated-draft`, is never release-ready, and still requires qualified
teacher review.

The studio is intentionally unavailable when `NODE_ENV=production` and refuses
non-loopback requests. Saved files stay under `content-drafts/`, are ignored by
Git, and do not change `data/hsk3.json`. There is no automatic publish button.

Manual editing works with no model. To enable optional local drafting:

1. Install Ollama and download an appropriate local model.
2. Set `CONTENT_AI_PROVIDER=ollama` in the local `.env`.
3. Set `CONTENT_OLLAMA_MODEL`, or reuse the existing `OLLAMA_MODEL`.
4. Keep Ollama running and restart Express.

Local AI receives one fixed unit and must return schema-constrained JSON. The
server then resets any claimed approval state back to `generated-draft`.

Run the deterministic safety and structure contract with:

```powershell
npm run audit:content-studio
```

## Speaking V3

Version 0.68 turns the shared pronunciation panel into an assessed practice
loop:

1. hear the Azure neural Mandarin model at normal or slow speed;
2. record a private attempt for local replay;
3. explicitly choose **Analyze attempt**;
4. receive overall, accuracy, fluency, completeness, word, and phoneme
   feedback; and
5. retry while seeing improvement from the previous attempt.

The browser converts the selected microphone attempt to 16 kHz mono PCM WAV.
Express validates its format and size, keeps the Azure key server-side, and
forwards the recording to Azure Pronunciation Assessment. Audio is processed
in memory and is not written to SQLite, a file, or browser storage.

The Express speech surface now contains:

```text
GET  /api/speech/status
POST /api/speech/tts
POST /api/speech/pronunciation
```

Azure supports Mandarin pronunciation assessment and can return word and
phoneme accuracy, but it does not return a separate Mandarin tone score. The
app states that limitation instead of treating the score as teacher
certification.

Run both TTS and pronunciation contracts with:

```powershell
npm run audit:speech
```

## Personalization V3

Version 0.67 makes personalization visible in the product instead of leaving it
as stored settings. Home now explains:

- why the recommended action matters now;
- which daily rhythm, interest, and goal shaped it; and
- what the learner will do after completing it.

Urgent review evidence takes priority over a generic path lesson. For example,
if vocabulary is due, the primary button opens that review queue before
returning the learner to the curriculum. Home, the six-step personalization
flow, and Progress also share a richer Jade Village presentation while
preserving all existing lessons, HSK data, audio, Scan, and APIs.

Run the personalization contract with:

```powershell
npm run audit:personalization
```

## HSK 1 Units 1–5 editorial pilot

Version 0.66 strengthens the first five HSK 1 lessons without replacing their
existing six-stage flow. Each unit now carries a practical scenario and three
clear learning objectives. All 50 pilot words include:

- one useful word combination;
- a short beginner-facing usage note;
- a register or social-use label;
- a contrast with a commonly confused word or structure; and
- a complete Hanzi, pinyin, and English example.

Inside Recall, selecting a word now opens one focused teaching panel containing
that context. Previously learned words remain compact, so the lesson does not
turn into a long stack of permanently expanded cards.

Run the pilot contract with:

```powershell
npm run audit:hsk1-pilot
```

This is an editorial quality pass, not a qualified-teacher verification claim.
The strict curriculum release gate remains intentionally blocked until
independent Mandarin review records exist.

## Speech Foundation V1

Version 0.65 replaces the app's one-line browser speech call with one shared
Mandarin audio controller. Every existing speaker button now:

- prefers optional server-generated Mandarin neural audio when it is enabled;
- otherwise selects a real `zh-CN` or other Chinese voice installed on the
  learner's browser or operating system;
- waits for browser voices that load asynchronously;
- stops overlapping playback before starting a new phrase; and
- displays an accessible playing, finished, or actionable error message instead
  of failing silently.

The original Speech Foundation introduced:

```text
GET  /api/speech/status
POST /api/speech/tts
```

The second endpoint is disabled by default. When Azure Speech is configured,
Express validates the Chinese text, keeps the subscription key on the server,
rate-limits requests, requests MP3 audio, and caches recently generated phrases
in memory. No key is sent to browser JavaScript or returned by the status API.

To enable optional neural speech, copy the speech settings from `.env.example`
into the local `.env`, provide the Azure region and key, set
`SPEECH_PROVIDER=azure`, and restart the server. Without those settings the app
continues to use a local browser Mandarin voice.

Browser transcript matching remains available as a quick local fallback.
Speaking V3 adds opt-in Azure accuracy, fluency, completeness, word, and
phoneme feedback without claiming a separate Mandarin tone score.

Run the deterministic speech-service contract check with:

```powershell
npm run audit:speech
```

Run the safe configuration check with:

```powershell
npm run check:speech-config
```

The check reports only whether each setting exists; it never prints the
subscription key. See `SPEECH_SETUP.md` for the complete local and Render
instructions.

## Personalization V2

Version 0.64 gives personalization one versioned source of truth instead of
letting course level, placement, goal, and mastery contradict each other.
The learner profile now keeps these concepts separate:

- the HSK course currently being studied;
- the optional target HSK level and exam date;
- the placement estimate and the evidence behind it;
- learning rhythm, preferred skill, and interest context;
- level-scoped practice mastery and due review count; and
- the recommendation generated from that evidence.

The target and exam date are collected during the six-step calibration. The
selected course does not silently change to the target, and an HSK 6 placement
estimate cannot become evidence for an HSK 3 course. Practice evidence replaces
early placement estimates only after enough matching attempts exist.

The browser remains the offline-first source of progress. It also sends the
version-2 anonymous profile and queued learning events to Express, which stores
them in SQLite through:

```text
GET/PUT  /api/learner/profile
GET/POST /api/learner/events
GET      /api/learner/state
POST     /api/learner/recommendation
```

This is persistence for one anonymous browser identity, not a user account or
cross-device login system. When the server is unavailable, learning continues
and unsent events stay queued on the device for the next sync.

Run the deterministic profile, migration, deadline, recommendation, and event
contract checks with:

```powershell
npm run audit:learner
npm run audit:personalization
```

### Evidence reliability and HSK 3 editorial pilot

Version 0.64 also makes the visible plan depend on one level-scoped learner
snapshot. HSK 6 evidence cannot steer an HSK 3 recommendation, due review takes
priority when work is waiting, and the interface does not show a precise
mastery percentage before enough matching practice exists:

- 1–2 attempts: **Early** signal, percentage hidden;
- 3–4 attempts: **Building** signal; and
- 5 or more attempts: **Reliable** practice evidence.

HSK 3 Units 1–6 are the first editorial quality pilot. They preserve the
original unit and word IDs while adding unit-specific scenarios, all ten unit
words, collocations, usage notes, contextual examples, listening, grammar,
sentence building, dialogue, production, and a real checkpoint. Their
seven-stage loop is:

```text
Understand → Recall → Notice → Build → Communicate → Produce → Checkpoint
```

The other 464 HSK 3–6 lessons remain generated six-stage lessons. The pilot is
labelled `editorial` and still requires independent review by a qualified
Mandarin teacher; it is never presented as teacher-verified.

The SQLite progress summary can now be restricted to the active course:

```text
GET /api/progress/summary?level=hsk3
```

This avoids mixing another HSK level into current-course history,
recommendations, and results.

## Strict HSK content quality

Version 0.63 replaces subjective claims such as “the content looks complete”
with a strict 100-point release gate. It measures structural integrity,
learner-friendly definitions, contextual example coverage, complete lessons,
unit alignment, and qualified-teacher verification.

This pass:

- gives every HSK 1 and HSK 2 word a complete contextual example;
- gives all 60 words in HSK 3 Units 1–6 editorial contextual examples,
  collocations, usage guidance, and unit-linked practice;
- labels examples as editorial or generated rather than pretending they have
  been teacher-verified;
- replaces raw dictionary-style definitions detected in HSK 4–6;
- keeps 464 generated HSK 3–6 lessons on high-confidence vocabulary evidence,
  explicit editorial alignment, or a declared balanced rotation with an
  adjacent-pattern cooldown;
- expands contextual examples from 403 to all 5,000 words, comprising 4,931
  distinct Chinese sentences;
- replaces all 66 HSK 4 gap scaffolds with individually authored direct-use
  examples while retaining their honest `generated-draft` review status;
- gives every generated HSK 3–6 lesson two unit-linked listening lines; and
- prevents same-gloss answer ambiguity and recent-session vocabulary churn.

The strict audit currently reports 87/100, not 10/10. Coverage is complete,
but 1,953 generated drafts and 2,685 corpus drafts still need review, and no
unit has a qualified-teacher verification record. Those requirements cannot be
truthfully completed by renaming generated content.

Run:

```powershell
npm run audit:content
npm run audit:curriculum
```

See [CONTENT_QUALITY.md](CONTENT_QUALITY.md) for the exact 100-point standard,
review statuses, release gate, and remaining work.

## Optional Chinese sentence tutor

The Produce stage has a controlled AI second opinion. The
existing offline structure checker still runs first and remains the source of
lesson completion rules. When local Ollama or hosted Qwen is configured, the learner can also
request:

- a naturalness verdict;
- a corrected sentence and natural alternative;
- a short translation and explanation;
- specific grammar or word-order repairs; and
- one focused follow-up exercise with a hint and success criterion.

The browser never connects directly to the model. It sends the sentence to
`POST /api/tutor/correct`; Express validates it, calls the configured provider, validates the
structured response, and returns safe JSON. The sentence and AI response are
not added to SQLite or lesson history. AI feedback is advisory and never
becomes an official HSK score.

The app works normally with AI disabled. To try the local tutor:

1. Install Ollama and download a Chinese-capable model.
2. Copy `.env.example` to `.env`.
3. Set `AI_TUTOR_PROVIDER=ollama`.
4. Set `OLLAMA_MODEL` to the exact name displayed by `ollama list`.
5. Keep Ollama running, then restart this Express server with `npm start`.

For a public deployment, use hosted Qwen instead of trying to expose the
learner's local Ollama port:

1. Create a Qwen API key and compatible-mode endpoint for the selected Alibaba
   Cloud region and workspace.
2. In the hosting provider's server environment, set
   `AI_TUTOR_PROVIDER=qwen`.
3. Set `QWEN_BASE_URL` to the full HTTPS compatible-mode base URL.
4. Set `QWEN_API_KEY` and optionally change `QWEN_MODEL` from `qwen-plus`.
5. Restart or redeploy Express, then check `GET /api/tutor/status`.

The Qwen key and endpoint belong in the server environment. Never place either
credential in `public/script.js`, commit a populated `.env`, or send the key to
the browser. API keys are region-specific, so the key and base URL must come
from the same Alibaba Cloud region.

Check the configuration without exposing a secret:

```text
GET http://localhost:3000/api/tutor/status
```

Run the deterministic contract test without contacting a real model:

```powershell
npm run audit:tutor
```

Local Ollama does not require an API key, but it uses the computer's processor
and memory. Hosted Qwen is intended for the public deployment path and can
incur provider usage charges. Never expose a local Ollama port directly to the
public internet.

## Delayed retrieval repair

Version 0.69 closes the gap between seeing a correction and remembering it. In
a non-test practice session, each original mistake returns once after other
questions as a **Memory repair**. A successful retry is reported separately as
a recovery; it does not increase the original score, erase the review item, or
make the learner model believe the first answer was correct.

This keeps two useful facts separate:

- **session accuracy** measures the first attempt; and
- **repair recovery** shows whether the learner could retrieve the correction
  after a short delay.

Tests stay fixed-length and never insert repair questions. Run the regression
contract with:

```powershell
npm run audit:learning-loop
```

## Adaptive mastery

Version 0.61 turns personalization into an evidence-based learning loop. Every
practice answer can contribute its skill, accuracy, question type, response
time, mistake category, item, level, and review context. The device-local
mastery engine combines recent and older evidence into:

- a mastery score for each Chinese skill;
- an evidence-confidence label;
- improving, steady, or declining trend;
- the most common mistake category;
- a recommended next activity with a visible reason.

The result screen recalculates the route after the session and can immediately
start the new recommendation. Raw accuracy is not presented as proven mastery,
and slow correct answers remain positive learning evidence.

Run the deterministic mastery regression check with:

```powershell
npm run audit:mastery
```

This system does not require an AI key. The optional local AI tutor improves
open-ended sentence coaching, but basic progress tracking and lesson completion
continue to work without it.

## HSK 1–6 curriculum quality pass

Version 0.59.0 connects every one of the 500 lessons to the ten vocabulary
targets in its own unit. Produce now includes a live vocabulary challenge:
the learner must use at least two current-unit words, and matching word chips
respond while the learner types.

HSK 3–6 no longer rotate through only two grammar templates per level. HSK 3
and HSK 4 now draw from twelve intermediate relationships, including 把, 被,
比, 虽然…但是…, 越来越, 除了…以外, 一边…一边, 就,
对…感兴趣, 是…的, result complements, and 连…都…. HSK 5 and
HSK 6 draw from twelve advanced relationships, including 无论…都…,
与其…不如…, 尽管…还是…, 既然…就…, 只有…才…, 即使…也…,
之所以…是因为…, 宁可…也不…, 并非…而是…, 越…越…,
一方面…另一方面, and 除非…否则….

The generated lesson format is versioned independently, so old saved lesson
state cannot be mistaken for completion of a newly assigned grammar lesson.
The content audit now requires twelve distinct generated relationships per
level, ten unit vocabulary targets per lesson, valid dialogue answers, valid
sentence tokens, and complete production rules.

## Coherent Version 0.58 learning journey

The five main destinations now have one clear purpose:

- **Home** shows the single best next action based on dependable evidence
- **Learn** contains the HSK 1-6 curriculum and five-stage mastery realms
- **Practice** contains learner-selected drills, grammar, tests, and conversation
- **Scan** turns a photo or pasted text into Understand, Practise, and Save steps
- **Progress** explains skill evidence, history, improvement, and recommendations

Personalization keeps four ideas separate: the course the learner selected, the
placement estimate, personal learning preferences, and the recommendation
produced by real practice. A result now changes the route visibly by showing
skill-level evidence, comparison with the previous comparable attempt, exact
mistake causes, the review queue, and a button that retries only the missed
questions.

Every HSK 1-6 unit opens the complete six-stage lesson. The large lesson
explanation is collapsed so learners reach the first activity immediately.
Mastery realms show five stages at a time and unlock a bonus conversation when
all five are complete.

## Complete HSK 3-6 lesson engine

Version 0.57.0 extends the complete six-stage lesson experience through every
remaining HSK level. The Express server enriches the existing HSK 3-6
vocabulary units with Listen, Words, Pattern, Build, Dialogue, and Produce
stages when each curriculum is loaded.

The reusable level engine creates 470 lessons without duplicating a large
lesson object inside every vocabulary record. Each lesson has unique activity
IDs, twelve level-appropriate grammar relationships, and an explicit
connection to the ten words belonging to its own unit.

The content audit validates all 470 generated lessons, including listening
phrases, sentence-building tokens, dialogue answers, production requirements,
and unique activity IDs. The original 5,000-word JSON datasets remain the
source of truth and can be refined independently from the lesson templates.

## Complete HSK 2 lesson standard

Version 0.56.0 extends the complete learning experience to all 15 HSK 2
units. HSK 2 does not repeat the beginner patterns from HSK 1. Its lessons
introduce comparison, routes, complements, past experience, opinions,
distance, regular routines, causation, reasons and results, completion,
direction, already-completed events, future repetition, current actions, and
continuing states.

Each unit contains three listening ideas, ten active words, one focused
pattern, two sentence-order builds, one situational dialogue, and one
personal production checkpoint. The automated content audit now requires all
15 HSK 1 and all 15 HSK 2 lessons to remain complete and usable.

## Complete HSK 1 lesson standard

Version 0.55.0 makes HSK 1 a complete reference curriculum. All 15 units now
follow the same six-stage learning sequence:

1. **Listen** to three complete ideas before studying isolated words.
2. **Words** actively explore all ten words in the unit.
3. **Pattern** explains one useful sentence relationship with checked examples.
4. **Build** requires the learner to assemble two sentences in Chinese order.
5. **Dialogue** applies the language in a short situation with corrective
   feedback.
6. **Produce** asks the learner to write and say a personal response before
   entering the adaptive checkpoint.

The vocabulary checkpoint now uses nearby, same-unit words as its first
distractor source. Feedback teaches the Hanzi, pinyin, meaning, and available
example instead of displaying only an answer key. The content audit prevents
an incomplete HSK 1 unit, impossible production requirement, duplicated
dialogue answer, or invalid sentence-token sequence from passing silently.

## Clear Learning Journey

Version 0.54.0 reorganizes the learner experience around five predictable
destinations:

- **Home** shows the next useful mission.
- **Learn** contains Foundations and the HSK 1–6 curriculum.
- **Practice** contains focused drills, conversations, grammar, tests, and
  mistake repair.
- **Scan** turns photographed Chinese material into a five-step offline study
  workflow.
- **Progress** explains the current course, placement estimate, actual practice
  evidence, strengths, and next recommendation.

The current course and placement estimate are intentionally shown as different
facts. A short assessment is an estimate, not proof that a learner has mastered
a skill. Vocabulary, listening, reading, grammar, Hanzi, and production become
verified practice evidence only after the learner records real attempts. The
app waits for at least four attempts before calling a skill signal reliable.

Detailed personalization explanations remain available but are collapsed
behind optional controls so lessons and quiz questions appear first. Quiz
results now offer a direct mistake-repair action whenever an answer was missed.

## Adaptive Today Plan

Version 0.53.0 replaces the disconnected main quest and optional activities
with one daily route containing three missions:

- **Focus** trains the skill selected by learner preference, placement
  assessment, or sufficient recent practice evidence.
- **Repair** brings forward saved grammar mistakes, due vocabulary, and weak
  words before using a fallback memory checkpoint.
- **Grow** opens the next foundation, conversation, HSK lesson, or level
  mastery activity.

Each newly cleared mission awards 60 XP and remains visibly complete for that
calendar day. The first unfinished activity becomes the recommended next
mission. Completing its linked quiz, conversation, or beginner foundation
updates Journey immediately. The Mission hub and Path mission board show the
same route instead of presenting separate checklists.

Daily mission state is part of existing device-local progress. It resets with
the next calendar day and does not require an account or cloud service.

## Adaptive Mission Layer

Version 0.52.0 carries personalization into the lesson session itself. A quiz
now explains why it was selected, whether its plan came from the learner,
placement assessment, or recent practice, and which skill it is training. The
learner can also see the goal, preferred learning context, daily rhythm, and a
live Recall → Focus → Apply route.

The completion screen responds to the evidence produced by the session. It
shows what led the route, what the score proved, and whether the learner should
advance, repair a small number of misses, strengthen the route, or relearn
before retrying. Manually selected practice is clearly labelled
self-directed, but its results still become local learning evidence.

This layer uses the existing browser and SQLite progress systems. It does not
add accounts, cloud AI, API keys, or subscription services.

## Scholar Calibration

Version 0.51.0 turns first-time personalization into a guided five-step
experience. The learner chooses an identity, goal, daily rhythm, priority
skill, and meaningful context one decision at a time. A live Scholar Potential
panel explains how those choices change the first route.

At the end, a complete beginner starts Mandarin Foundations without being
forced through a placement test. Learners with existing Chinese can take a
short ten-question check or begin from their selected level. The route reveal
previews the exact first activity and starts it directly. Returning learners
can reopen the same calibration from Journey or Profile without being forced
to reassess.

Unfinished first-time setup resumes safely on the same device. Anonymous
onboarding and first-lesson milestones remain in browser storage only; no
account or external analytics service is used.

## Evidence-based personalization

Version 0.50.0 makes personalization visible and functional. Journey now shows
the active plan directly, while Profile explains its focus, evidence, reason,
and three-step session route. A learner can edit their goal, daily time, skill
priority, practical context, name, and profile symbol in one place.

The recommendation order is deterministic:

1. Recent verified practice controls the plan when there are at least four
   attempts and the lowest practiced skill is below 85% accuracy.
2. The placement assessment controls the plan when its lowest skill estimate
   is below 90%.
3. Otherwise, the learner's chosen focus remains active.

This prevents perfect assessment scores or skills with no real attempts from
being presented as weaknesses. Personalization continues to work entirely on
the current device and does not require AI or an account.

## Jade Village interface

Version 0.37.0 upgrades the long-term Mastery Path into scenic, scrollable
realms. Each ten-stage chapter now travels through named cultural landmarks,
shows a clearly glowing current quest, distinguishes mastered and upcoming
stages, reveals stage rewards, and ends at a Dragon Gate milestone.

Version 0.36.0 extends Jade Village from one redesigned Journey screen into a
complete product system. Welcome, Assessment, Scholar Profile, Journey, Daily
Mission, Learning Path, Insights, and focused Lessons now share the same
illustrated village world, jade-dragon coach, parchment surfaces, purposeful
motion, and evidence-led learning hierarchy.

The fixed navigation is intentionally limited to Journey, Path, Mission,
Insights, and Profile. Scan/OCR remains fully available from Path and Profile,
where “learn from a photo” fits the learner's workflow without competing with
the five everyday destinations.

New learners receive a deterministic HSK readiness assessment before their
personal route is revealed. The assessment uses reviewed local questions and
the Express endpoints `GET /api/assessment` and
`POST /api/assessment/score`; it does not call an AI service or expose answer
keys to the browser. The resulting skill map and later practice evidence are
saved only on the current device.

The main interface support files are:

- `assessment.js` and `data/assessment.json` — question selection and scoring
- `public/analytics.js` — device-local learning evidence and consistency
- `public/motion.js` — lightweight dragon reactions and reduced-motion support
- `public/assets/remake/` — compressed original Jade Village artwork
- `artifacts/` — verified mobile and desktop reference screenshots

## Gold-standard HSK lessons

HSK 1 Units 1 through 7 are complete curriculum lessons built on top of the
existing quiz system. Each moves a learner through Listen, Words, Pattern,
Build, Dialogue, and Produce before opening an adaptive ten-question
checkpoint. Every action is saved on the current device, allowing the learner
to leave, refresh, and resume the correct stage. The lessons use reviewed
local content, browser pronunciation, saved weak-word evidence, the existing
mistake system, and the existing Express curriculum API; they do not require
an AI service.

The Mastery Path exposes this learning state directly. The current lesson
shows Start or Resume, untouched future HSK 1 stages remain locked, and an
80-percent checkpoint pass automatically awards 120 XP, marks the unit
mastered, unlocks the next unit, and offers a direct next-lesson action.
Incorrect checkpoint answers continue into priority Review.

## What is included

- Separate HSK 1 through HSK 6 learning paths
- Complete HSK 1 Meet and Greet and People and Family lessons with listening, vocabulary, grammar patterns, sentence order, dialogue, personal production, and adaptive checkpoints
- A complete Numbers 0–9 lesson with sound sequences, digit-character matching, ordered construction, listening comprehension, spoken production, and an adaptive checkpoint
- A complete Counting and Time lesson with analogue clocks, Chinese time matching, date ordering, quantity questions, age dialogue, and date-time production
- A complete Days and Weather lesson with a saved three-day timeline, time-first sentence order, forecast matching, dialogue, and three-day production
- A complete Food and Drink lesson with a saved Tea House menu, 吃/喝 classification, restaurant dialogue, and personal ordering task
- A complete Places and Travel lesson with a saved Jade Route map, purpose-to-place matching, travel dialogue, and personal route production
- Device-local lesson resumption that safely restores each completed stage and in-progress response
- Saved interactive matching state so learners can leave the Number Forge and resume the exact pairing task
- Saved clock matching that restores the selected clock and every completed Chinese-time pair
- Saved Weather Timeline progress that restores the selected day and every correctly placed forecast
- Saved Tea House order progress that restores the selected action and every correctly served menu item
- Saved Jade Route progress that restores the selected journey purpose and every discovered destination
- A visible Start → Resume → Mastered progression loop with sequential HSK 1 unlocking and +120 XP unit rewards
- A first-visit learning-goal choice: everyday Chinese, HSK preparation, or both
- Separate onboarding for complete beginners and learners with existing Chinese knowledge
- A four-lesson Mandarin Foundations route covering tones, names, quantities, and first sentence patterns
- A reusable six-stage lesson loop: Understand, Vocabulary, Pattern, Dialogue, Practice, and Produce
- Eight checked foundation activities with corrections, explanations, speaking frames, and contextual culture notes
- Sequential foundation unlocking with real completion progress, XP, and automatic spaced-review enrollment
- Existing learners can choose an HSK 1-6 starting level without erasing prior progress
- A focused Journey home that turns real progress into one primary mission and two optional practice choices
- An original Jade Journey visual identity with a warm learning world, guardian companion, and clearer mission hierarchy
- An original jade-dragon guide with route-aware encouragement for beginners and existing HSK learners
- A compact Scholar Status strip with rank, level, XP, and progress without a dashboard of competing statistics
- A device-local learner identity with a chosen name and Chinese-inspired avatar
- Device-local personalization for daily time, weakest skill, and preferred real-life Chinese context
- A first-use Jade Path reveal that turns onboarding answers into an understandable personal plan
- Returning learners go straight to their daily Journey while retaining their saved identity and preferences
- A primary mission that changes with the learner's goal and weakest skill, plus optional review and speaking choices
- A bright Jade Village Journey interface with ivory surfaces, playful jade controls, warm practice colors, daily progress, and visible XP rewards
- Lightweight playful motion, cultural cloud details, and reduced-motion accessibility
- A compact mobile Journey that puts today's one best action above lesson, review, and speaking quests
- A distraction-free Foundations lesson mode with a compact header, optional roadmap, stage tracker, and sticky lesson controls
- A coach-led lesson, quiz, and result flow with question-type guidance, structured feedback, session accuracy, and a focused mistake workshop
- Visible lesson personalization using the learner's goal, study rhythm, interest, assessment weakness, saved mistakes, and word mastery
- A full realm map inside Journey combining current mastery, XP, course progress, and the next unit
- Five focused navigation areas: Journey, Path, Mission, Insights, and Profile
- Direct Scan/OCR entry from Path and Profile
- A six-area primary Practice destination for vocabulary, listening, grammar, conversation, HSK tests, and mistake review
- A visible current-realm to mastery-gate route that connects daily work to long-term progress
- Direct audio-first listening sessions using the selected unit or complete HSK level
- A five-step Scan flow: Choose material, Check text, Understand, Practise, and Save
- An offline Personal Chinese Brain engine that turns checked text into a complete mini-lesson
- Mobile camera/image selection with local printed-Chinese OCR and an editable review step
- Local longest-word matching across all 5,000 traditional HSK vocabulary entries
- A material overview with likely topic, estimated traditional HSK difficulty, vocabulary coverage, and learning goals
- Guided sentence-by-sentence reading with tappable HSK word groups, pinyin, meanings, and audio
- Cautious offline Subject, Time, Place, Action, and Object structure sketches
- Deterministic grammar discovery for patterns including 因为…所以…, 是…的, 把, 比, 了, 正在, 吗, and negation
- A knowledge map connecting the source topic to sentences, grammar, and HSK vocabulary
- Five locally generated practice activities: meaning, fill-the-gap, sentence order, grammar, and production
- Device-local lesson saving with current-level words added to the spaced-review queue
- Focused practice generated from detected words at the learner's current HSK level
- 150 words and 15 ten-word units in HSK 1 and HSK 2
- 300 words and 30 ten-word units in HSK 3
- 600 words and 60 ten-word units in HSK 4
- 1,300 words and 130 ten-word units in HSK 5
- 2,500 words and 250 ten-word units in HSK 6
- A level selector that loads the chosen curriculum from its API
- Chinese characters, tone-marked pinyin, and concise English meanings
- Searchable level-specific word banks
- Device pronunciation through the browser's Mandarin speech voice
- Chinese-to-English, English-to-Chinese, and Chinese-to-pinyin practice
- Ten-question unit or whole-course sessions
- A separate 40-question HSK test mode with mixed question directions
- Hidden scoring during tests and a mistake review after completion
- A ten-question grammar challenge with one deliberately incorrect sentence per question
- Compact grammar-question typography, clearly labelled choices, and explicit correction feedback
- Immediate corrected sentences and concise rule explanations
- A persistent, level-specific grammar-mistake review list in the browser
- A repeatable content audit covering all 5,000 words, 500 units, 36 grammar exercises, and 24 conversation reply sets
- A scripted Conversation Studio with one four-turn roleplay for every HSK level
- Guided reply choices, natural corrections, translations, transcripts, and dialogue audio
- An original jade-realm Mastery Path with circular lesson nodes and a highlighted next quest
- Chapter-at-a-time navigation that keeps long HSK 5 and HSK 6 courses scannable
- Named learning realms, chapter completion rings, and a return-to-current-quest shortcut
- A mixed-activity HSK 1 Realm 1 prototype with vocabulary, listening, recall, meaning, grammar, review, and checkpoint nodes
- Audio-first listening questions with a replay control
- A twenty-question Realm Trial mixing vocabulary from all ten Realm 1 units
- A guided HSK 1 Realm 1 Word Quest that teaches one word at a time
- Listen-first cards with hidden pinyin and meanings, reveal controls, and ten-word progress
- Curated example sentences, translations, and sentence audio for HSK 1 Unit 1
- A four-stage Listen, Understand, Use, and Check rhythm inside guided Word Quests
- Honest Study again or I remembered choices that update each word's local review schedule
- Contextual Chinese culture notes beginning with naming order in first-meeting lessons
- Restrained seal, lattice, paper, jade, and vermilion details throughout the lesson experience
- A visible reward gate after all ten words have been explored
- Per-word exploration tracking instead of marking an entire guided unit explored on entry
- An optional complete word list and a direct transition into the unit checkpoint
- Mastery XP and six original ranks calculated from real learning activity
- Three daily missions for vocabulary, challenges, and grammar repair
- A level-specific **Due Today** spaced-repetition queue
- Per-word Learning, Review, Strong, and Mastered scheduling stages
- Automatic stage mastery after exploring all ten words and scoring at least 80%
- Personal mistake-review sessions
- Completed-unit and explored-word tracking
- Accuracy and best-session statistics
- Separate HSK 1–6 progress saved in the current browser
- Read-only Express curriculum APIs

## Curriculum standard

This package follows the traditional six-level HSK vocabulary lists. HSK 1
contains 150 words. HSK 2 is cumulative at 300 words, so its learning path has
the 150 additional words numbered 151 through 300. HSK 3 is cumulative at 600
words, so its learning path has the 300 additional words numbered 301 through
600. HSK 4 is cumulative at 1,200 words, so its learning path has the 600
additional words numbered 601 through 1200. It does not claim to implement the
newer three-stage, nine-level curriculum. HSK 5 adds positions 1201–2500 and
HSK 6 adds positions 2501–5000.

Vocabulary source:

```text
https://admin.chinesetest.cn/userfiles/file/HSK/HSK-2015.xlsx
https://admin.chinesetest.cn/godownload.do
```

The official 2015 workbook is the target baseline for word membership. The
existing curriculum is marked `migration-pending` because its totals match but
its exact entries and ordering do not yet fully match that workbook. Thematic
unit grouping, pinyin, definitions, examples, lessons, interface, and the
English learning experience are original editorial layers and require their
own quality review.

## Project structure

```text
chinese-from-zero-backend/
├── data/
│   ├── hsk1.json
│   ├── hsk2.json
│   ├── hsk3.json
│   ├── hsk4.json
│   ├── hsk5.json
│   ├── hsk6.json
│   ├── official-hsk1-2015.json
│   ├── hsk-source-manifest.json
│   ├── conversations.json
│   ├── foundations.json
│   ├── grammar.json
│   └── progress.db
├── public/
│   ├── index.html
│   ├── progress-migration.js
│   ├── style.css
│   └── script.js
├── brain.js
├── database.js
├── ocr.js
├── official-hsk-source-audit.js
├── hsk1-migration-audit.js
├── migrations/
│   └── hsk1-official-2015.js
├── server.js
├── package.json
├── package-lock.json
├── README.md
├── TESTING.md
└── CHANGELOG.md
```

### `data/hsk1.json` through `data/hsk6.json`

The curriculum sources. They separate educational content from interface code.
Every word has a stable legacy ID and source-position field, Chinese characters,
pinyin, and an English meaning. Those IDs are preserved while the official-list
migration is pending. `data/hsk-source-manifest.json` records the official
workbook fingerprint, current snapshot hashes, and measured differences so
future migrations cannot hide content drift.

### `data/grammar.json`

A curated, deterministic set of 36 sentence-comparison exercises split into
beginner (HSK 1–2), intermediate (HSK 3–4), and advanced (HSK 5–6) bands.
Every exercise stores three choices, the incorrect sentence, its correction,
and a short explanation. It does not call an AI service.

### `data/conversations.json`

Six deterministic roleplay lessons, one for each HSK level. Every lesson has
four partner prompts, three reply choices per turn, one natural reply, pinyin,
English translations, and a concise teaching explanation. Conversation Studio
does not call AI, require an API key, or consume tokens.

### `data/foundations.json`

The complete beginner bridge into HSK 1. Its four lessons share one reusable
six-stage schema covering understanding, vocabulary in context, a sentence
pattern, guided dialogue, checked practice, and learner production. Every
lesson word references a stable ID from `data/hsk1.json`, so completion can
place those words directly into the existing spaced-review queue.

### `public/`

The browser application. `index.html` defines the screens, `style.css` provides
the mobile-first visual system, and `script.js` loads the curriculum, renders
the interface, creates practice questions, and saves local progress.

### `server.js`

The Node.js backend entry point. Express serves `public/` and provides JSON
endpoints for all six levels, grammar challenges, and scripted conversations.

### `brain.js`

The deterministic offline text-analysis engine. It scans pasted Chinese using
longest-word matching against the six local HSK curricula, connects concepts
to their source sentences, and returns a level-grouped study map. It does not
call an AI model or an internet service.

### `ocr.js`

The local printed-Chinese OCR service. It owns one reusable Tesseract worker,
queues recognition jobs so mobile scans cannot create unlimited workers, and
validates JPEG, PNG, and WebP image data before recognition. The Simplified
Chinese recognition model is installed with the project and does not require
an AI key or external OCR request.

### `database.js` and `data/progress.db`

`database.js` owns the SQLite connection, creates the quiz-results table, saves
completed sessions under an anonymous browser learner ID, and calculates
learner-specific progress summaries. `progress.db` is the persistent local
database file created automatically when the server starts. It is ignored by
Git because it contains personal learning history.

## Install and start

Open PowerShell in the project folder:

```powershell
Set-Location -LiteralPath "C:\Users\griff\OneDrive\Desktop\mandarin-quiz-v0\mandarin-quiz-v0 - Copy"
npm.cmd install
npm.cmd start
```

Keep PowerShell open and visit:

```text
http://localhost:3000
```

For automatic backend restarts during development:

```powershell
npm.cmd run dev
```

Press `Ctrl+C` to stop the server.

This version uses Node's built-in SQLite module and therefore requires Node.js
22.5 or newer. The tested local runtime is Node.js 24.

## Public-beta safety

The Express server sends a restrictive content-security policy, clickjacking
protection, content-type protection, a privacy-aware referrer policy, and
production HTTPS enforcement. It also removes the Express identification
header and returns JSON errors for malformed, oversized, missing, and unknown
API requests.

The three write-heavy features have separate in-memory rate limits:

| Feature | Default limit |
|---|---:|
| Quiz-result saving | 120 requests per learner per 10 minutes |
| Study-material analysis | 60 requests per learner per 10 minutes |
| Photo OCR | 20 requests per learner per 10 minutes |

These defaults can be adjusted by the hosting environment:

```text
RATE_LIMIT_WINDOW_MS=600000
RESULT_RATE_LIMIT_MAX=120
BRAIN_RATE_LIMIT_MAX=60
OCR_RATE_LIMIT_MAX=20
TRUST_PROXY=1
NODE_ENV=production
```

Set `TRUST_PROXY=1` only when the selected host places one trusted proxy in
front of the Node process. The rate limiter is intentionally dependency-free
and held in one server process. A future multi-server deployment would need a
shared rate-limit store.

Unknown public URLs receive a branded recovery page, while unknown `/api/*`
URLs return a JSON 404 response.

## Publish a public test with Render

The repository includes `render.yaml`, which describes one free Node.js web
service. It installs exact locked dependencies with `npm ci`, starts Express
with `npm start`, checks `/api/health`, enables production security headers,
and trusts the single hosting proxy. It contains no passwords or API keys.

Recommended first deployment:

1. Create a private GitHub repository from this copy project.
2. In Render, choose **New → Blueprint** and connect that private repository.
3. Confirm the `chinese-from-zero` web service described by `render.yaml`.
4. Create the service and wait for the health check to pass.
5. Open the provided `onrender.com` URL and then `/api/health`.

The equivalent manual Web Service settings are:

```text
Language: Node
Build command: npm ci
Start command: npm start
Health check: /api/health
NODE_ENV: production
TRUST_PROXY: 1
```

Do not create `PORT`; Render provides it. Azure speech remains optional. Its
Blueprint entries use `sync: false`, so the region and key are entered privately
in Render instead of being committed. Keep every secret out of `public/`,
`render.yaml`, and committed `.env` files.

The free service is suitable for a temporary learner test, but its filesystem
is temporary. Browser-local personalization, lesson progress, mistakes, and
reviews remain on each tester's device. SQLite quiz-history rows can disappear
after a restart, sleep, or deployment. To preserve that history later, attach
a paid persistent disk at `/var/data` and set:

```text
DATABASE_PATH=/var/data/progress.db
```

For a larger account-based release, replace device-only identity and local
SQLite with authenticated users and a managed shared database.

## Privacy and learner deletion

`/privacy.html` explains the application's current data boundaries in
learner-facing language. It distinguishes browser storage, anonymous SQLite
quiz history, and temporary Scan processing.

The Profile screen groups two separate controls:

- **Reset this HSK level** removes the selected level's browser-local learning
  record.
- **Delete saved practice history** confirms the request and then deletes every
  SQLite quiz session associated with the current anonymous learner ID.

Learners should delete server history before clearing all browser storage.
Clearing browser storage first removes the anonymous ID needed to identify
which SQLite rows belong to that browser.

## API endpoints

### Health

```text
GET /api/health
```

Returns `{ "status": "ok" }`.

### Mandarin Foundations

```text
GET /api/foundations
GET /api/foundations/foundation-02
```

The first endpoint returns the four-lesson beginner curriculum and its stage
order. The second returns one complete lesson. Unknown lesson IDs return HTTP
404 with a JSON error.

### Offline Study Brain

```text
POST /api/brain/analyze
```

Accepts up to 5,000 pasted characters:

```json
{
  "text": "你好！我正在学习汉语。",
  "knownWordIds": ["hsk1-074"]
}
```

Returns detected HSK concepts, occurrence counts, source-sentence
connections, HSK-level summaries, and unmatched Chinese characters. The
analysis uses only local JSON data. Pasted text is not saved to SQLite or sent
to an external service.

### Local Chinese OCR

```text
POST /api/brain/ocr
```

Accepts one browser-prepared JPEG, PNG, or WebP image as base64 JSON and returns
recognised text, confidence, character count, and whether Chinese characters
were found. The browser reduces large photos before sending them to the local
Express server. The endpoint accepts at most 6 MB of prepared image data.

The image is held only in memory for the recognition request. It is not written
to SQLite, saved to disk, sent to an AI provider, or included in Study Brain
until the learner reviews the extracted text and explicitly builds a map.

### Complete curriculum

```text
GET /api/hsk1
GET /api/hsk2
GET /api/hsk3
GET /api/hsk4
GET /api/hsk5
GET /api/hsk6
```

Each endpoint returns its course metadata and units.

### Unit summaries and details

```text
GET /api/hsk1/units
GET /api/hsk1/units/unit-01
GET /api/hsk2/units
GET /api/hsk2/units/hsk2-unit-01
GET /api/hsk3/units
GET /api/hsk3/units/hsk3-unit-01
GET /api/hsk4/units
GET /api/hsk4/units/hsk4-unit-01
GET /api/hsk5/units
GET /api/hsk5/units/hsk5-unit-01
GET /api/hsk6/units
GET /api/hsk6/units/hsk6-unit-01
```

Unknown unit IDs return HTTP 404 with a JSON error.

### Word bank

```text
GET /api/hsk1/words
GET /api/hsk1/words?q=teacher
GET /api/hsk1/words?q=lǎoshī
GET /api/hsk1/words?q=老师
GET /api/hsk2/words
GET /api/hsk2/words?q=football
GET /api/hsk3/words
GET /api/hsk3/words?q=principal
GET /api/hsk4/words
GET /api/hsk4/words?q=romance
GET /api/hsk5/words?q=作文
GET /api/hsk6/words?q=作息
```

Returns all words or filters by Chinese, pinyin, or English.

### Grammar challenge

```text
GET /api/grammar?level=hsk1
GET /api/grammar?level=hsk6
```

The requested level selects one of three difficulty bands. An invalid or
missing level returns HTTP 400. Grammar sessions are saved with mode
`"grammar"` through the same results endpoint.

### Scripted conversations

```text
GET /api/conversations/hsk1
GET /api/conversations/hsk2
GET /api/conversations/hsk3
GET /api/conversations/hsk4
GET /api/conversations/hsk5
GET /api/conversations/hsk6
```

Each endpoint returns the selected level's four-turn roleplay. Unknown levels
return HTTP 404. Conversation attempts currently stay in the active browser
session and are not written to the quiz-results database.

### Quiz results and progress summary

```text
POST /api/results
GET /api/results
GET /api/results?limit=10
DELETE /api/results
GET /api/progress/summary
```

The browser sends a completed practice or test session to `POST /api/results`
as JSON. Result and progress requests also include the browser's anonymous ID
in the `X-Learner-Id` request header:

```json
{
  "level": "hsk1",
  "score": 8,
  "total": 10,
  "mode": "meaning",
  "scope": "all",
  "review": false
}
```

The ID is generated once and kept in that browser profile. It separates one
browser's SQLite history from another browser's history, but it is not an
account or a secure login. Clearing browser storage creates a new identity.

`DELETE /api/results` requires the same anonymous learner header and
permanently deletes only that learner's SQLite quiz history. It does not remove
browser-local course progress, preferences, mistakes, or saved Scan lessons.

A 40-question mixed test uses the same endpoint with `"total": 40`,
`"mode": "mixed"`, and `"scope": "all"`.

The backend validates both the anonymous learner ID and result values before
inserting them into SQLite. The summary endpoint calculates only that learner's
total sessions, questions, correct answers, accuracy, best session percentage,
breakdowns by HSK level and question mode, and five recent sessions. These
facts are calculated without AI.

## How browser progress works

Progress is stored with `localStorage` under:

```text
chinese-from-zero-hsk1-progress-v1
chinese-from-zero-hsk2-progress-v1
chinese-from-zero-hsk3-progress-v1
chinese-from-zero-hsk4-progress-v1
chinese-from-zero-hsk5-progress-v1
chinese-from-zero-hsk6-progress-v1
chinese-from-zero-anonymous-learner-id-v1
```

The selected learning goal is stored separately under
`chinese-from-zero-learning-goal-v1`. It changes the emphasis and primary
action on the Journey dashboard, but it does not erase or rewrite course
progress. **Change goal** can be used at any time, and the saved choice is
restored when the page reloads.

The learner's starting route is stored under
`chinese-from-zero-learner-path-v1`, and the chosen HSK starting level is
stored under `chinese-from-zero-starting-level-v1`. Complete beginners are
routed through Mandarin Foundations and HSK 1; existing learners can choose
HSK 1 through HSK 6. **Change starting point** switches routes without deleting
any saved level progress. This release does not claim that self-selection is a
formal placement assessment.

Each level has its own record containing completed units, explored words,
aggregate scores, a best-session percentage, and mistake signals used for
review. Practice and Grammar Fix give immediate coaching, while Test Mode hides correctness
until the final mistake review. Switching levels loads the matching record. This data remains in the
current browser profile. Clearing browser storage or pressing **Reset progress
on this device** removes the record for the currently selected level.

Completed quiz sessions are also sent to the backend and saved in SQLite under
the anonymous ID for the current browser profile. This server history survives
backend restarts and is not removed by the browser's **Reset progress on this
device** button. Clearing all browser storage creates a new anonymous ID, so
the previously attributed server history will no longer appear in that browser.

Grammar mistakes are stored by exercise ID in the same level-specific browser
record. The Grammar Fix card enables **Review grammar mistakes** when at least
one rule needs attention. Repeated misses increase its priority; a correct
answer reduces the signal until the exercise leaves the review list.

The Learn screen turns those same facts into a progression system. XP comes
from explored words, correct answers, completed units, finished sessions, and
daily mission bonuses. Nothing is purchased and no random reward determines
learning progress. Daily mission counters reset according to the device's local
date, while earned bonus XP remains in the selected level's browser record.

Each explored word now receives a local spaced-repetition record. Correct
answers advance its memory stage and schedule a longer interval (1, 3, 7, then
21 days). Incorrect answers lower the stage and keep the word due today. The
Due Today session contains only scheduled words and does not pad the session
with unrelated vocabulary.

Stage completion is evidence-based for new progress. Opening a unit explores
its ten words; scoring 80% or higher in that unit's own practice automatically
marks the stage as mastered and highlights the next stage. Existing completed
units remain valid for backward compatibility.

The **Practice summary** section on the Progress screen requests
`GET /api/progress/summary` with the anonymous learner header and displays only
that browser learner's saved session totals, overall accuracy, best session,
HSK-level and question-mode comparisons, and five most recent sessions. Its
Refresh button requests a fresh summary from the backend.

## Version 0.60 learning-quality foundations

Production tasks now use longest-known-word segmentation. This prevents a
single-character target such as `我` from being counted inside the longer word
`我们` when both are known vocabulary. The Produce screen explains each
visible requirement separately: response length, sentence count, grammar
markers, idea groups, target characters, and exact unit words.

The checker is intentionally labelled as an offline structure check. It cannot
certify that every original sentence is natural. A browser that supports the
Web Speech Recognition API can also transcribe a spoken model and show text
similarity. That is useful rehearsal evidence, but it is not a tone, fluency,
or pronunciation score.

The assessment API supports:

```text
GET /api/assessment?mode=quick
GET /api/assessment?mode=diagnostic
```

Diagnostic mode checks vocabulary, listening, reading, grammar, Hanzi, and
production. Existing learners receive all 36 items across HSK 1–6. Complete
beginners receive the 12 HSK 1–2 items so the first experience does not require
advanced guessing.

The app now includes a web app manifest, service worker, and standalone icon.
On a supported browser it can be installed to the home screen. The service
worker caches the application shell and safe curriculum GET responses after
they are first opened. It never caches API writes, OCR requests, or private
progress/history responses. A Profile backup can move browser-local learning
plans and progress between devices manually; it does not copy SQLite server
history.

Run:

```text
npm run audit:content
npm run audit:curriculum
npm run audit:curriculum -- --json
```

The second command reports which generated lessons have direct unit-topic
evidence and creates an explicit teacher-review queue. See
`TEACHER_REVIEW.md` for the human editorial standard.

## Current boundaries

- No secure accounts or automatic cloud synchronization
- No cloud file uploads or stored photos
- No configured external AI provider
- No server-side pronunciation, tone, or fluency model
- No App Store or Play Store package, signing certificate, or store account
- No claim that generated HSK 3–6 lessons are teacher-approved
- No copied HelloChinese artwork, audio, branding, or layouts

These remaining items cannot be completed by frontend code alone:

1. Accounts need an identity provider, password/recovery policy, database user
   ownership, privacy policy, and deletion flow.
2. Cloud sync needs authenticated APIs, conflict handling, backups, and a
   persistent hosted database.
3. Live AI needs a chosen model provider, a server-held API key, usage limits,
   safety rules, logging policy, and a paid-token budget.
4. True pronunciation assessment needs recorded microphone audio plus a model
   designed to score Mandarin phones, tones, and fluency.
5. Native stores need iOS/Android packaging, signing keys, developer accounts,
   privacy disclosures, device testing, and store review.

The next content milestone is teacher review of the highest-priority units
reported by `npm run audit:curriculum`, followed by professionally recorded
native-speaker audio and a learner pilot measuring seven-day recall.
