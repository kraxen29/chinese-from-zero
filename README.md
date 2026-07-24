# Chinese From Zero — HSK 1–6 Package

Chinese From Zero is a mobile-first learning and practice application for the
traditional six-level HSK system. It covers the 150 HSK 1 words, the 150
additional HSK 2 words, 300 additional HSK 3 words, 600 additional HSK 4
words, 1,300 additional HSK 5 words, and 2,500 additional HSK 6 words. The
complete traditional six-level path contains 5,000 cumulative words.

The app is intentionally built with plain HTML, CSS, browser JavaScript,
Node.js, and Express so each layer remains understandable.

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
https://www.chinesetest.cn/userfiles/file/cihui.pdf
https://github.com/clem109/hsk-vocabulary
```

The official list determines which words are included. The thematic unit
grouping, interface, descriptions, and English learning experience are original
to Chinese From Zero.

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
│   ├── conversations.json
│   ├── foundations.json
│   ├── grammar.json
│   └── progress.db
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── brain.js
├── database.js
├── ocr.js
├── server.js
├── package.json
├── package-lock.json
├── README.md
├── TESTING.md
└── CHANGELOG.md
```

### `data/hsk1.json` through `data/hsk6.json`

The curriculum sources. They separate educational content from interface code.
Every word has a stable ID, official-list position, Chinese characters, pinyin,
and an English meaning. HSK 1 Unit 1 also contains the first data-driven example
sentence prototype, with sentence characters, pinyin, and a translation.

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

Do not create `PORT`; Render provides it. No AI key is required for the current
application. Keep any future secret in Render environment variables, never in
`public/`, `render.yaml`, or a committed `.env` file.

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

## Current boundaries

- No accounts
- No cloud synchronization
- No cloud file uploads or stored photos
- No external AI
- No copied HelloChinese artwork, audio, branding, or layouts
- No guaranteed recorded audio assets

Pronunciation uses the device's installed Mandarin speech voice. Voice quality
and availability can vary by operating system and browser.

## Next educational improvements

The next curriculum milestone is to apply the complete six-stage lesson schema
to HSK 1 Units 8–15, add professionally reviewed native-speaker audio for the
completed lessons, and test seven-day recall with real beginners. A later
milestone can expand the same editorial standard through HSK 2–6 and add
optional AI feedback only for open-ended production.
