# Changelog

## Version 0.96.0 - Competitive Home Refinement

- Removed repeated HSK wording from the hero and replaced it with a personal
  returning-learner greeting.
- Added an exact lesson/unit and explored-word position, backed by the real
  course progress bar instead of an unexplained session line.
- Turned Lóng's coach card into a live review, skill-focus, or baseline insight.
- Lightened the momentum rail and reduced the wide-screen product navigation
  while retaining one primary `Continue learning` decision.
- Added `competitive-home-refinement-v1.css` and advanced the release/offline
  shell to `0.96.0` / `cfz-shell-v96-0`.

## Version 0.95.0 - Premium Learner Home

- Rebuilt Home as a connected learning dashboard with a richer course hero,
  live streak/XP/path signals, and a dedicated personal-coach panel.
- Restored useful learner evidence without restoring the previous maze of
  competing buttons: Continue learning remains the single primary action.
- Added a compact momentum rail for lessons cleared, words explored, and review
  load, with responsive horizontal cards on smaller screens.
- Reintroduced the Jade Village artwork as a restrained editorial texture and
  strengthened the dark-ink, jade, and cinnabar visual identity.
- Added `premium-home-v1.css` and advanced the release/offline shell to
  `0.95.0` / `cfz-shell-v95-0`.

## Version 0.94.0 - Professional Interface Refinement

- Reduced the homepage recommendation from a billboard-sized panel to a compact,
  scan-friendly next-lesson card.
- Reworked lesson navigation into a restrained utility row and renamed the
  activity entry point from `AI coach` to `Ask AI`.
- Fixed the hidden lesson-seal grid column that squeezed HSK lesson headings and
  instructions into an unreadable strip.
- Removed sticky navigation overlap, tightened typography and spacing, and added
  responsive phone rules in `professional-interface-v1.css`.
- Advanced the package and offline shell to `0.94.0` / `cfz-shell-v94-0`.

## Version 0.93.0 - Activity-Aware AI Coach

- Added one consistent AI coach to foundation lessons, HSK units, vocabulary,
  listening, grammar, conversation, and results
- Added context-specific hint, explanation, example, memory, and next-step
  requests without turning the activity into an open-ended chatbot
- Protected assessment integrity by withholding verified answers before a
  response and locking coaching during scored HSK tests
- Anchored post-answer coaching to the app's verified curriculum answer and
  explanation
- Added immediate deterministic coaching while Ollama or Qwen refines the
  response, plus a resilient fallback when the model is unavailable or slow
- Added bounded request validation, rate limiting, prompt-injection resistance,
  structured output, escaped rendering, and no-store API responses
- Added a responsive, non-obstructive coaching dialog and advanced the app and
  offline shell to `0.93.0` / `cfz-shell-v93-0`

## Version 0.92.0 - Clear Learning Flow

- Reduced Home to one obvious `Continue learning` action for the first
  unfinished course lesson
- Removed the returning-learner gateway and the floating guided-session dock
  from the active learning flow
- Added persistent Back and Home controls to unit lessons, vocabulary quizzes,
  and results
- Made correct and selected-wrong answers unmistakable and added a full-width
  `Next word` action immediately below feedback
- Removed immediate same-session replay of missed vocabulary; mistakes now stay
  in the later-review queue
- Added recent-word protection for interrupted sessions and persisted the
  current guided-word position
- Simplified results to the score, exact correction workshop, and plainly named
  `Practice different words` / `Continue course` choices
- Added responsive phone layouts and advanced the app and offline shell to
  `0.92.0` / `cfz-shell-v92-0`

## Version 0.91.0 - Scholar Canvas

- Fixed the inherited two-column Home rule that left half of the learning
  picture and alternatives area empty
- Added a layered rice-paper field with subtle ink rings, grid texture, and
  focus-colored editorial details
- Rebuilt the learning picture as a balanced evidence-and-weekly-route layout
  on wide screens
- Turned the milestone card into a sticky dark route observatory, keeping useful
  context in the previously empty desktop space
- Expanded the application canvas on displays at least 1,700 pixels wide and
  moved the navigation dock safely outside the widened frame
- Preserved single-column tablet and phone layouts and reduced-motion support
- Advanced the app to `0.91.0` and the offline shell to `cfz-shell-v91-0`

## Version 0.90.0 - Personalized Studio Atmosphere

- Added evidence-driven accent themes for vocabulary, listening, grammar,
  speaking, and character-focused study plans
- Added morning, afternoon, and evening ambient lighting without changing the
  core Inkstone Studio identity
- Restored Lóng as a compact personal coach whose visible label, guidance, and
  accessible description follow the learner's current focus
- Added restrained gateway, dashboard, route, progress, coach, and answer-state
  animation with a complete reduced-motion fallback
- Added responsive coach layouts that preserve the primary plan and navigation
  hierarchy on phones
- Added personalization and animation assertions to `npm run audit:theme`
- Advanced the app to `0.90.0` and the offline shell to `cfz-shell-v90-0`

## Version 0.89.0 - Inkstone Studio Signature Theme

- Introduced an original deep-ink, porcelain, and cinnabar visual system across
  the gateway, Home, course path, lesson, Practice, quiz, Scan, and Progress
  experiences
- Reframed the Home screen as a compact study dashboard with one dominant plan,
  concise learner status, three direct destination cards, and a visible next
  milestone
- Rebuilt path and exercise surfaces around clearer hierarchy, stronger answer
  states, restrained imagery, and consistent action colors
- Moved wide-screen navigation to the left of the study canvas and refined the
  phone layout into a compact bottom dock
- Updated the app icon, browser theme color, and install surface to match the
  new product identity
- Added reduced-motion coverage and a dedicated `npm run audit:theme` contract
- Advanced the app version to `0.89.0` and the offline shell to
  `cfz-shell-v89-0`

## Version 0.88.0 - Repetition Control and Contextual Practice

- Rebalanced generated HSK 3–6 lesson blueprints across the full pattern set
  and added an adjacent-unit cooldown
- Tightened vocabulary-evidence scoring so generic English overlaps no longer
  force weak grammar matches
- Expanded runtime contextual coverage from 403 to all 5,000 words and distinct
  Chinese examples from 324 to 4,931
- Completed example coverage for all 300 HSK 3 words; the final 24 newly
  authored examples remain `generated-draft` pending qualified review
- Merged the ManyThings snapshot with the current OPUS Tatoeba release to
  retain 2,757 unique attributed corpus examples
- Replaced all 66 HSK 4 gap-completion scaffolds with individually authored,
  direct-use examples for the intended HSK sense, leaving no generic HSK 4
  scaffold while retaining the honest `generated-draft` review status
- Retained 1,846 reproducible HSK 5–6 gap-completion scaffolds and 17
  individually authored HSK 6 listening drafts, all marked `generated-draft`
- Ensured every generated HSK 3–6 unit has two different unit-linked listening lines
- Kept all attributed Tatoeba-derived examples as `corpus-draft` content;
  none is represented as teacher-verified
- Replaced generic generated listening lines with unit-linked example sentences
  where reviewed or attributed context is available
- Excluded same-gloss multiple-choice distractors and added comparison notes for
  within-level words that share a broad English gloss
- Made ordinary practice prefer words absent from the previous two sessions,
  while preserving review, SRS, test, and trial selection
- Added `npm run audit:repetition` and advanced the offline shell to
  `cfz-shell-v88-0`

## Version 0.87.2 - Release Readiness Hardening

- Repaired stale offline audit contracts and advanced the app shell to
  `cfz-shell-v87-2`
- Precached the visual identity artwork used by onboarding, lessons, progress,
  and the Jade Village journey instead of leaving installed sessions incomplete
- Reflowed all six lesson stages into a visible mobile grid on narrow screens
- Moved persistent navigation beside the learning canvas on wide screens
- Shortened layered view transitions while preserving reduced-motion support
- Added `npm run audit:release` for the release shell and responsive fixes

## Version 0.87.1 - Floating Conversation Coach Rail

- Added a collapsible floating rail that keeps conversation mode, HSK level,
  turn progress, successful replies, provider, learner focus, and privacy visible
- Added one-tap switching between curated Guided roleplay and optional AI live
  conversation without leaving the current conversation destination
- Opens as a side rail on wide screens and collapses into a compact coach tab
  on smaller screens so it does not cover the learning prompt
- Advanced the offline app shell to `cfz-shell-v87-1`

## Version 0.87.0 - Bounded AI Conversation Partner

- Added an optional five-turn live Mandarin roleplay using the same local
  Ollama or hosted Qwen provider foundation as the sentence coach
- Preserved every curated HSK 1–6 guided conversation as the reliable offline
  fallback instead of replacing official learning content with generated text
- Added HSK level, scenario, recent dialogue, learning goal, skill focus,
  interest, and support mode as bounded conversation context
- Added concise evaluation, one focused retry, a continued partner reply, up
  to three useful new words, and an end-of-session review focus
- Enforced the retry limit and five-turn completion in application code rather
  than trusting the model to control learning rules
- Kept raw dialogue temporary: it is not written to SQLite or curriculum files
- Added rate-limited `POST /api/tutor/conversation`, exact JSON schemas,
  private server credentials, provider errors, and deterministic model mocks
- Advanced the offline app shell to `cfz-shell-v87-0`

## Version 0.86.0 - Chinese Tutor provider foundation

- Upgraded the optional sentence coach from an Ollama-only integration to one
  validated contract that supports local Ollama and hosted Qwen
- Added server-only Qwen configuration with an HTTPS endpoint, private bearer
  credential, JSON response mode, usage metadata, timeouts, and safe errors
- Added the learner's goal, focus skill, interest, and preferred support level
  as bounded coaching context without changing official answers or scores
- Expanded each follow-up task with a hint and observable success criterion
- Added provider-specific privacy copy so learners can distinguish local and
  hosted processing before requesting feedback
- Preserved offline checks, SQLite privacy boundaries, HSK curriculum data,
  lesson completion rules, and all non-AI learning paths
- Advanced the offline app shell to `cfz-shell-v86-0`

## Version 0.85.2 - Guided-session mobile QA

- Removed the repeated `Start start` wording from generated session actions
- Changed the mobile session dock from a floating overlay to an in-flow guide
  so it cannot cover quiz answers at 390 × 844
- Changed the Recall step to test vocabulary, listening, reading, and character
  targets from a different prompt direction than the first activity
- Advanced the offline app shell to `cfz-shell-v85-2`

## Version 0.85.0 - Connected guided session

- Replaced the collection-of-features feeling with one persistent five-step
  learning route: Learn, Recall, Use, Repair, and Review
- Added separate beginner and levelled wording so a true beginner receives an
  Understand/Recognise route while an existing learner targets current evidence
- Connected lesson, quiz, conversation, and repair completion events to the
  session conductor; unrelated activities cannot falsely advance the route
- Added a visible Step 1–5 route on Home and a compact session dock inside
  focused learning activities
- Changed lesson, conversation, and quiz result actions to continue the next
  guided step when a connected session is active
- Persisted the active route locally so leaving an activity or refreshing does
  not erase the learner’s place
- Kept activity scores, mistakes, review scheduling, and recommendations tied
  to the existing learning evidence rather than invented progress
- Added responsive and reduced-motion styling, offline caching, and
  `npm run audit:session`
- Advanced the offline app shell to `cfz-shell-v85-0`

## Version 0.84.0 - Natural personalized journey

- Simplified Home from a dense system dashboard into one recommended lesson,
  one honest learner snapshot, and one short weekly route
- Moved recommendation evidence and alternate activities behind expandable
  controls so detail is available without competing with the primary action
- Added a six-skill learning compass driven by practice evidence, with early
  placement signals clearly labelled instead of displayed as confident scores
- Added a dynamic Today, Next session, and This week route based on the current
  recommendation, repair activity, learner path, and next curriculum unit
- Reduced visual duplication by hiding secondary activity-system explanations,
  repeated rewards, and the repeated attention panel from the default view
- Compressed the hero, tools, status, mission, route, and momentum hierarchy for
  a more natural mobile-first learning flow
- Added responsive and reduced-motion treatment, offline caching, and
  `npm run audit:journey-interface`
- Advanced the offline app shell to `cfz-shell-v84-0`

