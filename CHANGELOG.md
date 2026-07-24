# Changelog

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
