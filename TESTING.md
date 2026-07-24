# Chinese From Zero — HSK 1–6 and Grammar Testing

Run tests from:

```text
C:\Users\griff\OneDrive\Desktop\mandarin-quiz-v0\mandarin-quiz-v0 - Copy
```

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