## Version 0.83.0 - HSK 1 Unit 4 Clock and Calendar Pavilion

- Rebuilt HSK 1 Unit 4 around reading clocks, distinguishing clock time from
  duration, forming dates, and answering an age question
- Preserved the official ten-word order and existing six-stage lesson loop
- Corrected the awkward `六点三十分` clock model to the clearer `六点二十分`
- Added phrase grouping and specific listening targets for clock time, duration,
  and largest-to-smallest date order
- Expanded Clock Pavilion to four visual clock matches and three usage notes
  covering 点/分, 分钟, and 几/多少
- Added two role-switch rounds and four editable date-and-time schedule choices
- Preserves first clock, sentence-order, and dialogue mistakes in the evidence
  result and lets learners retry only the earliest weak stage
- Added editorial records for 22 examples and deliberate distractors while
  keeping pinyin, date conventions, age usage, translations, and naturalness in
  the qualified-teacher verification queue
- Added a responsive Clock and Calendar Pavilion visual layer, reduced-motion
  support, offline caching, and `npm run audit:hsk1-unit4`
- Migrates previous Unit 4 progress to the new pattern stage
- Advanced the offline app shell to `cfz-shell-v83-0`

## Version 0.82.0 - HSK 1 Unit 3 Quantity Forge

- Rebuilt HSK 1 Unit 3 around useful numbers and small amounts while
  preserving its official ten-word order and six-stage lesson loop
- Repaired the obsolete zero-based objective so the lesson explicitly teaches
  一 through 九 and 一点儿
- Added phrase grouping and focused listening guidance to three number and
  amount models
- Replaced passive pattern confirmation with a two-part Quantity Forge:
  three exact-value matches and three 一点儿 phrase matches
- Added visible guidance distinguishing exact counts from small uncounted
  amounts
- Added two role-switch rounds and four editable number-and-amount production
  starting points
- Preserves first number, amount, sequence, and dialogue mistakes in the result
  and lets learners retry only weak steps
- Added an editorial review manifest for 20 examples and deliberate distractors
  while keeping pinyin, tone guidance, measure words, and naturalness in the
  qualified-teacher review queue
- Added a responsive Quantity Forge visual layer, reduced-motion support,
  offline caching, and `npm run audit:hsk1-unit3`
- Migrates older Unit 3 lesson progress to the new pattern stage instead of
  allowing completed legacy progress to skip the new activity
- Advanced the offline app shell to `cfz-shell-v82-0`

## Version 0.81.0 - HSK 1 Unit 2 People and Family

- Rebuilt HSK 1 Unit 2 as a distinct Jade photo-album experience while
  preserving its official ten-word order and six-stage lesson loop
- Added phrase grouping and listening targets to all three introductions
- Replaced passive pattern confirmation with four relationship-map challenges
  covering family, teacher, classmate, and student introductions
- Added learner-facing guidance for direct role identification and the natural
  omission of 的 in close-family expressions
- Added both sides of the 谁 roleplay and four editable personal-production
  starting points
- Preserves first relationship-map, sentence-building, and dialogue mistakes
  after correction and includes them in exact result repairs
- Lets learners retry only weak map, build, or dialogue stages without erasing
  original evidence
- Added an editorial review manifest for 13 examples and deliberate distractors
  while keeping social nuance and qualified-teacher verification pending
- Added a responsive People and Family visual layer, reduced-motion support,
  offline caching, and `npm run audit:hsk1-unit2`
- Advanced the offline app shell to `cfz-shell-v81-0`

## Version 0.80.0 - HSK 1 Unit 1 reference lesson

- Rebuilt HSK 1 Unit 1 as the reference-quality lesson without changing its
  official ten-word order or six-stage learning loop
- Added meaningful phrase grouping and listening targets to every model phrase
- Added two role-switch rounds and a shortcut for producing an introduction
  with the learner's saved name
- Preserves the first sentence-order and roleplay attempts after correction
- Added a lesson result that separates listening, vocabulary, grammar, and
  production evidence instead of presenting an invented HSK score
- Shows the learner's usable Chinese, exact repairs, ten-word review queue, and
  one adaptive next step
- Added targeted retry of weak lesson stages without erasing the original error
  evidence
- Added an explicit editorial review manifest for 14 authored examples while
  keeping qualified-teacher verification visibly pending
- Added a responsive Jade lesson/result layer, reduced-motion support, offline
  caching, and `npm run audit:hsk1-unit1`
- Advanced the offline app shell to `cfz-shell-v80-0`

## Version 0.79.0 - Varied Foundation journeys

- Upgraded Foundation Lessons 2-4 to the same evidence-based quality boundary
  as the first greeting lesson
- Gave each lesson a distinct route, visual identity, checkpoint title, and
  listening target instead of repeating generic stage labels
- Added personal name entry to Lesson 2, a number echo and quantity choice to
  Lesson 3, and statement transformation plus role switching to Lesson 4
- Expanded Lessons 2-4 from two to three checked activities each
- Added a learner-built usable sentence to every result
- Requires personal production input and honest self-checks before completion,
  including on completed-lesson replays
- Preserves first mistakes, weak-question retries, spaced-review words, honest
  speaking limitations, and one-time completion rewards across all four lessons
- Advanced the offline app shell to `cfz-shell-v79-0`

## Version 0.78.0 - Foundation first-win checkpoint

- Rebuilt Foundation Lesson 1 as Listen, Understand, Build, Repeat, Answer,
  Produce, and Checkpoint
- Added first-answer, repeat-attempt, audio-play, and production self-check
  evidence without claiming automatic pronunciation or tone scoring
- Replaced the generic completion handoff with an evidence-based result showing
  exact mistakes, corrections, explanations, review words, and the next mission
- Added a weak-question retry that preserves the learner's original errors
- Made completed-lesson replays follow the same evidence gates and reopen the
  checkpoint without duplicating the first-completion reward
- Added a responsive, reduced-motion-safe Foundation visual layer and offline
  cache coverage
- Added `npm run audit:foundation` and the focused Version 0.78 testing matrix

## Version 0.77.0 - Focused first-time journey

- Replaced the dense first-run preference wizard with a clear Purpose,
  Starting point, and Daily plan route
- Added an immersive Jade Village introduction and dragon-coach mission preview
- Lets learners choose a realistic daily duration and preferred Chinese context
  before seeing their first activity
- Preserves quick choices when learners optionally open advanced preferences
- Makes the route-ready screen lead with the exact first lesson and mission time
- Added mobile, reduced-motion, offline-cache, state, and encoding checks through
  `npm run audit:onboarding`

## Version 0.76.0 - Local AI Content Studio readiness

- Configured the local authoring workflow for `qwen2.5:3b`
- Added live Ollama reachability and exact installed-model detection
- Keeps generation disabled when only an unsuitable or incomplete model is available
- Automatically rechecks model readiness while Content Studio is open
- Preserved draft-only storage, validation, and the teacher-review boundary

## Version 0.75.0 - Adaptive Variety Engine

### Personalization

- Added activity-style choices for guided learning, real-world immersion,
  exam challenge, and balanced variety
- Added guided, adaptive, and independent help levels
- Shows both choices in the learner Profile and uses them in session planning

### Learning variety

- Added five activity families: Discover, Recognize, Build, Understand, and
  Produce
- Builds a three-route Home session from learner goals, weak skills, review
  evidence, conversation availability, and recent activity history
- Penalizes recently started activity families to reduce repetitive sessions
- Connects each route to real lessons, recall, grammar, context, or production
  practice

### Offline and quality

- Cached the adaptive planner and design layer in `cfz-shell-v75-0`
- Added `npm run audit:variety` for rule, interface, persistence, support, and
  offline checks

## Version 0.74.1 - Full diagnostic scoring repair

- Fixed the Express assessment endpoint so its answer limit matches the
  selected assessment: 10 answers for the quick assessment and 36 for the full
  HSK 1-6 diagnostic.
- Made assessment retries replace an existing answer instead of appending a
  duplicate response.
- Restored Scholar Profile scoring after the final HSK 6 diagnostic question.

## Version 0.74.0 - Enter a Personalised Learning World

### Experience

- Added a full-screen returning-learner entrance that introduces the current
  realm, focus, session length, recommendation, and evidence before Home
- Turned Jade Village into an interactive world with direct Today, Speaking,
  and Scan destinations
- Preserved the existing original Jade Village artwork and Chinese cultural
  direction instead of adding another unrelated visual theme

### Personalization

- Added a session-only energy control: Quick, My plan, or Challenge
- Recalculates practice length and question count without overwriting the
  learner's saved goal, target level, interests, or normal daily rhythm
- Carries the selected session length through the visible mission, evidence,
  world entrance, and practice count

### Speaking

- Rebuilt Speaking Studio around a visible Listen → Repeat → Improve route
- Shows whether a neural Mandarin voice, microphone recording, and Azure
  pronunciation coaching are ready before the learner depends on them
- Clarified local recording, optional upload, no-audio-storage, scoring, and
  Mandarin tone limitations

### Offline

- Advanced the service-worker shell to `cfz-shell-v74-0`
- Added the new world-experience stylesheet and updated speech/UI assets to
  the offline shell

## Version 0.73.0 - Official HSK 2–6 Migration

### Changed

- Aligned HSK 2–6 to all 4,850 positions in the HSK Vocabulary List (2015)
- Brought the complete HSK 1–6 package to 5,000 of 5,000 exact official
  positions
- Added dictionary-source provenance for 197 newly constructed lexical records
- Repaired six collapsed “variant of” meanings and expanded HSK 4 grammar
  relationship coverage

### Learner-data safety

- Added explicit same-level, cross-level, moved-word, and retired-word maps
- Preserved browser seen-word, mistake, mastery, learning-event, pending-event,
  and Study Library evidence
- Added an archived-evidence boundary so a reused ID never inherits an
  unrelated word's history
- Added a one-time transactional SQLite learning-event migration

### Quality controls

- Added official extracted lists and hash checks for HSK 2–6
- Made the strict official-source gate pass for all six levels
- Added an idempotent migration command and a dedicated browser/SQLite audit
- Added a zero-preapproval HSK 2–6 teacher-review workbook
- Preserved the honest boundary that official membership does not certify
  pinyin, meanings, examples, lesson naturalness, or pedagogy

## Version 0.72.0 - Official HSK 1 Migration

### Changed

- Migrated HSK 1 to all 150 exact positions in the official HSK Vocabulary
  List (2015)
- Replaced the six legacy membership differences with 饭店, 号, 没有, 哪儿, 说,
  and 一点儿
- Repaired Units 3, 4, 6, 7, 9, 10, 11, 12, 14, and 15 where the vocabulary
  or dependent practice changed
- Migrated the HSK 1 editorial pilot, contextual examples, and Mandarin
  Foundations to their official word IDs

### Learner-data safety

- Added legacy ID aliases to changed HSK 1 entries
- Added a one-time browser migration for seen words, mistake counts,
  spaced-repetition mastery, detailed learning events, pending sync events, and
  saved Study Library concepts
- Advanced the offline shell cache so returning learners receive the curriculum
  and progress migration together

### Quality controls

- Added the extracted official HSK 1 source and hash validation
- Added an idempotent migration command and a dedicated migration audit
- HSK 1 is now marked `aligned`; HSK 2–6 remain `migration-pending`
- Increased complete-package exact position matches from 391 to 482
- Added a 150-row HSK 1 teacher-review workbook with source fingerprints,
  formula-driven completion totals, controlled decisions, and zero
  pre-approved language content

## Version 0.71.0 - Official HSK Source Gate

### Added

- The Chinese Test Service HSK Vocabulary List (2015) workbook as the recorded
  target baseline for the traditional HSK 1–6 package
- A source manifest containing the official workbook fingerprint, all per-level
  totals and hashes, current curriculum snapshot hashes, and measured
  membership differences
- `npm run audit:hsk-source` for deterministic source, range, total, and
  snapshot-drift validation
- An optional `--strict` release mode that remains intentionally blocked until
  all six levels match the official ordered hashes

### Corrected

- Replaced inaccurate source claims that implied every existing entry already
  matched the official list
- Marked HSK 1–6 source alignment as `migration-pending`
- Documented that correct level totals do not prove correct word membership or
  ordering

### Safety

- No live vocabulary, word IDs, lessons, quiz answers, or learner progress were
  silently reordered or replaced
- The future official-list migration must include stable-ID mapping, lesson
  repair, progress migration, regression checks, and content review
- Content Studio remains an internal drafting tool and is not a curriculum
  authority

## Version 0.70.0 - Local HSK Content Studio

### Added

- A separate local authoring interface for HSK 3 Units 7–10
- Seven-stage editable lesson templates with the exact ten-word unit contract
- A 95-point draft audit covering identity, usage guidance, examples, lesson
  structure, answer integrity, and activity vocabulary coverage
- Safe local draft storage under `content-drafts/`, outside the live curriculum
- Optional schema-constrained Ollama drafting with a dedicated timeout and rate
  limit
- A deterministic Content Studio audit and a twelve-case manual test contract

### Safety and limitations

- Content Studio routes return 404 in production and reject non-loopback clients
- Saved drafts are ignored by Git and never update `data/hsk3.json`
- AI and manual drafts are forcibly labelled `generated-draft`
- The automated score is capped at 95 and always reports `releaseReady: false`
- Publishing and teacher verification remain separate human-controlled steps

## Version 0.69.1 - Speech Startup Recovery

### Fixed

- Neural speech status is awaited before the first model-audio attempt
- A status request made while Express is starting can recover on the next
  model-audio attempt instead of leaving the browser fallback stuck
- One transient Azure playback failure no longer disables neural speech for
  the rest of the page session
- The no-voice message now distinguishes an Azure request failure from an
  unconfigured server

## Version 0.69.0 - Retrieval Repair and HSK 3 Unit 6

### Added

- A delayed repair loop that returns each missed practice question once later
  in the same session
- Separate repair-attempt and repair-recovery tracking
- An individually authored seven-stage HSK 3 Unit 6 about following a winter
  metro route to a meeting place
- Editorial examples, collocations, usage notes, confusion guidance, and
  production practice for all ten Unit 6 words
- Automated audits for the delayed-retrieval loop and HSK 3 Unit 6

### Changed

- Practice results calculate accuracy only from the original questions, so a
  recovered retry never hides or erases the first mistake
- Delayed repairs do not inflate lifetime accuracy, remove review signals, or
  silently change personalized mastery evidence
- `电梯` is now taught as “elevator; lift” and explicitly contrasted with
  `扶梯` (escalator) and `楼梯` (stairs)
- The HSK 3 editorial pilot now covers Units 1–6 and 60 words; 464 HSK 3–6
  lessons remain generated drafts

## Version 0.68.0 - Speaking V3

### Added

- Opt-in Azure Mandarin pronunciation assessment from the shared Speaking
  Studio
- Browser-side 16 kHz mono PCM WAV preparation for 15-second microphone
  attempts
- Overall, accuracy, fluency, completeness, word, and phoneme feedback
- Attempt-to-attempt improvement messaging and focused retry coaching
- A protected `POST /api/speech/pronunciation` endpoint with strict WAV,
  language, duration, size, timeout, and rate-limit controls
- A deterministic pronunciation audit using a mock Azure response

### Changed

- The speaking loop is now Listen → Record → Analyze → Improve
- The lesson's browser transcript control is clearly labelled as a quick
  fallback instead of full pronunciation scoring
- The speech status endpoint reports TTS and pronunciation-assessment
  availability separately
- Speech documentation now explains exactly when audio leaves the browser

### Privacy and limitations

- The Azure key remains server-only
- Recordings are processed in memory and are not written to files, SQLite, or
  browser storage
- Azure does not return a separate Mandarin tone score; results are practice
  evidence, not teacher certification

## Version 0.67.0 - Personalization V3

### Added

- A visible three-part explanation for every Home recommendation: why it is
  needed now, how it fits the learner, and what follows it
- A dedicated premium visual layer for Home, personalization setup, and
  Progress, including reduced-motion support
- A deterministic `audit:personalization` extension for the new interface and
  adaptive-plan contract

### Changed

- Due vocabulary and saved grammar mistakes can become the single primary Home
  action instead of being contradicted by a generic foundation recommendation
- Dragon-coach guidance, the mission label, and the next-step preview now
  change with the actual recommended action
- Personalization choices have stronger selected states and the live plan is
  presented as a clear adaptive summary
- Progress cards and the recommended action have clearer visual hierarchy

### Fixed

- Progress no longer prints `undefined%` when an analytics record has mastery
  or display-score evidence but no legacy `accuracy` field

## Version 0.66.2 - Speaking & Audio V2

### Added

- A shared Listen → Repeat → Compare studio for existing Mandarin audio controls
- Normal and slow model playback with visible loading, playing, completion, and error states
- Private browser microphone recording with replay and a 15-second safety limit
- Clear disclosure that self-comparison does not score tones or fluency
- Pinyin and tone-mark context for listening-practice words
- A no-secret Azure configuration checker and dedicated setup guide
- Safe Render Blueprint prompts for the Azure Speech region and key

## Version 0.66.0 - HSK 1 Editorial Pilot

### Added

- Unit-specific scenarios and three explicit learning objectives for HSK 1
  Units 1–5
- Practical collocations, usage guidance, register notes, and beginner-facing
  contrasts for all 50 words in the five-unit pilot
- Expandable Recall cards that reveal a complete example and teaching guidance
  for the word currently being explored
- A deterministic `audit:hsk1-pilot` check covering the 50 vocabulary records,
  five lesson loops, examples, objectives, dialogues, and production alignment

### Changed

- Learned vocabulary cards stay compact while only the currently selected word
  opens into the full teaching panel
- Frontend and service-worker cache identifiers now report version 0.66.0

### Clarified

- The five units are labelled `editorial`, not `teacher-verified`; independent
  review by a qualified Mandarin teacher is still required

## Version 0.65.3 - Lesson Experience V2

### Added

- A premium reusable HSK lesson template with an expanded first-question mission brief
- Animated question transitions, answer states, coaching feedback, and momentum chains
- Result performance tiers, best-answer chains, and visible review-queue outcomes
- Mobile and reduced-motion presentation for the upgraded lesson flow

## Version 0.65.2 - Motion & Progression V2

### Added

- Pointer-responsive depth for the Jade Village and HSK path environments
- Staggered mission entrances, progress energy, current-stage pulses, and completion celebrations
- Subtle ambient light and firefly motion without changing curriculum or backend behavior
- Full `prefers-reduced-motion` support for accessible animation

## Version 0.65.1 - Curriculum startup hotfix

### Fixed

- Due-review recommendations now always carry the active HSK level
- The Practice recommendation renderer safely handles older saved
  recommendations that do not contain a level
- Frontend cache identifiers now fetch the corrected startup script

## Version 0.65.0 - Speech Foundation V1

### Added

- One shared Mandarin audio controller for every existing speaker control
- Mandarin browser-voice discovery with asynchronous voice loading
- Visible accessible playback, completion, fallback, and error status
- Optional server-side Azure Mandarin neural TTS with validated Chinese input
- `GET /api/speech/status` and rate-limited `POST /api/speech/tts`
- In-memory phrase caching without storing subscription credentials or audio on disk
- A deterministic speech service audit with a mock Azure response
- Azure speech environment examples that keep the key out of frontend code

### Changed

- Speaker buttons now stop overlapping audio and select a Chinese voice
- The content security policy permits same-origin and generated blob audio
- Microphone permission is limited to the app's own origin so the existing
  speaking exercise can request learner consent
- Frontend and service-worker cache identifiers now report version 0.65.0

### Clarified

- Browser speech recognition is transcript matching, not pronunciation, tone,
  phoneme, fluency, or prosody assessment
- The app remains fully usable with speech-provider settings disabled

## Version 0.64.0 - Personalization V2

### Added

- A versioned learner-profile schema with migration from the existing browser
  settings
- Separate current-course, target-level, exam-date, placement, preference,
  mastery, and review fields
- A six-step calibration with an optional HSK destination and exam date
- Anonymous SQLite profile persistence and idempotent learning-event storage
- Profile, event, combined learner-state, and recommendation API endpoints
- Offline event queuing with automatic synchronization when Express returns
- Deterministic Personalization V2 migration and recommendation audit
- A level-scoped learner snapshot shared by recommendations, Practice,
  Progress, and results
- Evidence stages that hide precise mastery before three matching attempts and
  reserve Reliable for five or more attempts
- An editorial HSK 3 Units 1–5 pilot with 50 enriched vocabulary records and
  five unit-specific seven-stage lessons
- A real checkpoint after Produce, with answer-specific correction
- A dominant recommended Practice action and result-screen repair models
- A deterministic level-isolation and evidence-threshold audit

### Changed

- Recommendations use evidence only from the HSK level currently being studied
- A placement estimate from another level can no longer become current-level
  mastery evidence
- Every recommendation carries its evidence source, interest context, target,
  deadline state, activity type, and practice size
- Results, onboarding, assessment, and level changes refresh the same learner
  profile instead of maintaining unrelated copies
- `GET /api/progress/summary` accepts an optional validated `level` parameter
  and scopes overall, mode, and recent-session evidence
- HSK 3 Units 1–5 now use Understand, Recall, Notice, Build, Communicate,
  Produce, and Checkpoint; HSK 3 Unit 6 onward remains generated
- Progress emphasizes current-course evidence instead of repeating six-level
  analytics, while optional practice modes remain available below the
  recommendation

### Fixed

- Legacy placement migration now reads the app's `estimatedLevel` field
- Everyday Chinese clears stale HSK targets and exam dates
- Replayed learning events cannot create duplicate SQLite history
- HSK 6 history can no longer steer an HSK 3 recommendation
- One or two successful answers are no longer displayed as dependable mastery
- Results now connect a mistake to a repair model and a focused retry

### Boundary

- Anonymous persistence is not an account or cross-device login system
- Personalization remains fully usable without AI and while the server is
  temporarily unavailable
- The five HSK 3 pilot units are editorial and require independent qualified
  teacher review; no content is automatically marked teacher-verified
- The strict curriculum gate remains below 100 because the remaining
  HSK 3–6 vocabulary and all 500 units still require qualified review

## Version 0.63.0 - Strict HSK Content Quality

### Added

- A documented 100-point content release gate covering integrity, definitions,
  examples, lesson completeness, unit alignment, and teacher verification
- Complete contextual-example coverage for all 300 HSK 1–2 words
- Example provenance and explicit `editorial`, `generated-draft`, and
  `teacher-verified` review states
- Explicit editorial grammar rationales for the 50 formerly unaligned HSK 3–4
  units
- Audit enforcement for complete beginner examples and zero generated-lesson
  rotation fallbacks

### Changed

- Nineteen raw or overly long HSK 4–6 dictionary definitions were rewritten in
  concise learner-friendly English
- Authored lesson sentences are reused as contextual word examples only when
  longest-known-word segmentation finds the complete target
- The curriculum review now separates authored lessons, generated alignment,
  example provenance, definition quality, and qualified human verification

### Quality boundary

- The strict score is currently 71.6/100, not a claimed 10/10
- HSK 3–6 contextual examples and qualified-teacher verification remain open
- Generated or internally edited content cannot promote itself to
  `teacher-verified`

## Version 0.62.0 - Optional Local AI Tutor

### Added

- An optional Ollama-backed sentence tutor inside the Produce stage
- Structured feedback for naturalness, correction, translation, strengths,
  specific repair categories, and one focused follow-up exercise
- `GET /api/tutor/status` and validated `POST /api/tutor/correct` endpoints
- Server-side model isolation, timeouts, request limits, response
  normalization, and prompt-injection instructions
- A tracked `.env.example` with AI disabled by default
- A deterministic `npm run audit:tutor` contract check using a mock model

### Preserved

- The existing offline structure checker remains the source of lesson
  completion rules
- Every HSK 1–6 lesson, assessment, quiz, Scan workflow, adaptive mastery
  record, SQLite result, and Express curriculum endpoint
- Full app operation when Ollama is absent, stopped, or disabled

### Privacy boundary

- Learner sentences are sent from the browser to Express and then only to the
  configured Ollama service
- AI sentences and responses are not added to SQLite or saved lesson history
- Model feedback is advisory and is not presented as an official HSK score

## Version 0.61.0 - Adaptive Mastery Engine

### Added

- Weighted skill mastery across vocabulary, listening, reading, grammar,
  Hanzi, and production
- Evidence confidence based on attempts, unique items, and practice history
- Response-time evidence without punishing thoughtful answers
- Mistake taxonomy for meaning, sound, character form, pinyin, grammar,
  reading, and sentence production
- Trend, correct-streak, and most-common-repair signals
- An adaptive-priority audit that verifies the weakest supported skill is
  selected from evidence

### Changed

- The Profile skill bars now show mastery and evidence confidence rather than
  presenting raw accuracy as complete mastery
- Result screens compare the route before and after the completed session
- The next result action starts the newly recommended activity
- Review summaries group mistakes by learning cause instead of only broad skill
- Detailed learning events now include question mode, response time, and repair
  category while remaining device-local

### Fixed

- Grammar questions inside mixed tests no longer risk being treated as
  vocabulary records
- Backend session totals no longer overwrite richer on-device mastery evidence

## Version 0.60.0 - Learning Quality Foundations

### Added

- Longest-known-word segmentation for exact vocabulary-use feedback
- Requirement-by-requirement offline production analysis
- Optional browser speech-transcript rehearsal with explicit tone limitations
- Full six-skill diagnostic mode using the existing 36 HSK 1–6 questions
- Twelve additional offline Scan grammar detectors
- Evidence-based grammar blueprint selection and themed HSK 5–6 unit copy
- Installable PWA manifest, offline shell service worker, and app icon
- Profile device-backup export and restore
- Curriculum review command and qualified-teacher review standard

### Fixed

- Single-character targets no longer count when they only occur inside a
  longer known word
- Production tasks now require the intended number of complete sentences
- Repeated grammar markers such as `一边…一边…` can require both occurrences
- Generated HSK 3–6 lessons expose why a grammar blueprint was selected
- HSK 5–6 unit headings no longer appear only as raw vocabulary ranges

### Boundaries made explicit

- Browser speech recognition is not presented as tone or fluency scoring
- Offline sentence checks are not presented as proof of natural Chinese
- Accounts, cloud sync, external AI, true pronunciation scoring, and native
  store submission still require external providers or developer accounts

## Version 0.59.0 - HSK 1–6 Curriculum Quality

### Added

- Twelve audited intermediate grammar relationships for HSK 3 and HSK 4
- Twelve audited advanced grammar relationships for HSK 5 and HSK 6
- A live Produce-stage vocabulary challenge in every HSK 1–6 lesson
- Ten visible unit-word targets and a two-word application requirement
- Curriculum audit rules for grammar diversity and unit-vocabulary alignment

### Fixed

- HSK 3–6 no longer repeat only two lesson templates across 470 units
- Generated grammar lessons now open through the complete six-stage frontend
  after the generated lesson version changes
- Vocabulary-use feedback now updates while the learner types
- Generated dialogue lines use complete speaker, Hanzi, pinyin, and meaning
  objects instead of relying on positional arrays

### Preserved

- All 5,000 vocabulary records, 500 unit IDs, and authored HSK 1–2 lessons
- Existing HSK progress, quiz history, grammar review, conversations, OCR,
  SQLite storage, Express routes, and personalization data

## Version 0.58.0 - Coherent Learning Journey

### Fixed

- Personalization now separates the selected HSK course, placement estimate,
  learning preference, and evidence-backed recommended focus
- Single assessment answers are labelled as early signals instead of being
  presented as 100% skill scores
- Saved backend sessions can now influence the next recommended practice plan
- Home now presents one best action instead of repeating three missions across
  multiple destinations
- Learn, Practice, Scan, and Progress now have distinct jobs without duplicate
  mission and analytics panels
- Complete HSK 1-6 lessons open with a compact introduction and move directly
  into Listen, Words, Pattern, Build, Dialogue, and Produce
- Result screens now show tested and untested skills, comparison with the last
  comparable attempt, exact review-queue contents, mistake causes, and exact
  weak-question retry
- Mastery realms now contain five stages, visually distinguish recommended,
  optional, checkpoint, completed, and locked states, and unlock a bonus
  conversation after all five stages are complete

### Preserved

- All HSK 1-6 curriculum data, OCR study flow, grammar practice, conversations,
  local progress, SQLite history, Express routes, and existing learner data

## Version 0.57.0 - Complete HSK 3-6 Lesson Engine

### Added

- A reusable server-side lesson engine for all 470 HSK 3-6 units
- Complete Listen, Words, Pattern, Build, Dialogue, and Produce stages
- Level-specific grammar cycles for HSK 3 把 and 被, HSK 4 虽然...但是... and 一边...一边..., HSK 5 无论...都... and 既然...就..., and HSK 6 即使...也... and 之所以...是因为...
- Automated audit coverage for all generated activity IDs, phrases, examples, sentence-order tokens, dialogue answers, and production requirements

### Changed

- HSK 3-6 API responses now include a complete lesson for every vocabulary unit
- The server hydrates lessons from compact level blueprints while preserving the original vocabulary JSON files as the source of truth
- Frontend cache identifiers and package metadata now report version 0.57.0

### Preserved

- All authored HSK 1 and HSK 2 lessons
- All 5,000 vocabulary records and all 500 existing unit IDs
- Existing learner progress, grammar, conversations, OCR, review history, SQLite storage, and API route names

## Version 0.56.0 - Complete HSK 2 Learning Standard

### Added

- Complete six-stage lessons for all 15 HSK 2 units
- Applied practice for 比 comparisons, 从…到… routes, 得 complements, 过 experience, 还, 觉得, 离, 每…都…, 让, 因为…所以…, 完, 向, 已经…了, 再, 正在, and 着
- Thirty sentence-order activities, fifteen guided dialogues, and fifteen personal production checkpoints
- Dedicated HSK 2 audit coverage for listening phrases, patterns, token availability, dialogue answers, and production requirements

### Changed

- HSK 2 now opens the same Listen, Words, Pattern, Build, Dialogue, Produce journey as HSK 1
- HSK 2 examples deliberately reuse earlier vocabulary while introducing one new relationship at a time
- Production models are checked automatically against every required word and choice group
- Frontend cache identifiers and package metadata now report version 0.56.0

### Corrected

- Removed unnecessary 更 from the introductory 比 production model
- Replaced several examples containing avoidable out-of-level vocabulary
- Improved the naturalness of HSK 2 health, direction, comparison, measure-word, and ongoing-state examples

### Preserved

- All completed HSK 1 lessons and existing learner progress
- Existing HSK 3–6 vocabulary, grammar, conversations, OCR, review history, SQLite progress, and Express APIs
- Existing version 0.55.0 question-quality and feedback improvements

## Version 0.55.0 - Complete HSK 1 Learning Standard

### Added

- Complete Listen, Words, Pattern, Build, Dialogue, and Produce lessons for HSK 1 units 8–15
- Applied sentence production for objects, routines, positions, questions, modal verbs, descriptions, measure words, and courtesy exchanges
- Vocabulary feedback that explains meaning, pronunciation, and the correct memory connection
- Example-sentence feedback when a vocabulary item contains a checked example
- Automated validation that every production model can satisfy its own completion rules

### Changed

- All 15 HSK 1 units now use the same gold-standard six-stage lesson instead of switching to the generic fallback after unit 7
- Vocabulary distractors now prioritize words from the current unit and similar answer shapes instead of selecting three unrelated words at random
- Quiz choices are normalized before comparison so visually equivalent duplicate answers are excluded
- Incorrect-answer feedback now names the learner's choice before teaching the correct answer
- Lesson validation now requires complete titles, instructions, sentence-token counts, dialogue scenarios, and usable production models
- Frontend cache identifiers and package metadata now report version 0.55.0

### Corrected

- Clarified the HSK 1 谁…的 sentence-building hint
- Corrected the English meaning of 这件衣服很漂亮
- Replaced an unnatural measure-word listening example with 我有两个朋友

### Preserved

- Existing HSK 2–6 data, Foundations, grammar, conversations, OCR workflow, review history, SQLite progress, and Express APIs
- Existing HSK 1 progress; the new lessons use the same unit identifiers and completion storage
- Existing version 0.54.0 navigation and evidence-based personalization

## Version 0.54.0 - Clear Learning Journey

### Added

- A simplified five-tab mobile navigation: Home, Learn, Practice, Scan, and Progress
- A Current Course summary that separates the learner's chosen HSK route from the placement estimate
- Evidence labels showing whether each skill comes from placement questions or verified practice
- A direct Repair Mistakes action on quiz results when answers were missed
- Compact expandable explanations for lesson recommendations and quiz selection

### Changed

- Scan is now a primary destination instead of being buried behind Profile
- Profile is treated as learner settings while Progress owns scores, evidence, and learning direction
- Assessment results no longer appear as proven mastery when the learner has no practice history
- Progress only calls a skill reliable after at least four recorded practice attempts
- Lesson and quiz screens surface the learning task before the detailed personalization explanation
- The mobile hero, quiz briefing, evidence rows, result actions, and bottom navigation use a denser responsive layout
- Frontend cache identifiers and package metadata now report version 0.54.0

### Preserved

- Existing HSK 1–6 curriculum, Foundations, grammar, conversations, OCR study workflow, review history, SQLite progress, and Express APIs
- Existing learner data and compatibility with older profiles that do not yet contain assessment evidence counts
- Device-local operation with no account, cloud AI, API key, or subscription requirement

## Version 0.53.0 - Adaptive Today Plan

### Added

- One coherent three-mission Today Plan: Focus, Repair, and Grow
- Persistent daily mission completion stored with the existing device-local progress
- A 0–180 XP route meter awarding 60 XP for each newly cleared mission
- Dynamic mission titles, reasons, durations, actions, and completion states
- A Start next mission action that always chooses the first unfinished activity

### Changed

- Focus now follows the active preference-, assessment-, or practice-based skill
- Repair prioritizes saved grammar mistakes, due words, vocabulary mistakes, or a fallback memory checkpoint
- Grow opens the next foundation, conversation, HSK lesson, or full-level mastery challenge
- Completing a linked quiz, conversation, or foundation lesson immediately updates Journey
- The Mission hub and Path mission board now mirror the same three adaptive missions instead of showing unrelated checklists
- Today-plan quiz exits and result actions return to Journey
- Frontend cache identifiers and package metadata now report version 0.53.0

### Preserved

- Existing HSK 1–6 curriculum, lesson flows, quiz scoring, spaced repetition, OCR, grammar, conversations, SQLite progress, and Express APIs
- Existing version 0.52.0 adaptive quiz briefing and result response
- Device-local operation with no account, AI request, API key, or subscription requirement

## Version 0.52.0 - Adaptive Mission Layer

### Added

- A visible mission briefing before every quiz showing its evidence source, active skill, learner goal, preferred context, and daily rhythm
- A three-stage Recall → Focus → Apply route that advances with the current question
- Personalized dragon-coach prompts at the start, midpoint, and final challenge
- A Plan Response result panel comparing the starting plan, the evidence produced, and the next route

### Changed

- Recommended missions now explicitly retain their assessment-, practice-, or preference-based source throughout the session
- Manually opened activities are honestly labelled as self-directed while still contributing learning evidence
- Quiz headers now show the actual active skill instead of a generic Focus label
- Result guidance now distinguishes advance, short repair, strengthening, and relearning outcomes
- Frontend cache identifiers and package metadata now report version 0.52.0

### Preserved

- Existing HSK 1–6 curriculum, question generation, scoring, mistake review, lesson completion, OCR, grammar, SQLite progress, and Express APIs
- Device-local personalization with no account, AI request, new service, or subscription requirement

## Version 0.51.0 - Scholar Calibration

### Added

- A cinematic five-step first-time personalization journey instead of one long settings form
- Live Scholar Potential preview showing the selected goal, rhythm, focus, and learning world
- Animated progress, dragon-coach guidance, culturally themed identity choices, and a generated first-route preview
- A recommended setup shortcut and a choice between the placement assessment or starting from the learner's own selections
- Resumable device-local setup stages and anonymous first-lesson activation events
- A route-reveal preview of the exact first activity, its reason, and its three steps

### Changed

- Personalization now reveals one decision at a time with clear Back and Continue controls
- Brand-new learners no longer inherit the default goal or bypass Welcome
- Complete beginners enter Foundations without a placement test; existing learners receive a ten-question check ordered from easier to harder evidence
- The route reveal now starts the recommended first lesson directly instead of stopping on Journey
- Settings mode uses the same polished calibration flow without forcing another assessment
- Mobile personalization becomes a full-screen, touch-friendly experience with reduced-motion support
- Frontend cache identifiers and package metadata now report version 0.51.0

### Preserved

- Evidence-based adaptation from version 0.50.0
- Existing HSK 1–6 lessons, OCR, grammar, review history, SQLite progress, and Express APIs
- Device-local operation with no account, AI call, key, or subscription requirement

## Version 0.50.0 - Evidence-based personalization

### Added

- One visible Active Plan control on Journey instead of hiding personalization behind the avatar
- Goal selection, daily time, preferred skill, practical context, learner name, and profile symbol in one setup
- A Scholar Profile plan card showing the active focus, three-step session route, evidence source, reason, and direct start action
- Clear plan-source labels for learner choice, placement assessment, and recent practice performance

### Changed

- Recent verified practice now guides the plan first when a skill has enough evidence and is below 85% accuracy
- Placement assessment weakness guides the plan only when it identifies a meaningful score below 90%
- Strong or absent evidence preserves the learner's chosen focus instead of inventing a weakness
- Journey missions, Mission copy, Insights recommendations, lesson briefs, and Profile now use the same adaptive plan
- Insights no longer reports assessment-only scores as “0 verified attempts”
- View changes now reset immediately to the top so lessons and settings never open halfway down the page
- Frontend cache identifiers and package metadata now report version 0.50.0

### Preserved

- Existing HSK 1–6 content, assessment answers, browser progress, mistake review, OCR, SQLite history, and Express APIs
- Device-local personalization with no account, AI request, API key, or subscription requirement

## Version 0.49.0 - Render deployment readiness

### Added

- A Render Blueprint for a free Node.js public-test service
- Exact Render deployment and persistent-disk instructions
- Deployment-specific checks for health, production headers, curriculum APIs, and repository safety

### Changed

- Express now binds to `HOST` or `0.0.0.0`, allowing Render's public proxy to reach the server
- Repository ignore rules now exclude secrets, dependencies, SQLite runtime files, logs, local OCR data, artifacts, and reference screenshots
- Frontend cache identifiers and package metadata now report version 0.49.0

### Preserved

- The current app requires no AI key
- Browser-local personalization, lesson progress, mistakes, and Review
- All seven complete HSK 1 lessons, 5,000 HSK words, 500 units, and existing Express endpoints

## Version 0.48.0 - Jade Route

### Added

- A complete HSK 1 Unit 7 lesson for Places and Travel
- A scenic Jade Route map connecting six journey purposes to places and transport
- Saved purpose selection, discovered-route progress, and corrective feedback
- Checked 住在 and 坐…去… sentence construction
- A location roleplay and personal home-and-journey production task

### Changed

- The reusable Pattern stage now supports purpose-to-destination route matching
- The content audit validates unique route IDs, targets, categories, and answer options
- HSK 1 now contains seven complete six-stage gold-standard lessons

### Preserved

- Saved lesson resumption, adaptive checkpoints, +120 XP mastery, sequential unlocking, mistakes, and Review
- All 5,000 HSK words, 500 units, and existing Express endpoints

## Version 0.47.0 - Jade Tea House

### Added

- A complete HSK 1 Unit 6 lesson for Food and Drink
- An interactive lacquer-and-jade Tea House menu for matching 吃 and 喝 to six items
- Saved action selection, served-menu progress, and corrective feedback
- Two checked ordering activities, a restaurant roleplay, and a personal order task
- Grouped production requirements that verify both a food and a drink are present

### Changed

- The reusable Pattern stage now supports Tea House menu classification
- The production validator can require one valid response from multiple independent groups
- The content audit validates unique menu items, action mappings, and grouped production requirements
- HSK 1 now contains six complete six-stage gold-standard lessons

### Preserved

- Saved lesson resumption, adaptive checkpoints, +120 XP mastery, sequential unlocking, mistakes, and Review
- All 5,000 HSK words, 500 units, and existing Express endpoints

## Version 0.46.0 - Weather Timeline

### Added

- A complete HSK 1 Unit 5 lesson for Days and Weather
- A three-day yesterday → today → tomorrow timeline with matched forecasts
- Saved day selection, forecast progress, and corrective feedback
- Time-first weather sentence guidance and two checked sentence-order activities
- A tomorrow-weather roleplay and a personal three-day forecast task

### Changed

- The reusable Pattern stage now supports weather-timeline matching
- The content audit validates three unique day IDs, forecasts, pinyin, meanings, and weather markers
- HSK 1 now contains five complete six-stage gold-standard lessons

### Preserved

- Saved lesson resumption, adaptive checkpoints, +120 XP mastery, sequential unlocking, mistakes, and Review
- All 5,000 HSK words, 500 units, and existing Express endpoints

## Version 0.45.0 - Clock Pavilion

### Added

- A complete HSK 1 Unit 4 lesson for Counting and Time
- Four interactive analogue-clock to Chinese-time matches
- Saved clock selection, matched-time progress, and corrective feedback
- Clear `几` versus `多少` usage guidance with beginner examples
- Checked Chinese clock-time and year-month-day ordering activities
- An age-question roleplay distinguishing 岁 from clock, month, and duration words
- A date-and-time production task requiring 年, 月, 日, 点, and 分

### Changed

- The reusable Pattern stage now supports clock-face matching in addition to grammar and number matching
- Clock hands are rendered with lightweight CSS and respect reduced-motion settings
- The content audit validates unique clock values, valid hour/minute data, Chinese matches, and quantity notes

### Preserved

- Saved lesson resumption, adaptive checkpoints, +120 XP mastery, sequential unlocking, mistakes, and Review
- All 5,000 HSK words, 500 units, and existing Express endpoints

## Version 0.44.0 - Number Forge

### Added

- A complete HSK 1 Unit 3 lesson for Numbers 0–9
- Three number-sequence listening activities
- A new interactive digit-to-Hanzi matching board covering all ten numbers
- Saved matching progress, selected digit state, and corrective feedback
- Ascending and descending number-sequence construction
- A four-digit listening comprehension scene
- A personal Chinese number-code production task with a real three-character minimum

### Changed

- The reusable Pattern stage can now present either a grammar explanation or an interactive matching activity
- The Build stage supports data-driven sequence prompts, check labels, success titles, and explanations
- Production validation can count required character categories instead of checking only one keyword
- The content audit now validates three complete lessons and all ten unique digit-character mappings

### Preserved

- Start, Resume, checkpoint, XP, mastery, unlocking, mistakes, and Review behavior from the existing lesson engine
- Every HSK 1-6 curriculum total and existing backend endpoint

## Version 0.43.0 - Mastery Unlock Loop

### Added

- Visible Resume states showing the saved lesson stage on the Mastery Path
- Sequential HSK 1 locking for untouched future stages
- Direct Start Unit action from a passed checkpoint result
- A visible +120 XP completion reward and newly unlocked unit message
- Saved and mastered visual treatments that distinguish active, complete, and locked stages

### Changed

- Gold-standard lessons now appear as complete lessons on the path instead of being hidden behind activity labels
- The main course button changes from Start to Resume when the current lesson has saved work
- Passing a unit checkpoint marks its saved lesson complete, highlights the next unit, and prevents accidental un-completion
- Exiting a checkpoint before passing keeps the lesson resumable at Produce
- Existing mistakes continue to enter the same priority Review system

### Preserved

- Previously started later units remain accessible so existing learner progress is not blocked
- HSK 1-6 data, lesson content, quiz generation, review scheduling, SQLite history, and Express APIs remain unchanged

## Version 0.42.0 - Resumable Lessons and People Circle

### Added

- Device-local resumption for every gold-standard lesson stage and interaction
- Safe restoration of listening, vocabulary, pattern, sentence-building, dialogue, and production progress
- A visible Saved status after the learner completes an action
- A complete HSK 1 Unit 2 lesson: Listen, Words, Pattern, Build, Dialogue, and Produce
- Three reviewed people-introduction listening phrases
- A focused `是` identity and `我的` relationship pattern
- Two checked people-and-family sentence-order activities
- A tea-house relationship dialogue and a personal people-introduction task

### Changed

- The gold-standard lesson engine now reads instructions, feedback, production rules, and roleplay setting from lesson data
- Unit 1 and Unit 2 use the same reusable engine without hard-coded Unit 1 feedback
- The content audit validates all gold-standard lessons and unique activity IDs

### Preserved

- Existing learner progress remains compatible because lesson progress is added as an optional field
- HSK 1-6 curriculum totals, quizzes, mistakes, review scheduling, SQLite history, and Express routes remain intact

## Version 0.41.0 - Gold Standard Meet and Greet Lesson

### Added

- A complete six-stage HSK 1 Unit 1 lesson: Listen, Words, Pattern, Build, Dialogue, and Produce
- Three audio-first greeting phrases before written study begins
- An active ten-word sound-and-meaning stage that retains personal weak-word priority
- A focused `Person + 叫 + name` explanation with examples and pronunciation
- Two checked sentence-order activities with corrective guidance
- A village-gate dialogue decision with one natural reply and contextual feedback
- A personal introduction task with a speaking frame and self-checks
- A final adaptive ten-question checkpoint using the existing quiz and mistake systems

### Changed

- HSK 1 Unit 1 now opens the complete lesson instead of the older standalone word quest
- Lesson progress uses a compact six-stage tracker and focused Jade Village learning workspace
- The content audit now validates every required stage and answer in the Unit 1 lesson

### Preserved

- HSK 1-6 curriculum totals, every other unit flow, browser progress, SQLite history, review scheduling, Express APIs, and existing quiz scoring

## Version 0.40.0 - Personalized Lesson Coach

### Added

- A visible personal lesson briefing for every HSK unit
- A clear explanation of why the lesson fits the learner
- Lesson signals for primary focus, learning interest, study rhythm, and supporting evidence
- A four-step lesson route adapted to vocabulary, listening, production, grammar, or Hanzi priorities
- A personalized next-move explanation on the result screen

### Changed

- Assessment weakness now influences the lesson focus when assessment evidence exists
- Saved mistakes, lapses, and low-mastery words move to the beginning of guided HSK 1 lessons
- Weak words receive priority in later practice and checkpoint question selection
- New learners receive a preference-based lesson plan until enough assessment or practice evidence exists

### Preserved

- HSK 1-6 curriculum data, unit completion requirements, quiz scoring, spaced repetition, browser progress, and SQLite history

## Version 0.39.0 - Coach-Led Learning Sessions

### Changed

- Rebuilt the Foundation lesson header as a compact coach-led learning moment
- Replaced the generic quiz card with a focused Jade Training arena
- Added question-type emblems and contextual recall guidance for meaning, Hanzi, pinyin, listening, and grammar
- Added consistent A-D answer markers to every quiz mode
- Upgraded correct and incorrect feedback into clearer learning explanations
- Rebuilt the result screen with an illustrated celebration, accuracy ring, correct/review counts, and an explicit next step
- Reframed answer review as a Mistake Workshop connected to future review
- Reduced question typography and tightened the mobile layout so the task appears above the fold

### Preserved

- All HSK 1-6 curriculum data, question generation, scoring, mistake tracking, SQLite result saving, and navigation behavior

## Version 0.38.0 - Themed Practice Activity System

### Changed

- Replaced the generic Practice boxes with six distinct but coordinated skill surfaces
- Added parchment and bamboo cues for Vocabulary, blue sound waves for Listening, peach sentence lines for Grammar, tea-house jade for Conversation, vermilion exam details for HSK Test, and mist green for Review
- Reduced card radii, shadows, and button dominance while preserving accessible touch sizes
- Kept the overall Practice page light so the activity choices remain easy to scan
- Preserved every practice control, quiz mode, conversation, review queue, and HSK level behavior

## Version 0.37.3 - Conversation Contrast Fix

### Fixed

- Restored the Conversation card's deep-jade background after the shared light-card style overrode it
- Corrected contrast for the title, description, checklist, icon, and primary action
- Preserved the refined Practice typography and all conversation behavior

## Version 0.37.2 - Practice Typography Correction

### Changed

- Reduced the Practice heading scale and switched it to the calmer Jade Village serif style
- Prevented the current-level badge from wrapping or colliding with the heading
- Added proper inner spacing so the focus label no longer clips at the card edge
- Reduced skill-card titles, labels, descriptions, controls, and question-count badges as one coordinated type system
- Tightened mobile cards while preserving comfortable touch targets

## Version 0.37.1 - Word Bank Visual Refinement

### Changed

- Reduced the oversized Word Bank heading and search-field typography
- Replaced the heavily rounded generic card with a tighter parchment panel
- Added a compact dictionary seal and a calmer serif heading
- Reworked the search field, focus state, empty state, and result rows for clearer visual hierarchy
- Added phone-specific spacing and type scaling without changing search behavior

## Version 0.37.0 - Scenic Mastery Realms

### Changed

- Rebuilt the flat mastery-stage list as an illustrated, scrollable Jade Village realm
- Added ten distinct cultural landmarks including the Village Gate, Moon Bridge, Tea House, Bamboo Walk, Cloud Pagoda, and Dragon Gate
- Added a realm story banner, live completion ring, rewards waiting, current quest explanation, and final gate milestone
- Gave completed, current, and upcoming stages visibly different materials, lighting, rewards, and status language
- Added a floating Lóng coach prompt beside the active stage
- Added a river route, drifting clouds, bamboo, lantern movement, reward seals, and responsive phone-specific composition
- Preserved every existing unit action, mixed HSK 1 activity, chapter selector, completion rule, and HSK 1–6 curriculum

## Version 0.36.0 - Complete Jade Village Product System

### Added

- Added a cinematic first-run Welcome scene with Lóng and a direct journey start
- Added a route-first Learning Path scene with visible quest nodes and photo-learning entry
- Added a focused Daily Mission screen with rewards, four task signals, and a recommended action
- Added an evidence-led Insights overview for improvement, attention, and the next plan
- Added a separate Scholar Profile destination with readiness, preferences, six-skill map, personalization, assessment, and Scan entry
- Added original production artwork for Scholar Profile and focused lesson moments

### Changed

- Rebuilt the promised Concept 1 screens as distinct product destinations rather than restyling the old cards
- Changed primary navigation to Journey, Path, Mission, Insights, and Profile
- Kept Scan/OCR accessible from Path and Profile without using a crowded primary tab
- Restyled Assessment, path reveal, Foundations, quizzes, and conversations in one illustrated parchment system
- Added coordinated screen-entry, companion-float, world-breathing, and route-pulse motion with reduced-motion fallbacks
- Updated cache-busting and package metadata to version 0.36.0

### Preserved

- HSK 1–6 curriculum, Mandarin Foundations, grammar correction, conversations, OCR, Study Brain, review history, SQLite progress, and all Express APIs
- Existing learner progress, personalization, and anonymous backend history

## Version 0.35.1 - Immersive Jade Village Remake

### Changed

- Rebuilt Journey as one full-height mobile learning scene rather than a stack of unrelated cards
- Added original Jade Village and dragon artwork with compressed runtime assets
- Integrated the daily mission, reward, weakest skill, and next unlock into one parchment quest
- Simplified the primary labels to Journey, Path, Mission, Scan, and Profile
- Added a deterministic HSK readiness assessment and six-skill Scholar Profile
- Added device-local evidence analytics, consistency signals, and lightweight companion reactions
- Restyled Learn, Practice, Scan, Profile, focused lessons, and quiz typography in the same visual system
- Added reduced-motion handling, responsive QA corrections, a favicon, and cache-busting version updates

### Preserved

- All HSK 1–6 vocabulary, units, grammar exercises, conversations, foundations, review scheduling, progress, and backend routes
- Existing browser-local learner progress and anonymous SQLite practice summaries
- Offline OCR and Study Brain behavior

### Performance

- Runtime artwork uses three compressed JPEGs totaling about 1.2 MB
- Removed the two unused generated PNG source copies, reducing the project by about 4.6 MB

## Version 0.34.0 - Bright Jade Village Redesign

### Changed

- Replaced the dark Journey dashboard palette with a visibly different ivory-and-jade learning world
- Brightened the dragon artwork and made the guide message feel like a friendly companion card
- Reworked rank and XP into a soft green status strip with a warm rank emblem
- Turned the current mission into a light game card with a raised jade primary button
- Gave review and speaking distinct gold and coral practice surfaces
- Made the long-term route the contrasting dark-green adventure-map section
- Changed bottom navigation to a light floating control with a strong jade active state
- Added subtle cloud-like background decoration without introducing new image dependencies

### Preserved

- The focused Journey hierarchy introduced in version 0.33
- Foundation lesson mode, roadmap toggle, sticky lesson controls, and learner personalization
- All HSK content, progress, APIs, and backend behavior

## Version 0.33.0 - Focused Mobile Learning Experience

### Changed

- Reduced Journey from a stacked dashboard to one primary mission and two optional practice choices
- Made the Journey primary action follow the learner's selected skill focus
- Compressed the guide, rank, XP, artwork, and course progress into a clearer mobile hierarchy
- Reworked optional review and speaking into compact, visually distinct actions
- Hid duplicated momentum statistics from Journey while preserving their existing data and Profile use
- Turned Mandarin Foundations into a distraction-free lesson mode
- Added a compact lesson header with Journey exit, active stage, lesson name, and roadmap toggle
- Added a sticky lesson action bar so the next learning step remains reachable on a phone
- Made the full four-lesson roadmap available on demand instead of forcing it above every lesson

### Preserved

- Existing HSK 1-6 curriculum, APIs, learner progress, review schedules, and personalization data
- Foundation lesson content, completion gates, XP, sequential unlocking, and HSK 1 handoff
- Practice, Scan, Profile, and backend behavior

### Verified

- JavaScript syntax for the browser and Express server
- The complete 5,000-word, grammar, conversation, and Foundations content audit
- Journey and Foundations at a 390 x 844 viewport with no horizontal overflow
- Personalized HSK 3 Journey rendering
- Beginner setup, focused Foundation opening, roadmap toggle, and Journey exit
- Browser console remained free of errors and warnings

## Version 0.32.0 - Complete Beginner Lesson System

### Added

- A reusable six-stage lesson player: Understand, Vocabulary, Pattern, Dialogue, Practice, and Produce
- Four complete Mandarin Foundations lessons covering tones, names, quantities, and first sentence patterns
- Seventeen HSK 1 vocabulary connections taught inside examples, dialogues, and speaking frames
- Eight checked activities with immediate correction and explanation
- Speaking-production missions with model audio, reusable frames, and honest learner self-checks
- Sequential lesson unlocking, visible completion states, and a responsive stage tracker
- `GET /api/foundations` and `GET /api/foundations/:lessonId`
- Foundation curriculum validation in the repeatable content audit

### Changed

- Replaced the static beginner Foundations preview with a complete interactive learning path
- Made the Journey dashboard show the actual next foundation lesson and real `0/4`–`4/4` progress
- Added completed foundation words to the existing spaced-review queue
- Added 40 XP for each first-time foundation lesson completion
- Opened the full HSK 1 Journey automatically after all four foundation lessons are complete
- Updated mobile layouts for the lesson roadmap, learning stages, dialogue, practice, and production

### Verified

- Foundation API, lesson lookup, and public application responses
- Beginner onboarding through first-lesson completion
- Incorrect and correct answer feedback
- Speaking-stage completion gates
- Lesson 2 unlocking and device-local progress persistence
- A 390 × 844 responsive layout with no horizontal overflow
- Browser console remained free of errors during the complete flow

### Quality boundary

- Browser speech synthesis remains the temporary audio source; native-speaker recordings and expert curriculum review are still required before claiming commercial-grade pronunciation quality

## Version 0.31.0 - Privacy and Data Control

### Added

- `DELETE /api/results` for learner-scoped deletion of SQLite quiz history
- A confirmed Delete saved practice history action in Profile
- A unified Privacy & Data section that separates device progress from server history
- A learner-facing privacy notice covering browser storage, SQLite records, Scan processing, retention, security, and deletion
- Privacy links from Profile and the public page-not-found screen

### Changed

- Renamed the device reset action to make clear that it resets only the selected HSK level
- Refreshed the backend practice summary immediately after successful deletion
- Clarified that Profile summaries belong to the current browser's anonymous learner ID

### Preserved

- Deleting server history does not erase browser-local course progress
- Deleting one learner's rows does not affect any other anonymous learner
- Photographs and source text remain outside SQLite and are not intentionally saved to server disk

## Version 0.30.0 - Public Beta Safety

### Added

- Dependency-free, learner-aware rate limits for result saving, study-material analysis, and photo OCR
- Content Security Policy, clickjacking protection, content-type protection, referrer protection, and production HTTPS enforcement
- Consistent JSON responses for malformed JSON, oversized bodies, unknown API routes, and unexpected API failures
- A branded page-not-found screen for unknown public URLs
- Environment controls for rate limits and trusted hosting proxies

### Changed

- Removed the default Express `X-Powered-By` response header
- Added the anonymous learner ID to Study Brain analysis and OCR requests
- Marked API responses as `no-store`

### Boundaries

- Rate-limit counters are stored in the running Node process and reset when it restarts
- Multi-server hosting will eventually require a shared rate-limit store
- HTTPS certificates and domain configuration remain the responsibility of the selected hosting service

## Version 0.29.0 - Anonymous Learner Isolation

### Added

- A random anonymous learner ID generated once per browser profile
- The `X-Learner-Id` header on result-saving and progress-summary requests
- A `learner_id` column and indexed learner lookup in the SQLite results table
- Automatic migration for existing SQLite files without deleting legacy rows

### Changed

- Quiz history, recent sessions, level totals, mode totals, and accuracy summaries are now filtered to the requesting learner
- Result and progress endpoints reject missing or malformed learner IDs with HTTP 400
- A different browser profile now receives a separate backend progress history

### Boundaries

- Anonymous IDs are device-based identifiers, not authenticated accounts
- Clearing browser storage creates a new anonymous identity
- Existing pre-0.29 rows remain preserved as unattributed `legacy_local` records

## Version 0.28.0 - Content Reliability Pass

### Corrected

- Rewrote six ambiguous grammar distractors so every affected exercise has one clearly incorrect sentence
- Clarified the feedback for 才/就, 除了……以外, 是……的, 尽管, 宁可……也不, and 越……越
- Replaced 24 dictionary-import artifacts or misleading learner definitions across HSK 5 and HSK 6
- Removed collapsed simplified/traditional self-references such as `variant of 胡同` and `variant of 弥漫`

### Improved

- Reduced long grammar-question typography while preserving large Hanzi prompts for vocabulary practice
- Added A/B/C choice markers and feedback that explicitly separates the sentence to fix, its correction, and the rule
- Labelled HSK 5 and HSK 6 alphabetical groups honestly as numbered Vocabulary Sets

### Added

- `npm run audit:content`, which verifies 5,000 words, 500 units, 36 grammar exercises, and 24 conversation reply sets
- Automated checks for counts, required fields, duplicate identifiers, malformed units, answer-key mismatches, duplicate choices, and collapsed dictionary self-references

## Version 0.27.0 - Adaptive Learner Identity

### Added

- A device-local learner name and four Chinese-inspired profile symbols
- A first-use Jade Path reveal summarizing the learner's level, goal, daily rhythm, skill priority, and preferred context
- Learner identity in the dragon guide, Scholar Status label, and personalized daily quest title

### Restructured

- Extended new-learner onboarding into one continuous flow: goal, starting point, personalization, path reveal, then Journey
- Kept returning learners on the faster path directly into Journey, with setup available through existing customization controls
- Combined profile-based preference memory with an adaptive daily-plan model without requiring accounts or a backend profile

### Preserved

- All HSK 1-6 content, local progress, OCR, SQLite history, APIs, and existing learning activities
- Device-only profile storage with no account, cloud sync, AI call, token cost, or new dependency

## Version 0.26.0 - Jade Ascension Interface

### Redesigned

- Reworked Journey from a soft learning dashboard into a cinematic, high-contrast Jade Ascension status interface
- Made rank, XP, personalized status, daily objectives, and quest priority visually dominant
- Replaced pastel quest cards with stacked dark-jade directives, luminous borders, angular controls, and visible XP rewards
- Restyled the dragon guide, current quest, long-term route, personalization screen, header, and navigation as one coherent system

### Added

- A Jade System Online indicator over the dragon journey artwork
- Daily objective completion progress driven by the existing words, quiz, and grammar activity counters
- Visible +120 XP, +50 XP, and +80 XP reward cues for the three Journey activities
- Subtle system-signal and scan-line animations with reduced-motion protection

### Preserved

- The original jade dragon, Chinese scholar symbols, warm cultural artwork, personalization, HSK 1-6 learning content, APIs, and saved progress
- An original visual identity without copied Arise or Solo Leveling artwork, names, characters, or screen layouts

## Version 0.25.0 - Personalized Scholar System

### Added

- A prominent learner-status window showing scholar rank, level, XP, selected path, daily time, skill focus, explored words, and due reviews
- A device-local personalization screen for 5, 10, or 20-minute plans; balanced, listening, speaking, grammar, or character focus; and five practical interest contexts
- Dynamic quest durations, priority ordering, labels, review size, and dragon guidance based on the saved study profile
- A direct Customize my path action on Journey with an immediately updated plan preview

### Redesigned

- Translated Arise-style rank and daily-quest motivation into an original jade-and-gold Chinese scholar identity
- Highlighted the learner's priority quest while keeping the existing course, review, and conversation actions familiar
- Added responsive status and setup layouts with reduced-motion support

### Preserved

- Offline use, existing HSK content, progress, OCR, APIs, SQLite history, and all previously completed activities
- Device-local personalization with no account, AI call, subscription, or API cost

## Version 0.24.0 - Jade Dragon Companion

### Redesigned

- Replaced the guardian-lion Journey artwork with an original friendly Chinese jade dragon companion
- Shifted the long-term route from a dark system panel to a lighter jade, cream, vermilion, and gold treatment
- Added a personalized companion message between the hero artwork and current quest
- Strengthened the distinction between playful Journey progress and readable learning content

### Added

- Dynamic dragon-guide copy for complete beginners and existing HSK learners
- Gentle hero breathing, floating guide, sparkle, progress-orb, quest-card, icon, and button-shimmer motion
- Decorative cloud-like light particles and jade-dragon cultural motifs
- Reduced-motion protection for every new decorative animation
- A compressed responsive hero asset alongside the full-resolution generated source

### Preserved

- Journey, Practice, Scan, Profile, HSK 1-6 content, personalization, reviews, OCR, APIs, and SQLite history
- The existing learner character, lantern street, bamboo, architecture, and glowing learning path
- An original visual identity without third-party characters, trademarks, or copied Solo Leveling artwork

## Version 0.23.0 - Journey-Led Customer Experience

### Restructured

- Replaced the separate Home and Learn destinations with one Journey-led customer flow
- Made Practice a primary destination instead of hiding the complete Skill Gym inside Learn
- Kept the complete realm map as a focused nested view reached from Journey
- Renamed Progress to Profile so saved mastery and activity feel connected to the learner
- Reframed the daily lesson, review, and speaking actions as one ordered quest line

### Added

- A visible long-term route connecting the current realm, its progress, and the next mastery gate
- Beginner-specific Foundation routing and level-specific HSK realm routing
- Direct Back to Journey actions from the realm map and Practice
- Dynamic realm, gate, and progress labels for beginner and existing-learner paths

### Preserved

- Every HSK 1-6 curriculum, practice mode, Scan lesson, OCR feature, saved progress, API, and SQLite record
- Existing onboarding choices for learners starting from zero and learners choosing a known HSK level
- The original Jade Journey identity without using third-party characters, names, or artwork

## Version 0.22.0 - Photo to Mini-Lesson

### Rebuilt

- Replaced the vocabulary-first Scan result with five distinct stages: Choose, Check, Understand, Practise, and Save
- Turned local OCR output into a structured lesson rather than only a detected-word list
- Reworked the knowledge map to connect topic, source sentences, grammar patterns, and HSK vocabulary

### Added

- Offline topic detection, traditional HSK difficulty estimation, vocabulary coverage, and generated learning goals
- Sentence-by-sentence reading with longest-matched word groups, pinyin, meanings, word audio, and sentence audio
- Cautious offline sentence-structure sketches for subject, time, place, action, and object/detail
- Deterministic grammar detection for cause/result, 是…的, 把, 比, 了, progressive actions, 吗 questions, and negation
- Meaning, fill-the-gap, sentence-order, grammar, and production activities generated from the checked source
- A device-local study library retaining the 20 newest materials
- Review-plan saving that adds current-level source words to the existing spaced-repetition queue
- Clear disclosure where natural translation or unfamiliar grammar would require the future optional AI layer

### Preserved

- Local Tesseract OCR, editable extracted text, 5,000-word HSK matching, and focused word quizzes
- No AI key, external API, account, upload storage, database migration, or new dependency
- All HSK 1-6 learning paths, progress, practice, SQLite history, and existing Express endpoints

## Version 0.21.0 - Culture-rich Word Quest

### Added

- A reusable four-stage Listen, Understand, Use, and Check rhythm for guided HSK 1 Word Quests
- Study again and I remembered confidence choices tied to the existing spaced-repetition schedule
- A contextual culture note for HSK 1 Unit 1 explaining common Chinese family-name order
- A final reward gate after all ten words in a quest have been explored
- Selected-state feedback that prevents one confidence choice from being counted twice in the same quest

### Redesigned

- Introduced restrained seal, lattice, warm paper, jade, vermilion, and gold lesson details
- Made lesson progress easier to understand with four labelled stage markers
- Reworked the reveal state so pronunciation, meaning, example usage, cultural context, and memory rating form one sequence
- Renamed the final transition to Enter the checkpoint gate to reinforce the learning journey

### Preserved

- Existing word audio, example-sentence audio, vocabulary data, checkpoints, progress, XP, and review behavior
- Every non-guided unit, HSK 1-6 curriculum, Practice mode, Scan tool, API, and SQLite feature
- The local-only architecture with no AI, account, subscription, or external service requirement

## Version 0.20.0 - Jade Journey

### Redesigned

- Introduced an original Jade Journey visual identity built around curiosity, progress, and a friendly jade guardian companion
- Rebuilt the mobile Home hierarchy so today's one best action appears before three numbered supporting missions
- Reframed Learn as a visual learning world with the current mastery rank, XP, course progress, and next unit grouped together
- Replaced the plain top bar with a compact sticky brand lockup and clearer level control
- Strengthened the four-destination bottom navigation with a high-contrast active state

### Added

- An original responsive hero illustration shared by Home and Learn
- Mission-specific jade, gold, and coral card treatments for lesson, review, and speaking actions
- A visible course-progress orb and short journey labels that make progression easier to understand at a glance
- Mobile visual regression checks covering overflow, navigation, image loading, and console diagnostics

### Preserved

- All HSK 1-6 curricula, Mandarin Foundations, practice modes, Scan workflow, Progress screen, and browser progress
- All Express APIs, SQLite quiz history, local OCR, and offline study-map behavior
- The existing plain HTML, CSS, browser JavaScript, Node.js, and Express architecture

## Version 0.19.0 - Find What You Need

### Simplified

- Reduced primary navigation from five destinations to four: Home, Learn, Scan, and Progress
- Moved the six-mode Skill Gym into Learn as the Practice Library
- Replaced the overloaded Brain screen with a three-step Choose, Check, and Study flow
- Shows only the current Scan task instead of photo controls, text editing, and results together
- Replaced technical interface language such as OCR, concept map, and detected concepts with learner-facing wording

### Added

- A direct Open Practice Library action on the learning path
- A Learning path return action inside the Practice Library
- Photo or text source choices at the beginning of Scan
- Edit text and Start new material actions after a lesson is created
- Visible step progress with completed and current states

### Preserved

- Every vocabulary, listening, grammar, conversation, HSK test, and review mode
- Local photo recognition, editable extracted text, HSK matching, and detected-word practice
- Existing curricula, browser progress, SQLite quiz history, privacy boundaries, and API behavior

## Version 0.18.0 - Local Photo to Lesson

### Added

- A mobile camera and image-picker entry point inside Study Brain
- A contained image preview with filename, size, replacement, and removal controls
- An editable OCR review step before HSK analysis
- `POST /api/brain/ocr` for local JPEG, PNG, and WebP recognition
- `ocr.js`, with one queued Tesseract worker and bundled Simplified Chinese language data
- Client-side photo resizing to a maximum 2,000-pixel edge before local upload
- OCR confidence, no-Chinese, invalid-image, oversized-image, and retry feedback

### Improved

- Study Brain now supports both photo and pasted-text sources
- The photo workflow is mobile-first and keeps the existing map and quiz flow unchanged
- Large JSON bodies are allowed only up to the size needed for a validated 6 MB prepared image

### Preserved

- Photos are processed in memory and are not saved to SQLite or disk
- No external AI, cloud OCR, API key, `.env`, account, subscription, or payment flow
- Learners review and correct OCR text before choosing to build a study map
- All existing curricula, progress, grammar, conversation, and practice behavior

## Version 0.17.0 - Offline Personal Chinese Brain

### Added

- A fifth primary navigation area named Brain
- A local paste-to-study-map workflow for Chinese notes, textbooks, and homework text
- `POST /api/brain/analyze` with a 5,000-character input limit
- `brain.js`, a deterministic matcher covering all 5,000 traditional HSK words
- Longest-word matching so multi-character words take priority over nested single characters
- HSK-level concept branches, occurrence counts, source-sentence connections, and unmatched-character reporting
- Mandarin audio controls for detected concepts
- Focused quizzes built from detected words at the currently selected HSK level

### Improved

- Study Brain practice returns to the existing map after exiting a session
- Switching HSK levels reuses the map while selecting the relevant practice concepts
- The bottom navigation now supports Today, Course, Practice, Brain, and Progress

### Preserved

- All pasted text remains in memory for the current page and is not stored in SQLite
- No internet service, external AI, API key, `.env`, upload handling, or new dependency
- All existing curricula, learning routes, progress, Skill Gym activities, and backend history

## Version 0.16.0 - Two Starting Paths

### Added

- A second onboarding decision for complete beginners and learners with existing Chinese knowledge
- A dedicated four-module Mandarin Foundations route before the full HSK 1 path
- An introductory tone lesson with four audio controls and three first-use phrases
- An HSK 1-6 starting-level setup for existing learners
- Persistent learner-route and starting-level preferences
- A **Change starting point** action that preserves all existing progress

### Improved

- The beginner Today screen now prioritises pronunciation, tones, and first phrases
- The Course navigation opens Foundations for beginners and the HSK path for existing learners
- Complete beginners remain anchored to HSK 1 until they intentionally change their starting route

### Preserved

- All existing HSK progress, Skill Gym activities, curricula, APIs, and SQLite history
- No AI, formal placement claim, accounts, authentication, schema changes, or new dependencies

## Version 0.15.0 - Focused Skill Gym

### Added

- Six clearly separated practice areas: Vocabulary, Listening, Grammar, Conversation, HSK Test, and Mistake Review
- A direct audio-first Listening activity for any selected vocabulary scope
- Level-aware Skill Gym labels and a concise three-step practice loop
- One combined personal-review area for vocabulary and grammar mistakes

### Improved

- Practice choices are now organized by learning purpose instead of displayed as unrelated feature panels
- Existing conversation, grammar, testing, and review engines now share one consistent card system
- The Practice screen has clearer hierarchy on mobile and a two-column layout on larger screens

### Preserved

- Existing progress, question generation, curricula, conversations, grammar exercises, and backend APIs
- No AI integration, accounts, authentication, database-schema changes, or new dependencies

## Version 0.14.0 - Goal-Driven Today

### Added

- A first-visit choice between Everyday Chinese, HSK preparation, and a balanced path
- A persistent goal preference that can be changed without affecting learning progress
- A Today dashboard with real next-unit, memory-review, and conversation actions
- A real progress snapshot showing completed units, explored words, and words due
- Four primary navigation areas: Today, Course, Practice, and Progress

### Improved

- The application now opens with a focused daily plan instead of a large feature list
- Primary Today actions adapt to the learner's selected purpose

### Preserved

- All HSK 1-6 curricula, existing progress, quizzes, grammar, conversations, and APIs
- No external AI, accounts, authentication, or database-schema changes

## Version 0.13.0 - Conversation Studio

### Added

- One original four-turn scripted conversation for each level from HSK 1 through HSK 6
- Meet-a-classmate, weekend outing, restaurant, workplace, remote-work, and urban-renewal scenarios
- Three guided reply choices, immediate correction, pinyin, translation, and teaching feedback per turn
- Mandarin audio for both partner prompts and recommended replies
- A growing dialogue transcript, natural-reply score, completion screen, and replay flow
- `GET /api/conversations/:level` backed by `data/conversations.json`

### Improved

- Practice now includes meaningful sentence use alongside vocabulary, tests, and grammar repair
- Conversation difficulty and subject matter change automatically with the selected HSK level

### Preserved

- Conversation Studio is deterministic and requires no AI key, subscription, or tokens
- Conversation attempts do not alter quiz history, mastery progress, or the SQLite schema

## Version 0.12.0 - Contextual Example Sentences

### Added

- Curated Chinese example sentences for all ten HSK 1 Unit 1 words
- Tone-marked sentence pinyin and concise English translations
- A sentence-audio control inside each revealed example card

### Improved

- Guided Word Quest cards now teach the first vocabulary set in useful context
- Example content is stored with the curriculum data and delivered by the existing API

### Preserved

- All other HSK units remain unchanged while this first lesson is evaluated
- Existing word audio, reveal behavior, navigation, progress, quizzes, and backend storage

## Version 0.11.0 - Guided Word Quest

### Added

- A one-word-at-a-time teaching flow for every HSK 1 Realm 1 vocabulary unit
- Listen-first cards with hidden pinyin and English meanings
- Reveal, previous, next, audio replay, and ten-word progress controls
- A checkpoint transition after the final word
- An optional complete word list below the guided lesson

### Improved

- Guided units now record words individually when their answers are revealed
- Opening a guided unit no longer marks all ten words explored immediately
- Word Quest progress now represents actual interaction with each vocabulary card

### Preserved

- The original word-list interface for HSK 1 Realm 2 and all HSK 2–6 units
- Existing unit practice, mastery thresholds, review scheduling, and backend behavior

## Version 0.10.0 - First Mixed Learning Journey

### Added

- A mixed-activity prototype in HSK 1, Realm 1
- Word Quest, Listening Gate, Recall Challenge, Meaning Sprint, Grammar Repair, Memory Camp, and Realm Trial nodes
- Audio-first Mandarin questions with a replay button
- A twenty-question Realm Trial drawn from all 100 words in the first realm
- Secondary vocabulary links so every special activity still provides access to its ten-word unit
- Journey-aware exit and result actions that return learners to the realm path

### Preserved

- Standard vocabulary nodes in HSK 1 Realm 2 and every HSK 2–6 realm
- Existing vocabulary, quiz, grammar, review, progress, SQLite, and API behavior

## Version 0.9.0 - Mandarin Ascension Interface

### Added

- An original jade-realm visual identity for the Learn screen
- A decorative Mandarin ascension seal and richer course hero
- Named realms with ten units shown at a time
- Previous and next realm controls for long HSK paths
- A return-to-current-quest shortcut when browsing another realm
- Circular character nodes with distinct completed, current, and available states
- Per-realm mastery totals and completion rings

### Improved

- HSK 5 now presents 13 manageable realms instead of 130 cards in one continuous list
- HSK 6 now presents 25 manageable realms instead of 250 cards in one continuous list
- Daily missions, memory review, and responsive presentation have stronger visual hierarchy

### Preserved

- All HSK 1–6 curriculum data, lesson behavior, quiz modes, grammar review, browser progress, and backend APIs

## Version 0.8.0 - Memory Engine and Stage Checkpoints

### Added

- A persistent Due Today spaced-repetition queue for every HSK level
- Per-word memory stages, next-review dates, correct streaks, and lapse counts
- Increasing correct-answer intervals of 1, 3, 7, and 21 days
- Same-day rescheduling after an incorrect answer
- Due sessions limited to genuinely scheduled words
- Per-unit best scores and visible completion requirements
- Automatic stage mastery after all ten words are explored and unit practice reaches 80%
- Backward-compatible migration of previously explored words into the review queue

### Preserved

- Existing completed stages and all earlier browser progress
- Manual ability to mark an already mastered stage incomplete
- Separate progress, review scheduling, and mastery data for HSK 1 through HSK 6

## Version 0.7.0 - Mandarin Mastery Path

### Added

- An original winding path for all HSK units, grouped into ten-stage chapters
- Completed, current, and upcoming visual states without locking curriculum access
- Mastery XP derived from explored words, correct answers, sessions, and units
- Six original progression ranks from Initiate through Luminary
- Three daily missions with persistent 50-XP completion bonuses
- Local-date mission resets while previously earned bonus XP remains

### Design direction

- Uses familiar map-game and progression-RPG motivation patterns
- Uses original names, visual language, components, and reward rules
- Does not reproduce third-party artwork, branding, characters, or screen layouts

## Version 0.6.1 - Persistent Grammar Review

### Added

- A level-specific browser review list for missed grammar exercises
- A **Review grammar mistakes** action on the Sentence Lab card
- Repeated-mistake prioritization using each exercise's stable ID
- Gradual removal from review after correct answers
- Backward-compatible progress loading for existing browser records

## Version 0.6.0 - HSK 5, HSK 6, and Grammar Fix

### Added

- Traditional HSK 5 additional vocabulary: positions 1201–2500
- Traditional HSK 6 additional vocabulary: positions 2501–5000
- 130 ten-word HSK 5 units and 250 ten-word HSK 6 units
- HSK 5 and HSK 6 options across Learn, Practice, Test Mode, and Progress
- Curriculum, unit, and word-search APIs for both new levels
- A curated Sentence Lab with 36 grammar-mistake exercises across three bands
- `GET /api/grammar?level=hsk1` through `level=hsk6`
- Immediate corrected sentences, short rule explanations, and final mistake review
- SQLite result support and summary rows for HSK 5, HSK 6, and grammar sessions

### Preserved

- Existing HSK 1–4 vocabulary and behavior
- Browser-local level progress and SQLite session history
- Deterministic operation with no AI service, API key, or `.env` requirement

## Version 0.5.0 - HSK 4 Learning Path

### Added

- Official traditional HSK 4 additional vocabulary set: entries 601–1200
- Sixty HSK 4 units containing ten words each
- Tone-marked pinyin, concise English meanings, and stable HSK 4 word IDs
- HSK 4 option across Learn, Practice, Test Mode, and Progress
- Separate browser-local HSK 4 learning progress
- `GET /api/hsk4`
- `GET /api/hsk4/units`
- `GET /api/hsk4/units/:unitId`
- `GET /api/hsk4/words` with optional Chinese, pinyin, or English search
- SQLite acceptance of HSK 4 practice and mixed-test results

### Preserved

- Existing HSK 1–3 curricula, progress, practice, and test behavior
- Existing SQLite schema and beginner-friendly frontend/backend architecture
- No accounts, cloud synchronization, AI, or external API keys

## Unreleased - HSK Practice Test Mode

### Added

- Separate 40-question test experience for every available HSK level
- Balanced mix of meaning, hanzi, and pinyin question directions
- Hidden score and withheld answer coaching during the test
- End-of-test review listing each mistake, chosen answer, and correct answer
- Mixed-test results in the existing SQLite progress history

### Preserved

- Existing 10-question practice sessions with immediate feedback
- Existing unit lessons, mistake practice, HSK 1-3 curricula, and progress data
- Plain HTML, CSS, JavaScript, Node.js, Express, and SQLite architecture
- No accounts, cloud services, AI, or external API keys

## Version 0.4.1 - Progress Summary Screen

### Added

- Backend practice summary inside the existing Progress screen
- Overall session, question, accuracy, and best-session statistics
- HSK-level and question-type comparisons
- Five most recent saved practice sessions
- Loading, empty-history, backend-unavailable, and manual-refresh states

### Preserved

- Existing browser-local unit coverage and difficult-word progress
- Existing SQLite schema and API endpoints
- Existing HSK 1-3 learning and practice behavior

## Version 0.4.0 — SQLite Progress Summary

### Added

- Local SQLite storage using Node's built-in `node:sqlite` module
- `database.js` as the single database-access layer
- Persistent `quiz_results` table for completed practice sessions
- `POST /api/results` with validation for level, score, total, mode, and scope
- `GET /api/results` with a bounded optional result limit
- `GET /api/progress/summary` with overall, level, mode, and recent-session data
- Automatic non-blocking result submission when a browser quiz finishes
- Database syntax, validation, history, summary, and restart-persistence tests

### Changed

- Raised the minimum Node.js version to 22.5 because SQLite is provided by Node
- Updated the package version to 0.4.0

### Preserved

- Existing HSK 1–3 curriculum, learning, practice, and browser-local progress
- Existing health and curriculum APIs
- No accounts, authentication, cloud synchronization, or external AI

## Unreleased — HSK 2 and HSK 3 Learning Paths

### Added

- Official traditional HSK 2 additional vocabulary set of 150 words
- Fifteen HSK 2 units containing ten words each
- `GET /api/hsk2`
- `GET /api/hsk2/units`
- `GET /api/hsk2/units/:unitId`
- `GET /api/hsk2/words` with optional search
- HSK 1 and HSK 2 level selector in the browser application
- Separate browser-local progress storage for each HSK level
- Official traditional HSK 3 additional vocabulary set of 300 words
- Thirty HSK 3 units containing ten words each
- `GET /api/hsk3`
- `GET /api/hsk3/units`
- `GET /api/hsk3/units/:unitId`
- `GET /api/hsk3/words` with optional search
- HSK 3 option in the existing level selector

### Changed

- Made course headings, word counts, search messages, practice scopes, and
  progress labels update when the selected level changes

### Preserved

- Existing HSK 1 curriculum, API, learning path, quizzes, and saved progress
- Plain HTML, CSS, JavaScript, Node.js, and Express architecture

### Not added

- Database, accounts, authentication, cloud synchronization, or external AI

## Version 0.3.0 — Complete HSK 1 Package

### Added

- Official traditional HSK 1 set of 150 words
- Fifteen original thematic units containing ten words each
- Stable word IDs and official vocabulary-list positions
- Tone-marked pinyin and English meanings
- Learn, Practice, and Progress navigation
- Complete learning-path dashboard
- Searchable word bank
- Unit vocabulary views
- Device Mandarin pronunciation through browser speech synthesis
- Chinese-to-English practice
- English-to-Chinese practice
- Chinese-to-pinyin practice
- Unit and complete-course practice scopes
- Ten-question generated sessions
- Focused mistake-review sessions
- Browser-local completed-unit tracking
- Browser-local explored-word tracking
- Accuracy, best-session, and difficult-word statistics
- Confirmed local progress reset
- `GET /api/hsk1`
- `GET /api/hsk1/units`
- `GET /api/hsk1/units/:unitId`
- `GET /api/hsk1/words` with optional search
- Curriculum integrity and expanded regression documentation

### Changed

- Replaced the five-question HSK 1/2 quiz interface with a complete HSK 1
  learning package
- Moved curriculum content out of browser logic and into `data/hsk1.json`
- Updated project metadata to Version 0.3.0
- Rebuilt the visual system as an original mobile-first product

### Preserved

- Node.js and Express backend foundation
- Static serving from `public/`
- `express.json()`
- `process.env.PORT` with port 3000 fallback
- `GET /api/health`
- `npm start` and `npm run dev`
- Plain HTML, CSS, and JavaScript architecture

### Not added

- Accounts or authentication
- Database or cloud synchronization
- External AI
- Uploaded files
- Copied reference-app artwork, audio, branding, or code

## Version 0.2.0 — Backend Foundation

### Added

- Minimal Node.js project configuration
- Express server entry point
- Static serving for `public/`
- JSON request parsing
- Health endpoint
- Default and environment port support
- Start and development npm scripts

### Changed

- Moved browser files into `public/`

## Version 0.1.0 — Initial Stable Quiz

### Added

- HSK 1 and HSK 2 five-question vocabulary quizzes
- Dynamic answer rendering
- Scoring, feedback, mistake review, and restart
- Responsive and keyboard-accessible interface
