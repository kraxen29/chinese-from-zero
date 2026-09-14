"use strict";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .catch(function (error) {
        console.warn("Offline app shell could not be enabled.", error);
      });
  });
}

const MAIN_VIEWS = [
  "today-view",
  "foundations-view",
  "learn-view",
  "practice-view",
  "brain-view",
  "progress-view",
  "profile-view"
];
const LEARNING_GOAL_STORAGE_KEY = "chinese-from-zero-learning-goal-v1";
const LEARNER_PATH_STORAGE_KEY = "chinese-from-zero-learner-path-v1";
const STARTING_LEVEL_STORAGE_KEY = "chinese-from-zero-starting-level-v1";
const STUDY_LIBRARY_STORAGE_KEY = "chinese-from-zero-study-library-v1";
const PERSONALIZATION_STORAGE_KEY = "chinese-from-zero-personalization-v1";
const SCHOLAR_PROFILE_STORAGE_KEY = "chinese-from-zero-scholar-profile-v1";
const ONBOARDING_STORAGE_KEY = "chinese-from-zero-onboarding-v1";
const SESSION_MODE_STORAGE_KEY = "chinese-from-zero-session-mode-v1";
const WORLD_GATEWAY_SESSION_KEY = "chinese-from-zero-world-gateway-v1";
const VARIETY_HISTORY_STORAGE_KEY = "chinese-from-zero-variety-history-v1";
const ANONYMOUS_LEARNER_ID_STORAGE_KEY =
  "chinese-from-zero-anonymous-learner-id-v1";
const anonymousLearnerId = getOrCreateAnonymousLearnerId();
const PERSONALIZATION_DEFAULTS = {
  displayName: "Scholar",
  avatar: "dragon",
  learningGoal: "both",
  targetLevel: "hsk1",
  examDate: "",
  dailyMinutes: 10,
  focusSkill: "balanced",
  interest: "daily-life",
  activityPreference: "varied",
  supportMode: "adaptive"
};
const PERSONALIZATION_LABELS = {
  avatar: {
    dragon: { label: "Jade Dragon", symbol: "龙" },
    bamboo: { label: "Bamboo", symbol: "竹" },
    lantern: { label: "Lantern", symbol: "灯" },
    ink: { label: "Inkstone", symbol: "墨" }
  },
  focusSkill: {
    balanced: "Balanced",
    listening: "Listening",
    speaking: "Speaking",
    grammar: "Grammar",
    characters: "Characters"
  },
  learningGoal: {
    everyday: "Everyday Chinese",
    hsk: "HSK preparation",
    both: "Chinese + HSK"
  },
  interest: {
    "daily-life": "Daily life",
    travel: "Travel",
    food: "Food",
    culture: "Culture",
    work: "Work"
  },
  activityPreference: {
    guided: "Guided learning",
    immersive: "Real-world immersion",
    exam: "Challenge and exam practice",
    varied: "Balanced variety"
  },
  supportMode: {
    guided: "Guided support",
    adaptive: "Smart hints",
    independent: "Chinese first"
  }
};
const PERSONALIZATION_STEP_CONTENT = [
  {
    kicker: "YOUR SCHOLAR IDENTITY",
    title: "Who is beginning this journey?",
    description:
      "Choose a name and emblem. You can change both later from your Profile.",
    coach: "First, choose the identity that will travel with you."
  },
  {
    kicker: "YOUR DESTINATION",
    title: "What should Chinese unlock for you?",
    description:
      "Your goal changes which activities appear first and how progress is explained.",
    coach: "A clear destination helps me choose the right quests—not simply more quests."
  },
  {
    kicker: "YOUR HSK DESTINATION",
    title: "What level are you moving toward?",
    description:
      "Your target, current course, and placement estimate are different signals. Keeping them separate prevents confusing recommendations.",
    coach:
      "Choose a target if HSK matters to you. An exam date is optional and can be changed later."
  },
  {
    kicker: "YOUR DAILY RHYTHM",
    title: "How much time fits your real life?",
    description:
      "Choose a pace you can repeat. Your mission will be shaped to fit this time.",
    coach: "Consistency beats intensity. Pick the rhythm you can protect every day."
  },
  {
    kicker: "YOUR GROWTH EDGE",
    title: "Which skill should lead your training?",
    description:
      "Choose what matters now. Practice evidence can automatically adjust this later.",
    coach: "I’ll place this skill at the center while keeping your Chinese connected."
  },
  {
    kicker: "YOUR LEARNING STYLE",
    title: "How should practice feel?",
    description:
      "Choose the experience that keeps you engaged. The activity mix can still adapt when your evidence changes.",
    coach:
      "The curriculum stays connected, but the way you meet it can change from explanations to immersion or challenge."
  },
  {
    kicker: "YOUR HELP LEVEL",
    title: "How much support should stay visible?",
    description:
      "Choose whether pinyin, translations, and explanations should lead, appear as hints, or stay behind Chinese-first prompts.",
    coach:
      "This changes the amount of help—not the learning goal or the quality of your Chinese."
  },
  {
    kicker: "YOUR LEARNING WORLD",
    title: "Where should your Chinese come alive?",
    description:
      "Choose the situations that make practice feel personally useful and memorable.",
    coach: "Your calibration is ready. Review the route, then choose whether to take the placement check."
  }
];
const SCHOLAR_RANKS = [
  { name: "Initiate", emblem: "初", minimum: 0 },
  { name: "Wayfinder", emblem: "行", minimum: 250 },
  { name: "Scholar", emblem: "学", minimum: 800 },
  { name: "Strategist", emblem: "策", minimum: 1800 },
  { name: "Sage", emblem: "智", minimum: 3500 },
  { name: "Luminary", emblem: "光", minimum: 7000 }
];
const MAX_BRAIN_PHOTO_BYTES = 12 * 1024 * 1024;
const MAX_BRAIN_PHOTO_EDGE = 2000;
const SUPPORTED_BRAIN_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PATH_CHAPTER_SIZE = 5;
const SESSION_HISTORY_LIMIT = 30;
const RECENT_VOCABULARY_SESSION_LIMIT = 2;
const LEARNING_SKILLS = [
  "vocabulary",
  "listening",
  "reading",
  "grammar",
  "hanzi",
  "production"
];
const LEARNING_GOALS = {
  everyday: {
    label: "EVERYDAY CHINESE",
    title: "Your next real conversation starts here",
    description:
      "Learn one useful situation, hear natural Mandarin, and answer with confidence.",
    primaryAction: "Start today’s mission"
  },
  hsk: {
    label: "HSK PREPARATION",
    title: "One mission closer to your HSK goal",
    description:
      "Move through a focused lesson, strengthen due words, and see the path open.",
    primaryAction: "Continue the journey"
  },
  both: {
    label: "CHINESE + HSK",
    title: "Your next Mandarin adventure is ready",
    description:
      "Learn something useful, remember it, then use it in a real situation.",
    primaryAction: "Start today’s mission"
  }
};
const LEVELS = {
  hsk1: {
    label: "HSK 1",
    number: "1",
    endpoint: "/api/hsk1",
    storageKey: "chinese-from-zero-hsk1-progress-v1",
    heroTitle: "Build your first 150 words",
    wordCount: 150,
    unitCount: 15
  },
  hsk2: {
    label: "HSK 2",
    number: "2",
    endpoint: "/api/hsk2",
    storageKey: "chinese-from-zero-hsk2-progress-v1",
    heroTitle: "Build your next 150 words",
    wordCount: 150,
    unitCount: 15
  },
  hsk3: {
    label: "HSK 3",
    number: "3",
    endpoint: "/api/hsk3",
    storageKey: "chinese-from-zero-hsk3-progress-v1",
    heroTitle: "Build your next 300 words",
    wordCount: 300,
    unitCount: 30
  },
  hsk4: {
    label: "HSK 4",
    number: "4",
    endpoint: "/api/hsk4",
    storageKey: "chinese-from-zero-hsk4-progress-v1",
    heroTitle: "Build your next 600 words",
    wordCount: 600,
    unitCount: 60
  },
  hsk5: {
    label: "HSK 5",
    number: "5",
    endpoint: "/api/hsk5",
    storageKey: "chinese-from-zero-hsk5-progress-v1",
    heroTitle: "Build your next 1,300 words",
    wordCount: 1300,
    unitCount: 130
  },
  hsk6: {
    label: "HSK 6",
    number: "6",
    endpoint: "/api/hsk6",
    storageKey: "chinese-from-zero-hsk6-progress-v1",
    heroTitle: "Build your next 2,500 words",
    wordCount: 2500,
    unitCount: 250
  }
};

const REALM_NAMES = [
  "First Spark",
  "Market Gate",
  "Tea House",
  "Riverside Walk",
  "Lantern Quarter",
  "Scholar's Hall",
  "Mountain Pass",
  "Jade Pavilion",
  "Silk Road",
  "Storyteller's Court",
  "Compass Garden",
  "Moon Bridge",
  "Bamboo Archive",
  "Cloud Terrace",
  "Phoenix Courtyard",
  "Harbor of Voices",
  "Inkstone Library",
  "Golden Summit",
  "Celestial Workshop",
  "Dragon Gate",
  "Echoing Valley",
  "Imperial Observatory",
  "Vermilion Hall",
  "Starlight Peak",
  "Grand Mastery"
];

const HSK1_REALM_ONE_JOURNEY = [
  { action: "unit", icon: "字", label: "Word Quest", type: "Vocabulary" },
  { action: "listening", icon: "听", label: "Listening Gate", type: "Listening" },
  { action: "recall", icon: "忆", label: "Recall Challenge", type: "Recall" },
  { action: "unit", icon: "字", label: "Word Quest", type: "Vocabulary" },
  { action: "meaning", icon: "义", label: "Meaning Sprint", type: "Meaning" },
  { action: "grammar", icon: "修", label: "Grammar Repair", type: "Grammar" },
  { action: "unit", icon: "字", label: "Word Quest", type: "Vocabulary" },
  { action: "listening", icon: "听", label: "Listening Gate", type: "Listening" },
  { action: "memory", icon: "复", label: "Memory Camp", type: "Review" },
  { action: "trial", icon: "试", label: "Realm Trial", type: "Checkpoint" }
];

const MASTERY_STAGE_LANDMARKS = [
  { symbol: "门", name: "Village Gate", reward: "First seal" },
  { symbol: "桥", name: "Moon Bridge", reward: "Listening charm" },
  { symbol: "茶", name: "Tea House", reward: "Memory leaf" },
  { symbol: "竹", name: "Bamboo Walk", reward: "Word scroll" },
  { symbol: "灯", name: "Lantern Lane", reward: "Meaning flame" },
  { symbol: "书", name: "Scholar Hall", reward: "Grammar brush" },
  { symbol: "舟", name: "River Crossing", reward: "Journey token" },
  { symbol: "塔", name: "Cloud Pagoda", reward: "Listening bell" },
  { symbol: "亭", name: "Review Pavilion", reward: "Jade memory" },
  { symbol: "龙", name: "Dragon Gate", reward: "Realm crown" }
];

const HSK1_CULTURE_NOTES = {
  "unit-01": {
    label: "CULTURE NOTE · 初次见面",
    title: "Family name commonly comes first",
    copy:
      "Chinese personal names commonly place the family name before the given name. In 王明, 王 is the family name and 明 is the given name."
  }
};

const FOUNDATION_STAGE_LABELS = {
  understand: "Understand",
  words: "Vocabulary",
  pattern: "Pattern",
  dialogue: "Dialogue",
  practice: "Practice",
  produce: "Produce"
};

const FOUNDATION_LESSON_EXPERIENCES = {
  "foundation-01": {
    className: "foundation-sound-lesson",
    labels: {
      understand: "Listen",
      words: "Understand",
      pattern: "Build",
      dialogue: "Repeat",
      practice: "Answer",
      produce: "Produce"
    },
    kickers: {
      understand: "1 · LISTEN FOR THE SHAPE",
      words: "2 · UNDERSTAND THE GREETING",
      pattern: "3 · BUILD THE SOUND CHUNK",
      dialogue: "4 · REPEAT IN CONTEXT",
      practice: "5 · ANSWER WITHOUT THE MODEL",
      produce: "6 · PRODUCE IT YOURSELF"
    },
    listenMinimum: 2,
    listenTarget: "Hear at least two models, then copy the complete pitch movement.",
    checkpointTitle: "Your first Mandarin win",
    checkpointGoal:
      "See what you understood, what needed repair, and what comes back for review.",
    resultTitle: "You can recognize and use your first greeting",
    resultSeal: "成"
  },
  "foundation-02": {
    className: "foundation-identity-lesson",
    labels: {
      understand: "Hear the question",
      words: "Name the parts",
      pattern: "Assemble",
      dialogue: "Take your turn",
      practice: "Choose a reply",
      produce: "Introduce yourself"
    },
    kickers: {
      understand: "1 · HEAR WHO IS SPEAKING",
      words: "2 · FIND THE NAME WORDS",
      pattern: "3 · ASSEMBLE YOUR INTRODUCTION",
      dialogue: "4 · TAKE YOUR TURN",
      practice: "5 · CHOOSE THE NATURAL REPLY",
      produce: "6 · USE YOUR REAL NAME"
    },
    listenMinimum: 3,
    listenTarget:
      "Hear the name question and answer at least three times, then answer before the model.",
    checkpointTitle: "Your identity phrase is ready",
    checkpointGoal:
      "Review the name exchange you built, the answers you repaired, and the words entering review.",
    resultTitle: "You can greet someone and introduce yourself",
    resultSeal: "名",
    productionControl: {
      type: "text",
      label: "Put your name into the sentence",
      placeholder: "Your name, for example 安娜",
      prefix: "你好！我叫",
      suffix: "。你叫什么名字？"
    }
  },
  "foundation-03": {
    className: "foundation-number-lesson",
    labels: {
      understand: "Hear quantities",
      words: "Map the numbers",
      pattern: "Measure",
      dialogue: "Echo the amount",
      practice: "Count quickly",
      produce: "Choose a quantity"
    },
    kickers: {
      understand: "1 · HEAR THE QUANTITY",
      words: "2 · MAP SOUND TO NUMBER",
      pattern: "3 · PUT 个 IN THE MIDDLE",
      dialogue: "4 · ECHO THE WHOLE AMOUNT",
      practice: "5 · COMPLETE THE COUNTING SPRINT",
      produce: "6 · CHOOSE AND SAY YOUR QUANTITY"
    },
    listenMinimum: 4,
    listenTarget:
      "Play four number or quantity models, then identify the amount without English.",
    checkpointTitle: "Your quantity builder is working",
    checkpointGoal:
      "Check whether you heard the amounts, placed 个 correctly, and can ask with 几.",
    resultTitle: "You can build and ask about simple quantities",
    resultSeal: "数",
    productionControl: {
      type: "choices",
      label: "Choose an amount to make your own sentence",
      options: [
        { value: "一", label: "1 · 一" },
        { value: "两", label: "2 · 两" },
        { value: "三", label: "3 · 三" }
      ],
      prefix: "我有",
      suffix: "个朋友。你有几个朋友？"
    }
  },
  "foundation-04": {
    className: "foundation-role-lesson",
    labels: {
      understand: "Follow the exchange",
      words: "Compare roles",
      pattern: "Ask yes or no",
      dialogue: "Switch roles",
      practice: "Respond",
      produce: "Ask and answer"
    },
    kickers: {
      understand: "1 · FOLLOW THE YES-NO EXCHANGE",
      words: "2 · COMPARE PEOPLE AND ROLES",
      pattern: "3 · TURN A STATEMENT INTO A QUESTION",
      dialogue: "4 · PERFORM BOTH SIDES",
      practice: "5 · RESPOND WITHOUT TRANSLATING",
      produce: "6 · ASK AND ANSWER IN ONE TURN"
    },
    listenMinimum: 4,
    listenTarget:
      "Hear both the question and response twice, then switch roles and shadow each side.",
    checkpointTitle: "Your first two-way exchange is ready",
    checkpointGoal:
      "See whether you can ask with 吗, answer with 是 or 不是, and keep the word order intact.",
    resultTitle: "You can ask and answer a simple identity question",
    resultSeal: "问",
    productionControl: {
      type: "choices",
      label: "Choose the role you want to answer with",
      options: [
        { value: "学生", label: "学生 · student" },
        { value: "老师", label: "老师 · teacher" }
      ],
      prefix: "我是",
      suffix: "。你是学生吗？"
    }
  }
};

const GOLD_LESSON_STAGE_META = {
  listen: { label: "Understand", seal: "听" },
  words: { label: "Recall", seal: "词" },
  pattern: { label: "Notice", seal: "法" },
  build: { label: "Build", seal: "排" },
  dialogue: { label: "Communicate", seal: "说" },
  produce: { label: "Produce", seal: "用" },
  checkpoint: { label: "Checkpoint", seal: "试" }
};

const defaultProgress = {
  completedUnits: [],
  foundationLessons: [],
  seenWords: [],
  attempts: 0,
  bestScore: 0,
  totalCorrect: 0,
  totalQuestions: 0,
  mistakes: {},
  grammarMistakes: {},
  wordMastery: {},
  unitBestScores: {},
  lessonProgress: {},
  sessionHistory: [],
  recentPracticeWordIds: [],
  guidedUnitProgress: {},
  bonusXp: 0,
  dailyActivity: {
    date: "",
    words: 0,
    quizzes: 0,
    grammarReviews: 0,
    awarded: [],
    planMissions: [],
    varietyPlan: null
  },
  lastUnitId: null
};

const elements = {
  pageTitle: document.getElementById("page-title"),
  levelSelect: document.getElementById("level-select"),
  levelBadge: document.getElementById("level-badge"),
  levelNumber: document.getElementById("level-number"),
  loadingState: document.getElementById("loading-state"),
  loadingCopy: document.getElementById("loading-copy"),
  errorState: document.getElementById("error-state"),
  retryButton: document.getElementById("retry-btn"),
  mainContent: document.getElementById("main-content"),
  appFrame: document.getElementById("app-frame"),
  bottomNav: document.getElementById("bottom-nav"),
  navButtons: Array.from(document.querySelectorAll(".nav-button")),
  views: Array.from(document.querySelectorAll(".app-view")),
  activityAiOpenButtons: Array.from(
    document.querySelectorAll("[data-ai-coach-open]")
  ),
  activityAiCoach: document.getElementById("activity-ai-coach"),
  activityAiStatus: document.getElementById("activity-ai-status"),
  activityAiTitle: document.getElementById("activity-ai-title"),
  activityAiContext: document.getElementById("activity-ai-context"),
  activityAiActions: document.getElementById("activity-ai-actions"),
  activityAiRequestButtons: Array.from(
    document.querySelectorAll("[data-ai-coach-request]")
  ),
  activityAiLoading: document.getElementById("activity-ai-loading"),
  activityAiError: document.getElementById("activity-ai-error"),
  activityAiResponse: document.getElementById("activity-ai-response"),
  activityAiResponseTitle: document.getElementById(
    "activity-ai-response-title"
  ),
  activityAiGuidance: document.getElementById("activity-ai-guidance"),
  activityAiExample: document.getElementById("activity-ai-example"),
  activityAiExampleHanzi: document.getElementById(
    "activity-ai-example-hanzi"
  ),
  activityAiExamplePinyin: document.getElementById(
    "activity-ai-example-pinyin"
  ),
  activityAiExampleTranslation: document.getElementById(
    "activity-ai-example-translation"
  ),
  activityAiMemory: document.getElementById("activity-ai-memory"),
  activityAiNext: document.getElementById("activity-ai-next"),
  activityAiProvider: document.getElementById("activity-ai-provider"),

  worldGateway: document.getElementById("world-gateway"),
  worldGatewayDaypart: document.getElementById("world-gateway-daypart"),
  worldGatewayTitle: document.getElementById("world-gateway-title"),
  worldGatewayCopy: document.getElementById("world-gateway-copy"),
  worldGatewayRealm: document.getElementById("world-gateway-realm"),
  worldGatewayFocus: document.getElementById("world-gateway-focus"),
  worldGatewayTime: document.getElementById("world-gateway-time"),
  worldGatewayQuest: document.getElementById("world-gateway-quest"),
  worldGatewayReason: document.getElementById("world-gateway-reason"),
  enterWorldButton: document.getElementById("enter-world-btn"),

  welcomeStartButton: document.getElementById("welcome-start-btn"),
  goalOptions: Array.from(document.querySelectorAll("[data-learning-goal]")),
  cancelGoalSetupButton: document.getElementById("cancel-goal-setup-btn"),
  learnerOptions: Array.from(document.querySelectorAll("[data-learner-path]")),
  cancelLearnerStartButton: document.getElementById("cancel-learner-start-btn"),
  startingLevelSelect: document.getElementById("starting-level-select"),
  confirmStartingLevelButton: document.getElementById("confirm-starting-level-btn"),
  backToLearnerStartButton: document.getElementById("back-to-learner-start-btn"),
  onboardingDisplayName: document.getElementById("onboarding-display-name"),
  onboardingMinuteOptions: Array.from(
    document.querySelectorAll("[data-onboarding-minutes]")
  ),
  onboardingInterestOptions: Array.from(
    document.querySelectorAll("[data-onboarding-interest]")
  ),
  onboardingMissionTitle: document.getElementById("onboarding-mission-title"),
  onboardingMissionCopy: document.getElementById("onboarding-mission-copy"),
  onboardingMissionMeta: document.getElementById("onboarding-mission-meta"),
  backFromOnboardingPlanButton: document.getElementById(
    "back-from-onboarding-plan-btn"
  ),
  finishQuickOnboardingButton: document.getElementById(
    "finish-quick-onboarding-btn"
  ),
  openFullPersonalizationButton: document.getElementById(
    "open-full-personalization-btn"
  ),
  assessmentView: document.getElementById("assessment-view"),
  exitAssessmentButton: document.getElementById("exit-assessment-btn"),
  assessmentStepLabel: document.getElementById("assessment-step-label"),
  assessmentProgressCopy: document.getElementById("assessment-progress-copy"),
  assessmentSkillSeal: document.getElementById("assessment-skill-seal"),
  assessmentProgress: document.getElementById("assessment-progress"),
  assessmentProgressFill: document.getElementById("assessment-progress-fill"),
  assessmentCoachCopy: document.getElementById("assessment-coach-copy"),
  assessmentLoading: document.getElementById("assessment-loading"),
  assessmentQuestionStage: document.getElementById("assessment-question-stage"),
  assessmentSkillLabel: document.getElementById("assessment-skill-label"),
  assessmentTitle: document.getElementById("assessment-title"),
  assessmentSupport: document.getElementById("assessment-support"),
  assessmentAudioButton: document.getElementById("assessment-audio-btn"),
  assessmentOptions: document.getElementById("assessment-options"),
  assessmentStatus: document.getElementById("assessment-status"),
  assessmentNextButton: document.getElementById("assessment-next-btn"),
  personalizationOptions: Array.from(
    document.querySelectorAll("[data-personalization-value]")
  ),
  cancelPersonalizationButton: document.getElementById(
    "cancel-personalization-btn"
  ),
  savePersonalizationButton: document.getElementById(
    "save-personalization-btn"
  ),
  profileDisplayName: document.getElementById("profile-display-name"),
  personalizationTargetLevel: document.getElementById(
    "personalization-target-level"
  ),
  personalizationExamDate: document.getElementById(
    "personalization-exam-date"
  ),
  personalizationTargetSummary: document.getElementById(
    "personalization-target-summary"
  ),
  personalizationTargetDetail: document.getElementById(
    "personalization-target-detail"
  ),
  personalizationPreview: document.getElementById("personalization-preview"),
  personalizationSteps: Array.from(
    document.querySelectorAll("[data-personalization-step]")
  ),
  personalizationStepCopy: document.getElementById(
    "personalization-step-copy"
  ),
  personalizationStepFill: document.getElementById(
    "personalization-step-fill"
  ),
  personalizationProgressTrack: document.querySelector(
    ".calibration-progress-track"
  ),
  personalizationStepKicker: document.getElementById(
    "personalization-step-kicker"
  ),
  personalizationTitle: document.getElementById("personalization-title"),
  personalizationStepDescription: document.getElementById(
    "personalization-step-description"
  ),
  personalizationCoachCopy: document.getElementById(
    "personalization-coach-copy"
  ),
  personalizationBackStepButton: document.getElementById(
    "personalization-back-step-btn"
  ),
  personalizationNextStepButton: document.getElementById(
    "personalization-next-step-btn"
  ),
  personalizationSkipAssessmentButton: document.getElementById(
    "personalization-skip-assessment-btn"
  ),
  personalizationRecommendedButton: document.getElementById(
    "personalization-use-recommended-btn"
  ),
  calibrationPotentialTitle: document.getElementById(
    "calibration-potential-title"
  ),
  calibrationPotentialCopy: document.getElementById(
    "calibration-potential-copy"
  ),
  calibrationGoal: document.getElementById("calibration-goal"),
  calibrationRhythm: document.getElementById("calibration-rhythm"),
  calibrationFocus: document.getElementById("calibration-focus"),
  calibrationInterest: document.getElementById("calibration-interest"),
  calibrationRouteWarmup: document.getElementById(
    "calibration-route-warmup"
  ),
  calibrationRouteFocus: document.getElementById(
    "calibration-route-focus"
  ),
  calibrationRouteApply: document.getElementById(
    "calibration-route-apply"
  ),
  pathReadyAvatar: document.getElementById("path-ready-avatar"),
  pathReadyTitle: document.getElementById("path-ready-title"),
  pathReadyDescription: document.getElementById("path-ready-description"),
  pathReadyLevel: document.getElementById("path-ready-level"),
  pathReadyGoal: document.getElementById("path-ready-goal"),
  pathReadyTime: document.getElementById("path-ready-time"),
  pathReadyFocus: document.getElementById("path-ready-focus"),
  pathReadyInterest: document.getElementById("path-ready-interest"),
  pathReadyReadiness: document.getElementById("path-ready-readiness"),
  pathReadyConfidence: document.getElementById("path-ready-confidence"),
  pathReadyEstimate: document.getElementById("path-ready-estimate"),
  pathReadyEvidence: document.getElementById("path-ready-evidence"),
  pathReadySkills: document.getElementById("path-ready-skills"),
  pathReadyStrength: document.getElementById("path-ready-strength"),
  pathReadyWeakness: document.getElementById("path-ready-weakness"),
  pathReadyFirstLessonTitle: document.getElementById(
    "path-ready-first-lesson-title"
  ),
  pathReadyFirstLessonCopy: document.getElementById("path-ready-first-lesson-copy"),
  pathReadyFirstLessonSteps: document.getElementById("path-ready-first-lesson-steps"),
  enterJourneyButton: document.getElementById("enter-journey-btn"),
  jadeDaypart: document.getElementById("jade-daypart"),
  jadeGreeting: document.getElementById("jade-greeting"),
  jadeProfileSettingsButton: document.getElementById("jade-profile-settings-btn"),
  jadeActivePlanButton: document.getElementById("jade-active-plan-btn"),
  jadePlanSource: document.getElementById("jade-plan-source"),
  jadePlanSummary: document.getElementById("jade-plan-summary"),
  jadeAvatarSymbol: document.getElementById("jade-avatar-symbol"),
  jadeStreak: document.getElementById("jade-streak"),
  jadeRank: document.getElementById("jade-rank"),
  jadeLevel: document.getElementById("jade-level"),
  jadeDragonLabel: document.getElementById("jade-dragon-label"),
  jadeDragonTitle: document.getElementById("jade-dragon-title"),
  jadeDragonCopy: document.getElementById("jade-dragon-copy"),
  longDragonPortrait: document.getElementById("long-dragon-portrait"),
  todayPlanSource: document.getElementById("today-plan-source"),
  todayPlanHeading: document.getElementById("today-plan-heading"),
  todayPlanStatus: document.getElementById("today-plan-status"),
  todayPlanXp: document.getElementById("today-plan-xp"),
  todayPlanProgress: document.getElementById("today-plan-progress"),
  todayPlanProgressFill: document.getElementById(
    "today-plan-progress-fill"
  ),
  todayPlanStepLabel: document.getElementById("today-plan-step-label"),
  todayProofPriority: document.getElementById("today-proof-priority"),
  todayProofEvidence: document.getElementById("today-proof-evidence"),
  todayProofFit: document.getElementById("today-proof-fit"),
  todayProofGoal: document.getElementById("today-proof-goal"),
  todayProofNext: document.getElementById("today-proof-next"),
  todayLearningConfidence: document.getElementById(
    "today-learning-confidence"
  ),
  todayLearningCompass: document.getElementById("today-learning-compass"),
  todayWeekNow: document.getElementById("today-week-now"),
  todayWeekNext: document.getElementById("today-week-next"),
  todayWeekLater: document.getElementById("today-week-later"),
  connectedSessionPanel: document.getElementById("connected-session-panel"),
  connectedSessionMode: document.getElementById("connected-session-mode"),
  connectedSessionTitle: document.getElementById("connected-session-title"),
  connectedSessionReason: document.getElementById("connected-session-reason"),
  connectedSessionCount: document.getElementById("connected-session-count"),
  connectedSessionSteps: document.getElementById("connected-session-steps"),
  connectedSessionCurrentLabel: document.getElementById(
    "connected-session-current-label"
  ),
  connectedSessionCurrentTitle: document.getElementById(
    "connected-session-current-title"
  ),
  connectedSessionCurrentCopy: document.getElementById(
    "connected-session-current-copy"
  ),
  connectedSessionAction: document.getElementById("connected-session-action"),
  connectedSessionDock: document.getElementById("connected-session-dock"),
  connectedSessionDockSymbol: document.getElementById(
    "connected-session-dock-symbol"
  ),
  connectedSessionDockPosition: document.getElementById(
    "connected-session-dock-position"
  ),
  connectedSessionDockTitle: document.getElementById(
    "connected-session-dock-title"
  ),
  connectedSessionDockAction: document.getElementById(
    "connected-session-dock-action"
  ),
  todayPlanFocusCard: document.getElementById("today-plan-focus-card"),
  todayPlanFocusStatus: document.getElementById("today-plan-focus-status"),
  todayPlanRepairCard: document.getElementById("today-plan-repair-card"),
  todayPlanRepairStatus: document.getElementById("today-plan-repair-status"),
  todayPlanRepairTime: document.getElementById("today-plan-repair-time"),
  todayPlanGrowthCard: document.getElementById("today-plan-growth-card"),
  todayPlanGrowthStatus: document.getElementById("today-plan-growth-status"),
  todayPlanGrowthTime: document.getElementById("today-plan-growth-time"),
  todayPlanCompletionMessage: document.getElementById(
    "today-plan-completion-message"
  ),
  jadeMissionTitle: document.getElementById("jade-mission-title"),
  jadeMissionTime: document.getElementById("jade-mission-time"),
  jadeMissionDescription: document.getElementById("jade-mission-description"),
  jadeMissionReason: document.getElementById("jade-mission-reason"),
  homeCoursePosition: document.getElementById("home-course-position"),
  jadeMissionSkill: document.getElementById("jade-mission-skill"),
  jadeMissionReward: document.getElementById("jade-mission-reward"),
  jadeMissionNextUnlock: document.getElementById("jade-mission-next-unlock"),
  jadePrimaryMissionButton: document.getElementById("jade-primary-mission-btn"),
  jadeAttentionTitle: document.getElementById("attention-trail-title"),
  jadeAttentionCopy: document.getElementById("jade-attention-copy"),
  jadeAttentionButton: document.getElementById("jade-attention-btn"),
  jadeReviewButton: document.getElementById("jade-review-btn"),
  jadeReviewTitle: document.getElementById("jade-review-title"),
  jadeReviewDetail: document.getElementById("jade-review-detail"),
  jadeConversationButton: document.getElementById("jade-conversation-btn"),
  jadeConversationTitle: document.getElementById("jade-conversation-title"),
  jadeConversationDetail: document.getElementById("jade-conversation-detail"),
  jadeRouteCopy: document.getElementById("jade-route-copy"),
  jadeRouteCurrent: document.getElementById("jade-route-current"),
  jadeRouteNext: document.getElementById("jade-route-next"),
  jadeRouteProgress: document.getElementById("jade-route-progress"),
  jadeRouteProgressFill: document.getElementById("jade-route-progress-fill"),
  jadeOpenPathButton: document.getElementById("jade-open-path-btn"),
  worldQuestPortal: document.getElementById("world-quest-portal"),
  worldQuestPortalTitle: document.getElementById("world-quest-portal-title"),
  worldSpeakPortal: document.getElementById("world-speak-portal"),
  worldScanPortal: document.getElementById("world-scan-portal"),
  sessionTuningButtons: Array.from(
    document.querySelectorAll("[data-session-mode]")
  ),
  sessionPlanMinutes: document.getElementById("session-plan-minutes"),
  sessionChallengeMinutes: document.getElementById(
    "session-challenge-minutes"
  ),
  sessionTuningCopy: document.getElementById("session-tuning-copy"),
  adaptiveVarietyTitle: document.getElementById("adaptive-variety-title"),
  adaptiveVarietyReason: document.getElementById("adaptive-variety-reason"),
  adaptiveFamilyRoute: document.getElementById("adaptive-family-route"),
  adaptiveSupportLabel: document.getElementById("adaptive-support-label"),
  jadeUnitsComplete: document.getElementById("jade-units-complete"),
  jadeWordsExplored: document.getElementById("jade-words-explored"),
  jadeDueWords: document.getElementById("jade-due-words"),
  todayGoalLabel: document.getElementById("today-goal-label"),
  dragonGuideTitle: document.getElementById("dragon-guide-title"),
  dragonGuideCopy: document.getElementById("dragon-guide-copy"),
  changeGoalButton: document.getElementById("change-goal-btn"),
  changeProfileButton: document.getElementById("change-profile-btn"),
  todayTitle: document.getElementById("today-title"),
  todayDescription: document.getElementById("today-description"),
  todayPrimaryButton: document.getElementById("today-primary-btn"),
  todayProgressPercent: document.getElementById("today-progress-percent"),
  todayProgressLevel: document.getElementById("today-progress-level"),
  scholarRankEmblem: document.getElementById("scholar-rank-emblem"),
  scholarRankName: document.getElementById("scholar-rank-name"),
  scholarPathLabel: document.getElementById("scholar-path-label"),
  scholarLevel: document.getElementById("scholar-level"),
  scholarXp: document.getElementById("scholar-xp"),
  scholarXpTrack: document.getElementById("scholar-xp-track"),
  scholarXpFill: document.getElementById("scholar-xp-fill"),
  scholarNextRank: document.getElementById("scholar-next-rank"),
  scholarDailyTime: document.getElementById("scholar-daily-time"),
  scholarFocus: document.getElementById("scholar-focus"),
  scholarWords: document.getElementById("scholar-words"),
  scholarDue: document.getElementById("scholar-due"),
  scholarStatusLabel: document.getElementById("scholar-status-label"),
  customizePathButton: document.getElementById("customize-path-btn"),
  todayPlanTitle: document.getElementById("today-plan-title"),
  todayPlanMeta: document.getElementById("today-plan-meta"),
  todayObjectiveStatus: document.getElementById("today-objective-status"),
  todayObjectiveTrack: document.getElementById("today-objective-track"),
  todayObjectiveFill: document.getElementById("today-objective-fill"),
  todayCourseCard: document.getElementById("today-course-card"),
  todayReviewCard: document.getElementById("today-review-card"),
  todayConversationCard: document.getElementById("today-conversation-card"),
  todayCourseType: document.getElementById("today-course-type"),
  todayReviewType: document.getElementById("today-review-type"),
  todayConversationType: document.getElementById("today-conversation-type"),
  todayCourseTitle: document.getElementById("today-course-title"),
  todayCourseDetail: document.getElementById("today-course-detail"),
  todayCourseButton: document.getElementById("today-course-btn"),
  todayReviewTitle: document.getElementById("today-review-title"),
  todayReviewDetail: document.getElementById("today-review-detail"),
  todayReviewButton: document.getElementById("today-review-btn"),
  todayConversationTitle: document.getElementById("today-conversation-title"),
  todayConversationDetail: document.getElementById(
    "today-conversation-detail"
  ),
  todayConversationButton: document.getElementById("today-conversation-btn"),
  todayUnitsComplete: document.getElementById("today-units-complete"),
  todayWordsExplored: document.getElementById("today-words-explored"),
  todayDueWords: document.getElementById("today-due-words"),
  journeyRankLabel: document.getElementById("journey-rank-label"),
  journeyCurrentStage: document.getElementById("journey-current-stage"),
  journeyNextStage: document.getElementById("journey-next-stage"),
  journeyRouteDescription: document.getElementById("journey-route-description"),
  journeyRouteProgress: document.getElementById("journey-route-progress"),
  journeyRouteProgressFill: document.getElementById("journey-route-progress-fill"),
  openJourneyPathButton: document.getElementById("open-journey-path-btn"),
  pathWorldProgressCopy: document.getElementById("path-world-progress-copy"),
  pathWorldContinueButton: document.getElementById("path-world-continue-btn"),
  pathWorldScanButton: document.getElementById("path-world-scan-btn"),

  foundationsView: document.getElementById("foundations-view"),
  foundationPathHero: document.getElementById("foundation-path-hero"),
  foundationPathRoadmap: document.getElementById("foundation-path-roadmap"),
  foundationFocusStage: document.getElementById("foundation-focus-stage"),
  foundationFocusTitle: document.getElementById("foundation-focus-title"),
  toggleFoundationPathButton: document.getElementById(
    "toggle-foundation-path-btn"
  ),
  exitFoundationLessonButton: document.getElementById(
    "exit-foundation-lesson-btn"
  ),
  foundationProgressMark: document.getElementById("foundation-progress-mark"),
  foundationProgressCount: document.getElementById("foundation-progress-count"),
  foundationProgressLabel: document.getElementById("foundation-progress-label"),
  foundationRoadmapDescription: document.getElementById(
    "foundation-roadmap-description"
  ),
  foundationModuleGrid: document.getElementById("foundation-module-grid"),
  foundationLesson: document.getElementById("foundation-lesson"),
  foundationLessonKicker: document.getElementById("foundation-lesson-kicker"),
  foundationLessonTitle: document.getElementById("foundation-lesson-title"),
  foundationLessonGoal: document.getElementById("foundation-lesson-goal"),
  foundationLessonMeta: document.getElementById("foundation-lesson-meta"),
  foundationStageProgress: document.getElementById(
    "foundation-stage-progress"
  ),
  foundationStageContent: document.getElementById("foundation-stage-content"),
  foundationBackStageButton: document.getElementById(
    "foundation-back-stage-btn"
  ),
  foundationNextStageButton: document.getElementById(
    "foundation-next-stage-btn"
  ),
  openHsk1PathButton: document.getElementById("open-hsk1-path-btn"),
  returnFoundationsTodayButton: document.getElementById(
    "return-foundations-today-btn"
  ),

  brainInput: document.getElementById("brain-input"),
  brainCharCount: document.getElementById("brain-char-count"),
  brainSourceStage: document.getElementById("brain-source-stage"),
  brainReviewStage: document.getElementById("brain-review-stage"),
  brainPracticeStage: document.getElementById("brain-practice-stage"),
  brainSaveStage: document.getElementById("brain-save-stage"),
  scanStepSource: document.getElementById("scan-step-source"),
  scanStepReview: document.getElementById("scan-step-review"),
  scanStepUnderstand: document.getElementById("scan-step-understand"),
  scanStepPractise: document.getElementById("scan-step-practise"),
  scanStepSave: document.getElementById("scan-step-save"),
  brainPasteSourceButton: document.getElementById("brain-paste-source-btn"),
  brainChangeSourceButton: document.getElementById("brain-change-source-btn"),
  brainEditTextButton: document.getElementById("brain-edit-text-btn"),
  brainNewMaterialButton: document.getElementById("brain-new-material-btn"),
  brainPhotoInput: document.getElementById("brain-photo-input"),
  brainPhotoEmpty: document.getElementById("brain-photo-empty"),
  brainPhotoPreview: document.getElementById("brain-photo-preview"),
  brainPhotoImage: document.getElementById("brain-photo-image"),
  brainPhotoName: document.getElementById("brain-photo-name"),
  brainPhotoSize: document.getElementById("brain-photo-size"),
  brainPhotoReadButton: document.getElementById("brain-photo-read-btn"),
  brainPhotoRemoveButton: document.getElementById("brain-photo-remove-btn"),
  brainPhotoStatus: document.getElementById("brain-photo-status"),
  brainExampleButton: document.getElementById("brain-example-btn"),
  brainClearButton: document.getElementById("brain-clear-btn"),
  brainAnalyzeButton: document.getElementById("brain-analyze-btn"),
  brainStatus: document.getElementById("brain-status"),
  brainResults: document.getElementById("brain-results"),
  brainLevelSummary: document.getElementById("brain-level-summary"),
  brainStatConcepts: document.getElementById("brain-stat-concepts"),
  brainStatOccurrences: document.getElementById("brain-stat-occurrences"),
  brainStatSentences: document.getElementById("brain-stat-sentences"),
  brainStatCurrentLevel: document.getElementById("brain-stat-current-level"),
  brainStatCurrentLabel: document.getElementById("brain-stat-current-label"),
  brainTopicLabel: document.getElementById("brain-topic-label"),
  brainTopicDescription: document.getElementById("brain-topic-description"),
  brainEstimatedLevel: document.getElementById("brain-estimated-level"),
  brainEstimatedReason: document.getElementById("brain-estimated-reason"),
  brainLearningGoals: document.getElementById("brain-learning-goals"),
  brainGrammarCount: document.getElementById("brain-grammar-count"),
  brainGrammarList: document.getElementById("brain-grammar-list"),
  brainMapRootLabel: document.getElementById("brain-map-root-label"),
  brainMap: document.getElementById("brain-map"),
  brainSentences: document.getElementById("brain-sentences"),
  brainExercises: document.getElementById("brain-exercises"),
  brainPracticeDescription: document.getElementById(
    "brain-practice-description"
  ),
  brainPracticeButton: document.getElementById("brain-practice-btn"),
  brainToPracticeButton: document.getElementById("brain-to-practice-btn"),
  brainBackToUnderstandButton: document.getElementById(
    "brain-back-to-understand-btn"
  ),
  brainToSaveButton: document.getElementById("brain-to-save-btn"),
  brainBackToPracticeButton: document.getElementById(
    "brain-back-to-practice-btn"
  ),
  brainFinishMaterialButton: document.getElementById("brain-finish-material-btn"),
  brainReviewSuggestion: document.getElementById("brain-review-suggestion"),
  brainSaveWordCount: document.getElementById("brain-save-word-count"),
  brainSaveGrammarCount: document.getElementById("brain-save-grammar-count"),
  brainSaveSentenceCount: document.getElementById("brain-save-sentence-count"),
  brainSaveLessonButton: document.getElementById("brain-save-lesson-btn"),
  brainSaveStatus: document.getElementById("brain-save-status"),
  brainUnknownSection: document.getElementById("brain-unknown-section"),
  brainUnknownList: document.getElementById("brain-unknown-list"),

  learnTitle: document.getElementById("learn-title"),
  backToJourneyButton: document.getElementById("back-to-journey-btn"),
  courseProgressLabel: document.getElementById("course-progress-label"),
  courseProgressTrack: document.getElementById("course-progress-track"),
  courseProgressFill: document.getElementById("course-progress-fill"),
  courseProgressDetail: document.getElementById("course-progress-detail"),
  rankEmblem: document.getElementById("rank-emblem"),
  rankName: document.getElementById("rank-name"),
  rankXp: document.getElementById("rank-xp"),
  rankProgressTrack: document.getElementById("rank-progress-track"),
  rankProgressFill: document.getElementById("rank-progress-fill"),
  rankNextLabel: document.getElementById("rank-next-label"),
  missionCompletion: document.getElementById("mission-completion"),
  missionWords: document.getElementById("mission-words"),
  missionWordsStatus: document.getElementById("mission-words-status"),
  missionQuiz: document.getElementById("mission-quiz"),
  missionQuizStatus: document.getElementById("mission-quiz-status"),
  missionGrammar: document.getElementById("mission-grammar"),
  missionGrammarStatus: document.getElementById("mission-grammar-status"),
  srsDescription: document.getElementById("srs-description"),
  srsDueCount: document.getElementById("srs-due-count"),
  srsLearningCount: document.getElementById("srs-learning-count"),
  srsMasteredCount: document.getElementById("srs-mastered-count"),
  startSrsReviewButton: document.getElementById("start-srs-review-btn"),
  continueButton: document.getElementById("continue-btn"),
  openPracticeLibraryButton: document.getElementById("open-practice-library-btn"),
  backToLearnFromPracticeButton: document.getElementById(
    "back-to-learn-from-practice-btn"
  ),
  unitsTitle: document.getElementById("units-title"),
  wordCountPill: document.getElementById("word-count-pill"),
  previousChapterButton: document.getElementById("previous-chapter-btn"),
  nextChapterButton: document.getElementById("next-chapter-btn"),
  currentChapterButton: document.getElementById("current-chapter-btn"),
  chapterSwitcherLabel: document.getElementById("chapter-switcher-label"),
  chapterSwitcherDetail: document.getElementById("chapter-switcher-detail"),
  unitGrid: document.getElementById("unit-grid"),
  wordBankTitle: document.getElementById("word-bank-title"),
  wordSearchLabel: document.getElementById("word-search-label"),
  wordSearch: document.getElementById("word-search"),
  searchResults: document.getElementById("search-results"),

  backToLearnButton: document.getElementById("back-to-learn-btn"),
  unitHomeButton: document.getElementById("unit-home-btn"),
  unitNumber: document.getElementById("unit-number"),
  unitTitle: document.getElementById("unit-title"),
  unitDescription: document.getElementById("unit-description"),
  personalizedLessonName: document.getElementById("personalized-lesson-name"),
  personalizedLessonTime: document.getElementById("personalized-lesson-time"),
  personalizedLessonReason: document.getElementById(
    "personalized-lesson-reason"
  ),
  personalizedLessonFocus: document.getElementById(
    "personalized-lesson-focus"
  ),
  personalizedLessonInterest: document.getElementById(
    "personalized-lesson-interest"
  ),
  personalizedLessonEvidence: document.getElementById(
    "personalized-lesson-evidence"
  ),
  personalizedLessonRoute: document.getElementById(
    "personalized-lesson-route"
  ),
  personalizedLessonCoach: document.getElementById(
    "personalized-lesson-coach"
  ),
  unitPracticeButton: document.getElementById("unit-practice-btn"),
  markUnitButton: document.getElementById("mark-unit-btn"),
  unitWordsRequirement: document.getElementById("unit-words-requirement"),
  unitScoreRequirement: document.getElementById("unit-score-requirement"),
  goldLesson: document.getElementById("gold-lesson"),
  goldLessonSeal: document.getElementById("gold-lesson-seal"),
  goldLessonKicker: document.getElementById("gold-lesson-kicker"),
  goldLessonTitle: document.getElementById("gold-lesson-title"),
  goldLessonInstruction: document.getElementById("gold-lesson-instruction"),
  goldLessonStageCount: document.getElementById("gold-lesson-stage-count"),
  goldLessonProgress: document.getElementById("gold-lesson-progress"),
  goldLessonProgressFill: document.getElementById(
    "gold-lesson-progress-fill"
  ),
  goldLessonSteps: document.getElementById("gold-lesson-steps"),
  goldLessonContent: document.getElementById("gold-lesson-content"),
  goldLessonBackButton: document.getElementById("gold-lesson-back-btn"),
  goldLessonNextButton: document.getElementById("gold-lesson-next-btn"),
  guidedWordQuest: document.getElementById("guided-word-quest"),
  guidedWordCount: document.getElementById("guided-word-count"),
  guidedWordProgress: document.getElementById("guided-word-progress"),
  guidedWordProgressFill: document.getElementById("guided-word-progress-fill"),
  guidedLearningSteps: Array.from(
    document.querySelectorAll("[data-guided-step]")
  ),
  guidedWordInstruction: document.getElementById("guided-word-instruction"),
  guidedWordHanzi: document.getElementById("guided-word-hanzi"),
  guidedWordAudioButton: document.getElementById("guided-word-audio-btn"),
  guidedWordAnswer: document.getElementById("guided-word-answer"),
  guidedWordPinyin: document.getElementById("guided-word-pinyin"),
  guidedWordMeaning: document.getElementById("guided-word-meaning"),
  guidedExample: document.getElementById("guided-example"),
  guidedExampleHanzi: document.getElementById("guided-example-hanzi"),
  guidedExamplePinyin: document.getElementById("guided-example-pinyin"),
  guidedExampleMeaning: document.getElementById("guided-example-meaning"),
  guidedExampleAudioButton: document.getElementById(
    "guided-example-audio-btn"
  ),
  guidedCultureNote: document.getElementById("guided-culture-note"),
  guidedCultureLabel: document.getElementById("guided-culture-label"),
  guidedCultureTitle: document.getElementById("guided-culture-title"),
  guidedCultureCopy: document.getElementById("guided-culture-copy"),
  revealGuidedWordButton: document.getElementById("reveal-guided-word-btn"),
  guidedWordCheck: document.getElementById("guided-word-check"),
  guidedAgainButton: document.getElementById("guided-again-btn"),
  guidedRememberedButton: document.getElementById("guided-remembered-btn"),
  guidedCheckFeedback: document.getElementById("guided-check-feedback"),
  guidedQuestReward: document.getElementById("guided-quest-reward"),
  previousGuidedWordButton: document.getElementById("previous-guided-word-btn"),
  nextGuidedWordButton: document.getElementById("next-guided-word-btn"),
  unitWordsTitle: document.getElementById("unit-words-title"),
  toggleUnitWordListButton: document.getElementById("toggle-unit-word-list-btn"),
  unitWordList: document.getElementById("unit-word-list"),

  practiceScope: document.getElementById("practice-scope"),
  practiceMode: document.getElementById("practice-mode"),
  startPracticeButton: document.getElementById("start-practice-btn"),
  startListeningButton: document.getElementById("start-listening-btn"),
  practiceLevelLabel: document.getElementById("practice-level-label"),
  startTestButton: document.getElementById("start-test-btn"),
  testLevelLabel: document.getElementById("test-level-label"),
  startGrammarButton: document.getElementById("start-grammar-btn"),
  startGrammarReviewButton: document.getElementById(
    "start-grammar-review-btn"
  ),
  grammarReviewDescription: document.getElementById(
    "grammar-review-description"
  ),
  grammarLevelLabel: document.getElementById("grammar-level-label"),
  conversationLevelLabel: document.getElementById("conversation-level-label"),
  conversationCardDescription: document.getElementById(
    "conversation-card-description"
  ),
  startConversationButton: document.getElementById("start-conversation-btn"),
  startAiConversationButton: document.getElementById(
    "start-ai-conversation-btn"
  ),
  aiConversationStatus: document.getElementById("ai-conversation-status"),
  practiceIntroCopy: document.getElementById("practice-intro-copy"),
  practiceRecommendationSource: document.getElementById(
    "practice-recommendation-source"
  ),
  practiceRecommendationTitle: document.getElementById(
    "practice-recommendation-title"
  ),
  practiceRecommendationReason: document.getElementById(
    "practice-recommendation-reason"
  ),
  practiceRecommendationEvidence: document.getElementById(
    "practice-recommendation-evidence"
  ),
  practiceRecommendationButton: document.getElementById(
    "practice-recommendation-btn"
  ),
  startReviewButton: document.getElementById("start-review-btn"),
  reviewDescription: document.getElementById("review-description"),
  dailyMissionHubCopy: document.getElementById("daily-mission-hub-copy"),
  dailyMissionHubStatus: document.getElementById("daily-mission-hub-status"),
  hubTaskWords: document.getElementById("hub-task-words"),
  hubTaskWordsStatus: document.getElementById("hub-task-words-status"),
  hubTaskListening: document.getElementById("hub-task-listening"),
  hubTaskListeningStatus: document.getElementById(
    "hub-task-listening-status"
  ),
  hubTaskSentence: document.getElementById("hub-task-sentence"),
  hubTaskSentenceStatus: document.getElementById("hub-task-sentence-status"),
  hubTaskReview: document.getElementById("hub-task-review"),
  hubTaskReviewStatus: document.getElementById("hub-task-review-status"),
  dailyMissionStartButton: document.getElementById("daily-mission-start-btn"),

  exitConversationButton: document.getElementById("exit-conversation-btn"),
  conversationModeKicker: document.getElementById("conversation-mode-kicker"),
  conversationSessionTitle: document.getElementById("conversation-session-title"),
  conversationScenario: document.getElementById("conversation-scenario"),
  conversationHomeButton: document.getElementById("conversation-home-btn"),
  conversationPartner: document.getElementById("conversation-partner"),
  conversationCount: document.getElementById("conversation-count"),
  conversationScore: document.getElementById("conversation-score"),
  conversationProgress: document.getElementById("conversation-progress"),
  conversationProgressFill: document.getElementById(
    "conversation-progress-fill"
  ),
  conversationTranscript: document.getElementById("conversation-transcript"),
  conversationTurn: document.getElementById("conversation-turn"),
  conversationSpeaker: document.getElementById("conversation-speaker"),
  conversationPrompt: document.getElementById("conversation-prompt"),
  conversationPromptPinyin: document.getElementById(
    "conversation-prompt-pinyin"
  ),
  conversationPromptMeaning: document.getElementById(
    "conversation-prompt-meaning"
  ),
  conversationPromptAudioButton: document.getElementById(
    "conversation-prompt-audio-btn"
  ),
  conversationChoices: document.getElementById("conversation-choices"),
  conversationFeedback: document.getElementById("conversation-feedback"),
  conversationFeedbackTitle: document.getElementById(
    "conversation-feedback-title"
  ),
  conversationFeedbackAnswer: document.getElementById(
    "conversation-feedback-answer"
  ),
  conversationFeedbackExplanation: document.getElementById(
    "conversation-feedback-explanation"
  ),
  conversationReplyAudioButton: document.getElementById(
    "conversation-reply-audio-btn"
  ),
  nextConversationButton: document.getElementById("next-conversation-btn"),
  aiConversationTurn: document.getElementById("ai-conversation-turn"),
  aiConversationSpeaker: document.getElementById("ai-conversation-speaker"),
  aiConversationAudioButton: document.getElementById(
    "ai-conversation-audio-btn"
  ),
  aiConversationPrompt: document.getElementById("ai-conversation-prompt"),
  aiConversationPinyin: document.getElementById("ai-conversation-pinyin"),
  aiConversationMeaning: document.getElementById("ai-conversation-meaning"),
  aiConversationInstruction: document.getElementById(
    "ai-conversation-instruction"
  ),
  aiConversationInput: document.getElementById("ai-conversation-input"),
  aiConversationCharacterCount: document.getElementById(
    "ai-conversation-character-count"
  ),
  aiConversationFeedback: document.getElementById(
    "ai-conversation-feedback"
  ),
  aiConversationFeedbackTitle: document.getElementById(
    "ai-conversation-feedback-title"
  ),
  aiConversationCorrection: document.getElementById(
    "ai-conversation-correction"
  ),
  aiConversationExplanation: document.getElementById(
    "ai-conversation-explanation"
  ),
  aiConversationStrength: document.getElementById(
    "ai-conversation-strength"
  ),
  aiConversationError: document.getElementById("ai-conversation-error"),
  sendAiConversationButton: document.getElementById(
    "send-ai-conversation-btn"
  ),
  aiConversationPrivacy: document.getElementById("ai-conversation-privacy"),
  conversationComplete: document.getElementById("conversation-complete"),
  conversationFinalScore: document.getElementById("conversation-final-score"),
  conversationFinalMessage: document.getElementById(
    "conversation-final-message"
  ),
  repeatConversationButton: document.getElementById(
    "repeat-conversation-btn"
  ),
  returnToPracticeButton: document.getElementById("return-to-practice-btn"),
  conversationCoachRail: document.getElementById("conversation-coach-rail"),
  conversationRailSummary: document.getElementById(
    "conversation-rail-summary"
  ),
  conversationRailMode: document.getElementById("conversation-rail-mode"),
  conversationRailLevel: document.getElementById("conversation-rail-level"),
  conversationRailProgress: document.getElementById(
    "conversation-rail-progress"
  ),
  conversationRailScore: document.getElementById("conversation-rail-score"),
  conversationRailProvider: document.getElementById(
    "conversation-rail-provider"
  ),
  conversationRailFocus: document.getElementById("conversation-rail-focus"),
  conversationRailPrivacy: document.getElementById(
    "conversation-rail-privacy"
  ),
  conversationRailGuidedButton: document.getElementById(
    "conversation-rail-guided-btn"
  ),
  conversationRailAiButton: document.getElementById(
    "conversation-rail-ai-btn"
  ),

  statUnits: document.getElementById("stat-units"),
  statWords: document.getElementById("stat-words"),
  statAccuracy: document.getElementById("stat-accuracy"),
  statBest: document.getElementById("stat-best"),
  refreshBackendSummaryButton: document.getElementById(
    "refresh-backend-summary-btn"
  ),
  backendSummaryStatus: document.getElementById("backend-summary-status"),
  backendSummaryContent: document.getElementById("backend-summary-content"),
  backendStatSessions: document.getElementById("backend-stat-sessions"),
  backendStatQuestions: document.getElementById("backend-stat-questions"),
  backendStatAccuracy: document.getElementById("backend-stat-accuracy"),
  backendStatBest: document.getElementById("backend-stat-best"),
  backendLevelSummary: document.getElementById("backend-level-summary"),
  backendCurrentLevelTitle: document.getElementById(
    "backend-current-level-title"
  ),
  backendModeSummary: document.getElementById("backend-mode-summary"),
  backendRecentSessions: document.getElementById("backend-recent-sessions"),
  deleteBackendHistoryButton: document.getElementById(
    "delete-backend-history-btn"
  ),
  dataControlStatus: document.getElementById("data-control-status"),
  unitProgressTitle: document.getElementById("unit-progress-title"),
  unitProgressList: document.getElementById("unit-progress-list"),
  difficultWordsList: document.getElementById("difficult-words-list"),
  resetProgressButton: document.getElementById("reset-progress-btn"),
  scholarProfileSummary: document.getElementById("scholar-profile-summary"),
  scholarProfileReadiness: document.getElementById("scholar-profile-readiness"),
  scholarProfileLevel: document.getElementById("scholar-profile-level"),
  scholarProfileConfidence: document.getElementById("scholar-profile-confidence"),
  retakeAssessmentButton: document.getElementById("retake-assessment-btn"),
  scholarCurrentCourse: document.getElementById("scholar-current-course"),
  scholarCurrentCourseDetail: document.getElementById(
    "scholar-current-course-detail"
  ),
  progressPersonalizeButton: document.getElementById(
    "progress-personalize-btn"
  ),
  scholarSkillRiver: document.getElementById("scholar-skill-river"),
  scholarStrongestSkill: document.getElementById("scholar-strongest-skill"),
  scholarWeakestSkill: document.getElementById("scholar-weakest-skill"),
  scholarNextMissionReason: document.getElementById(
    "scholar-next-mission-reason"
  ),
  weeklyRhythmCount: document.getElementById("weekly-rhythm-count"),
  weeklyRhythmDays: document.getElementById("weekly-rhythm-days"),
  insightImprovedSkill: document.getElementById("insight-improved-skill"),
  insightImprovedDetail: document.getElementById("insight-improved-detail"),
  insightAttentionSkill: document.getElementById("insight-attention-skill"),
  insightAttentionDetail: document.getElementById("insight-attention-detail"),
  insightNextTitle: document.getElementById("insight-next-title"),
  insightNextCopy: document.getElementById("insight-next-copy"),
  insightNextButton: document.getElementById("insight-next-btn"),
  profileLevelDisplay: document.getElementById("profile-level-display"),
  profileReadinessDisplay: document.getElementById(
    "profile-readiness-display"
  ),
  profileAvatarDisplay: document.getElementById("profile-avatar-display"),
  profileTitle: document.getElementById("profile-title"),
  profileSummaryCopy: document.getElementById("profile-summary-copy"),
  profileGoalDisplay: document.getElementById("profile-goal-display"),
  profileRhythmDisplay: document.getElementById("profile-rhythm-display"),
  profileFocusDisplay: document.getElementById("profile-focus-display"),
  profileInterestDisplay: document.getElementById("profile-interest-display"),
  profileActivityDisplay: document.getElementById("profile-activity-display"),
  profileSupportDisplay: document.getElementById("profile-support-display"),
  profilePlanSource: document.getElementById("profile-plan-source"),
  profilePlanTitle: document.getElementById("profile-plan-title"),
  profilePlanFocus: document.getElementById("profile-plan-focus"),
  profilePlanReason: document.getElementById("profile-plan-reason"),
  profilePlanSteps: document.getElementById("profile-plan-steps"),
  profilePlanEvidence: document.getElementById("profile-plan-evidence"),
  profileEditPlanButton: document.getElementById("profile-edit-plan-btn"),
  profileStartPlanButton: document.getElementById("profile-start-plan-btn"),
  profileSkillList: document.getElementById("profile-skill-list"),
  profilePersonalizeButton: document.getElementById(
    "profile-personalize-btn"
  ),
  profileAssessmentButton: document.getElementById("profile-assessment-btn"),
  profileScanButton: document.getElementById("profile-scan-btn"),
  profileExportButton: document.getElementById("profile-export-btn"),
  profileImportButton: document.getElementById("profile-import-btn"),
  profileImportInput: document.getElementById("profile-import-input"),

  exitQuizButton: document.getElementById("exit-quiz-btn"),
  quizHomeButton: document.getElementById("quiz-home-btn"),
  quizSessionBrandLabel: document.getElementById("quiz-session-brand-label"),
  quizSessionBrandTitle: document.getElementById("quiz-session-brand-title"),
  quizFocusLabel: document.getElementById("quiz-focus-label"),
  quizMissionSource: document.getElementById("quiz-mission-source"),
  quizMissionTitle: document.getElementById("quiz-mission-title"),
  quizMissionReason: document.getElementById("quiz-mission-reason"),
  quizMissionGoal: document.getElementById("quiz-mission-goal"),
  quizMissionContext: document.getElementById("quiz-mission-context"),
  quizMissionTime: document.getElementById("quiz-mission-time"),
  quizMissionStages: Array.from(
    document.querySelectorAll("[data-quiz-stage]")
  ),
  quizMissionBrief: document.getElementById("quiz-mission-brief"),
  quizCount: document.getElementById("quiz-count"),
  quizScore: document.getElementById("quiz-score"),
  quizMomentum: document.getElementById("quiz-momentum"),
  quizCard: document.getElementById("quiz-card"),
  quizSessionShell: document.getElementById("quiz-session-shell"),
  quizProgressTrack: document.getElementById("quiz-progress-track"),
  quizProgressFill: document.getElementById("quiz-progress-fill"),
  quizModeSymbol: document.getElementById("quiz-mode-symbol"),
  quizDirection: document.getElementById("quiz-direction"),
  quizQuestion: document.getElementById("quiz-question"),
  quizSupport: document.getElementById("quiz-support"),
  quizCoachCopy: document.getElementById("quiz-coach-copy"),
  quizAudioButton: document.getElementById("quiz-audio-btn"),
  quizAnswers: document.getElementById("quiz-answers"),
  quizFeedback: document.getElementById("quiz-feedback"),
  quizFeedbackSymbol: document.getElementById("quiz-feedback-symbol"),
  quizFeedbackTitle: document.getElementById("quiz-feedback-title"),
  quizFeedbackDetail: document.getElementById("quiz-feedback-detail"),
  quizFeedbackCoach: document.getElementById("quiz-feedback-coach"),
  nextQuestionButton: document.getElementById("next-question-btn"),

  resultBackButton: document.getElementById("result-back-btn"),
  resultHomeButton: document.getElementById("result-home-btn"),

  resultTitle: document.getElementById("result-title"),
  resultModeLabel: document.getElementById("result-mode-label"),
  resultScoreRing: document.getElementById("result-score-ring"),
  resultAccuracy: document.getElementById("result-accuracy"),
  resultScore: document.getElementById("result-score"),
  resultPerformanceRank: document.getElementById("result-performance-rank"),
  resultBestStreak: document.getElementById("result-best-streak"),
  resultSavedReview: document.getElementById("result-saved-review"),
  resultMessage: document.getElementById("result-message"),
  resultCorrectStat: document.getElementById("result-correct-stat"),
  resultReviewStat: document.getElementById("result-review-stat"),
  resultNextStat: document.getElementById("result-next-stat"),
  resultPersonalNote: document.getElementById("result-personal-note"),
  resultPlanSource: document.getElementById("result-plan-source"),
  resultPlanFocus: document.getElementById("result-plan-focus"),
  resultPlanOutcome: document.getElementById("result-plan-outcome"),
  resultPlanOutcomeDetail: document.getElementById(
    "result-plan-outcome-detail"
  ),
  resultPlanNext: document.getElementById("result-plan-next"),
  resultPlanNextDetail: document.getElementById("result-plan-next-detail"),
  resultPlanEvidence: document.getElementById("result-plan-evidence"),
  resultComparisonValue: document.getElementById(
    "result-comparison-value"
  ),
  resultComparisonCopy: document.getElementById("result-comparison-copy"),
  resultSkillBreakdown: document.getElementById("result-skill-breakdown"),
  resultQueueTitle: document.getElementById("result-queue-title"),
  resultQueueCopy: document.getElementById("result-queue-copy"),
  resultReview: document.getElementById("result-review"),
  resultReviewSummary: document.getElementById("result-review-summary"),
  resultReviewList: document.getElementById("result-review-list"),
  resultRepairButton: document.getElementById("result-repair-btn"),
  repeatPracticeButton: document.getElementById("repeat-practice-btn"),
  resultProgressButton: document.getElementById("result-progress-btn")
};

let selectedLevel = loadStartingLevel();
let learningGoal = loadLearningGoal();
let learnerPath = loadLearnerPath();
let personalization = loadPersonalization();
if (learningGoal) {
  personalization.learningGoal = learningGoal;
}
let personalizationDraft = { ...personalization };
let personalizationWizardStep = 0;
let scholarProfile = loadScholarProfile();
let onboardingState = loadOnboardingState();
let sessionMode = loadSessionMode();
let activityFamilyHistory = loadActivityFamilyHistory();
let worldGatewayVisible = false;
document.body.dataset.supportMode = personalization.supportMode;
if (
  !onboardingState.completed &&
  onboardingState.stage === "personalization" &&
  learningGoal !== "everyday"
) {
  personalization.targetLevel = selectedLevel;
  personalizationDraft.targetLevel = selectedLevel;
}
let learnerProfileV2 = initializeLearnerProfileV2();
let assessmentSession = null;
let learnerSetupEntryMode = onboardingState.completed ? "settings" : "onboarding";
let personalizationEntryMode = onboardingState.completed ? "settings" : "onboarding";
let curriculum = null;
let foundationCurriculum = null;
let foundationState = null;
let foundationPathExpanded = false;
let allWords = [];
let grammarExercises = [];
let grammarBand = null;
let conversationLesson = null;
let progress = cloneDefaultProgress();
let activeUnit = null;
let selectedChapterIndex = null;
let guidedWordIndex = 0;
let guidedWordSequence = [];
let guidedWordRevealed = false;
let guidedWordRatings = {};
let goldLessonState = null;
let activeGoldWordContextId = "";
let conversationState = null;
let quizState = null;
let resultNextUnitId = null;
let lastPracticePlan = null;
let lastResultAdaptivePlan = null;
let lastResultMistakes = [];
let activityAiContext = null;
let activityAiRequestId = 0;
let activityAiController = null;
const activityAiCache = new Map();
let backendLearningSummary = null;
let tutorCapability = {
  enabled: false,
  provider: "disabled",
  model: null,
  mode: "offline-only",
  dataPath: "offline",
  message: "Offline structure checks are available.",
  privacyMessage: "No learner sentence is sent to an AI provider."
};
let activeDailyPathMissionId = "";
let lastPracticeConfig = {
  scope: "all",
  mode: "meaning",
  review: false,
  kind: "practice",
  count: 10
};
let backendSummaryRequestId = 0;
let pendingViewAfterBootstrap = null;
let brainAnalysis = null;
let brainPracticeWords = [];
let brainRequestId = 0;
let brainPhotoFile = null;
let brainPhotoUrl = "";
let brainOcrRequestId = 0;
let brainScanStep = "source";

elements.levelSelect.addEventListener("change", changeLevel);
elements.retryButton.addEventListener("click", bootstrap);
elements.enterWorldButton.addEventListener("click", closeWorldGateway);
elements.worldQuestPortal.addEventListener("click", function () {
  startOrContinueConnectedSession();
});
elements.worldSpeakPortal.addEventListener("click", function () {
  if (conversationLesson) {
    startConversation();
    return;
  }

  showView("practice-view");
});
elements.worldScanPortal.addEventListener("click", function () {
  showView("brain-view");
});
elements.sessionTuningButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    selectSessionMode(button.dataset.sessionMode);
  });
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && worldGatewayVisible) {
    closeWorldGateway();
  }
});
elements.welcomeStartButton.addEventListener("click", function () {
  if (!onboardingState.completed) {
    updateOnboardingState("goal");
    recordJourneyEvent("onboarding_started", { entry: "welcome" });
  }

  const goalCard = document.querySelector(".goal-setup-card");

  if (goalCard) {
    goalCard.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});
elements.continueButton.addEventListener("click", continueCourse);
elements.pathWorldContinueButton.addEventListener(
  "click",
  startTodayPrimaryAction
);
elements.pathWorldScanButton.addEventListener("click", function () {
  showView("brain-view");
});
elements.openPracticeLibraryButton.addEventListener("click", function () {
  showView("practice-view");
});
elements.backToLearnFromPracticeButton.addEventListener("click", function () {
  showView("today-view");
});
elements.backToJourneyButton.addEventListener("click", function () {
  showView("today-view");
});
elements.openJourneyPathButton.addEventListener("click", function () {
  if (learnerPath === "beginner" && !areFoundationsComplete()) {
    openFoundationExperience(true);
    return;
  }

  showView("learn-view");
});
elements.previousChapterButton.addEventListener("click", function () {
  changeChapter(-1);
});
elements.nextChapterButton.addEventListener("click", function () {
  changeChapter(1);
});
elements.currentChapterButton.addEventListener("click", showCurrentChapter);
elements.backToLearnButton.addEventListener("click", function () {
  showView("learn-view");
});
elements.unitHomeButton.addEventListener("click", function () {
  showView("today-view");
});
elements.wordSearch.addEventListener("input", function () {
  renderSearchResults(elements.wordSearch.value);
});
elements.unitGrid.addEventListener("click", function (event) {
  const journeyButton = event.target.closest("[data-journey-action]");
  const unitButton = event.target.closest("[data-unit-id]");

  if (journeyButton) {
    launchJourneyActivity(
      journeyButton.dataset.journeyAction,
      journeyButton.dataset.journeyUnitId
    );
  } else if (unitButton) {
    openUnit(unitButton.dataset.unitId);
  }
});
elements.quizAudioButton.addEventListener("click", function () {
  if (!quizState) {
    return;
  }

  const question = quizState.questions[quizState.index];

  if (question && question.word) {
    speakWord(question.word.hanzi, question.word.pinyin);
  }
});
elements.unitPracticeButton.addEventListener("click", function () {
  if (activeUnit) {
    startPractice({
      scope: activeUnit.id,
      mode: "meaning",
      review: false,
      kind: "practice",
      count: 10
    });
  }
});
elements.markUnitButton.addEventListener("click", toggleActiveUnitCompletion);
elements.goldLesson.addEventListener("click", handleGoldLessonClick);
elements.goldLesson.addEventListener("input", function (event) {
  if (
    goldLessonState &&
    event.target.matches("[data-gold-production-input]")
  ) {
    goldLessonState.productionText = event.target.value;
    if (goldLessonState.tutorSourceText !== event.target.value) {
      goldLessonState.tutorStatus = "";
      goldLessonState.tutorFeedback = null;
      goldLessonState.tutorError = "";
      goldLessonState.tutorSourceText = "";
    }
    saveGoldLessonState();
    updateGoldUnitVocabularyFeedback(activeUnit?.lesson?.produce);
    updateGoldProductionFeedback(activeUnit?.lesson?.produce);
    updateGoldTutorPanel(activeUnit?.lesson?.produce);
    renderGoldLessonActions();
  }
});
elements.goldLesson.addEventListener("change", function (event) {
  const productionCheck = event.target.closest("[data-gold-production-check]");

  if (!goldLessonState || !productionCheck) {
    return;
  }

  goldLessonState.productionChecks[
    Number(productionCheck.dataset.goldProductionCheck)
  ] = productionCheck.checked;
  saveGoldLessonState();
  renderGoldLesson();
});
elements.goldLessonBackButton.addEventListener("click", retreatGoldLessonStage);
elements.goldLessonNextButton.addEventListener("click", advanceGoldLessonStage);
elements.guidedWordAudioButton.addEventListener("click", function () {
  const word = getActiveGuidedWord();

  if (word) {
    speakWord(word.hanzi);
  }
});
elements.guidedExampleAudioButton.addEventListener("click", function () {
  const word = getActiveGuidedWord();

  if (word && word.example) {
    speakWord(word.example.hanzi);
  }
});
elements.revealGuidedWordButton.addEventListener("click", revealGuidedWord);
elements.guidedAgainButton.addEventListener("click", function () {
  checkGuidedWord(false);
});
elements.guidedRememberedButton.addEventListener("click", function () {
  checkGuidedWord(true);
});
elements.previousGuidedWordButton.addEventListener("click", function () {
  moveGuidedWord(-1);
});
elements.nextGuidedWordButton.addEventListener("click", function () {
  moveGuidedWord(1);
});
elements.toggleUnitWordListButton.addEventListener("click", toggleUnitWordList);
elements.startSrsReviewButton.addEventListener("click", function () {
  startPractice({
    scope: "srs-due",
    mode: "mixed",
    review: true,
    kind: "practice",
    count: 10
  });
});
elements.startPracticeButton.addEventListener("click", function () {
  startPractice({
    scope: elements.practiceScope.value,
    mode: elements.practiceMode.value,
    review: false,
    kind: "practice",
    count: 10
  });
});
elements.practiceRecommendationButton.addEventListener("click", function () {
  startAdaptiveFocusMission("", getAdaptiveStudyPlan());
});
elements.startListeningButton.addEventListener("click", function () {
  startPractice({
    scope: elements.practiceScope.value,
    mode: "listening",
    review: false,
    kind: "practice",
    count: 10
  });
});
elements.startTestButton.addEventListener("click", function () {
  startPractice({
    scope: "all",
    mode: "mixed",
    review: false,
    kind: "test",
    count: 40
  });
});
elements.startGrammarButton.addEventListener("click", function () {
  startPractice({
    scope: grammarBand ? grammarBand.id : "grammar",
    mode: "grammar",
    review: false,
    kind: "grammar",
    count: 10
  });
});
elements.startGrammarReviewButton.addEventListener("click", function () {
  startPractice({
    scope: "grammar-review",
    mode: "grammar",
    review: true,
    kind: "grammar",
    count: 10
  });
});
elements.startConversationButton.addEventListener("click", startConversation);
elements.startAiConversationButton.addEventListener(
  "click",
  startAiConversation
);
elements.exitConversationButton.addEventListener("click", function () {
  conversationState = null;
  showView("practice-view");
});
elements.conversationHomeButton.addEventListener("click", function () {
  conversationState = null;
  showView("today-view");
});
elements.activityAiOpenButtons.forEach(function (button) {
  button.addEventListener("click", openActivityAiCoach);
});
elements.activityAiRequestButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    requestActivityAiCoaching(button.dataset.aiCoachRequest);
  });
});
elements.activityAiCoach.addEventListener("close", function () {
  if (activityAiController) {
    activityAiController.abort();
    activityAiController = null;
  }
});
elements.conversationPromptAudioButton.addEventListener("click", function () {
  const turn = getActiveConversationTurn();

  if (turn) {
    speakWord(turn.partner.hanzi);
  }
});
elements.aiConversationAudioButton.addEventListener("click", function () {
  if (conversationState && conversationState.mode === "ai") {
    speakWord(conversationState.currentPartner.hanzi);
  }
});
elements.aiConversationInput.addEventListener("input", function () {
  elements.aiConversationCharacterCount.textContent = String(
    elements.aiConversationInput.value.length
  );
});
elements.aiConversationInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    submitAiConversationReply();
  }
});
elements.sendAiConversationButton.addEventListener(
  "click",
  submitAiConversationReply
);
elements.conversationReplyAudioButton.addEventListener("click", function () {
  const turn = getActiveConversationTurn();
  const bestReply = turn ? getCorrectConversationChoice(turn) : null;

  if (bestReply) {
    speakWord(bestReply.hanzi);
  }
});
elements.conversationChoices.addEventListener("click", function (event) {
  const choiceButton = event.target.closest("[data-conversation-choice]");

  if (choiceButton) {
    answerConversationTurn(Number(choiceButton.dataset.conversationChoice));
  }
});
elements.nextConversationButton.addEventListener("click", nextConversationTurn);
elements.repeatConversationButton.addEventListener("click", function () {
  if (conversationState && conversationState.mode === "ai") {
    startAiConversation();
    return;
  }
  startConversation();
});
elements.conversationRailGuidedButton.addEventListener(
  "click",
  startConversation
);
elements.conversationRailAiButton.addEventListener(
  "click",
  startAiConversation
);
elements.returnToPracticeButton.addEventListener("click", function () {
  conversationState = null;
  if (connectedSessionHasNextStep()) {
    startOrContinueConnectedSession();
    return;
  }
  showView("practice-view");
});
elements.startReviewButton.addEventListener("click", function () {
  startPractice({
    scope: "review",
    mode: elements.practiceMode.value,
    review: true,
    kind: "practice",
    count: 10
  });
});
elements.dailyMissionStartButton.addEventListener(
  "click",
  startNextAdaptiveTodayMission
);
elements.insightNextButton.addEventListener("click", startRecommendedMission);
elements.progressPersonalizeButton.addEventListener(
  "click",
  openPersonalizationSetup
);
elements.profilePersonalizeButton.addEventListener(
  "click",
  openPersonalizationSetup
);
elements.profileEditPlanButton.addEventListener(
  "click",
  openPersonalizationSetup
);
elements.profileStartPlanButton.addEventListener(
  "click",
  startRecommendedMission
);
elements.profileAssessmentButton.addEventListener(
  "click",
  startAwakeningAssessment
);
elements.profileScanButton.addEventListener("click", function () {
  showView("brain-view");
});
elements.profileExportButton.addEventListener("click", exportDeviceBackup);
elements.profileImportButton.addEventListener("click", function () {
  elements.profileImportInput.click();
});
elements.profileImportInput.addEventListener("change", importDeviceBackup);
function getPracticeReturnView(config) {
  return config && config.origin === "today"
    ? "today-view"
    : config && config.origin === "journey"
      ? "learn-view"
      : config && config.origin === "brain"
        ? "brain-view"
        : "practice-view";
}

elements.exitQuizButton.addEventListener("click", function () {
  const destination = getPracticeReturnView(quizState && quizState.config);
  quizState = null;
  renderAll();
  showView(destination);
});
elements.quizHomeButton.addEventListener("click", function () {
  quizState = null;
  renderAll();
  showView("today-view");
});
elements.nextQuestionButton.addEventListener("click", nextQuestion);
elements.resultBackButton.addEventListener("click", function () {
  showView(getPracticeReturnView(lastPracticeConfig));
});
elements.resultHomeButton.addEventListener("click", function () {
  showView("today-view");
});
elements.resultRepairButton.addEventListener("click", startResultRepair);
elements.repeatPracticeButton.addEventListener("click", function () {
  startPractice(lastPracticeConfig);
});
elements.resultProgressButton.addEventListener("click", function () {
  if (resultNextUnitId) {
    const nextUnitId = resultNextUnitId;
    resultNextUnitId = null;
    openUnit(nextUnitId);
    return;
  }

  showView("learn-view");
});
elements.resetProgressButton.addEventListener("click", resetProgress);
elements.retakeAssessmentButton.addEventListener(
  "click",
  startAwakeningAssessment
);
elements.refreshBackendSummaryButton.addEventListener(
  "click",
  loadBackendProgressSummary
);
elements.deleteBackendHistoryButton.addEventListener(
  "click",
  deleteBackendHistory
);
elements.goalOptions.forEach(function (button) {
  button.addEventListener("click", function () {
    chooseLearningGoal(button.dataset.learningGoal);
  });
});
elements.cancelGoalSetupButton.addEventListener("click", function () {
  if (learningGoal) {
    showView("today-view");
  }
});
elements.learnerOptions.forEach(function (button) {
  button.addEventListener("click", function () {
    chooseLearnerPath(button.dataset.learnerPath);
  });
});
elements.cancelLearnerStartButton.addEventListener("click", function () {
  if (!onboardingState.completed) {
    updateOnboardingState("goal");
    openGoalSetup();
    return;
  }
  if (learnerPath) {
    showView("today-view");
  }
});
elements.confirmStartingLevelButton.addEventListener(
  "click",
  confirmExistingLearnerLevel
);
elements.backToLearnerStartButton.addEventListener("click", openLearnerStartSetup);
elements.onboardingMinuteOptions.forEach(function (button) {
  button.addEventListener("click", function () {
    updateQuickOnboardingPlan({
      dailyMinutes: Number(button.dataset.onboardingMinutes)
    });
  });
});
elements.onboardingInterestOptions.forEach(function (button) {
  button.addEventListener("click", function () {
    updateQuickOnboardingPlan({
      interest: button.dataset.onboardingInterest
    });
  });
});
elements.onboardingDisplayName.addEventListener("input", function () {
  updateQuickOnboardingPlan({
    displayName: elements.onboardingDisplayName.value
  });
});
elements.backFromOnboardingPlanButton.addEventListener("click", function () {
  updateOnboardingState("learner");
  openLearnerStartSetup();
});
elements.finishQuickOnboardingButton.addEventListener(
  "click",
  finishQuickOnboarding
);
elements.openFullPersonalizationButton.addEventListener("click", function () {
  updateOnboardingState("personalization", {
    quickPlan: {
      displayName: personalizationDraft.displayName,
      dailyMinutes: personalizationDraft.dailyMinutes,
      interest: personalizationDraft.interest
    }
  });
  startPersonalizationOnboarding();
});
elements.exitAssessmentButton.addEventListener("click", function () {
  assessmentSession = null;
  if (!onboardingState.completed) {
    openOnboardingPlan();
    return;
  }
  showPersonalizationSetup();
});
elements.assessmentAudioButton.addEventListener("click", function () {
  const question = getActiveAssessmentQuestion();

  if (question && question.audio) {
    speakWord(question.audio);
  }
});
elements.assessmentOptions.addEventListener("click", function (event) {
  const option = event.target.closest("[data-assessment-option]");

  if (option) {
    selectAssessmentAnswer(Number(option.dataset.assessmentOption));
  }
});
elements.assessmentNextButton.addEventListener(
  "click",
  advanceAssessment
);
elements.changeGoalButton.addEventListener("click", openGoalSetup);
elements.changeProfileButton.addEventListener("click", function () {
  learnerSetupEntryMode = "settings";
  openLearnerStartSetup();
});
elements.customizePathButton.addEventListener("click", openPersonalizationSetup);
elements.cancelPersonalizationButton.addEventListener("click", function () {
  if (personalizationEntryMode === "onboarding") {
    openOnboardingPlan();
    return;
  }

  showView("today-view");
});
elements.savePersonalizationButton.addEventListener("click", function () {
  savePersonalization(false);
});
elements.personalizationSkipAssessmentButton.addEventListener(
  "click",
  function () {
    savePersonalization(true);
  }
);
elements.personalizationBackStepButton.addEventListener(
  "click",
  function () {
    setPersonalizationStep(personalizationWizardStep - 1);
  }
);
elements.personalizationNextStepButton.addEventListener(
  "click",
  function () {
    setPersonalizationStep(personalizationWizardStep + 1);
  }
);
elements.personalizationRecommendedButton.addEventListener(
  "click",
  useRecommendedPersonalization
);
elements.personalizationOptions.forEach(function (button) {
  button.addEventListener("click", function () {
    choosePersonalizationOption(button);
  });
});
elements.profileDisplayName.addEventListener("input", function () {
  personalizationDraft.displayName = elements.profileDisplayName.value;
  renderPersonalizationPreview();
});
elements.personalizationTargetLevel.addEventListener("change", function () {
  personalizationDraft.targetLevel =
    elements.personalizationTargetLevel.value;

  if (!personalizationDraft.targetLevel) {
    personalizationDraft.examDate = "";
  }

  renderPersonalizationSetup();
});
elements.personalizationExamDate.addEventListener("change", function () {
  personalizationDraft.examDate = elements.personalizationExamDate.value;
  renderPersonalizationPreview();
});
elements.enterJourneyButton.addEventListener("click", function () {
  completeOnboardingAndStartLesson();
});
elements.jadeProfileSettingsButton.addEventListener(
  "click",
  openPersonalizationSetup
);
elements.jadeActivePlanButton.addEventListener(
  "click",
  openPersonalizationSetup
);
elements.jadePrimaryMissionButton.addEventListener(
  "click",
  function () {
    startTodayCourseAction();
  }
);
elements.connectedSessionAction.addEventListener(
  "click",
  startOrContinueConnectedSession
);
elements.connectedSessionDockAction.addEventListener(
  "click",
  startOrContinueConnectedSession
);
window.addEventListener("cfz:connected-session-change", function () {
  renderConnectedSessionUI();
});
elements.jadeAttentionButton.addEventListener("click", function () {
  showView("progress-view");
});
elements.jadeReviewButton.addEventListener("click", function () {
  startAdaptiveTodayMission("repair");
});
elements.jadeConversationButton.addEventListener("click", function () {
  startAdaptiveTodayMission("growth");
});
elements.jadeOpenPathButton.addEventListener("click", function () {
  if (learnerPath === "beginner" && !areFoundationsComplete()) {
    openFoundationExperience(true);
    return;
  }

  showView("learn-view");
});
elements.todayPrimaryButton.addEventListener("click", startTodayPrimaryAction);
elements.todayCourseButton.addEventListener("click", startTodayCourseAction);
elements.todayReviewButton.addEventListener("click", startTodayReview);
elements.todayConversationButton.addEventListener("click", startConversation);
elements.foundationsView.addEventListener("click", function (event) {
  const lessonButton = event.target.closest("[data-foundation-lesson-id]");
  const speakButton = event.target.closest("[data-foundation-speak]");
  const answerButton = event.target.closest("[data-foundation-answer]");
  const productionChoice = event.target.closest(
    "[data-foundation-production-value]"
  );
  const resultAction = event.target.closest("[data-foundation-result-action]");

  if (lessonButton) {
    openFoundationLesson(lessonButton.dataset.foundationLessonId);
  } else if (speakButton) {
    recordFoundationAudioPlay(speakButton.dataset.foundationSpeak);
    speakWord(speakButton.dataset.foundationSpeak);
  } else if (answerButton) {
    answerFoundationPractice(
      answerButton.dataset.foundationQuestionId,
      Number(answerButton.dataset.foundationAnswer)
    );
  } else if (productionChoice) {
    updateFoundationProductionValue(
      productionChoice.dataset.foundationProductionValue,
      true
    );
  } else if (resultAction) {
    handleFoundationResultAction(resultAction.dataset.foundationResultAction);
  }
});
elements.foundationsView.addEventListener("input", function (event) {
  if (event.target.matches("[data-foundation-production-input]")) {
    updateFoundationProductionValue(event.target.value, false);
  }
});
elements.foundationsView.addEventListener("change", function (event) {
  const productionCheck = event.target.closest(
    "[data-foundation-production-check]"
  );

  if (productionCheck) {
    updateFoundationProductionCheck(
      Number(productionCheck.dataset.foundationProductionCheck),
      productionCheck.checked
    );
  }
});
elements.foundationBackStageButton.addEventListener(
  "click",
  retreatFoundationStage
);
elements.foundationNextStageButton.addEventListener(
  "click",
  advanceFoundationStage
);
elements.toggleFoundationPathButton.addEventListener("click", function () {
  setFoundationPathExpanded(!foundationPathExpanded);
});
elements.exitFoundationLessonButton.addEventListener("click", function () {
  showView("today-view");
});
elements.openHsk1PathButton.addEventListener("click", function () {
  showView("learn-view");
});
elements.returnFoundationsTodayButton.addEventListener("click", function () {
  showView("today-view");
});
elements.brainInput.addEventListener("input", updateBrainCharacterCount);
elements.brainPasteSourceButton.addEventListener("click", function () {
  brainRequestId += 1;
  brainAnalysis = null;
  brainPracticeWords = [];
  elements.brainStatus.classList.remove("error");
  elements.brainStatus.textContent =
    "Paste or type Chinese, check it, then create your lesson.";
  setBrainScanStep("review");
  elements.brainInput.focus();
});
elements.brainChangeSourceButton.addEventListener("click", function () {
  setBrainScanStep("source");
});
elements.brainEditTextButton.addEventListener("click", function () {
  setBrainScanStep("review");
  elements.brainInput.focus();
});
elements.brainNewMaterialButton.addEventListener("click", resetBrainMaterial);
elements.brainPhotoInput.addEventListener("change", selectBrainPhoto);
elements.brainPhotoReadButton.addEventListener("click", readBrainPhoto);
elements.brainPhotoRemoveButton.addEventListener("click", removeBrainPhoto);
elements.brainExampleButton.addEventListener("click", function () {
  elements.brainInput.value =
    "你好！我叫王明。我正在学习汉语，因为我想去中国旅游。";
  updateBrainCharacterCount();
  elements.brainInput.focus();
});
elements.brainClearButton.addEventListener("click", clearBrainAnalysis);
elements.brainAnalyzeButton.addEventListener("click", analyzeBrainMaterial);
elements.brainPracticeButton.addEventListener("click", startBrainPractice);
elements.brainToPracticeButton.addEventListener("click", function () {
  setBrainScanStep("practice");
});
elements.brainBackToUnderstandButton.addEventListener("click", function () {
  setBrainScanStep("understand");
});
elements.brainToSaveButton.addEventListener("click", function () {
  setBrainScanStep("save");
});
elements.brainBackToPracticeButton.addEventListener("click", function () {
  setBrainScanStep("practice");
});
elements.brainFinishMaterialButton.addEventListener("click", resetBrainMaterial);
elements.brainSaveLessonButton.addEventListener("click", saveBrainLesson);
elements.brainExercises.addEventListener("click", handleBrainExerciseAction);
elements.brainSentences.addEventListener("click", function (event) {
  const wordButton = event.target.closest("[data-brain-sentence-word]");
  const sentenceButton = event.target.closest("[data-brain-sentence-audio]");

  if (wordButton) {
    speakWord(wordButton.dataset.brainSentenceWord);
  } else if (sentenceButton && brainAnalysis) {
    const sentence = brainAnalysis.sentences[Number(sentenceButton.dataset.brainSentenceAudio)];

    if (sentence) {
      speakWord(sentence.text);
    }
  }
});
elements.brainMap.addEventListener("click", function (event) {
  const speakButton = event.target.closest("[data-brain-speak-id]");

  if (!speakButton || !brainAnalysis) {
    return;
  }

  const concept = brainAnalysis.concepts.find(function (candidate) {
    return candidate.id === speakButton.dataset.brainSpeakId;
  });

  if (concept) {
    speakWord(concept.hanzi);
  }
});

elements.navButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    showView(button.dataset.view);
  });
});

bootstrap();

function loadLearningGoal() {
  try {
    const savedGoal = localStorage.getItem(LEARNING_GOAL_STORAGE_KEY);
    return Object.prototype.hasOwnProperty.call(LEARNING_GOALS, savedGoal)
      ? savedGoal
      : null;
  } catch (error) {
    return null;
  }
}

function loadLearnerPath() {
  try {
    const savedPath = localStorage.getItem(LEARNER_PATH_STORAGE_KEY);
    return ["beginner", "existing"].includes(savedPath) ? savedPath : null;
  } catch (error) {
    return null;
  }
}

function loadStartingLevel() {
  try {
    const savedLevel = localStorage.getItem(STARTING_LEVEL_STORAGE_KEY);
    return Object.prototype.hasOwnProperty.call(LEVELS, savedLevel)
      ? savedLevel
      : "hsk1";
  } catch (error) {
    return "hsk1";
  }
}

function loadPersonalization() {
  try {
    const saved = JSON.parse(localStorage.getItem(PERSONALIZATION_STORAGE_KEY));
    const displayName = sanitizeDisplayName(saved?.displayName);
    const avatar = Object.prototype.hasOwnProperty.call(
      PERSONALIZATION_LABELS.avatar,
      saved?.avatar
    )
      ? saved.avatar
      : PERSONALIZATION_DEFAULTS.avatar;
    const dailyMinutes = [5, 10, 20].includes(Number(saved?.dailyMinutes))
      ? Number(saved.dailyMinutes)
      : PERSONALIZATION_DEFAULTS.dailyMinutes;
    const savedLearningGoal = localStorage.getItem(LEARNING_GOAL_STORAGE_KEY);
    const learningGoal = Object.prototype.hasOwnProperty.call(
      PERSONALIZATION_LABELS.learningGoal,
      saved?.learningGoal
    )
      ? saved.learningGoal
      : Object.prototype.hasOwnProperty.call(
            PERSONALIZATION_LABELS.learningGoal,
            savedLearningGoal
          )
        ? savedLearningGoal
        : PERSONALIZATION_DEFAULTS.learningGoal;
    const focusSkill = Object.prototype.hasOwnProperty.call(
      PERSONALIZATION_LABELS.focusSkill,
      saved?.focusSkill
    )
      ? saved.focusSkill
      : PERSONALIZATION_DEFAULTS.focusSkill;
    const interest = Object.prototype.hasOwnProperty.call(
      PERSONALIZATION_LABELS.interest,
      saved?.interest
    )
      ? saved.interest
      : PERSONALIZATION_DEFAULTS.interest;
    const activityPreference = Object.prototype.hasOwnProperty.call(
      PERSONALIZATION_LABELS.activityPreference,
      saved?.activityPreference
    )
      ? saved.activityPreference
      : PERSONALIZATION_DEFAULTS.activityPreference;
    const supportMode = Object.prototype.hasOwnProperty.call(
      PERSONALIZATION_LABELS.supportMode,
      saved?.supportMode
    )
      ? saved.supportMode
      : PERSONALIZATION_DEFAULTS.supportMode;
    const targetLevel = Object.prototype.hasOwnProperty.call(
      LEVELS,
      saved?.targetLevel
    )
      ? saved.targetLevel
      : learningGoal === "everyday"
        ? ""
        : selectedLevel;
    const examDate = /^\d{4}-\d{2}-\d{2}$/.test(
      String(saved?.examDate || "")
    )
      ? saved.examDate
      : "";

    return {
      displayName,
      avatar,
      learningGoal,
      targetLevel,
      examDate,
      dailyMinutes,
      focusSkill,
      interest,
      activityPreference,
      supportMode
    };
  } catch (error) {
    return { ...PERSONALIZATION_DEFAULTS };
  }
}

function loadScholarProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(SCHOLAR_PROFILE_STORAGE_KEY));

    if (
      !saved ||
      !saved.skillScores ||
      typeof saved.skillScores !== "object" ||
      !Number.isFinite(saved.overallReadiness)
    ) {
      return null;
    }

    return saved;
  } catch (error) {
    return null;
  }
}

function loadOnboardingState() {
  try {
    const saved = JSON.parse(localStorage.getItem(ONBOARDING_STORAGE_KEY));

    if (saved && typeof saved === "object" && typeof saved.stage === "string") {
      return {
        stage: saved.stage,
        completed: Boolean(saved.completed),
        startedAt: saved.startedAt || null,
        completedAt: saved.completedAt || null,
        activationStarted: Boolean(saved.activationStarted),
        activationCompleted: Boolean(saved.activationCompleted),
        quickPlan:
          saved.quickPlan && typeof saved.quickPlan === "object"
            ? {
                displayName: sanitizeDisplayName(saved.quickPlan.displayName),
                dailyMinutes: [5, 10, 20].includes(Number(saved.quickPlan.dailyMinutes))
                  ? Number(saved.quickPlan.dailyMinutes)
                  : 10,
                interest: Object.prototype.hasOwnProperty.call(
                  PERSONALIZATION_LABELS.interest,
                  saved.quickPlan.interest
                ) ? saved.quickPlan.interest : "daily-life"
              }
            : null
      };
    }
  } catch (error) {
    console.warn("Onboarding progress could not be read on this device.");
  }

  const legacyLearner = Boolean(learningGoal && learnerPath);

  return {
    stage: legacyLearner ? "complete" : "goal",
    completed: legacyLearner,
    startedAt: null,
    completedAt: legacyLearner ? new Date().toISOString() : null,
    activationStarted: legacyLearner,
    activationCompleted: legacyLearner,
    quickPlan: null
  };
}

function initializeLearnerProfileV2() {
  if (
    !window.CFZLearnerProfileStore ||
    typeof window.CFZLearnerProfileStore.initializeFromLegacy !== "function"
  ) {
    return null;
  }

  return window.CFZLearnerProfileStore.initializeFromLegacy({
    personalization,
    learningGoal,
    learnerPath,
    selectedLevel,
    scholarProfile
  });
}

function refreshLearnerProfileV2() {
  if (
    !window.CFZLearnerProfileStore ||
    typeof window.CFZLearnerProfileStore.initializeFromLegacy !== "function"
  ) {
    return null;
  }

  const analytics =
    window.CFZLearningModel &&
    typeof window.CFZLearningModel.getSkillAnalytics === "function"
      ? window.CFZLearningModel.getSkillAnalytics(
          scholarProfile,
          selectedLevel
        )
      : [];
  const nextUnit =
    curriculum && Array.isArray(curriculum.units) ? getNextUnit() : null;

  learnerProfileV2 =
    window.CFZLearnerProfileStore.initializeFromLegacy({
      personalization,
      learningGoal,
      learnerPath,
      selectedLevel,
      scholarProfile,
      analytics,
      dueCount:
        curriculum && allWords.length ? getDueWords().length : 0,
      currentUnitId: nextUnit ? nextUnit.id : null
    });

  return learnerProfileV2;
}

async function syncLearnerProfileV2(options) {
  const settings = options && typeof options === "object" ? options : {};
  const store = window.CFZLearnerProfileStore;

  if (!store) {
    return null;
  }

  const profile = refreshLearnerProfileV2();

  if (!profile) {
    return null;
  }

  try {
    const profileResponse = await fetch("/api/learner/profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Learner-Id": anonymousLearnerId
      },
      body: JSON.stringify(profile)
    });

    if (!profileResponse.ok) {
      throw new Error(
        "Profile API returned HTTP " + profileResponse.status
      );
    }

    const saved = await profileResponse.json();

    if (
      saved.profile &&
      typeof store.updateProfile === "function"
    ) {
      learnerProfileV2 = store.updateProfile(saved.profile);
    }

    if (
      settings.flushEvents === false ||
      typeof store.getPendingEvents !== "function"
    ) {
      return learnerProfileV2;
    }

    const pendingEvents = store.getPendingEvents().slice(0, 100);

    if (!pendingEvents.length) {
      return learnerProfileV2;
    }

    const eventResponse = await fetch("/api/learner/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Learner-Id": anonymousLearnerId
      },
      body: JSON.stringify({ events: pendingEvents })
    });

    if (!eventResponse.ok) {
      throw new Error(
        "Learning event API returned HTTP " + eventResponse.status
      );
    }

    const eventResult = await eventResponse.json();

    if (
      typeof store.acknowledgePendingEvents === "function" &&
      Array.isArray(eventResult.acceptedEventIds)
    ) {
      store.acknowledgePendingEvents(eventResult.acceptedEventIds);
    }

    return learnerProfileV2;
  } catch (error) {
    console.warn(
      "Personalization V2 remains saved on this device, but backend sync is pending.",
      error
    );
    return learnerProfileV2;
  }
}

function updateOnboardingState(stage, changes) {
  const updates = changes && typeof changes === "object" ? changes : {};

  onboardingState = {
    ...onboardingState,
    ...updates,
    stage: stage,
    startedAt:
      onboardingState.startedAt ||
      (stage === "goal" ? new Date().toISOString() : null)
  };

  try {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(onboardingState));
  } catch (error) {
    console.warn("Onboarding progress could not be saved on this device.");
  }
}

function getOnboardingInitialView() {
  if (onboardingState.completed) {
    return "today-view";
  }

  if (onboardingState.stage === "learner") {
    return "learner-start-view";
  }

  if (
    onboardingState.stage === "plan" ||
    onboardingState.stage === "assessment"
  ) {
    personalizationEntryMode = "onboarding";
    learnerSetupEntryMode = "onboarding";
    prepareQuickOnboardingPlan();
    return "onboarding-plan-view";
  }

  if (onboardingState.stage === "personalization") {
    personalizationEntryMode = "onboarding";
    learnerSetupEntryMode = "onboarding";
    return "personalization-view";
  }

  if (onboardingState.stage === "result") {
    return "path-ready-view";
  }

  return "goal-setup-view";
}

function recordJourneyEvent(name, details) {
  if (
    window.CFZLearningModel &&
    typeof window.CFZLearningModel.recordJourneyEvent === "function"
  ) {
    window.CFZLearningModel.recordJourneyEvent(name, details);
  }
}

function openPersonalizationSetup() {
  personalizationEntryMode = "settings";
  showPersonalizationSetup();
}

function startPersonalizationOnboarding() {
  personalizationEntryMode = "onboarding";
  showPersonalizationSetup();
}

function prepareQuickOnboardingPlan() {
  const savedPlan =
    onboardingState.quickPlan && typeof onboardingState.quickPlan === "object"
      ? onboardingState.quickPlan
      : {};
  const dailyMinutes = [5, 10, 20].includes(Number(savedPlan.dailyMinutes))
    ? Number(savedPlan.dailyMinutes)
    : personalization.dailyMinutes;
  const interest = Object.prototype.hasOwnProperty.call(
    PERSONALIZATION_LABELS.interest,
    savedPlan.interest
  )
    ? savedPlan.interest
    : personalization.interest;

  personalizationDraft = {
    ...personalization,
    displayName: sanitizeDisplayName(
      savedPlan.displayName || personalization.displayName
    ),
    learningGoal: learningGoal || PERSONALIZATION_DEFAULTS.learningGoal,
    targetLevel:
      (learningGoal || personalization.learningGoal) === "everyday"
        ? ""
        : selectedLevel,
    dailyMinutes: dailyMinutes,
    interest: interest,
    focusSkill: "balanced",
    activityPreference: "varied",
    supportMode: learnerPath === "beginner" ? "guided" : "adaptive"
  };
  renderQuickOnboardingPlan();
}

function openOnboardingPlan() {
  personalizationEntryMode = "onboarding";
  learnerSetupEntryMode = "onboarding";
  updateOnboardingState("plan", {
    quickPlan:
      onboardingState.quickPlan || {
        displayName: personalization.displayName,
        dailyMinutes: personalization.dailyMinutes,
        interest: personalization.interest
      }
  });
  prepareQuickOnboardingPlan();
  showView("onboarding-plan-view");
}

function renderQuickOnboardingPlan() {
  const name = sanitizeDisplayName(personalizationDraft.displayName);
  const minutes = personalizationDraft.dailyMinutes;
  const interestLabel =
    PERSONALIZATION_LABELS.interest[personalizationDraft.interest] ||
    PERSONALIZATION_LABELS.interest["daily-life"];
  const levelLabel =
    learnerPath === "beginner" ? "Mandarin Foundations" : LEVELS[selectedLevel].label;
  const goal = LEARNING_GOALS[learningGoal] || LEARNING_GOALS.both;
  const missionTitles = {
    everyday: "Use Chinese in one real " + interestLabel.toLowerCase() + " moment",
    hsk: "Begin " + levelLabel + " with one focused checkpoint",
    both: "Learn one " + levelLabel + " skill you can actually use"
  };

  elements.onboardingDisplayName.value =
    personalizationDraft.displayName === "Scholar"
      ? ""
      : personalizationDraft.displayName;
  elements.onboardingMinuteOptions.forEach(function (button) {
    const selected =
      Number(button.dataset.onboardingMinutes) === Number(minutes);
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  elements.onboardingInterestOptions.forEach(function (button) {
    const selected =
      button.dataset.onboardingInterest === personalizationDraft.interest;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  elements.onboardingMissionTitle.textContent =
    learnerPath === "beginner"
      ? "Meet Mandarin through sound, tone, and your first greeting"
      : missionTitles[learningGoal] || missionTitles.both;
  elements.onboardingMissionCopy.textContent =
    name +
    ", this " +
    minutes +
    "-minute mission starts at " +
    levelLabel +
    " and uses " +
    interestLabel.toLowerCase() +
    " context. " +
    formatGoalLabel(goal.label) +
    " remains your destination.";
  elements.onboardingMissionMeta.textContent = minutes + " min";
  elements.finishQuickOnboardingButton.textContent =
    learnerPath === "beginner"
      ? "Build my first mission"
      : "Check my level & build mission";
}

function updateQuickOnboardingPlan(changes) {
  const nextPlan = {
    displayName: sanitizeDisplayName(
      Object.prototype.hasOwnProperty.call(changes, "displayName")
        ? changes.displayName
        : personalizationDraft.displayName
    ),
    dailyMinutes: Object.prototype.hasOwnProperty.call(changes, "dailyMinutes")
      ? Number(changes.dailyMinutes)
      : personalizationDraft.dailyMinutes,
    interest: Object.prototype.hasOwnProperty.call(changes, "interest")
      ? changes.interest
      : personalizationDraft.interest
  };

  personalizationDraft.displayName = nextPlan.displayName;
  personalizationDraft.dailyMinutes = nextPlan.dailyMinutes;
  personalizationDraft.interest = nextPlan.interest;
  updateOnboardingState("plan", { quickPlan: nextPlan });
  renderQuickOnboardingPlan();
}

function finishQuickOnboarding() {
  personalizationDraft.learningGoal =
    learningGoal || PERSONALIZATION_DEFAULTS.learningGoal;
  personalizationDraft.targetLevel =
    learningGoal === "everyday" ? "" : selectedLevel;
  personalizationDraft.focusSkill = "balanced";
  personalizationDraft.activityPreference = "varied";
  personalizationDraft.supportMode =
    learnerPath === "beginner" ? "guided" : "adaptive";
  savePersonalization(learnerPath === "beginner");
}

function showPersonalizationSetup() {
  const onboardingQuickPlan =
    personalizationEntryMode === "onboarding" &&
    onboardingState.quickPlan &&
    typeof onboardingState.quickPlan === "object"
      ? onboardingState.quickPlan
      : null;
  personalizationDraft = {
    ...personalization,
    ...(onboardingQuickPlan || {}),
    learningGoal: learningGoal || PERSONALIZATION_DEFAULTS.learningGoal,
    targetLevel:
      (learningGoal || personalization.learningGoal) === "everyday"
        ? ""
        : !onboardingState.completed
          ? selectedLevel
          : personalization.targetLevel || selectedLevel
  };
  personalizationWizardStep = 0;
  renderPersonalizationSetup();
  showView("personalization-view");
}

function setPersonalizationStep(nextStep) {
  personalizationWizardStep = Math.max(
    0,
    Math.min(Number(nextStep) || 0, PERSONALIZATION_STEP_CONTENT.length - 1)
  );
  renderPersonalizationSetup();

  const activeStep = elements.personalizationSteps[personalizationWizardStep];

  if (activeStep) {
    activeStep.focus({ preventScroll: true });
  }
}

function useRecommendedPersonalization() {
  personalizationDraft = {
    ...PERSONALIZATION_DEFAULTS,
    displayName: sanitizeDisplayName(personalizationDraft.displayName),
    targetLevel: selectedLevel,
    examDate: ""
  };
  personalizationWizardStep = PERSONALIZATION_STEP_CONTENT.length - 1;
  renderPersonalizationSetup();
}

function choosePersonalizationOption(button) {
  const group = button.closest("[data-personalization-group]");

  if (!group) {
    return;
  }

  const key = group.dataset.personalizationGroup;
  const value = button.dataset.personalizationValue;

  if (key === "dailyMinutes") {
    personalizationDraft.dailyMinutes = Number(value);
  } else if (key === "learningGoal") {
    personalizationDraft.learningGoal = value;
    personalizationDraft.targetLevel =
      value === "everyday"
        ? ""
        : personalizationDraft.targetLevel || selectedLevel;
    if (value === "everyday") {
      personalizationDraft.examDate = "";
    }
  } else if (key === "focusSkill") {
    personalizationDraft.focusSkill = value;
  } else if (key === "interest") {
    personalizationDraft.interest = value;
  } else if (key === "activityPreference") {
    personalizationDraft.activityPreference = value;
  } else if (key === "supportMode") {
    personalizationDraft.supportMode = value;
  } else if (key === "avatar") {
    personalizationDraft.avatar = value;
  }

  renderPersonalizationSetup();
}

function renderPersonalizationSetup() {
  const stepContent =
    PERSONALIZATION_STEP_CONTENT[personalizationWizardStep] ||
    PERSONALIZATION_STEP_CONTENT[0];
  const isFinalStep =
    personalizationWizardStep === PERSONALIZATION_STEP_CONTENT.length - 1;

  if (elements.profileDisplayName.value !== personalizationDraft.displayName) {
    elements.profileDisplayName.value = personalizationDraft.displayName;
  }
  elements.personalizationTargetLevel.value =
    personalizationDraft.targetLevel || "";
  elements.personalizationExamDate.value =
    personalizationDraft.examDate || "";
  elements.personalizationExamDate.disabled =
    !personalizationDraft.targetLevel;

  elements.personalizationOptions.forEach(function (button) {
    const group = button.closest("[data-personalization-group]");
    const key = group ? group.dataset.personalizationGroup : "";
    const selected = String(personalizationDraft[key]) === button.dataset.personalizationValue;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });

  elements.personalizationSteps.forEach(function (step, index) {
    step.hidden = index !== personalizationWizardStep;
  });
  elements.personalizationStepCopy.textContent =
    "STEP " +
    (personalizationWizardStep + 1) +
    " OF " +
    PERSONALIZATION_STEP_CONTENT.length;
  elements.personalizationStepFill.style.width =
    ((personalizationWizardStep + 1) /
      PERSONALIZATION_STEP_CONTENT.length) *
      100 +
    "%";
  elements.personalizationProgressTrack.setAttribute(
    "aria-valuenow",
    String(personalizationWizardStep + 1)
  );
  elements.personalizationProgressTrack.setAttribute(
    "aria-valuemax",
    String(PERSONALIZATION_STEP_CONTENT.length)
  );
  elements.personalizationStepKicker.textContent = stepContent.kicker;
  elements.personalizationTitle.textContent = stepContent.title;
  elements.personalizationStepDescription.textContent =
    stepContent.description;
  elements.personalizationCoachCopy.textContent = stepContent.coach;
  elements.personalizationBackStepButton.hidden =
    personalizationWizardStep === 0;
  elements.personalizationNextStepButton.hidden = isFinalStep;
  const beginnerOnboarding =
    personalizationEntryMode === "onboarding" && learnerPath === "beginner";
  elements.savePersonalizationButton.hidden =
    !isFinalStep || beginnerOnboarding;
  elements.personalizationSkipAssessmentButton.hidden =
    !isFinalStep || personalizationEntryMode !== "onboarding";

  elements.cancelPersonalizationButton.textContent =
    personalizationEntryMode === "onboarding" ? "← Back" : "×";
  elements.cancelPersonalizationButton.setAttribute(
    "aria-label",
    personalizationEntryMode === "onboarding"
      ? "Return to starting point"
      : "Cancel personalization"
  );
  elements.savePersonalizationButton.textContent =
    personalizationEntryMode === "onboarding"
      ? "Take short placement check"
      : "Save my path";
  elements.personalizationSkipAssessmentButton.textContent =
    learnerPath === "beginner"
      ? "Build my beginner path"
      : "Use my choices without a test";
  renderPersonalizationPreview();
}

function renderPersonalizationPreview() {
  const name = sanitizeDisplayName(personalizationDraft.displayName);
  const goalLabel =
    PERSONALIZATION_LABELS.learningGoal[personalizationDraft.learningGoal];
  const focusLabel =
    PERSONALIZATION_LABELS.focusSkill[personalizationDraft.focusSkill];
  const interestLabel =
    PERSONALIZATION_LABELS.interest[personalizationDraft.interest];
  const activityLabel =
    PERSONALIZATION_LABELS.activityPreference[
      personalizationDraft.activityPreference
    ];
  const supportLabel =
    PERSONALIZATION_LABELS.supportMode[personalizationDraft.supportMode];
  const targetLabel = personalizationDraft.targetLevel
    ? LEVELS[personalizationDraft.targetLevel].label
    : "Everyday fluency";
  const examDateLabel = personalizationDraft.examDate
    ? new Date(
        personalizationDraft.examDate + "T12:00:00"
      ).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric"
      })
    : "No exam date";
  const profileTitles = {
    balanced: "Balanced Scholar",
    listening: "Sound Pathfinder",
    speaking: "Conversation Adventurer",
    grammar: "Sentence Architect",
    characters: "Character Keeper"
  };
  const profileCopy = {
    everyday: "Real-world communication shaped around situations you care about.",
    hsk: "Structured HSK progress with a clear priority for every session.",
    both: "Practical Chinese and HSK progress in one connected daily route."
  };
  const routeMinutes = {
    5: [1, 3, 1],
    10: [2, 5, 3],
    20: [4, 10, 6]
  }[personalizationDraft.dailyMinutes] || [2, 5, 3];

  elements.personalizationPreview.textContent =
    name +
    " · " +
    goalLabel +
    " · " +
    targetLabel +
    " · " +
    personalizationDraft.dailyMinutes +
    " minutes · " +
    focusLabel +
    " · " +
    activityLabel +
    " · " +
    supportLabel +
    " · " +
    interestLabel;
  elements.calibrationPotentialTitle.textContent =
    profileTitles[personalizationDraft.focusSkill] || profileTitles.balanced;
  elements.calibrationPotentialCopy.textContent =
    profileCopy[personalizationDraft.learningGoal] || profileCopy.both;
  elements.calibrationGoal.textContent = goalLabel;
  elements.calibrationRhythm.textContent =
    personalizationDraft.dailyMinutes + " min";
  elements.calibrationFocus.textContent = focusLabel;
  elements.calibrationInterest.textContent = interestLabel;
  elements.personalizationTargetSummary.textContent =
    personalizationDraft.targetLevel
      ? targetLabel + " is your destination"
      : "Practical fluency is your destination";
  elements.personalizationTargetDetail.textContent =
    personalizationDraft.targetLevel
      ? examDateLabel +
        " · current course remains " +
        LEVELS[selectedLevel].label
      : "No exam deadline. Recommendations will prioritize useful communication.";
  elements.calibrationRouteWarmup.textContent =
    routeMinutes[0] +
    " min · " +
    (personalizationDraft.activityPreference === "immersive"
      ? "Context warm-up"
      : personalizationDraft.activityPreference === "guided"
        ? "Guided discovery"
        : "Recall warm-up");
  elements.calibrationRouteFocus.textContent =
    routeMinutes[1] +
    " min · " +
    (personalizationDraft.focusSkill === "balanced"
      ? "Connected skill practice"
      : focusLabel + " training");
  elements.calibrationRouteApply.textContent =
    routeMinutes[2] + " min · " + interestLabel + " challenge";
}

function savePersonalization(skipAssessment) {
  const nextLearningGoal = Object.prototype.hasOwnProperty.call(
    PERSONALIZATION_LABELS.learningGoal,
    personalizationDraft.learningGoal
  )
    ? personalizationDraft.learningGoal
    : PERSONALIZATION_DEFAULTS.learningGoal;

  learningGoal = nextLearningGoal;
  personalization = {
    ...personalizationDraft,
    learningGoal: nextLearningGoal,
    targetLevel:
      nextLearningGoal === "everyday"
        ? ""
        : Object.prototype.hasOwnProperty.call(
              LEVELS,
              personalizationDraft.targetLevel
            )
          ? personalizationDraft.targetLevel
          : selectedLevel,
    examDate:
      nextLearningGoal !== "everyday" &&
      /^\d{4}-\d{2}-\d{2}$/.test(
        String(personalizationDraft.examDate || "")
      )
        ? personalizationDraft.examDate
        : "",
    displayName: sanitizeDisplayName(personalizationDraft.displayName),
    activityPreference: Object.prototype.hasOwnProperty.call(
      PERSONALIZATION_LABELS.activityPreference,
      personalizationDraft.activityPreference
    )
      ? personalizationDraft.activityPreference
      : PERSONALIZATION_DEFAULTS.activityPreference,
    supportMode: Object.prototype.hasOwnProperty.call(
      PERSONALIZATION_LABELS.supportMode,
      personalizationDraft.supportMode
    )
      ? personalizationDraft.supportMode
      : PERSONALIZATION_DEFAULTS.supportMode
  };
  personalizationDraft = { ...personalization };
  document.body.dataset.supportMode = personalization.supportMode;

  try {
    localStorage.setItem(LEARNING_GOAL_STORAGE_KEY, learningGoal);
    localStorage.setItem(
      PERSONALIZATION_STORAGE_KEY,
      JSON.stringify(personalization)
    );
  } catch (error) {
    console.warn("Your personalized study plan could not be saved on this device.");
  }

  renderToday();
  renderPracticeRecommendation();

  recordJourneyEvent("personalization_completed", {
    goal: learningGoal,
    targetLevel: personalization.targetLevel || "everyday",
    examDate: personalization.examDate || "none",
    minutes: personalization.dailyMinutes,
    focus: personalization.focusSkill,
    interest: personalization.interest,
    activityPreference: personalization.activityPreference,
    supportMode: personalization.supportMode
  });
  syncLearnerProfileV2({ flushEvents: false });

  if (personalizationEntryMode === "onboarding") {
    if (skipAssessment) {
      scholarProfile = null;
      try {
        localStorage.removeItem(SCHOLAR_PROFILE_STORAGE_KEY);
      } catch (error) {
        console.warn("An older placement result could not be cleared.");
      }
      syncLearnerProfileV2({ flushEvents: false });
      updateOnboardingState("result");
      recordJourneyEvent(
        learnerPath === "beginner"
          ? "assessment_skipped_beginner"
          : "assessment_skipped",
        { path: learnerPath, level: selectedLevel }
      );
      renderPathReady();
      renderScholarProfile();
      showView("path-ready-view");
      window.setTimeout(function () {
        if (window.CFZMotion) {
          window.CFZMotion.awakenProfile();
        }
      }, 80);
      return;
    }

    updateOnboardingState("assessment");
    startAwakeningAssessment();
    return;
  }

  showView("today-view");
}

async function startAwakeningAssessment() {
  if (!onboardingState.completed) {
    updateOnboardingState("assessment");
    recordJourneyEvent("assessment_started", {
      path: learnerPath || "existing",
      level: selectedLevel
    });
  }
  assessmentSession = {
    mode: "diagnostic",
    questions: [],
    index: 0,
    selectedIndex: null,
    answers: [],
    loading: true
  };
  elements.assessmentLoading.classList.remove("hidden");
  elements.assessmentQuestionStage.classList.add("hidden");
  elements.assessmentStatus.textContent = "";
  elements.assessmentNextButton.disabled = true;
  elements.assessmentNextButton.textContent = "Preparing assessment…";
  showView("assessment-view");

  try {
    const query =
      "?mode=diagnostic&path=" +
      encodeURIComponent(learnerPath || "beginner") +
      "&level=" +
      encodeURIComponent(selectedLevel);
    const response = await fetch("/api/assessment" + query);

    if (!response.ok) {
      throw new Error("Assessment request failed");
    }

    const assessment = await response.json();

    if (!assessment || !Array.isArray(assessment.questions) || !assessment.questions.length) {
      throw new Error("Assessment has no questions");
    }

    assessmentSession.questions = assessment.questions;
    assessmentSession.mode = assessment.mode || "diagnostic";
    assessmentSession.loading = false;
    renderAssessmentQuestion();
  } catch (error) {
    console.error(error);
    elements.assessmentLoading.classList.remove("hidden");
    elements.assessmentLoading.textContent =
      "The assessment could not load. Make sure the local server is running, then try again.";
    elements.assessmentStatus.textContent = "Your current progress has not changed.";
    elements.assessmentNextButton.disabled = false;
    elements.assessmentNextButton.textContent = "Try again";
    assessmentSession = null;
  }
}

function getActiveAssessmentQuestion() {
  return assessmentSession &&
    Array.isArray(assessmentSession.questions)
    ? assessmentSession.questions[assessmentSession.index]
    : null;
}

function renderAssessmentQuestion() {
  const question = getActiveAssessmentQuestion();

  if (!question) {
    return;
  }

  const visibleIndex = assessmentSession.index + 1;
  const questionCount = assessmentSession.questions.length;
  const completion = Math.round(
    (assessmentSession.index / questionCount) * 100
  );
  const skillLabel = formatScholarSkill(question.skill);

  elements.assessmentLoading.classList.add("hidden");
  elements.assessmentQuestionStage.classList.remove("hidden");
  elements.assessmentStepLabel.textContent =
    assessmentSession.mode === "diagnostic"
      ? "Full six-skill diagnostic"
      : "Awakening assessment";
  elements.assessmentProgressCopy.textContent =
    "Question " + visibleIndex + " of " + questionCount;
  elements.assessmentSkillSeal.textContent = getAssessmentSkillSeal(
    question.skill
  );
  elements.assessmentProgress.setAttribute("aria-valuemax", String(questionCount));
  elements.assessmentProgress.setAttribute(
    "aria-valuenow",
    String(assessmentSession.index)
  );
  elements.assessmentProgressFill.style.width = completion + "%";
  elements.assessmentCoachCopy.textContent =
    getAssessmentCoachCopy(question.skill, visibleIndex);
  elements.assessmentSkillLabel.textContent =
    skillLabel + " · Estimated HSK " + question.hskLevel;
  elements.assessmentTitle.textContent = question.prompt;
  elements.assessmentSupport.textContent = question.support;
  elements.assessmentAudioButton.classList.toggle(
    "hidden",
    !question.audio
  );
  elements.assessmentOptions.innerHTML = question.options
    .map(function (option, index) {
      return (
        '<button class="assessment-option" type="button" data-assessment-option="' +
        index +
        '"><span>' +
        String.fromCharCode(65 + index) +
        "</span><strong>" +
        escapeHtml(option) +
        "</strong></button>"
      );
    })
    .join("");
  elements.assessmentStatus.textContent = "";
  elements.assessmentNextButton.disabled = true;
  elements.assessmentNextButton.textContent = "Choose an answer";
  assessmentSession.selectedIndex = null;
}

function selectAssessmentAnswer(answerIndex) {
  const question = getActiveAssessmentQuestion();

  if (
    !question ||
    !Number.isInteger(answerIndex) ||
    !question.options[answerIndex]
  ) {
    return;
  }

  assessmentSession.selectedIndex = answerIndex;
  Array.from(elements.assessmentOptions.children).forEach(
    function (option, index) {
      const selected = index === answerIndex;
      option.classList.toggle("selected", selected);
      option.setAttribute("aria-pressed", String(selected));
    }
  );
  elements.assessmentNextButton.disabled = false;
  elements.assessmentNextButton.textContent =
    assessmentSession.index === assessmentSession.questions.length - 1
      ? "Reveal my Scholar Profile"
      : "Continue";
}

async function advanceAssessment() {
  if (!assessmentSession) {
    startAwakeningAssessment();
    return;
  }

  const question = getActiveAssessmentQuestion();

  if (!question || !Number.isInteger(assessmentSession.selectedIndex)) {
    return;
  }

  const answer = {
    questionId: question.id,
    answerIndex: assessmentSession.selectedIndex
  };
  const existingAnswerIndex = assessmentSession.answers.findIndex(
    function (savedAnswer) {
      return savedAnswer.questionId === question.id;
    }
  );

  if (existingAnswerIndex >= 0) {
    assessmentSession.answers[existingAnswerIndex] = answer;
  } else {
    assessmentSession.answers.push(answer);
  }

  if (assessmentSession.index < assessmentSession.questions.length - 1) {
    assessmentSession.index += 1;
    renderAssessmentQuestion();
    return;
  }

  await finishAwakeningAssessment();
}

async function finishAwakeningAssessment() {
  elements.assessmentNextButton.disabled = true;
  elements.assessmentNextButton.textContent = "Awakening your profile…";
  elements.assessmentStatus.textContent =
    "Lóng is connecting your answers to the right learning path.";

  try {
    const response = await fetch("/api/assessment/score", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        mode: assessmentSession.mode,
        path: learnerPath || "beginner",
        startLevel: selectedLevel,
        dailyMinutes: personalization.dailyMinutes,
        historySessions: progress.attempts,
        answers: assessmentSession.answers
      })
    });

    if (!response.ok) {
      throw new Error("Assessment scoring failed");
    }

    scholarProfile = await response.json();
    localStorage.setItem(
      SCHOLAR_PROFILE_STORAGE_KEY,
      JSON.stringify(scholarProfile)
    );
    syncLearnerProfileV2({ flushEvents: false });
    assessmentSession = null;

    if (!onboardingState.completed) {
      updateOnboardingState("result");
      recordJourneyEvent("assessment_completed", {
        level: scholarProfile.estimatedLevel,
        readiness: scholarProfile.overallReadiness,
        questions: scholarProfile.answeredCount
      });
    }

    if (
      learnerPath === "existing" &&
      /^hsk[1-6]$/.test(scholarProfile.estimatedLevel) &&
      scholarProfile.estimatedLevel !== selectedLevel
    ) {
      selectedLevel = scholarProfile.estimatedLevel;
      elements.levelSelect.value = selectedLevel;
      saveLearnerSetup(selectedLevel);
      pendingViewAfterBootstrap = "path-ready-view";
      bootstrap();
      return;
    }

    renderPathReady();
    renderScholarProfile();
    showView("path-ready-view");
    window.setTimeout(function () {
      if (window.CFZMotion) {
        window.CFZMotion.awakenProfile();
      }
    }, 80);
  } catch (error) {
    console.error(error);
    elements.assessmentStatus.textContent =
      "The answers could not be scored. Nothing was lost; please try once more.";
    elements.assessmentNextButton.disabled = false;
    elements.assessmentNextButton.textContent = "Try scoring again";
  }
}

function getAssessmentSkillSeal(skill) {
  return {
    vocabulary: "词",
    listening: "听",
    reading: "读",
    grammar: "法",
    hanzi: "字",
    production: "说"
  }[skill] || "醒";
}

function getAssessmentCoachCopy(skill, questionNumber) {
  const copy = {
    vocabulary: "Let’s see which words are already familiar.",
    listening: "Listen for meaning, not every individual sound.",
    reading: "Read the whole message before choosing.",
    grammar: "Follow the relationship between the sentence parts.",
    hanzi: "Use the character shape and sound together.",
    production: "Choose the response you would naturally want to say."
  };

  return questionNumber === 1
    ? "This is a placement check, not a pass-or-fail test. " + copy[skill]
    : copy[skill];
}

function sanitizeDisplayName(value) {
  const name = String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 20);

  return name || PERSONALIZATION_DEFAULTS.displayName;
}

function renderPathReady() {
  const avatar =
    PERSONALIZATION_LABELS.avatar[personalization.avatar] ||
    PERSONALIZATION_LABELS.avatar.dragon;
  const goal = LEARNING_GOALS[learningGoal] || LEARNING_GOALS.both;
  const levelLabel =
    learnerPath === "beginner" ? "Chinese from zero" : LEVELS[selectedLevel].label;
  const adaptivePlan = getAdaptiveStudyPlan();
  const firstLesson = getFirstLessonPreview(adaptivePlan);

  elements.pathReadyFirstLessonTitle.textContent = firstLesson.title;
  elements.pathReadyFirstLessonCopy.textContent = firstLesson.copy;
  elements.pathReadyFirstLessonSteps.innerHTML = firstLesson.steps
    .map(function (step) {
      return "<li>" + escapeHtml(step) + "</li>";
    })
    .join("");
  elements.pathReadyAvatar.textContent = avatar.symbol;
  elements.pathReadyTitle.textContent =
    personalization.displayName + ", your Jade Path is ready";
  elements.pathReadyDescription.textContent =
    formatGoalLabel(goal.label) +
    " \u00b7 " +
    personalization.dailyMinutes +
    "-minute daily missions \u00b7 " +
    adaptivePlan.interestLabel +
    " contexts.";
  elements.enterJourneyButton.textContent =
    "Start today's " + personalization.dailyMinutes + "-minute mission";
  elements.pathReadyLevel.textContent = levelLabel;
  elements.pathReadyGoal.textContent = formatGoalLabel(goal.label);
  elements.pathReadyTime.textContent = personalization.dailyMinutes + " minutes";
  elements.pathReadyFocus.textContent =
    PERSONALIZATION_LABELS.focusSkill[personalization.focusSkill];
  elements.pathReadyInterest.textContent =
    PERSONALIZATION_LABELS.interest[personalization.interest];

  if (!scholarProfile) {
    elements.pathReadyReadiness.textContent =
      learnerPath === "beginner" ? "Starter" : "Personal";
    elements.pathReadyConfidence.textContent =
      learnerPath === "beginner"
        ? "No placement test needed"
        : "Route based on your choices";
    elements.pathReadyEstimate.textContent = levelLabel;
    elements.pathReadyEvidence.textContent =
      learnerPath === "beginner"
        ? "You chose to begin from zero, so the route starts with sounds, tones, and greetings."
        : "You skipped the placement check; lesson evidence will refine this route.";
    elements.pathReadyStrength.textContent = "Building your baseline";
    elements.pathReadyWeakness.textContent = adaptivePlan.focusLabel;
    elements.pathReadySkills.innerHTML = "";
    return;
  }

  elements.pathReadyReadiness.textContent =
    scholarProfile.overallReadiness + "%";
  elements.pathReadyConfidence.textContent =
    scholarProfile.confidence +
    " confidence · " +
    scholarProfile.answeredCount +
    " answers";
  elements.pathReadyEstimate.textContent =
    scholarProfile.estimatedLevelLabel;
  elements.pathReadyEvidence.textContent =
    "Estimated from a short placement check. This is not a mastery score.";
  elements.pathReadyStrength.textContent =
    formatScholarSkill(scholarProfile.strongestSkill) +
    " · placement only";
  elements.pathReadyWeakness.textContent = adaptivePlan.focusLabel;
  elements.pathReadySkills.innerHTML = buildSkillBarsMarkup(
    scholarProfile.skillScores,
    scholarProfile.skillEvidence
  );
}

function getFirstLessonPreview(adaptivePlan) {
  if (learnerPath === "beginner") {
    const lesson = foundationCurriculum ? getNextFoundationLesson() : null;

    return {
      title: lesson ? lesson.title : "Mandarin sounds and first greetings",
      copy:
        "A guided beginner lesson that starts with sound, meaning, and one useful response.",
      steps: [
        "Hear and recognise the new sounds",
        "Use one greeting with guidance",
        "Finish with a small confidence check"
      ]
    };
  }

  const nextUnit = curriculum ? getNextUnit() : null;
  const titleBySkill = {
    grammar: "Grammar repair checkpoint",
    listening: "Listening-first checkpoint",
    production: conversationLesson
      ? conversationLesson.title
      : "Guided Chinese conversation",
    hanzi: "Hanzi recognition checkpoint",
    reading: "Reading and meaning checkpoint"
  };

  return {
    title:
      titleBySkill[adaptivePlan.prioritySkill] ||
      (nextUnit ? getUnitDisplayTitle(nextUnit) : "Your first guided lesson"),
    copy: adaptivePlan.reason,
    steps: adaptivePlan.steps.slice(0, 3)
  };
}

function completeOnboardingAndStartLesson() {
  if (!onboardingState.completed) {
    updateOnboardingState("lesson", {
      completed: true,
      completedAt: new Date().toISOString(),
      activationStarted: true
    });
    recordJourneyEvent("first_lesson_started", {
      path: learnerPath,
      level: selectedLevel,
      focus: getAdaptiveStudyPlan().prioritySkill
    });
  }

  startTodayPrimaryAction();
}

function markFirstLessonCompleted(source) {
  if (!onboardingState.activationStarted || onboardingState.activationCompleted) {
    return;
  }

  updateOnboardingState("complete", { activationCompleted: true });
  recordJourneyEvent("first_lesson_completed", {
    source: source,
    level: selectedLevel
  });
}

function renderProductScreens() {
  if (!curriculum) {
    return;
  }

  renderPathWorldSummary();
  renderDailyMissionHub();
  renderInsightsOverview();
  renderProfileScreen();
}

function renderPathWorldSummary() {
  const completed = progress.completedUnits.length;
  const total = curriculum.units.length;
  const percentage = total ? Math.round((completed / total) * 100) : 0;
  const nextUnit = getNextUnit();

  elements.pathWorldProgressCopy.textContent =
    percentage +
    "% of " +
    LEVELS[selectedLevel].label +
    " complete · Next: " +
    getUnitDisplayTitle(nextUnit);
  elements.pathWorldContinueButton.textContent = completed
    ? "Continue current quest"
    : "Begin the first quest";
}

function renderDailyMissionHub() {
  ensureDailyActivity();

  const todayPlan = getAdaptiveTodayPlan(getCurrentTodayContext());
  const focusMission = todayPlan.missions[0];
  const repairMission = todayPlan.missions[1];
  const growthMission = todayPlan.missions[2];
  const nextMission =
    todayPlan.missions.find(function (mission) {
      return !mission.completed;
    }) || focusMission;

  elements.dailyMissionHubCopy.textContent =
    todayPlan.adaptivePlan.reason +
    " This route fits your " +
    todayPlan.adaptivePlan.minutes +
    "-minute rhythm.";
  elements.dailyMissionHubStatus.textContent =
    todayPlan.completedCount + " / 3 missions";
  elements.hubTaskWords.querySelector("strong").textContent =
    focusMission.title;
  elements.hubTaskListening.querySelector("strong").textContent =
    repairMission.title;
  elements.hubTaskSentence.querySelector("strong").textContent =
    growthMission.title;
  elements.hubTaskWordsStatus.textContent = focusMission.completed
    ? "Cleared · +60 XP"
    : focusMission.time + " min · Ready";
  elements.hubTaskListeningStatus.textContent = repairMission.completed
    ? "Cleared · +60 XP"
    : repairMission.time + " min · Ready";
  elements.hubTaskSentenceStatus.textContent = growthMission.completed
    ? "Cleared · +60 XP"
    : growthMission.time + " min · Ready";
  elements.hubTaskReviewStatus.textContent = "Replaced by adaptive route";
  elements.dailyMissionStartButton.textContent =
    todayPlan.completedCount === 3
      ? "Repeat focus mission"
      : "Start " + nextMission.id + " mission";

  setMissionHubTaskState(elements.hubTaskWords, focusMission.completed);
  setMissionHubTaskState(
    elements.hubTaskListening,
    repairMission.completed
  );
  setMissionHubTaskState(
    elements.hubTaskSentence,
    growthMission.completed
  );
  setMissionHubTaskState(elements.hubTaskReview, false);
}

function setMissionHubTaskState(task, complete) {
  task.classList.toggle("complete", complete);
  const marker = task.querySelector(":scope > b");

  if (marker) {
    marker.textContent = complete ? "✓" : "○";
  }
}

function getAnalyticsDisplayScore(item) {
  if (!item) {
    return null;
  }

  const candidates = [item.displayScore, item.masteryScore, item.accuracy];
  const score = candidates.find(function (candidate) {
    return Number.isFinite(Number(candidate));
  });

  return score === undefined ? null : Math.round(Number(score));
}

function renderInsightsOverview() {
  const analytics = getCombinedSkillAnalytics();
  const adaptivePlan = getAdaptiveStudyPlan();
  const reliablePractice = analytics.filter(function (item) {
    return item.reliable;
  });
  const emergingPractice = analytics
    .filter(function (item) {
      return item.attempts > 0 && !item.reliable;
    })
    .sort(function (a, b) {
      return b.attempts - a.attempts;
    })[0];
  const improving =
    reliablePractice.find(function (item) {
      return item.trend === "improving";
    }) ||
    reliablePractice.slice().sort(function (a, b) {
      return (
        (getAnalyticsDisplayScore(b) ?? -1) -
        (getAnalyticsDisplayScore(a) ?? -1)
      );
    })[0];
  const attentionCandidate = reliablePractice.slice().sort(function (a, b) {
    return (
      (getAnalyticsDisplayScore(a) ?? 101) -
      (getAnalyticsDisplayScore(b) ?? 101)
    );
  })[0] || null;
  const improvingScore = getAnalyticsDisplayScore(improving);
  const attentionScore = getAnalyticsDisplayScore(attentionCandidate);
  const attention =
    attentionCandidate && attentionScore !== null && attentionScore < 85
      ? attentionCandidate
      : null;

  elements.insightImprovedSkill.textContent = improving
    ? improving.label
    : emergingPractice
      ? emergingPractice.label + " baseline"
      : "Your first baseline";
  elements.insightImprovedDetail.textContent = improving
    ? improvingScore === null
      ? improving.attempts + " verified attempts collected."
      : improvingScore +
        "% recent mastery across " +
        improving.attempts +
        " verified attempts."
    : emergingPractice
      ? emergingPractice.attempts +
        " of 4 practice attempts collected before a dependable trend is shown."
      : "Complete a lesson to start measuring skill growth.";
  elements.insightAttentionSkill.textContent = attention
    ? attention.label
    : adaptivePlan.focusLabel;
  elements.insightAttentionDetail.textContent = attention
    ? attentionScore +
      "% recent accuracy · your next mission will reinforce this skill."
    : adaptivePlan.reason;
  elements.insightNextTitle.textContent =
    adaptivePlan.minutes + "-minute " + adaptivePlan.focusLabel.toLowerCase() + " plan";
  elements.insightNextCopy.textContent =
    adaptivePlan.sourceLabel + " · " + adaptivePlan.evidence;
  elements.insightNextButton.textContent =
    "Start " + adaptivePlan.focusLabel + " plan";
}

function renderProfileScreen() {
  const avatar =
    PERSONALIZATION_LABELS.avatar[personalization.avatar] ||
    PERSONALIZATION_LABELS.avatar.dragon;
  const analytics = getCombinedSkillAnalytics();
  const levelLabel =
    learnerPath === "beginner" ? "Foundations" : LEVELS[selectedLevel].label;
  const adaptivePlan = getAdaptiveStudyPlan();

  elements.profileLevelDisplay.textContent = levelLabel;
  elements.profileReadinessDisplay.textContent = scholarProfile
    ? "Placement: " +
      scholarProfile.estimatedLevelLabel +
      " · " +
      scholarProfile.confidence +
      " confidence"
    : "No placement estimate yet";
  elements.profileAvatarDisplay.textContent = avatar.symbol;
  elements.profileTitle.textContent = personalization.displayName;
  elements.profileSummaryCopy.textContent = scholarProfile
    ? "You are studying " +
      levelLabel +
      ". Your placement estimate remains separate, and real practice gradually becomes the stronger signal."
    : "Your route currently follows your goal and preferences. Add assessment evidence whenever you are ready.";
  elements.profileGoalDisplay.textContent = adaptivePlan.goalLabel;
  elements.profileRhythmDisplay.textContent =
    personalization.dailyMinutes + " minutes";
  elements.profileFocusDisplay.textContent =
    PERSONALIZATION_LABELS.focusSkill[personalization.focusSkill] +
    " preference";
  elements.profileInterestDisplay.textContent =
    PERSONALIZATION_LABELS.interest[personalization.interest];
  elements.profileActivityDisplay.textContent =
    PERSONALIZATION_LABELS.activityPreference[
      personalization.activityPreference
    ];
  elements.profileSupportDisplay.textContent =
    PERSONALIZATION_LABELS.supportMode[personalization.supportMode];
  elements.profilePlanSource.textContent = adaptivePlan.sourceLabel;
  elements.profilePlanTitle.textContent =
    "Your next " + adaptivePlan.minutes + "-minute route";
  elements.profilePlanFocus.textContent = adaptivePlan.focusLabel;
  elements.profilePlanReason.textContent = adaptivePlan.reason;
  elements.profilePlanEvidence.textContent = adaptivePlan.evidence;
  elements.profilePlanSteps.innerHTML = adaptivePlan.steps
    .map(function (step, index) {
      return (
        "<li><span>" +
        (index + 1) +
        "</span><strong>" +
        escapeHtml(step) +
        "</strong></li>"
      );
    })
    .join("");
  elements.profileStartPlanButton.textContent =
    "Start " + adaptivePlan.focusLabel.toLowerCase() + " plan";
  elements.profileAssessmentButton.querySelector("strong").textContent =
    scholarProfile ? "Refresh assessment" : "Take assessment";
  elements.profileSkillList.innerHTML = analytics
    .map(renderProfileSkillEvidenceRow)
    .join("");
}

function renderProfileSkillEvidenceRow(item) {
  const hasPractice = item.attempts > 0;
  const status = hasPractice
    ? Number.isFinite(item.displayScore)
      ? item.displayScore + "% mastery"
      : item.evidenceStage || "Early"
    : item.assessmentItems
      ? item.assessmentItems < 3
        ? "Early signal"
        : "Estimate"
      : "—";
  const evidence = hasPractice
    ? item.attempts +
      (item.attempts === 1
        ? " recent practice attempt"
        : " recent practice attempts") +
      " · " +
      (item.confidenceLabel ||
        (item.reliable ? "Useful evidence" : "Early signal"))
    : item.assessmentItems
      ? item.assessmentItems +
        (item.assessmentItems === 1
          ? " assessment item · not a skill score"
          : " assessment items · early estimate")
      : "No evidence yet";

  return (
    '<div class="profile-skill-row ' +
    (hasPractice ? (item.reliable ? "verified" : "building") : "estimate-only") +
    '"><span><b>' +
    escapeHtml(item.label) +
    "</b><small>" +
    escapeHtml(evidence) +
    '</small></span><div><i style="width:' +
    (Number.isFinite(item.displayScore) ? item.displayScore : 0) +
    '%"></i></div><strong>' +
    status +
    "</strong></div>"
  );
}

function startRecommendedMission() {
  const dueWords = getDueWords();
  const adaptivePlan = getAdaptiveStudyPlan();
  const weakestSkill = adaptivePlan.prioritySkill;

  if (learnerPath === "beginner") {
    startTodayPrimaryAction();
    return;
  }

  if (weakestSkill === "vocabulary" && dueWords.length) {
    startPractice({
      scope: "srs-due",
      mode: "meaning",
      review: true,
      kind: "practice",
      count: adaptivePlan.practiceCount,
      personalized: true
    });
    return;
  }

  if (weakestSkill === "grammar") {
    startPractice({
      scope: grammarBand ? grammarBand.id : "grammar",
      mode: "grammar",
      review: false,
      kind: "grammar",
      count: adaptivePlan.practiceCount,
      personalized: true
    });
    return;
  }

  if (weakestSkill === "listening") {
    startPractice({
      scope: "all",
      mode: "listening",
      review: false,
      kind: "practice",
      count: adaptivePlan.practiceCount,
      personalized: true
    });
    return;
  }

  if (weakestSkill === "production") {
    startConversation();
    return;
  }

  startPractice({
    scope: "all",
    mode:
      weakestSkill === "hanzi"
        ? "hanzi"
        : weakestSkill === "reading"
          ? "mixed"
          : "meaning",
    review: false,
    kind: "practice",
    count: adaptivePlan.practiceCount,
    personalized: true
  });
}

function formatGoalLabel(label) {
  return label
    .replace("CHINESE + HSK", "Chinese + HSK")
    .replace("HSK PREPARATION", "HSK preparation")
    .replace("EVERYDAY CHINESE", "Everyday Chinese");
}

function formatScholarSkill(skill) {
  const labels = {
    vocabulary: "Vocabulary",
    listening: "Listening",
    reading: "Reading",
    grammar: "Grammar",
    hanzi: "Hanzi recognition",
    production: "Sentence production"
  };

  return labels[skill] || "Balanced Chinese";
}

function buildSkillBarsMarkup(skillScores, skillEvidence) {
  const scores =
    skillScores && typeof skillScores === "object" ? skillScores : {};
  const evidence =
    skillEvidence && typeof skillEvidence === "object" ? skillEvidence : {};

  return [
    "vocabulary",
    "listening",
    "reading",
    "grammar",
    "hanzi",
    "production"
  ]
    .map(function (skill) {
      const score = Math.max(
        0,
        Math.min(Number(scores[skill]) || 0, 100)
      );
      const itemCount = evidence[skill]
        ? Number(evidence[skill].answeredCount) || 0
        : Number.isFinite(Number(scores[skill]))
          ? 1
          : 0;

      return (
        '<div class="awakening-skill-row estimate-only">' +
        "<span><b>" +
        escapeHtml(formatScholarSkill(skill)) +
        "</b><small>" +
        itemCount +
        (itemCount === 1
          ? " assessment item · too little evidence for a skill score"
          : " assessment items · early placement evidence") +
        '</small></span><div class="awakening-skill-track"><i style="width:0%"></i></div><strong>Estimate</strong></div>'
      );
    })
    .join("");
}

function chooseLearningGoal(goal) {
  if (!Object.prototype.hasOwnProperty.call(LEARNING_GOALS, goal)) {
    return;
  }

  learningGoal = goal;
  personalization.learningGoal = goal;
  personalizationDraft.learningGoal = goal;

  try {
    localStorage.setItem(LEARNING_GOAL_STORAGE_KEY, goal);
    localStorage.setItem(
      PERSONALIZATION_STORAGE_KEY,
      JSON.stringify(personalization)
    );
  } catch (error) {
    console.warn("The learning goal could not be saved on this device.");
  }

  renderGoalSetup();
  renderToday();

  if (!onboardingState.completed) {
    updateOnboardingState("learner");
    recordJourneyEvent("goal_selected", { goal: goal });
  }

  if (!onboardingState.completed) {
    learnerSetupEntryMode = "onboarding";
    showView("learner-start-view");
    return;
  }

  showView(learnerPath ? "today-view" : "learner-start-view");
}

function openGoalSetup() {
  renderGoalSetup();
  showView("goal-setup-view");
}

function renderGoalSetup() {
  elements.goalOptions.forEach(function (button) {
    const selected = button.dataset.learningGoal === learningGoal;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  elements.cancelGoalSetupButton.classList.toggle("hidden", !learningGoal);
}

function openLearnerStartSetup() {
  renderLearnerStartSetup();
  showView("learner-start-view");
}

function renderLearnerStartSetup() {
  elements.learnerOptions.forEach(function (button) {
    const selected = button.dataset.learnerPath === learnerPath;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  elements.cancelLearnerStartButton.classList.toggle(
    "hidden",
    onboardingState.completed && !learnerPath
  );
  elements.cancelLearnerStartButton.textContent =
    onboardingState.completed ? "Keep my current starting point" : "\u2190 Back to purpose";
  elements.startingLevelSelect.value = selectedLevel;
}

function chooseLearnerPath(path) {
  if (path === "existing") {
    elements.startingLevelSelect.value = selectedLevel;
    showView("level-setup-view");
    return;
  }

  if (path !== "beginner") {
    return;
  }

  learnerPath = "beginner";
  if (!onboardingState.completed) {
    if (learningGoal !== "everyday") {
      personalization.targetLevel = "hsk1";
      personalizationDraft.targetLevel = "hsk1";
    }
    updateOnboardingState("plan");
    recordJourneyEvent("starting_point_selected", { path: "beginner" });
  }
  saveLearnerSetup("hsk1");
  personalizationEntryMode = learnerSetupEntryMode;

  if (selectedLevel !== "hsk1") {
    selectedLevel = "hsk1";
    elements.levelSelect.value = selectedLevel;
    pendingViewAfterBootstrap = "onboarding-plan-view";
    bootstrap();
    return;
  }

  renderLearnerStartSetup();
  renderToday();
  elements.levelSelect.disabled = true;

  if (personalizationEntryMode === "onboarding") {
    openOnboardingPlan();
  } else {
    showPersonalizationSetup();
  }
}

function confirmExistingLearnerLevel() {
  const nextLevel = elements.startingLevelSelect.value;

  if (!Object.prototype.hasOwnProperty.call(LEVELS, nextLevel)) {
    return;
  }

  learnerPath = "existing";
  if (!onboardingState.completed) {
    if (learningGoal !== "everyday") {
      personalization.targetLevel = nextLevel;
      personalizationDraft.targetLevel = nextLevel;
    }
    updateOnboardingState("plan");
    recordJourneyEvent("starting_point_selected", {
      path: "existing",
      level: nextLevel
    });
  }
  saveLearnerSetup(nextLevel);
  personalizationEntryMode = learnerSetupEntryMode;

  if (selectedLevel !== nextLevel) {
    selectedLevel = nextLevel;
    elements.levelSelect.value = selectedLevel;
    pendingViewAfterBootstrap = "onboarding-plan-view";
    bootstrap();
    return;
  }

  renderLearnerStartSetup();
  renderToday();
  elements.levelSelect.disabled = false;

  if (personalizationEntryMode === "onboarding") {
    openOnboardingPlan();
  } else {
    showPersonalizationSetup();
  }
}

function saveLearnerSetup(level) {
  try {
    localStorage.setItem(LEARNER_PATH_STORAGE_KEY, learnerPath);
    localStorage.setItem(STARTING_LEVEL_STORAGE_KEY, level);
  } catch (error) {
    console.warn("The learner starting point could not be saved on this device.");
  }
}

function loadSessionMode() {
  try {
    const stored = sessionStorage.getItem(SESSION_MODE_STORAGE_KEY);
    return ["light", "plan", "challenge"].includes(stored)
      ? stored
      : "plan";
  } catch (error) {
    return "plan";
  }
}

function loadActivityFamilyHistory() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(VARIETY_HISTORY_STORAGE_KEY)
    );

    return Array.isArray(saved)
      ? saved.filter(function (family) {
          return (
            window.CFZAdaptiveVariety &&
            window.CFZAdaptiveVariety.FAMILY_ORDER.includes(family)
          );
        }).slice(-12)
      : [];
  } catch (error) {
    return [];
  }
}

function recordActivityFamily(family) {
  if (
    !window.CFZAdaptiveVariety ||
    !window.CFZAdaptiveVariety.FAMILY_ORDER.includes(family)
  ) {
    return;
  }

  activityFamilyHistory = window.CFZAdaptiveVariety.recordFamily(
    activityFamilyHistory,
    family,
    12
  );

  try {
    localStorage.setItem(
      VARIETY_HISTORY_STORAGE_KEY,
      JSON.stringify(activityFamilyHistory)
    );
  } catch (error) {
    console.warn("Activity variety history could not be saved.");
  }

  recordJourneyEvent("activity_family_started", {
    family,
    level: selectedLevel,
    goal: personalization.learningGoal,
    preference: personalization.activityPreference
  });
}

function getSessionMinutes(mode) {
  const selectedMode = mode || sessionMode;
  const plannedMinutes = Number(personalization.dailyMinutes) || 10;

  if (selectedMode === "light") {
    return 5;
  }

  if (selectedMode === "challenge") {
    return Math.min(30, Math.max(15, plannedMinutes + 10));
  }

  return plannedMinutes;
}

function getSessionPracticeCount(minutes) {
  return Math.max(5, Math.min(20, Math.round((Number(minutes) || 10) * 0.75)));
}

function selectSessionMode(mode) {
  if (!["light", "plan", "challenge"].includes(mode)) {
    return;
  }

  sessionMode = mode;

  try {
    sessionStorage.setItem(SESSION_MODE_STORAGE_KEY, sessionMode);
  } catch (error) {
    console.warn("Today’s session intensity could not be saved.");
  }

  recordJourneyEvent("session_intensity_selected", {
    mode: sessionMode,
    minutes: getSessionMinutes()
  });
  renderToday();
}

function renderSessionTuning() {
  const planMinutes = Number(personalization.dailyMinutes) || 10;
  const challengeMinutes = getSessionMinutes("challenge");
  const selectedMinutes = getSessionMinutes();
  const labels = {
    light:
      "A five-minute reset: one useful action with no change to your long-term plan.",
    plan:
      "Your normal " +
      planMinutes +
      "-minute route, based on your saved goal and learning evidence.",
    challenge:
      "A " +
      challengeMinutes +
      "-minute stretch session with more active recall and practice."
  };

  elements.sessionPlanMinutes.textContent = planMinutes + " min";
  elements.sessionChallengeMinutes.textContent = challengeMinutes + " min";
  elements.sessionTuningCopy.textContent = labels[sessionMode];
  elements.sessionTuningButtons.forEach(function (button) {
    const selected = button.dataset.sessionMode === sessionMode;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  elements.jadePlanSummary.textContent =
    selectedMinutes + " min · " + getAdaptiveStudyPlan().focusLabel;
}

function hasSeenWorldGateway() {
  try {
    return sessionStorage.getItem(WORLD_GATEWAY_SESSION_KEY) === "seen";
  } catch (error) {
    return false;
  }
}

function syncStudioPersonalization(adaptivePlan) {
  const hour = new Date().getHours();
  const daypart = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  const focusAliases = {
    vocabulary: "vocabulary",
    listening: "listening",
    reading: "characters",
    grammar: "grammar",
    hanzi: "characters",
    production: "speaking"
  };
  const visualFocus = focusAliases[adaptivePlan.prioritySkill] || "balanced";
  const avatar = Object.prototype.hasOwnProperty.call(
    PERSONALIZATION_LABELS.avatar,
    personalization.avatar
  )
    ? personalization.avatar
    : "dragon";

  document.body.dataset.studioDaypart = daypart;
  document.body.dataset.studioFocus = visualFocus;
  document.body.dataset.studioAvatar = avatar;
  elements.jadeDragonLabel.textContent =
    adaptivePlan.focusLabel.toUpperCase() + " COACH";
  elements.longDragonPortrait.alt =
    "Lóng, your " + adaptivePlan.focusLabel.toLowerCase() + " coach";
}

function renderWorldGateway() {
  if (!curriculum) {
    return;
  }

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "GOOD MORNING" : hour < 18 ? "GOOD AFTERNOON" : "GOOD EVENING";
  const adaptivePlan = getAdaptiveStudyPlan();
  syncStudioPersonalization(adaptivePlan);
  const routeLabel =
    learnerPath === "beginner" && !areFoundationsComplete()
      ? "Foundations"
      : LEVELS[selectedLevel].label;
  const name = personalization.displayName || "Scholar";
  const missionTitle =
    elements.jadeMissionTitle.textContent || "Continue your Chinese path";
  const missionReason =
    elements.jadeMissionReason.textContent || adaptivePlan.reason;

  elements.worldGatewayDaypart.textContent =
    greeting + ", " + name.toUpperCase();
  elements.worldGatewayTitle.textContent =
    name === "Scholar"
      ? "Your Mandarin studio is ready."
      : "Welcome back to your studio, " + name + ".";
  elements.worldGatewayCopy.textContent =
    adaptivePlan.source === "preference"
      ? "Your first route follows the goals you chose. Practice evidence will make each return more personal."
      : "Your next quest was recalculated from recent practice, review pressure, and the goal you chose.";
  elements.worldGatewayRealm.textContent = routeLabel;
  elements.worldGatewayFocus.textContent = adaptivePlan.focusLabel;
  elements.worldGatewayTime.textContent = adaptivePlan.minutes + " min";
  elements.worldGatewayQuest.textContent = missionTitle;
  elements.worldGatewayReason.textContent = missionReason;
  elements.worldQuestPortalTitle.textContent = missionTitle;
}

function maybeShowWorldGateway() {
  // Returning learners now land directly on the single-action Home screen.
  // The gateway remains in the document for the visual system, but it no
  // longer inserts an extra decision before continuing a course.
  if (document.body.classList.contains("ui-v92")) {
    return;
  }

  if (
    !onboardingState.completed ||
    hasSeenWorldGateway() ||
    worldGatewayVisible
  ) {
    return;
  }

  renderWorldGateway();
  worldGatewayVisible = true;
  elements.worldGateway.classList.remove("hidden", "is-closing");
  document.body.classList.add("world-gateway-open");
  elements.appFrame.inert = true;
  window.requestAnimationFrame(function () {
    elements.enterWorldButton.focus({ preventScroll: true });
  });
}

function closeWorldGateway() {
  if (!worldGatewayVisible) {
    return;
  }

  worldGatewayVisible = false;
  elements.worldGateway.classList.add("is-closing");

  try {
    sessionStorage.setItem(WORLD_GATEWAY_SESSION_KEY, "seen");
  } catch (error) {
    // The entrance remains dismissible even when session storage is blocked.
  }

  window.setTimeout(
    function () {
      elements.worldGateway.classList.add("hidden");
      elements.worldGateway.classList.remove("is-closing");
      document.body.classList.remove("world-gateway-open");
      elements.appFrame.inert = false;
      elements.jadePrimaryMissionButton.focus({ preventScroll: true });
    },
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 580
  );
}

function renderToday() {
  if (!curriculum) {
    return;
  }

  const goal = LEARNING_GOALS[learningGoal] || LEARNING_GOALS.both;
  const nextUnit = getNextUnit();
  const dueWords = getDueWords();
  const adaptivePlan = getAdaptiveStudyPlan();
  syncStudioPersonalization(adaptivePlan);
  const courseComplete =
    progress.completedUnits.length === curriculum.units.length;
  const coursePercentage = Math.round(
    (progress.completedUnits.length / curriculum.units.length) * 100
  );

  const todayContext = {
    goal: goal,
    nextUnit: nextUnit,
    dueWords: dueWords,
    courseComplete: courseComplete,
    coursePercentage: coursePercentage
  };

  renderJadeVillageHome(todayContext);
  renderAdaptiveTodayPlan(todayContext);
  renderJourneyRoute(coursePercentage, courseComplete, nextUnit);
  renderScholarStatus(dueWords);
  renderDailyObjectiveProgress();

  if (learnerPath === "beginner") {
    const completedFoundationCount = getCompletedFoundationLessons().length;
    const foundationTotal = foundationCurriculum
      ? foundationCurriculum.lessons.length
      : 4;
    const nextFoundation = getNextFoundationLesson();
    const foundationsComplete =
      completedFoundationCount === foundationTotal;

    elements.dragonGuideTitle.textContent =
      foundationsComplete
        ? personalization.displayName + ", the HSK 1 gate is open"
        : "Lóng prepared Foundation " +
          nextFoundation.order +
          ", " +
          personalization.displayName;
    elements.dragonGuideCopy.textContent = foundationsComplete
      ? "You can now enter the complete HSK 1 path or revisit any foundation skill."
      : nextFoundation.description +
        " This quest gives extra attention to " +
        adaptivePlan.focusLabel.toLowerCase() +
        ".";
    elements.todayGoalLabel.textContent = "STARTING FROM ZERO · " + goal.label;
    elements.todayTitle.textContent = foundationsComplete
      ? "Your beginner foundation is complete"
      : nextFoundation.title;
    elements.todayDescription.textContent = foundationsComplete
      ? "Continue into HSK 1 with a working base in sound, greetings, quantities, and sentence structure."
      : nextFoundation.goal;
    elements.todayPrimaryButton.textContent = foundationsComplete
      ? "Enter the HSK 1 path"
      : "Start Foundation " + nextFoundation.order;
    elements.todayProgressPercent.textContent =
      completedFoundationCount + "/" + foundationTotal;
    elements.todayProgressLevel.textContent = "FOUNDATIONS";
    elements.todayCourseTitle.textContent = foundationsComplete
      ? "Full HSK 1 learning realm"
      : "Foundation " +
        nextFoundation.order +
        " · " +
        nextFoundation.shortTitle;
    elements.todayCourseDetail.textContent = foundationsComplete
      ? "Your four complete beginner quests are finished. Continue with the complete 150-word path."
      : nextFoundation.description;
    elements.todayCourseButton.textContent = foundationsComplete
      ? "Open HSK 1"
      : "Continue lesson";
    elements.todayReviewTitle.textContent = dueWords.length
      ? dueWords.length + (dueWords.length === 1 ? " word is due" : " words are due")
      : "No review pressure yet";
    elements.todayReviewDetail.textContent = dueWords.length
      ? "Review words you previously explored while continuing the beginner route."
      : "Your memory queue will begin after you explore your first words.";
    elements.todayReviewButton.textContent = dueWords.length
      ? "Review " + Math.min(dueWords.length, 10) + " words"
      : "Open Practice";
    elements.todayConversationTitle.textContent = "Preview your first greeting";
    elements.todayConversationDetail.textContent = conversationLesson
      ? conversationLesson.scenario
      : "Hear and choose a simple introductory reply.";
    elements.todayConversationButton.disabled = !conversationLesson;
    elements.todayUnitsComplete.textContent = String(
      progress.completedUnits.length + completedFoundationCount
    );
    elements.todayWordsExplored.textContent = String(progress.seenWords.length);
    elements.todayDueWords.textContent = String(dueWords.length);
    renderPersonalizedQuestLine(dueWords);
    renderSessionTuning();
    renderWorldGateway();
    return;
  }

  elements.dragonGuideTitle.textContent =
    personalization.displayName +
    ", Lóng prepared your " +
    LEVELS[selectedLevel].label +
    " quest";
  elements.dragonGuideCopy.textContent = courseComplete
    ? "This realm is complete. Strengthen a weak skill or open the next HSK path."
    : "Unit " +
      nextUnit.order +
      " is ready. This " +
      adaptivePlan.minutes +
      "-minute line gives extra attention to " +
      adaptivePlan.focusLabel.toLowerCase() +
      ".";
  elements.todayGoalLabel.textContent = goal.label;
  elements.todayTitle.textContent = goal.title;
  elements.todayDescription.textContent = goal.description;
  elements.todayPrimaryButton.textContent = goal.primaryAction;
  elements.todayProgressPercent.textContent = coursePercentage + "%";
  elements.todayProgressLevel.textContent = LEVELS[selectedLevel].label;
  elements.todayCourseTitle.textContent = courseComplete
    ? LEVELS[selectedLevel].label + " course review"
    : ["hsk5", "hsk6"].includes(selectedLevel)
      ? getUnitDisplayTitle(nextUnit)
      : "Unit " + nextUnit.order + " · " + nextUnit.title;
  elements.todayCourseDetail.textContent = courseComplete
    ? "You completed every unit. Strengthen the level with a mixed review."
    : "Continue the next stage of your " +
      LEVELS[selectedLevel].label +
      " learning path.";
  elements.todayCourseButton.textContent = courseComplete
    ? "Review complete course"
    : "Open Unit " + nextUnit.order;
  elements.todayReviewTitle.textContent = dueWords.length
    ? dueWords.length + (dueWords.length === 1 ? " word is due" : " words are due")
    : "Memory queue is clear";
  elements.todayReviewDetail.textContent = dueWords.length
    ? "Review the vocabulary your memory is most likely to lose next."
    : progress.seenWords.length
      ? "You are caught up. Choose another practice direction when ready."
      : "Explore your first unit to begin a personalised review schedule.";
  elements.todayReviewButton.textContent = dueWords.length
    ? "Review " + Math.min(dueWords.length, 10) + " words"
    : "Open Practice";
  elements.todayConversationTitle.textContent = conversationLesson
    ? conversationLesson.title
    : "Guided conversation";
  elements.todayConversationDetail.textContent = conversationLesson
    ? conversationLesson.scenario
    : "Use Mandarin in a guided real-life situation.";
  elements.todayConversationButton.disabled = !conversationLesson;
  elements.todayUnitsComplete.textContent = String(progress.completedUnits.length);
  elements.todayWordsExplored.textContent = String(progress.seenWords.length);
  elements.todayDueWords.textContent = String(dueWords.length);
  renderPersonalizedQuestLine(dueWords);
  renderPersonalizedPrimaryMission();
  renderSessionTuning();
  renderWorldGateway();
}

function renderJadeVillageHome(context) {
  const hour = new Date().getHours();
  const daypart =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const name = personalization.displayName;
  const avatar =
    PERSONALIZATION_LABELS.avatar[personalization.avatar] ||
    PERSONALIZATION_LABELS.avatar.dragon;
  const masteryXp = calculateMasteryXp();
  const consistency = window.CFZLearningModel
    ? window.CFZLearningModel.getConsistency(selectedLevel)
    : { activeDays: progress.attempts ? 1 : 0 };
  const adaptivePlan = getAdaptiveStudyPlan();
  const weakestSkill = adaptivePlan.prioritySkill;
  const weakestLabel = formatScholarSkill(weakestSkill);
  const nextFoundation =
    learnerPath === "beginner" && foundationCurriculum
      ? getNextFoundationLesson()
      : null;
  const foundationsComplete =
    learnerPath === "beginner" && areFoundationsComplete();
  const foundationTotal = foundationCurriculum
    ? foundationCurriculum.lessons.length
    : 4;
  const foundationCompleteCount = getCompletedFoundationLessons().length;
  const currentLabel =
    learnerPath === "beginner" && !foundationsComplete
      ? "Foundations"
      : LEVELS[selectedLevel].label;
  const routePercentage =
    learnerPath === "beginner" && !foundationsComplete
      ? Math.round((foundationCompleteCount / foundationTotal) * 100)
      : context.coursePercentage;

  elements.jadeDaypart.textContent = daypart;
  elements.jadeGreeting.textContent =
    name === "Scholar"
      ? "Your study plan is ready"
      : name + ", your study plan is ready";
  elements.jadeAvatarSymbol.textContent = avatar.symbol;
  elements.jadeStreak.textContent =
    Math.max(consistency.activeDays, 1) +
    (Math.max(consistency.activeDays, 1) === 1 ? " day" : " days");
  elements.jadeRank.textContent = masteryXp.toLocaleString() + " XP";
  elements.jadeLevel.textContent = currentLabel;
  elements.jadeAttentionTitle.textContent = weakestLabel;
  elements.jadeAttentionCopy.textContent = adaptivePlan.reason;
  elements.jadePlanSource.textContent = adaptivePlan.sourceLabel;
  elements.jadePlanSummary.textContent =
    adaptivePlan.minutes + " min · " + adaptivePlan.focusLabel;
  elements.jadeMissionTime.textContent =
    personalization.dailyMinutes + " min";
  elements.jadeMissionSkill.textContent = weakestLabel;
  elements.jadeMissionReward.textContent =
    personalization.dailyMinutes >= 20 ? "+180 XP" : "+120 XP";
  elements.jadeUnitsComplete.textContent = String(
    progress.completedUnits.length + foundationCompleteCount
  );
  elements.jadeWordsExplored.textContent = String(progress.seenWords.length);
  elements.jadeDueWords.textContent = String(context.dueWords.length);
  elements.jadeReviewTitle.textContent = context.dueWords.length
    ? "Strengthen " + Math.min(context.dueWords.length, 10) + " due words"
    : "Explore targeted practice";
  elements.jadeReviewDetail.textContent = context.dueWords.length
    ? "3 min · Memory"
    : "3 min · Choose a skill";
  elements.jadeConversationTitle.textContent = conversationLesson
    ? conversationLesson.title
    : "Use Chinese naturally";
  elements.jadeConversationDetail.textContent =
    "3 min · " + (conversationLesson ? "Conversation" : "Production");
  elements.jadeConversationButton.disabled = !conversationLesson;
  elements.jadeRouteCurrent.textContent = currentLabel;
  const nextUnlockLabel =
    learnerPath === "beginner" && !foundationsComplete
      ? "HSK 1 Gate"
      : context.courseComplete
        ? "Next HSK realm"
        : context.nextUnit
          ? getUnitDisplayTitle(context.nextUnit)
          : "Mastery review";
  elements.jadeRouteNext.textContent = nextUnlockLabel;
  elements.jadeMissionNextUnlock.textContent = nextUnlockLabel;
  elements.jadeRouteCopy.textContent =
    routePercentage +
    "% of this learning realm is complete. Finish the current mission to move the path forward.";
  elements.jadeRouteProgress.setAttribute(
    "aria-valuenow",
    String(routePercentage)
  );
  elements.jadeRouteProgressFill.style.width = routePercentage + "%";

  if (learnerPath === "beginner" && !foundationsComplete && nextFoundation) {
    elements.jadeDragonTitle.textContent =
      "I prepared Foundation " + nextFoundation.order;
    elements.jadeDragonCopy.textContent =
      "We will make " + nextFoundation.shortTitle.toLowerCase() + " feel familiar.";
    elements.jadeMissionTitle.textContent = nextFoundation.title;
    elements.jadeMissionDescription.textContent = nextFoundation.goal;
    elements.jadeMissionReason.textContent = scholarProfile
      ? "This foundation supports your " +
        weakestLabel.toLowerCase() +
        " before the HSK 1 gate."
      : "A complete beginner needs sound and sentence foundations before HSK vocabulary.";
    elements.jadePrimaryMissionButton.textContent =
      "Begin Foundation " + nextFoundation.order;
    return;
  }

  if (learnerPath === "beginner" && foundationsComplete) {
    elements.jadeDragonTitle.textContent = "The HSK 1 gate is open";
    elements.jadeDragonCopy.textContent =
      "Your four beginner foundations are complete.";
    elements.jadeMissionTitle.textContent = "Start the HSK 1 course";
    elements.jadeMissionDescription.textContent =
      "Turn your sound, greeting and sentence foundations into a complete HSK path.";
    elements.jadeMissionReason.textContent =
      "You completed every Mandarin Foundation lesson.";
    elements.jadePrimaryMissionButton.textContent = "Enter HSK 1";
    return;
  }

  if (adaptivePlan.prioritySkill === "grammar") {
    elements.jadeDragonTitle.textContent = "Let’s repair a weak pattern";
    elements.jadeDragonCopy.textContent =
      "One focused correction can improve every sentence you build.";
    elements.jadeMissionTitle.textContent = "Grammar repair quest";
    elements.jadeMissionDescription.textContent =
      "Find the sentence that feels wrong, understand why, and rebuild it naturally.";
    elements.jadeMissionReason.textContent = adaptivePlan.reason;
    elements.jadePrimaryMissionButton.textContent = "Begin grammar repair";
    return;
  }

  if (adaptivePlan.prioritySkill === "listening") {
    elements.jadeDragonTitle.textContent = "Train your ear before reading";
    elements.jadeDragonCopy.textContent =
      "The sound comes first, so your brain learns to recognise Mandarin naturally.";
    elements.jadeMissionTitle.textContent = "Listening checkpoint";
    elements.jadeMissionDescription.textContent =
      "Hear each word without seeing its characters, then choose the meaning you understood.";
    elements.jadeMissionReason.textContent = adaptivePlan.reason;
    elements.jadePrimaryMissionButton.textContent = "Start listening";
    return;
  }

  if (adaptivePlan.prioritySkill === "production") {
    elements.jadeDragonTitle.textContent = "A conversation is waiting";
    elements.jadeDragonCopy.textContent =
      "Listen for the meaning and choose a reply that keeps the exchange natural.";
    elements.jadeMissionTitle.textContent = conversationLesson
      ? conversationLesson.title
      : "Guided conversation";
    elements.jadeMissionDescription.textContent = conversationLesson
      ? conversationLesson.scenario
      : context.goal.description;
    elements.jadeMissionReason.textContent = adaptivePlan.reason;
    elements.jadePrimaryMissionButton.textContent = "Start conversation";
    return;
  }

  elements.jadeDragonTitle.textContent = context.courseComplete
    ? "This realm is ready for mastery"
    : "I found the next lesson on your path";
  elements.jadeDragonCopy.textContent = context.courseComplete
    ? "Review the realm once more or open the next HSK level."
    : "One lesson today keeps your course moving forward.";
  elements.jadeMissionTitle.textContent = context.courseComplete
    ? LEVELS[selectedLevel].label + " mastery review"
    : getUnitDisplayTitle(context.nextUnit);
  elements.jadeMissionDescription.textContent = context.courseComplete
    ? "Strengthen the full level with mixed recall and meaning practice."
    : "Understand the next vocabulary group, hear it, and practise it in context.";
  elements.jadeMissionReason.textContent = adaptivePlan.reason;
  elements.jadePrimaryMissionButton.textContent = context.courseComplete
    ? "Review this realm"
    : "Begin " + getUnitDisplayTitle(context.nextUnit);
}

function personalizeTodayMissionsWithVariety(
  missions,
  context,
  adaptivePlan,
  evidence
) {
  if (
    !window.CFZAdaptiveVariety ||
    typeof window.CFZAdaptiveVariety.buildPlan !== "function"
  ) {
    return {
      plan: null,
      missions: missions.map(function (mission, index) {
        return {
          ...mission,
          family: ["discover", "recognize", "produce"][index]
        };
      })
    };
  }

  let plan = window.CFZAdaptiveVariety.buildPlan({
    prioritySkill: adaptivePlan.prioritySkill,
    learningGoal: personalization.learningGoal,
    activityPreference: personalization.activityPreference,
    supportMode: personalization.supportMode,
    recentFamilies: activityFamilyHistory,
    dueCount: evidence.dueCount,
    mistakeCount: evidence.mistakeCount,
    grammarMistakeCount: evidence.grammarMistakeCount,
    hasConversation: Boolean(conversationLesson),
    isCourseComplete: context.courseComplete
  });
  const isFoundationRoute =
    learnerPath === "beginner" && !areFoundationsComplete();
  const varietySignature = [
    getTodayKey(),
    selectedLevel,
    learnerPath,
    personalization.learningGoal,
    personalization.activityPreference,
    personalization.supportMode,
    adaptivePlan.prioritySkill
  ].join("|");
  const storedPlan = progress.dailyActivity.varietyPlan;
  const storedFamilies =
    storedPlan &&
    storedPlan.signature === varietySignature &&
    Array.isArray(storedPlan.families) &&
    storedPlan.families.length === 3 &&
    storedPlan.families.every(function (family) {
      return window.CFZAdaptiveVariety.FAMILY_ORDER.includes(family);
    })
      ? storedPlan.families
      : null;
  const families = isFoundationRoute
    ? ["discover", "recognize", "produce"]
    : storedFamilies || plan.families;
  let resolvedPlan = isFoundationRoute
    ? {
        ...plan,
        families,
        primary: "discover",
        alternatives: families.slice(1),
        details: families.map(function (family) {
          return {
            family,
            ...window.CFZAdaptiveVariety.FAMILY_DETAILS[family]
          };
        }),
        reason:
          "Discover leads this session because your beginner foundation should connect sound, meaning, and first use before harder retrieval."
      }
    : plan;

  if (storedFamilies && !isFoundationRoute) {
    resolvedPlan = {
      ...plan,
      families,
      primary: families[0],
      alternatives: families.slice(1),
      details: families.map(function (family) {
        return {
          family,
          ...window.CFZAdaptiveVariety.FAMILY_DETAILS[family]
        };
      }),
      reason: storedPlan.reason || plan.reason
    };
  }

  progress.dailyActivity.varietyPlan = {
    signature: varietySignature,
    families: families.slice(),
    reason: resolvedPlan.reason
  };

  return {
    plan: resolvedPlan,
    missions: missions.map(function (mission, index) {
      const family = families[index] || families[0];

      return isFoundationRoute
        ? {
            ...mission,
            family,
            label:
              window.CFZAdaptiveVariety.FAMILY_DETAILS[family].label.toUpperCase() +
              " · " +
              mission.label
          }
        : buildVarietyMission(
            family,
            mission,
            context,
            adaptivePlan,
            evidence
          );
    })
  };
}

function buildVarietyMission(
  family,
  mission,
  context,
  adaptivePlan,
  evidence
) {
  const nextTitle = context.nextUnit
    ? getUnitDisplayTitle(context.nextUnit)
    : LEVELS[selectedLevel].label + " mastery";
  const interestLabel =
    PERSONALIZATION_LABELS.interest[personalization.interest];
  const hasRepair =
    evidence.dueCount || evidence.mistakeCount || evidence.grammarMistakeCount;
  const templates = {
    discover: {
      label: "DISCOVER · " + interestLabel.toUpperCase(),
      title: context.courseComplete
        ? "Rediscover this HSK realm"
        : "Discover " + nextTitle,
      description:
        "Meet new Chinese through a guided lesson, useful examples, and a clear connection to what you already know.",
      action: context.courseComplete ? "mastery" : "path",
      actionLabel: context.courseComplete ? "Explore mastery" : "Open lesson"
    },
    recognize: {
      label: "RECOGNIZE · ACTIVE RECALL",
      title: hasRepair ? "Recognition repair sprint" : "Recognition flexibility",
      description: hasRepair
        ? "Retrieve the words and patterns most likely to fade, from a different direction than last time."
        : "Switch between Chinese, sound, and meaning without relying on one familiar clue.",
      action: "focus",
      reviewRecognition: Boolean(hasRepair),
      actionLabel: hasRepair ? "Start recognition repair" : "Start recognition"
    },
    build: {
      label: "BUILD · SENTENCE WORKSHOP",
      title: evidence.grammarMistakeCount
        ? "Rebuild a weak sentence pattern"
        : "Chinese sentence workshop",
      description:
        "Arrange meaning into accurate Chinese, notice the grammar relationship, and study the natural correction.",
      action: "focus",
      repairGrammar: Boolean(evidence.grammarMistakeCount),
      actionLabel: evidence.grammarMistakeCount
        ? "Repair sentences"
        : "Start building"
    },
    understand: {
      label: "UNDERSTAND · " + interestLabel.toUpperCase(),
      title: conversationLesson
        ? "Understand " + conversationLesson.title.toLowerCase()
        : "Chinese in context",
      description: conversationLesson
        ? conversationLesson.scenario
        : "Follow complete Mandarin meaning through listening and reading instead of isolated word recall.",
      action: "focus",
      actionLabel: "Start context practice"
    },
    produce: {
      label: "PRODUCE · USE YOUR CHINESE",
      title: conversationLesson
        ? "Respond in " + conversationLesson.title.toLowerCase()
        : "Use Chinese independently",
      description: conversationLesson
        ? "Choose a natural reply, hear the model, and repeat it aloud before continuing the exchange."
        : "Move from recognition to a complete response using the Chinese available at this level.",
      action: conversationLesson ? "conversation" : "focus",
      actionLabel: conversationLesson ? "Start roleplay" : "Start production"
    }
  };

  return {
    ...mission,
    ...templates[family],
    family,
    skill: adaptivePlan.prioritySkill
  };
}

function getConnectedMissionActivityKind(mission, context) {
  if (!mission) {
    return "practice";
  }

  if (
    mission.action === "conversation" ||
    (mission.family === "produce" && conversationLesson)
  ) {
    return "conversation";
  }

  if (mission.action === "path") {
    if (learnerPath === "beginner" && !areFoundationsComplete()) {
      return "lesson";
    }

    if (context.nextUnit && isGoldStandardLessonUnit(context.nextUnit)) {
      return "lesson";
    }
  }

  return "practice";
}

function buildConnectedSessionInput(todayPlan, context) {
  const focusMission = todayPlan.missions[0];
  const repairMission = todayPlan.missions[1];
  const beginnerMode = learnerPath === "beginner";
  const focusActivity = getConnectedMissionActivityKind(
    focusMission,
    context
  );
  const productionActivity = conversationLesson
    ? "conversation"
    : "practice";
  const productionTitle = conversationLesson
    ? conversationLesson.title
    : "Build one complete Chinese response";

  return {
    level: selectedLevel,
    learnerPath: beginnerMode ? "beginner" : "hsk",
    goal: todayPlan.adaptivePlan.goalLabel,
    focusSkill: todayPlan.adaptivePlan.prioritySkill,
    sourceLabel: todayPlan.adaptivePlan.sourceLabel,
    reason: todayPlan.adaptivePlan.reason,
    minutes: todayPlan.adaptivePlan.minutes,
    steps: [
      {
        id: "learn",
        label: beginnerMode ? "Understand" : "Target",
        title: focusMission.title,
        description: beginnerMode
          ? "Meet one useful idea with enough support to understand it."
          : "Work on the skill your current evidence says matters most.",
        actionLabel:
          "Start " +
          focusMission.actionLabel.replace(/^start\s+/i, "").toLowerCase(),
        expectedActivity: focusActivity
      },
      {
        id: "retrieve",
        label: beginnerMode ? "Recognise" : "Recall",
        title: beginnerMode
          ? "Recognise it without the lesson in front of you"
          : "Test the target from another direction",
        description:
          "A short check changes the prompt direction and proves what is available without hints.",
        actionLabel: "Start recall check",
        expectedActivity: "practice"
      },
      {
        id: "produce",
        label: "Use",
        title: productionTitle,
        description: conversationLesson
          ? "Use the language in a guided exchange and notice the natural reply."
          : "Move beyond recognition by choosing and saying a complete response.",
        actionLabel: conversationLesson
          ? "Start guided roleplay"
          : "Start production",
        expectedActivity: productionActivity
      },
      {
        id: "repair",
        label: "Repair",
        title: repairMission.title,
        description:
          "The mistakes and weak signals from this session return in a focused repair round.",
        actionLabel: "Repair weak points",
        expectedActivity: "practice"
      },
      {
        id: "schedule",
        label: "Review",
        title: "Schedule what should return",
        description:
          "Save today’s evidence and show the next recommended learning action.",
        actionLabel: "Finish and update my plan",
        expectedActivity: "schedule"
      }
    ]
  };
}

function ensureConnectedSession(todayPlan, context) {
  if (!window.CFZSessionConductor) {
    return null;
  }

  const activeTodayPlan = todayPlan || getAdaptiveTodayPlan(context);
  return window.CFZSessionConductor.createOrResume(
    buildConnectedSessionInput(activeTodayPlan, context)
  );
}

function getConnectedSessionCurrentStep() {
  return window.CFZSessionConductor
    ? window.CFZSessionConductor.getCurrentStep()
    : null;
}

function renderConnectedSessionUI(todayPlan, context) {
  if (
    !window.CFZSessionConductor ||
    !curriculum ||
    !learnerPath ||
    !onboardingState.completed ||
    !elements.connectedSessionPanel
  ) {
    return;
  }

  const todayContext = context || getCurrentTodayContext();
  const plan = todayPlan || getAdaptiveTodayPlan(todayContext);
  const session = ensureConnectedSession(plan, todayContext);

  if (!session) {
    return;
  }

  const current = window.CFZSessionConductor.getCurrentStep(session);
  const completedCount = session.steps.filter(function (step) {
    return step.status === "complete";
  }).length;
  const currentPosition = Math.min(session.currentIndex + 1, 5);
  const showDock = false;

  elements.connectedSessionMode.textContent =
    session.mode === "beginner"
      ? "BEGINNER ROUTE · SUPPORT FADES STEP BY STEP"
      : "LEVELLED ROUTE · EVIDENCE DECIDES EACH STEP";
  elements.connectedSessionTitle.textContent =
    session.status === "complete"
      ? "Today’s learning loop is complete"
      : "One connected route through today’s Chinese";
  elements.connectedSessionReason.textContent =
    session.status === "complete"
      ? "Your lesson, recall, production, and repair evidence now shape the next recommendation."
      : session.reason;
  elements.connectedSessionCount.textContent =
    session.status === "complete"
      ? "5 of 5 complete"
      : "Step " + currentPosition + " of 5";
  elements.connectedSessionSteps.innerHTML = session.steps
    .map(function (step) {
      return (
        '<li class="' +
        escapeAttribute(step.status) +
        '"' +
        (step.status === "current" ? ' aria-current="step"' : "") +
        ">" +
        escapeHtml(step.label) +
        "</li>"
      );
    })
    .join("");

  if (session.status === "complete") {
    elements.connectedSessionCurrentLabel.textContent = "SESSION COMPLETE";
    elements.connectedSessionCurrentTitle.textContent =
      "Your next plan now uses today’s evidence";
    elements.connectedSessionCurrentCopy.textContent =
      "Open Progress for the full evidence, or start another optional activity from Home.";
    elements.connectedSessionAction.textContent = "Start another guided session";
  } else {
    elements.connectedSessionCurrentLabel.textContent =
      "STEP " + currentPosition + " · " + current.label.toUpperCase();
    elements.connectedSessionCurrentTitle.textContent = current.title;
    elements.connectedSessionCurrentCopy.textContent = current.description;
    elements.connectedSessionAction.textContent =
      current.launchedAt ? "Continue " + current.label.toLowerCase() : current.actionLabel;
  }

  elements.connectedSessionDock.classList.toggle("hidden", !showDock);

  if (current) {
    elements.connectedSessionDockSymbol.textContent =
      ["明", "记", "说", "修", "续"][session.currentIndex] || "路";
    elements.connectedSessionDockPosition.textContent =
      "GUIDED SESSION · STEP " + currentPosition + " OF 5";
    elements.connectedSessionDockTitle.textContent = current.title;
    elements.connectedSessionDockAction.textContent = current.launchedAt
      ? "Resume"
      : "Continue";
  }

  elements.connectedSessionPanel.dataset.completed = String(completedCount);
}

function getConnectedRecallMode(skill) {
  return {
    listening: "meaning",
    grammar: "grammar",
    hanzi: "meaning",
    reading: "pinyin",
    production: "mixed",
    vocabulary: "mixed"
  }[skill] || "mixed";
}

function startOrContinueConnectedSession() {
  if (!window.CFZSessionConductor || !curriculum) {
    startAdaptiveTodayMission("focus");
    return;
  }

  const context = getCurrentTodayContext();
  const todayPlan = getAdaptiveTodayPlan(context);
  let session = ensureConnectedSession(todayPlan, context);

  if (session && session.status === "complete") {
    session = window.CFZSessionConductor.restart(
      buildConnectedSessionInput(todayPlan, context)
    );
  }

  const current = window.CFZSessionConductor.getCurrentStep(session);

  if (!current) {
    showView("today-view");
    return;
  }

  window.CFZSessionConductor.recordLaunch(
    current.id,
    current.expectedActivity
  );
  recordJourneyEvent("connected_session_step_started", {
    step: current.id,
    level: selectedLevel,
    learnerPath: learnerPath || "hsk"
  });

  if (current.id === "learn") {
    startAdaptiveTodayMission("focus");
    return;
  }

  if (current.id === "retrieve") {
    const recallMode = getConnectedRecallMode(
      todayPlan.adaptivePlan.prioritySkill
    );
    startPractice({
      scope:
        recallMode === "grammar" && grammarBand
          ? grammarBand.id
          : activeUnit
            ? activeUnit.id
            : "all",
      mode: recallMode,
      review: false,
      kind: recallMode === "grammar" ? "grammar" : "practice",
      count: Math.min(10, todayPlan.adaptivePlan.practiceCount),
      personalized: true,
      origin: "today"
    });
    return;
  }

  if (current.id === "produce") {
    if (conversationLesson) {
      startConversation();
    } else {
      startPractice({
        scope: activeUnit ? activeUnit.id : "all",
        mode: "mixed",
        review: false,
        kind: "practice",
        count: Math.min(10, todayPlan.adaptivePlan.practiceCount),
        personalized: true,
        origin: "today"
      });
    }
    return;
  }

  if (current.id === "repair") {
    startAdaptiveRepairMission("repair");
    return;
  }

  if (current.id === "schedule") {
    completeConnectedSessionActivity("schedule", {
      dueItems: getDueWords().length,
      savedWordMistakes: getMistakeWords().length,
      savedGrammarMistakes: getGrammarMistakeExercises().length,
      nextFocus: getAdaptiveStudyPlan().focusLabel
    });
    renderAll();
    showView("today-view");
  }
}

function completeConnectedSessionActivity(activityKind, evidence) {
  if (!window.CFZSessionConductor) {
    return false;
  }

  const result = window.CFZSessionConductor.completeActivity(
    activityKind,
    evidence
  );

  if (!result.matched) {
    return false;
  }

  recordJourneyEvent("connected_session_step_completed", {
    activity: activityKind,
    completedSteps: result.state.steps.filter(function (step) {
      return step.status === "complete";
    }).length,
    level: selectedLevel
  });
  renderConnectedSessionUI();
  return true;
}

function connectedSessionHasNextStep() {
  const session = window.CFZSessionConductor
    ? window.CFZSessionConductor.get()
    : null;

  return Boolean(session && session.startedAt && session.status === "active");
}

function getAdaptiveTodayPlan(context) {
  ensureDailyActivity();

  const adaptivePlan = getAdaptiveStudyPlan();
  const completedMissions = progress.dailyActivity.planMissions;
  const dueCount = context.dueWords.length;
  const mistakeCount = getMistakeWords().length;
  const grammarMistakeCount = getGrammarMistakeExercises().length;
  const durations =
    adaptivePlan.minutes === 5
      ? [2, 1, 2]
      : adaptivePlan.minutes === 20
        ? [8, 6, 6]
        : [4, 3, 3];
  const foundationsComplete =
    learnerPath === "beginner" && areFoundationsComplete();
  const nextFoundation =
    learnerPath === "beginner" && !foundationsComplete
      ? getNextFoundationLesson()
      : null;
  const focusContent = {
    vocabulary: {
      title: "Vocabulary recall sprint",
      description:
        "Retrieve useful words before the choices can do the remembering for you."
    },
    listening: {
      title: "Listening checkpoint",
      description:
        "Hear Mandarin first, then connect the complete sound to meaning."
    },
    reading: {
      title: "Reading flexibility sprint",
      description:
        "Switch between Chinese, meaning, and sound without relying on one clue."
    },
    grammar: {
      title: "Grammar accuracy sprint",
      description:
        "Find the broken sentence relationship and study the natural correction."
    },
    hanzi: {
      title: "Hanzi recognition sprint",
      description:
        "Connect character form, sound, and meaning through active retrieval."
    },
    production: {
      title: conversationLesson
        ? conversationLesson.title
        : "Guided speaking mission",
      description: conversationLesson
        ? conversationLesson.scenario
        : "Choose natural replies and repeat the model Chinese aloud."
    }
  };
  const selectedFocus =
    focusContent[adaptivePlan.prioritySkill] || focusContent.vocabulary;
  let focusMission = {
    id: "focus",
    title: selectedFocus.title,
    description: selectedFocus.description,
    label: adaptivePlan.focusLabel,
    time: durations[0],
    actionLabel:
      adaptivePlan.prioritySkill === "production"
        ? "Start conversation"
        : "Start focus mission",
    action: "focus",
    completed: completedMissions.includes("focus")
  };

  if (learnerPath === "beginner") {
    focusMission = {
      ...focusMission,
      title: foundationsComplete
        ? "Start the HSK 1 course"
        : nextFoundation.title,
      description: foundationsComplete
        ? "Carry your completed foundations into the full HSK 1 learning path."
        : nextFoundation.goal,
      label: foundationsComplete ? "FOUNDATION GATE" : "BEGINNER FOUNDATION",
      actionLabel: foundationsComplete
        ? "Enter HSK 1"
        : "Start Foundation " + nextFoundation.order,
      action: "path"
    };
  }

  let repairTitle;
  let repairDescription;
  let repairKind;

  if (adaptivePlan.source === "review" && dueCount) {
    repairKind = "vocabulary";
    repairTitle =
      "Strengthen " +
      Math.min(dueCount, adaptivePlan.practiceCount) +
      " due words";
    repairDescription =
      "Review the memories most likely to fade before learning more.";
  } else if (grammarMistakeCount) {
    repairKind = "grammar";
    repairTitle =
      "Repair " +
      Math.min(grammarMistakeCount, adaptivePlan.practiceCount) +
      (grammarMistakeCount === 1 ? " grammar pattern" : " grammar patterns");
    repairDescription =
      "Your saved grammar mistakes return before they can become habits.";
  } else if (dueCount) {
    repairKind = "vocabulary";
    repairTitle =
      "Strengthen " +
      Math.min(dueCount, adaptivePlan.practiceCount) +
      " due words";
    repairDescription =
      "Review the memories most likely to fade before learning more.";
  } else if (mistakeCount) {
    repairKind = "vocabulary";
    repairTitle =
      "Revisit " +
      Math.min(mistakeCount, adaptivePlan.practiceCount) +
      " uncertain words";
    repairDescription =
      "Use the mistakes already saved by your previous sessions.";
  } else {
    repairKind = "checkpoint";
    repairTitle = "Build a memory checkpoint";
    repairDescription =
      "No urgent repair is waiting, so strengthen this level from another direction.";
  }

  const growthTitle =
    learnerPath === "beginner"
      ? conversationLesson
        ? "Use your first Chinese"
        : "Preview the next foundation"
      : context.courseComplete
        ? LEVELS[selectedLevel].label + " mastery challenge"
        : getUnitDisplayTitle(context.nextUnit);
  const growthDescription =
    learnerPath === "beginner"
      ? conversationLesson
        ? conversationLesson.scenario
        : "See the next piece of the beginner route."
      : context.courseComplete
        ? "Mix the full level so strong knowledge stays flexible."
        : "Open the next lesson and add one new group of usable Chinese.";
  let repairMission = {
    id: "repair",
    title: repairTitle,
    description: repairDescription,
    label: repairKind === "grammar"
      ? "GRAMMAR + MISTAKES"
      : repairKind === "vocabulary"
        ? "MEMORY + MISTAKES"
        : "MEMORY CHECK",
    time: durations[1],
    actionLabel: repairKind === "grammar"
      ? "Repair grammar"
      : repairKind === "vocabulary"
        ? "Start repair"
        : "Build checkpoint",
    action: "repair",
    completed: completedMissions.includes("repair")
  };
  const shouldPrioritizeRepair =
    grammarMistakeCount > 0 || adaptivePlan.source === "review";

  if (shouldPrioritizeRepair) {
    const scheduledPathMission = focusMission;
    focusMission = {
      ...repairMission,
      id: "focus",
      time: durations[0],
      completed: completedMissions.includes("focus")
    };
    repairMission = {
      ...scheduledPathMission,
      id: "repair",
      time: durations[1],
      completed: completedMissions.includes("repair")
    };
  }

  const baseMissions = [
    focusMission,
    repairMission,
    {
      id: "growth",
      title: growthTitle,
      description: growthDescription,
      label:
        learnerPath === "beginner"
          ? "USE YOUR CHINESE"
          : context.courseComplete
            ? "MASTERY REVIEW"
            : "NEXT PATH STEP",
      time: durations[2],
      actionLabel:
        learnerPath === "beginner"
          ? conversationLesson
            ? "Start conversation"
            : "Open foundations"
          : context.courseComplete
            ? "Start mastery"
            : "Open next lesson",
      action:
        learnerPath === "beginner"
          ? conversationLesson
            ? "conversation"
            : "path"
          : context.courseComplete
            ? "mastery"
            : "path",
      completed: completedMissions.includes("growth")
    }
  ];
  const variety = personalizeTodayMissionsWithVariety(
    baseMissions,
    context,
    adaptivePlan,
    {
      dueCount,
      mistakeCount,
      grammarMistakeCount
    }
  );

  return {
    adaptivePlan,
    varietyPlan: variety.plan,
    completedCount: completedMissions.length,
    missions: variety.missions
  };
}

function renderTodayLearningBrief(todayPlan, context) {
  if (
    !elements.todayLearningCompass ||
    !elements.todayLearningConfidence ||
    !elements.todayWeekNow ||
    !elements.todayWeekNext ||
    !elements.todayWeekLater
  ) {
    return;
  }

  const analytics = getCombinedSkillAnalytics();
  const prioritySkill = todayPlan.adaptivePlan.prioritySkill;
  const orderedSkills = [prioritySkill]
    .concat(LEARNING_SKILLS)
    .filter(function (skill, index, skills) {
      return skill && skills.indexOf(skill) === index;
    });
  const totalAttempts = analytics.reduce(function (sum, item) {
    return sum + (Number(item.attempts) || 0);
  }, 0);
  const reliableCount = analytics.filter(function (item) {
    return item.reliable;
  }).length;

  elements.todayLearningConfidence.textContent = reliableCount >= 3
    ? reliableCount + " reliable skill signals"
    : totalAttempts >= 10
      ? "Adapting from " + totalAttempts + " practice attempts"
      : totalAttempts
        ? "Baseline from " + totalAttempts + " practice attempts"
        : scholarProfile
          ? "Placement baseline · practice will refine it"
          : "Building your first baseline";

  elements.todayLearningCompass.innerHTML = orderedSkills
    .map(function (skill) {
      const item = analytics.find(function (candidate) {
        return candidate.skill === skill;
      }) || {
        skill,
        label: formatScholarSkill(skill),
        attempts: 0,
        assessmentItems: 0,
        reliable: false
      };
      const attempts = Number(item.attempts) || 0;
      const assessmentItems = Number(item.assessmentItems) || 0;
      const score =
        item.displayScore !== null &&
        item.displayScore !== undefined &&
        Number.isFinite(Number(item.displayScore))
        ? Math.max(0, Math.min(100, Math.round(Number(item.displayScore))))
        : null;
      const stage = attempts
        ? item.evidenceStage || item.confidenceLabel || (item.reliable ? "Reliable" : "Building")
        : assessmentItems
          ? "Placement signal"
          : "No evidence yet";
      const evidence = attempts
        ? attempts + (attempts === 1 ? " practice attempt" : " practice attempts")
        : assessmentItems
          ? assessmentItems + (assessmentItems === 1 ? " assessment answer" : " assessment answers")
          : "Complete an activity to begin";

      return (
        '<article class="learning-compass-skill' +
        (skill === prioritySkill ? " priority" : "") +
        '"><div><span>' +
        escapeHtml(item.label || formatScholarSkill(skill)) +
        "</span><strong>" +
        escapeHtml(score === null ? stage : score + "%") +
        '</strong></div><div class="learning-compass-track"><i style="width:' +
        (score === null ? (attempts || assessmentItems ? 12 : 0) : score) +
        '%"></i></div><small>' +
        escapeHtml(evidence) +
        (skill === prioritySkill ? " · recommended focus" : "") +
        "</small></article>"
      );
    })
    .join("");

  elements.todayWeekNow.textContent = todayPlan.missions[0].title;
  elements.todayWeekNext.textContent = todayPlan.missions[1].title;
  elements.todayWeekLater.textContent =
    learnerPath === "beginner" && !areFoundationsComplete()
      ? "Reach the HSK 1 starting gate"
      : context.courseComplete
        ? "Consolidate " + LEVELS[selectedLevel].label
        : "Continue with " + getUnitDisplayTitle(context.nextUnit);
}

function renderAdaptiveTodayPlan(context) {
  const todayPlan = getAdaptiveTodayPlan(context);
  const focusMission = todayPlan.missions[0];
  const completedCount = todayPlan.missions.filter(function (mission) {
    return mission.completed;
  }).length;
  const percentage = Math.round(
    (completedCount / todayPlan.missions.length) * 100
  );

  elements.todayPlanSource.textContent = todayPlan.adaptivePlan.sourceLabel;
  elements.todayPlanStatus.textContent = completedCount
    ? completedCount + " of " + todayPlan.missions.length
    : "Ready";
  elements.todayPlanXp.textContent = completedCount
    ? completedCount * 60 + " XP earned"
    : "+60 XP each";
  elements.todayPlanProgress.setAttribute(
    "aria-valuenow",
    String(completedCount)
  );
  elements.todayPlanProgress.setAttribute(
    "aria-valuemax",
    String(todayPlan.missions.length)
  );
  elements.todayPlanProgressFill.style.width = percentage + "%";
  renderAdaptiveVarietySummary(todayPlan.varietyPlan, todayPlan.missions);
  elements.jadeMissionReason.textContent =
    todayPlan.adaptivePlan.reason +
    " The route fits your " +
    todayPlan.adaptivePlan.minutes +
    "-minute rhythm.";
  elements.jadeMissionReward.textContent =
    completedCount ? "60 XP earned" : "+60 XP";
  elements.todayPlanFocusCard.dataset.missionAction = focusMission.action;
  elements.todayPlanStepLabel.textContent =
    focusMission.family && window.CFZAdaptiveVariety
      ? window.CFZAdaptiveVariety.FAMILY_DETAILS[
          focusMission.family
        ].label.toUpperCase()
      : focusMission.action === "repair"
        ? "REVIEW NOW"
        : focusMission.action === "path"
          ? "NEXT GATE"
          : focusMission.action === "conversation"
            ? "SPEAK"
            : "FOCUS";
  elements.todayProofPriority.textContent =
    focusMission.action === "repair"
      ? "Protect your memory"
      : focusMission.action === "path"
        ? "Advance your route"
        : todayPlan.adaptivePlan.focusLabel + " focus";
  elements.todayProofEvidence.textContent = todayPlan.adaptivePlan.evidence;
  elements.todayProofFit.textContent =
    todayPlan.adaptivePlan.minutes +
    " min · " +
    todayPlan.adaptivePlan.interestLabel;
  elements.todayProofGoal.textContent = todayPlan.adaptivePlan.goalLabel;
  elements.todayProofNext.textContent =
    focusMission.action === "repair" &&
    learnerPath !== "beginner" &&
    !context.courseComplete
      ? getUnitDisplayTitle(context.nextUnit)
      : todayPlan.missions[1].title;
  renderTodayLearningBrief(todayPlan, context);

  if (focusMission.action === "repair") {
    elements.jadeDragonTitle.textContent = "Protect what you already know";
    elements.jadeDragonCopy.textContent =
      "Clear the most urgent memory signal now, then return to your learning route.";
  } else if (focusMission.action === "path") {
    elements.jadeDragonTitle.textContent = "Your next course milestone is ready";
    elements.jadeDragonCopy.textContent =
      "This lesson matches your current route, goal, and available study time.";
  } else {
    elements.jadeDragonTitle.textContent =
      todayPlan.adaptivePlan.focusLabel + " is your best next move";
    elements.jadeDragonCopy.textContent =
      "Your recent evidence shaped this mission. The plan will adapt again when you finish.";
  }

  renderAdaptiveTodayMission(
    elements.todayPlanFocusCard,
    elements.todayPlanFocusStatus,
    elements.jadeMissionTitle,
    elements.jadeMissionDescription,
    elements.jadeMissionSkill,
    elements.jadeMissionTime,
    elements.jadePrimaryMissionButton,
    focusMission
  );
  renderAdaptiveTodayMission(
    elements.todayPlanRepairCard,
    elements.todayPlanRepairStatus,
    elements.jadeReviewTitle,
    elements.jadeReviewDetail,
    null,
    elements.todayPlanRepairTime,
    elements.jadeReviewButton,
    todayPlan.missions[1]
  );
  renderAdaptiveTodayMission(
    elements.todayPlanGrowthCard,
    elements.todayPlanGrowthStatus,
    elements.jadeConversationTitle,
    elements.jadeConversationDetail,
    null,
    elements.todayPlanGrowthTime,
    elements.jadeConversationButton,
    todayPlan.missions[2]
  );
  elements.todayPlanCompletionMessage.textContent =
    completedCount === todayPlan.missions.length
      ? "Session complete. Tomorrow’s route will use what you practised today."
      : completedCount
        ? "Good work. Choose the next route that fits your energy."
        : "Start with the recommended route, or choose a different kind of Chinese practice.";
  renderConnectedSessionUI(todayPlan, context);

  const nextCourseTitle = context.courseComplete
    ? LEVELS[selectedLevel].label + " vocabulary review"
    : getUnitDisplayTitle(context.nextUnit);
  const levelConfig = LEVELS[selectedLevel];
  const totalUnits = curriculum.units.length || levelConfig.unitCount;
  const completedUnits = Math.min(progress.completedUnits.length, totalUnits);
  const currentUnitNumber = context.courseComplete
    ? totalUnits
    : Math.min(
        totalUnits,
        Number(context.nextUnit && context.nextUnit.order) || completedUnits + 1
      );
  const exploredWords = Math.min(progress.seenWords.length, levelConfig.wordCount);
  const learnerName = String(personalization.displayName || "").trim();

  elements.jadeGreeting.textContent =
    learnerName && learnerName !== "Scholar"
      ? "Welcome back, " + learnerName
      : "Ready for your next session?";
  elements.todayPlanSource.textContent = "YOUR NEXT LESSON";
  elements.todayPlanHeading.textContent = context.courseComplete
    ? "Keep your Chinese active"
    : "Pick up where you left off";
  elements.todayPlanStatus.textContent = context.courseComplete
    ? "Complete"
    : "Ready";
  elements.todayPlanXp.textContent = context.coursePercentage + "% complete";
  elements.todayPlanProgress.setAttribute(
    "aria-label",
    "Course lessons completed"
  );
  elements.todayPlanProgress.setAttribute("aria-valuenow", String(completedUnits));
  elements.todayPlanProgress.setAttribute("aria-valuemax", String(totalUnits));
  elements.todayPlanProgressFill.style.width = context.coursePercentage + "%";
  elements.homeCoursePosition.textContent = context.courseComplete
    ? totalUnits.toLocaleString() +
      " lessons complete · " +
      exploredWords.toLocaleString() +
      " of " +
      levelConfig.wordCount.toLocaleString() +
      " words explored"
    : "Lesson " +
      currentUnitNumber.toLocaleString() +
      " of " +
      totalUnits.toLocaleString() +
      " · " +
      exploredWords.toLocaleString() +
      " of " +
      levelConfig.wordCount.toLocaleString() +
      " words explored";
  elements.jadeLevel.textContent = context.courseComplete
    ? "Complete"
    : "Lesson " + currentUnitNumber.toLocaleString();
  elements.todayPlanFocusCard.dataset.missionAction = "path";
  elements.todayPlanStepLabel.textContent = "NEXT";
  elements.todayPlanFocusStatus.textContent = "READY";
  elements.jadeMissionSkill.textContent = "VOCABULARY";
  elements.jadeMissionTitle.textContent = nextCourseTitle;
  elements.jadeMissionDescription.textContent = context.courseComplete
    ? "Review a fresh set of words from this level."
    : "Continue with the next vocabulary group in your course.";
  elements.jadeMissionReason.textContent = context.courseComplete
    ? "Your course is complete, so the next step is a varied vocabulary review."
    : "This is the first unfinished lesson in your course.";
  if (context.courseComplete) {
    elements.jadeDragonTitle.textContent = "Your course is ready for mastery";
    elements.jadeDragonCopy.textContent =
      "I’ll vary the review so familiar words return in fresh contexts.";
  } else if (context.dueWords.length) {
    const dueCount = context.dueWords.length;
    elements.jadeDragonTitle.textContent =
      dueCount.toLocaleString() +
      (dueCount === 1 ? " review is waiting" : " reviews are waiting");
    elements.jadeDragonCopy.textContent =
      "Your next lesson stays first. Afterward, I’ll bring back the words most likely to fade.";
  } else if (progress.attempts) {
    elements.jadeDragonTitle.textContent =
      todayPlan.adaptivePlan.focusLabel + " is your current focus";
    elements.jadeDragonCopy.textContent =
      "This comes from your recent practice. Finish the next lesson and I’ll recalculate.";
  } else {
    elements.jadeDragonTitle.textContent = "I’m building your learning baseline";
    elements.jadeDragonCopy.textContent =
      "Your first results will help me choose what should return and what can move faster.";
  }
  elements.jadePrimaryMissionButton.textContent = context.courseComplete
    ? "Review vocabulary"
    : "Continue learning";
}

function renderAdaptiveVarietySummary(plan, missions) {
  if (
    !elements.adaptiveFamilyRoute ||
    !elements.adaptiveVarietyTitle ||
    !elements.adaptiveVarietyReason ||
    !elements.adaptiveSupportLabel
  ) {
    return;
  }

  if (!plan || !window.CFZAdaptiveVariety) {
    elements.adaptiveVarietyTitle.textContent =
      "A balanced way to use your Chinese";
    elements.adaptiveVarietyReason.textContent =
      "Your current level and learning evidence shape this session.";
    elements.adaptiveFamilyRoute.innerHTML = "";
    elements.adaptiveSupportLabel.textContent = "Smart hints";
    return;
  }

  const scheduled = new Set(
    missions.map(function (mission) {
      return mission.family;
    })
  );
  const primaryDetail =
    window.CFZAdaptiveVariety.FAMILY_DETAILS[plan.primary];

  elements.adaptiveVarietyTitle.textContent =
    primaryDetail.label + " leads this session";
  elements.adaptiveVarietyReason.textContent = plan.reason;
  elements.adaptiveSupportLabel.textContent = plan.support.label;
  elements.adaptiveFamilyRoute.innerHTML =
    window.CFZAdaptiveVariety.FAMILY_ORDER.map(function (family) {
      const detail = window.CFZAdaptiveVariety.FAMILY_DETAILS[family];
      const classes = [
        "adaptive-family-chip",
        family === plan.primary ? "selected" : "",
        scheduled.has(family) ? "scheduled" : ""
      ]
        .filter(Boolean)
        .join(" ");

      return (
        '<div class="' +
        classes +
        '" aria-label="' +
        escapeAttribute(
          detail.label +
            (family === plan.primary
              ? ", recommended first"
              : scheduled.has(family)
                ? ", included today"
                : ", available another day")
        ) +
        '">' +
        '<span aria-hidden="true">' +
        escapeHtml(detail.symbol) +
        "</span><div><strong>" +
        escapeHtml(detail.label) +
        "</strong><small>" +
        escapeHtml(detail.short) +
        "</small></div></div>"
      );
    }).join("");
}

function renderAdaptiveTodayMission(
  card,
  status,
  title,
  description,
  label,
  time,
  button,
  mission
) {
  card.classList.toggle("complete", mission.completed);
  card.dataset.activityFamily = mission.family || "";
  card.dataset.familySymbol =
    mission.family &&
    window.CFZAdaptiveVariety &&
    window.CFZAdaptiveVariety.FAMILY_DETAILS[mission.family]
      ? window.CFZAdaptiveVariety.FAMILY_DETAILS[mission.family].symbol
      : "";
  status.textContent = mission.completed ? "CLEARED" : "READY";
  title.textContent = mission.title;
  description.textContent = mission.description;
  if (label) {
    label.textContent = mission.label;
  } else {
    const titleLabel = card.querySelector(".adaptive-mission-title-row > span");
    if (titleLabel) {
      titleLabel.textContent = mission.label;
    }
  }
  time.textContent = mission.time + " min";
  button.disabled = false;
  button.textContent = mission.completed
    ? "Repeat mission"
    : mission.actionLabel;
}

function getCurrentTodayContext() {
  const nextUnit = getNextUnit();
  return {
    goal: LEARNING_GOALS[learningGoal] || LEARNING_GOALS.both,
    nextUnit,
    dueWords: getDueWords(),
    courseComplete:
      progress.completedUnits.length === curriculum.units.length,
    coursePercentage: Math.round(
      (progress.completedUnits.length / curriculum.units.length) * 100
    )
  };
}

function startAdaptiveTodayMission(missionId) {
  const context = getCurrentTodayContext();
  const todayPlan = getAdaptiveTodayPlan(context);
  const mission = todayPlan.missions.find(function (candidate) {
    return candidate.id === missionId;
  });

  if (!mission) {
    return;
  }

  recordActivityFamily(mission.family);
  saveProgress();

  if (mission.action === "repair") {
    startAdaptiveRepairMission(mission.id);
    return;
  }

  if (mission.action === "conversation") {
    startConversation(mission.id);
    return;
  }

  if (mission.action === "mastery") {
    startPractice({
      scope: "all",
      mode: "mixed",
      review: false,
      kind: "practice",
      count: todayPlan.adaptivePlan.practiceCount,
      personalized: true,
      dailyMissionId: mission.id,
      origin: "today"
    });
    return;
  }

  if (mission.action === "path") {
    activeDailyPathMissionId = mission.id;
    if (learnerPath === "beginner" && areFoundationsComplete()) {
      recordAdaptiveTodayMissionCompletion(mission.id);
      activeDailyPathMissionId = "";
      saveProgress();
      renderAll();
    }
    startTodayCourseAction();
    return;
  }

  startVarietyFocusMission(mission, todayPlan.adaptivePlan);
}

function startNextAdaptiveTodayMission() {
  const todayPlan = getAdaptiveTodayPlan(getCurrentTodayContext());
  const nextMission =
    todayPlan.missions.find(function (mission) {
      return !mission.completed;
    }) || todayPlan.missions[0];

  startAdaptiveTodayMission(nextMission.id);
}

function startAdaptiveFocusMission(missionId, adaptivePlan) {
  if (adaptivePlan.prioritySkill === "production") {
    startConversation(missionId);
    return;
  }

  startPractice({
    scope:
      adaptivePlan.prioritySkill === "grammar" && grammarBand
        ? grammarBand.id
        : "all",
    mode:
      adaptivePlan.prioritySkill === "grammar"
        ? "grammar"
        : adaptivePlan.prioritySkill === "listening"
          ? "listening"
          : adaptivePlan.prioritySkill === "hanzi"
            ? "hanzi"
            : adaptivePlan.prioritySkill === "reading"
              ? "mixed"
              : "meaning",
    review: false,
    kind:
      adaptivePlan.prioritySkill === "grammar" ? "grammar" : "practice",
    count: adaptivePlan.practiceCount,
    personalized: true,
    dailyMissionId: missionId,
    origin: "today"
  });
}

function startVarietyFocusMission(mission, adaptivePlan) {
  if (mission.family === "produce") {
    if (conversationLesson) {
      startConversation(mission.id);
      return;
    }

    startPractice({
      scope: "all",
      mode: "mixed",
      review: false,
      kind: "practice",
      count: adaptivePlan.practiceCount,
      personalized: true,
      dailyMissionId: mission.id,
      origin: "today"
    });
    return;
  }

  if (mission.family === "build") {
    startPractice({
      scope: mission.repairGrammar
        ? "grammar-review"
        : grammarBand
          ? grammarBand.id
          : "all",
      mode: mission.repairGrammar || grammarBand ? "grammar" : "mixed",
      review: Boolean(mission.repairGrammar),
      kind: mission.repairGrammar || grammarBand ? "grammar" : "practice",
      count: adaptivePlan.practiceCount,
      personalized: true,
      dailyMissionId: mission.id,
      origin: "today"
    });
    return;
  }

  if (mission.family === "understand") {
    startPractice({
      scope: "all",
      mode:
        adaptivePlan.prioritySkill === "listening" ? "listening" : "mixed",
      review: false,
      kind: "practice",
      count: adaptivePlan.practiceCount,
      personalized: true,
      dailyMissionId: mission.id,
      origin: "today"
    });
    return;
  }

  if (mission.family === "recognize") {
    const dueWords = getDueWords();
    const mistakeWords = getMistakeWords();

    startPractice({
      scope:
        mission.reviewRecognition && dueWords.length
          ? "srs-due"
          : mission.reviewRecognition && mistakeWords.length
            ? "review"
            : "all",
      mode:
        adaptivePlan.prioritySkill === "listening"
          ? "listening"
          : adaptivePlan.prioritySkill === "hanzi"
            ? "hanzi"
            : adaptivePlan.prioritySkill === "reading"
              ? "mixed"
              : "meaning",
      review: Boolean(
        mission.reviewRecognition && (dueWords.length || mistakeWords.length)
      ),
      kind: "practice",
      count: adaptivePlan.practiceCount,
      personalized: true,
      dailyMissionId: mission.id,
      origin: "today"
    });
    return;
  }

  startAdaptiveFocusMission(mission.id, adaptivePlan);
}

function startAdaptiveRepairMission(missionId) {
  const adaptivePlan = getAdaptiveStudyPlan();
  const grammarMistakes = getGrammarMistakeExercises();
  const dueWords = getDueWords();
  const mistakeWords = getMistakeWords();

  if (
    grammarMistakes.length &&
    !(adaptivePlan.source === "review" && dueWords.length)
  ) {
    startPractice({
      scope: "grammar-review",
      mode: "grammar",
      review: true,
      kind: "grammar",
      count: adaptivePlan.practiceCount,
      personalized: true,
      dailyMissionId: missionId,
      origin: "today"
    });
    return;
  }

  startPractice({
    scope: dueWords.length
      ? "srs-due"
      : mistakeWords.length
        ? "review"
        : "all",
    mode: dueWords.length || mistakeWords.length ? "mixed" : "hanzi",
    review: dueWords.length || mistakeWords.length,
    kind: "practice",
    count: adaptivePlan.practiceCount,
    personalized: true,
    dailyMissionId: missionId,
    origin: "today"
  });
}

function recordAdaptiveTodayMissionCompletion(missionId) {
  if (!["focus", "repair", "growth"].includes(missionId)) {
    return;
  }

  ensureDailyActivity();
  const activity = progress.dailyActivity;

  if (!activity.planMissions.includes(missionId)) {
    activity.planMissions.push(missionId);
    const rewardKey = "adaptive-plan-" + missionId;
    if (!activity.awarded.includes(rewardKey)) {
      activity.awarded.push(rewardKey);
      progress.bonusXp += 60;
    }
  }
}

function getPersonalizationSkill() {
  return {
    listening: "listening",
    speaking: "production",
    grammar: "grammar",
    characters: "hanzi",
    balanced: "vocabulary"
  }[personalization.focusSkill] || "vocabulary";
}

function getBackendSkillAnalytics() {
  const sessions =
    backendLearningSummary &&
    Array.isArray(backendLearningSummary.recentSessions)
      ? backendLearningSummary.recentSessions.filter(function (session) {
          return session.level === selectedLevel;
        })
      : [];

  return LEARNING_SKILLS.map(function (skill) {
    const matching = sessions.filter(function (session) {
      return mapPracticeModeToSkill(session.mode) === skill;
    });
    const attempts = matching.reduce(function (total, session) {
      return total + Math.max(Number(session.total) || 0, 0);
    }, 0);
    const correct = matching.reduce(function (total, session) {
      return total + Math.max(Number(session.score) || 0, 0);
    }, 0);
    const newest = matching[0] || null;
    const older = matching.slice(1);
    const olderAttempts = older.reduce(function (total, session) {
      return total + Math.max(Number(session.total) || 0, 0);
    }, 0);
    const olderCorrect = older.reduce(function (total, session) {
      return total + Math.max(Number(session.score) || 0, 0);
    }, 0);
    const newestAccuracy =
      newest && Number(newest.total)
        ? Math.round((Number(newest.score) / Number(newest.total)) * 100)
        : null;
    const olderAccuracy = olderAttempts
      ? Math.round((olderCorrect / olderAttempts) * 100)
      : null;

    return {
      skill,
      label: formatScholarSkill(skill),
      accuracy: attempts ? Math.round((correct / attempts) * 100) : null,
      attempts,
      displayScore:
        attempts >= 3 ? Math.round((correct / attempts) * 100) : null,
      evidenceStage:
        attempts >= 5
          ? "Reliable"
          : attempts >= 3
            ? "Building"
            : attempts
              ? "Early"
              : "No evidence",
      confidenceLabel:
        attempts >= 5
          ? "Reliable"
          : attempts >= 3
            ? "Building"
            : attempts
              ? "Early"
              : "No evidence",
      reliable: attempts >= 5,
      assessmentAccuracy: null,
      assessmentItems: 0,
      source: "saved practice history",
      trend:
        newestAccuracy === null || olderAccuracy === null
          ? "baseline"
          : newestAccuracy > olderAccuracy + 3
            ? "improving"
            : newestAccuracy < olderAccuracy - 3
              ? "declining"
              : "steady"
    };
  });
}

function getLearnerSnapshot() {
  if (
    !window.CFZLearnerModel ||
    typeof window.CFZLearnerModel.buildSnapshot !== "function"
  ) {
    return null;
  }

  const localAnalytics = window.CFZLearningModel
    ? window.CFZLearningModel.getSkillAnalytics(
        scholarProfile,
        selectedLevel
      )
    : [];
  const backendSessions =
    backendLearningSummary &&
    Array.isArray(backendLearningSummary.recentSessions)
      ? backendLearningSummary.recentSessions
      : [];
  const nextUnit = curriculum ? getNextUnit() : null;

  return window.CFZLearnerModel.buildSnapshot({
    currentLevel: selectedLevel,
    personalization,
    assessment: scholarProfile,
    localAnalytics,
    backendSessions,
    dueCount: getDueWords().length,
    course: {
      completedUnits: progress.completedUnits.length,
      totalUnits: curriculum ? curriculum.units.length : 0,
      nextUnitId: nextUnit ? nextUnit.id : null
    }
  });
}

function getCombinedSkillAnalytics() {
  const learnerSnapshot = getLearnerSnapshot();

  if (learnerSnapshot) {
    return learnerSnapshot.skills;
  }

  const localAnalytics = window.CFZLearningModel
    ? window.CFZLearningModel.getSkillAnalytics(
        scholarProfile,
        selectedLevel
      )
    : [];
  const backendAnalytics = getBackendSkillAnalytics();

  return LEARNING_SKILLS.map(function (skill) {
    const local =
      localAnalytics.find(function (item) {
        return item.skill === skill;
      }) || {
        skill,
        label: formatScholarSkill(skill),
        accuracy: null,
        attempts: 0,
        reliable: false,
        assessmentAccuracy: null,
        assessmentItems: 0,
        trend: "baseline"
      };
    const backend =
      backendAnalytics.find(function (item) {
        return item.skill === skill;
      }) || { attempts: 0 };

    if (local.attempts > 0) {
      return {
        ...local,
        backendAttempts: backend.attempts,
        source: "weighted on-device practice"
      };
    }

    if (backend.attempts > 0) {
      const backendConfidence = Math.min(
        80,
        Math.round((backend.attempts / 15) * 55)
      );

      return {
        ...local,
        ...backend,
        masteryScore: backend.accuracy,
        displayScore: backend.attempts >= 3 ? backend.accuracy : null,
        confidence: backendConfidence,
        confidenceLabel:
          backend.attempts >= 5
            ? "Reliable"
            : backend.attempts >= 3
              ? "Building"
              : "Early",
        evidenceStage:
          backend.attempts >= 5
            ? "Reliable"
            : backend.attempts >= 3
              ? "Building"
              : "Early",
        reliable: backend.attempts >= 5,
        errorCount: Math.max(
          backend.attempts -
            Math.round((backend.accuracy / 100) * backend.attempts),
          0
        ),
        topError: null,
        assessmentAccuracy: local.assessmentAccuracy,
        assessmentItems: local.assessmentItems
      };
    }

    return {
      ...local,
      source: local.attempts ? "on-device practice" : "placement estimate"
    };
  });
}

function getAdaptiveStudyPlan() {
  const learnerSnapshot = getLearnerSnapshot();
  const analytics = getCombinedSkillAnalytics();
  const practiced = analytics.filter(function (item) {
    return item.attempts > 0;
  });
  const evidenceReadyPractice = practiced.filter(function (item) {
    return item.attempts >= 4;
  });
  const totalPracticeAttempts = practiced.reduce(function (total, item) {
    return total + item.attempts;
  }, 0);
  const preferenceSkill =
    personalization.focusSkill === "balanced" && learningGoal === "everyday"
      ? "production"
      : getPersonalizationSkill();
  const masteryPriority =
    window.CFZMasteryEngine &&
    typeof window.CFZMasteryEngine.choosePriority === "function"
      ? window.CFZMasteryEngine.choosePriority(analytics, preferenceSkill)
      : null;
  const lowestPracticed =
    masteryPriority && masteryPriority.source === "practice"
      ? masteryPriority.item
      : evidenceReadyPractice.slice().sort(function (a, b) {
          const leftScore = Number.isFinite(a.masteryScore)
            ? a.masteryScore
            : a.accuracy;
          const rightScore = Number.isFinite(b.masteryScore)
            ? b.masteryScore
            : b.accuracy;
          return leftScore - rightScore || b.attempts - a.attempts;
        })[0];
  const assessmentSkill =
    scholarProfile &&
    Number(scholarProfile.answeredCount) > 0 &&
    scholarProfile.weakestSkill
      ? scholarProfile.weakestSkill
      : null;
  const assessmentScore =
    assessmentSkill && scholarProfile && scholarProfile.skillScores
      ? Number(scholarProfile.skillScores[assessmentSkill])
      : null;
  const assessmentItemCount =
    assessmentSkill &&
    scholarProfile &&
    scholarProfile.skillEvidence &&
    scholarProfile.skillEvidence[assessmentSkill]
      ? Number(
          scholarProfile.skillEvidence[assessmentSkill].answeredCount
        ) || 0
      : 0;
  const goalLabel =
    PERSONALIZATION_LABELS.learningGoal[learningGoal] ||
    PERSONALIZATION_LABELS.learningGoal.both;
  const interestLabel =
    PERSONALIZATION_LABELS.interest[personalization.interest];
  let prioritySkill = preferenceSkill;
  let source = "preference";
  let sourceLabel = "YOUR CHOSEN PLAN";
  let reason =
    "You selected " +
    formatScholarSkill(preferenceSkill).toLowerCase() +
    " as your priority. Practice evidence will gradually refine this choice.";
  let evidence =
    goalLabel +
    " · " +
    PERSONALIZATION_LABELS.focusSkill[personalization.focusSkill] +
    " · " +
    interestLabel;

  if (
    learnerSnapshot &&
    learnerSnapshot.recommendation
  ) {
    prioritySkill = learnerSnapshot.recommendation.prioritySkill;
    source = learnerSnapshot.recommendation.source;
    sourceLabel = learnerSnapshot.recommendation.sourceLabel;
    reason = learnerSnapshot.recommendation.reason;
    evidence = learnerSnapshot.recommendation.evidence;
  } else if (
    lowestPracticed &&
    (Number.isFinite(lowestPracticed.masteryScore)
      ? lowestPracticed.masteryScore < 88 ||
        lowestPracticed.trend === "declining"
      : lowestPracticed.accuracy < 85)
  ) {
    const masteryValue = Number.isFinite(lowestPracticed.masteryScore)
      ? lowestPracticed.masteryScore
      : lowestPracticed.accuracy;
    const confidenceCopy =
      lowestPracticed.confidenceLabel ||
      (lowestPracticed.reliable ? "Useful evidence" : "Early signal");
    const topErrorCopy = lowestPracticed.topError
      ? " The most common repair is " +
        lowestPracticed.topError.label.toLowerCase() +
        "."
      : "";

    prioritySkill = lowestPracticed.skill;
    source = "practice";
    sourceLabel = "PRACTICE-ADAPTED PLAN";
    reason =
      "Recent " +
      lowestPracticed.label.toLowerCase() +
      " mastery is " +
      masteryValue +
      "% with " +
      confidenceCopy.toLowerCase() +
      " across " +
      lowestPracticed.attempts +
      " attempts, so this skill receives the next focused session." +
      topErrorCopy;
    evidence =
      lowestPracticed.attempts +
      " recent " +
      lowestPracticed.label.toLowerCase() +
      " attempts · " +
      masteryValue +
      "% mastery · " +
      confidenceCopy +
      " · " +
      lowestPracticed.trend +
      " trend · " +
      lowestPracticed.source;
  } else if (
    assessmentSkill &&
    assessmentItemCount >= 2 &&
    Number.isFinite(assessmentScore) &&
    assessmentScore < 90
  ) {
    prioritySkill = assessmentSkill;
    source = "assessment";
    sourceLabel = "ASSESSMENT-ADAPTED PLAN";
    reason =
      formatScholarSkill(assessmentSkill) +
      " is the lowest early placement signal across " +
      assessmentItemCount +
      " answered items. Real practice will replace this estimate as stronger evidence arrives.";
    evidence =
      "Placement assessment · " +
      (Number(scholarProfile.answeredCount) || 0) +
      " answered questions";
  } else if (
    lowestPracticed &&
    (Number.isFinite(lowestPracticed.masteryScore)
      ? lowestPracticed.masteryScore >= 88
      : lowestPracticed.accuracy >= 85)
  ) {
    reason =
      "Your recent practised skills are performing well, so the route follows your chosen " +
      formatScholarSkill(preferenceSkill).toLowerCase() +
      " focus instead of inventing a weakness.";
    evidence =
      totalPracticeAttempts +
      " recent practice attempts · learner preference retained";
  }

  const focusLabel = formatScholarSkill(prioritySkill);
  const sessionMinutes = getSessionMinutes();
  const practiceCount = getSessionPracticeCount(sessionMinutes);
  const dueCount = getDueWords().length;
  const stepsBySkill = {
    vocabulary: [
      "Review " + practiceCount + " priority words",
      "Answer active-recall questions",
      "Save missed words for the next review"
    ],
    listening: [
      "Hear Mandarin before seeing the answer",
      "Connect sound and tone to meaning",
      "Replay and repair missed sounds"
    ],
    reading: [
      "Recall meaning from Chinese",
      "Read the current examples in context",
      "Save uncertain words for review"
    ],
    grammar: [
      "Find the sentence that is wrong",
      "Study the corrected structure",
      "Retry the weak grammar rule"
    ],
    hanzi: [
      "Recall the Chinese characters",
      "Connect each form to sound",
      "Review the Hanzi you miss"
    ],
    production: [
      "Enter a guided real-life roleplay",
      "Choose replies that sound natural",
      "Repeat the model Chinese aloud"
    ]
  };

  return {
    prioritySkill,
    focusLabel,
    selectedLevel:
      learnerSnapshot &&
      learnerSnapshot.recommendation &&
      learnerSnapshot.recommendation.selectedLevel
        ? learnerSnapshot.recommendation.selectedLevel
        : selectedLevel,
    source,
    sourceLabel,
    reason,
    evidence,
    goalLabel,
    interestLabel,
    minutes: sessionMinutes,
    practiceCount,
    dueCount,
    steps: stepsBySkill[prioritySkill] || stepsBySkill.vocabulary
  };
}

function renderScholarStatus(dueWords) {
  const xp = calculateMasteryXp();
  const rankProgress = getScholarRankProgress(xp);
  const goal = LEARNING_GOALS[learningGoal] || LEARNING_GOALS.both;

  elements.scholarRankEmblem.textContent = rankProgress.currentRank.emblem;
  elements.scholarStatusLabel.textContent =
    personalization.displayName.toUpperCase() + " · SCHOLAR STATUS";
  elements.scholarRankName.textContent = rankProgress.currentRank.name;
  elements.scholarPathLabel.textContent =
    (learnerPath === "beginner" ? "Foundations" : LEVELS[selectedLevel].label) +
    " · " +
    formatGoalLabel(goal.label);
  elements.scholarLevel.textContent = "LEVEL " + Math.max(1, Math.floor(xp / 250) + 1);
  elements.scholarXp.textContent = xp.toLocaleString() + " XP";
  elements.scholarXpFill.style.width = rankProgress.percentage + "%";
  elements.scholarXpTrack.setAttribute(
    "aria-valuenow",
    String(rankProgress.percentage)
  );
  elements.scholarNextRank.textContent = rankProgress.nextRank
    ? (rankProgress.nextRank.minimum - xp).toLocaleString() +
      " XP to " +
      rankProgress.nextRank.name
    : "Highest scholar rank reached";
  elements.scholarDailyTime.textContent = personalization.dailyMinutes + " min";
  elements.scholarFocus.textContent =
    PERSONALIZATION_LABELS.focusSkill[personalization.focusSkill];
  elements.scholarWords.textContent = String(progress.seenWords.length);
  elements.scholarDue.textContent = String(dueWords.length);
}

function getScholarRankProgress(xp) {
  let rankIndex = 0;

  SCHOLAR_RANKS.forEach(function (rank, index) {
    if (xp >= rank.minimum) {
      rankIndex = index;
    }
  });

  const currentRank = SCHOLAR_RANKS[rankIndex];
  const nextRank = SCHOLAR_RANKS[rankIndex + 1];
  const percentage = nextRank
    ? Math.max(
        0,
        Math.min(
          100,
          Math.round(
            ((xp - currentRank.minimum) /
              (nextRank.minimum - currentRank.minimum)) *
              100
          )
        )
      )
    : 100;

  return { currentRank, nextRank, percentage };
}

function renderDailyObjectiveProgress() {
  ensureDailyActivity();

  const activity = progress.dailyActivity;
  const completedObjectives = activity.planMissions.length;
  const percentage = Math.round((completedObjectives / 3) * 100);

  elements.todayObjectiveStatus.textContent =
    completedObjectives + " / 3 CLEARED";
  elements.todayObjectiveTrack.setAttribute(
    "aria-valuenow",
    String(completedObjectives)
  );
  elements.todayObjectiveFill.style.width = percentage + "%";
}

function renderPersonalizedQuestLine(dueWords) {
  const adaptivePlan = getAdaptiveStudyPlan();
  const minutes = adaptivePlan.minutes;
  const durations =
    minutes <= 5
      ? [2, 1, 2]
      : minutes >= 20
        ? [Math.ceil(minutes * 0.4), Math.ceil(minutes * 0.3), Math.floor(minutes * 0.3)]
        : [4, 3, 3];
  const focus = adaptivePlan.prioritySkill;
  const focusLabel = adaptivePlan.focusLabel;
  const interestLabel = PERSONALIZATION_LABELS.interest[personalization.interest];
  const practiceCount = adaptivePlan.practiceCount;
  let order = [
    elements.todayCourseCard,
    elements.todayReviewCard,
    elements.todayConversationCard
  ];

  elements.todayPlanTitle.textContent = "More ways to practise";
  elements.todayPlanMeta.textContent =
    adaptivePlan.sourceLabel + " · " + focusLabel + " · " + interestLabel;
  elements.todayCourseType.textContent =
    (focus === "hanzi" ? "CHARACTER PATH" : "CORE LESSON") +
    " · " +
    durations[0] +
    " MIN";
  elements.todayReviewType.textContent =
    (focus === "grammar" ? "GRAMMAR REPAIR" : "MEMORY REVIEW") +
    " · " +
    durations[1] +
    " MIN";
  elements.todayConversationType.textContent =
    (focus === "listening"
      ? "LISTENING + RESPONSE"
      : focus === "production"
        ? "SPEAKING MISSION"
        : "USE YOUR CHINESE") +
    " · " +
    durations[2] +
    " MIN";

  if (learnerPath === "beginner") {
    order = [
      elements.todayCourseCard,
      elements.todayReviewCard,
      elements.todayConversationCard
    ];
  } else if (["listening", "production"].includes(focus)) {
    order = [
      elements.todayConversationCard,
      elements.todayCourseCard,
      elements.todayReviewCard
    ];
  } else if (focus === "grammar") {
    order = [
      elements.todayReviewCard,
      elements.todayCourseCard,
      elements.todayConversationCard
    ];
    elements.todayReviewTitle.textContent = "Repair one grammar pattern";
    elements.todayReviewDetail.textContent =
      "Practise sentence structure with immediate explanations and corrections.";
    elements.todayReviewButton.textContent = "Start grammar quest";
  } else if (focus === "hanzi") {
    elements.todayCourseDetail.textContent =
      "Meet the next words through Hanzi, sound, meaning, and useful examples.";
  }

  if (focus !== "grammar" && dueWords.length) {
    elements.todayReviewButton.textContent =
      "Review " + Math.min(dueWords.length, practiceCount) + " words";
  }

  order.forEach(function (card, index) {
    card.style.order = String(index + 1);
    card.classList.toggle("focus-priority", index === 0);
    card.classList.toggle("today-primary-path", index === 0);
    card.querySelector(".today-plan-step").textContent = String(index + 1);
  });
}

function renderPersonalizedPrimaryMission() {
  const adaptivePlan = getAdaptiveStudyPlan();

  if (adaptivePlan.prioritySkill === "grammar") {
    elements.todayTitle.textContent = elements.todayReviewTitle.textContent;
    elements.todayDescription.textContent = elements.todayReviewDetail.textContent;
    elements.todayPrimaryButton.textContent = elements.todayReviewButton.textContent;
    return;
  }

  if (["listening", "production"].includes(adaptivePlan.prioritySkill)) {
    elements.todayTitle.textContent = elements.todayConversationTitle.textContent;
    elements.todayDescription.textContent =
      elements.todayConversationDetail.textContent;
    elements.todayPrimaryButton.textContent =
      elements.todayConversationButton.textContent;
    return;
  }

  elements.todayTitle.textContent = elements.todayCourseTitle.textContent;
  elements.todayDescription.textContent = elements.todayCourseDetail.textContent;
  elements.todayPrimaryButton.textContent = elements.todayCourseButton.textContent;
}

function formatPossessive(name) {
  return name.endsWith("s") ? name + "'" : name + "'s";
}

function getPersonalizedPracticeCount() {
  return getSessionPracticeCount(getSessionMinutes());
}

function renderJourneyRoute(coursePercentage, courseComplete, nextUnit) {
  let progressValue = coursePercentage;

  if (learnerPath === "beginner") {
    const foundationTotal = foundationCurriculum
      ? foundationCurriculum.lessons.length
      : 4;
    const completeCount = getCompletedFoundationLessons().length;
    const nextFoundation = getNextFoundationLesson();
    const foundationsComplete = completeCount === foundationTotal;

    progressValue = Math.round((completeCount / foundationTotal) * 100);
    elements.journeyRankLabel.textContent = "FOUNDATION RANK";
    elements.journeyCurrentStage.textContent = foundationsComplete
      ? "Mandarin Foundations complete"
      : "Foundation " +
        nextFoundation.order +
        " · " +
        nextFoundation.shortTitle;
    elements.journeyNextStage.textContent = foundationsComplete
      ? "HSK 1 · Meet and Greet"
      : nextFoundation.title;
    elements.journeyRouteDescription.textContent = foundationsComplete
      ? "Your beginner bridge is complete. Enter HSK 1 or revisit any foundation lesson."
      : "Complete the six learning stages—understand, words, pattern, dialogue, practice, and production.";
    elements.openJourneyPathButton.textContent = foundationsComplete
      ? "Enter the HSK 1 realm"
      : "Open foundation roadmap";
  } else {
    const level = LEVELS[selectedLevel];
    const levelNumber = Number(selectedLevel.replace("hsk", ""));
    const nextLevelNumber = Math.min(levelNumber + 1, 6);

    elements.journeyRankLabel.textContent = level.label + " PATH";
    elements.journeyCurrentStage.textContent = courseComplete
      ? level.label + " realm complete"
      : level.label + " · Unit " + nextUnit.order;
    elements.journeyNextStage.textContent = courseComplete
      ? levelNumber < 6
        ? "Unlock HSK " + nextLevelNumber
        : "HSK 6 mastery complete"
      : "Unit " + nextUnit.order + " mastery gate";
    elements.journeyRouteDescription.textContent = courseComplete
      ? "Your realm is complete. Review its skills or advance to the next HSK level."
      : "Finish the current word quest and mastery challenge to advance along this realm.";
    elements.openJourneyPathButton.textContent = "Open the " + level.label + " realm map";
  }

  elements.journeyRouteProgress.setAttribute(
    "aria-valuenow",
    String(progressValue)
  );
  elements.journeyRouteProgressFill.style.width = progressValue + "%";
}

function initializeFoundationState() {
  if (!foundationCurriculum || !foundationCurriculum.lessons.length) {
    return;
  }

  const stateLessonExists =
    foundationState &&
    foundationCurriculum.lessons.some(function (lesson) {
      return lesson.id === foundationState.lessonId;
    });

  if (stateLessonExists) {
    return;
  }

  const nextLesson = getNextFoundationLesson();
  const lesson =
    nextLesson ||
    foundationCurriculum.lessons[foundationCurriculum.lessons.length - 1];
  foundationState = createFoundationState(lesson.id);
}

function createFoundationState(lessonId) {
  return {
    lessonId: lessonId,
    stageIndex: 0,
    answers: {},
    firstAnswers: {},
    answerAttempts: {},
    mistakeAnswers: {},
    productionChecks: {},
    productionValue: "",
    audioPlays: {},
    showResult: false,
    retryingMistakes: false,
    resultRetryCompleted: false,
    result: null
  };
}

function getFoundationLessonExperience(lesson) {
  if (!lesson) {
    return null;
  }

  return FOUNDATION_LESSON_EXPERIENCES[lesson.id] || null;
}

function getFoundationStageLabel(lesson, stageId) {
  const experience = getFoundationLessonExperience(lesson);

  if (experience && experience.labels[stageId]) {
    return experience.labels[stageId];
  }

  return FOUNDATION_STAGE_LABELS[stageId];
}

function getFoundationStageKicker(lesson, stageId, fallback) {
  const experience = getFoundationLessonExperience(lesson);

  return experience && experience.kickers[stageId]
    ? experience.kickers[stageId]
    : fallback;
}

function getCompletedFoundationLessons() {
  return Array.isArray(progress.foundationLessons)
    ? progress.foundationLessons
    : [];
}

function areFoundationsComplete() {
  return Boolean(
    foundationCurriculum &&
      getCompletedFoundationLessons().length ===
        foundationCurriculum.lessons.length
  );
}

function getNextFoundationLesson() {
  if (!foundationCurriculum) {
    return null;
  }

  const completedLessons = getCompletedFoundationLessons();

  return (
    foundationCurriculum.lessons.find(function (lesson) {
      return !completedLessons.includes(lesson.id);
    }) || null
  );
}

function isFoundationLessonUnlocked(lesson) {
  if (!foundationCurriculum || lesson.order === 1) {
    return true;
  }

  const previousLesson = foundationCurriculum.lessons[lesson.order - 2];

  return getCompletedFoundationLessons().includes(previousLesson.id);
}

function getActiveFoundationLesson() {
  if (!foundationCurriculum || !foundationState) {
    return null;
  }

  return (
    foundationCurriculum.lessons.find(function (lesson) {
      return lesson.id === foundationState.lessonId;
    }) || null
  );
}

function openFoundationLesson(lessonId) {
  if (!foundationCurriculum) {
    return;
  }

  const lesson = foundationCurriculum.lessons.find(function (candidate) {
    return candidate.id === lessonId;
  });

  if (!lesson || !isFoundationLessonUnlocked(lesson)) {
    return;
  }

  foundationState = createFoundationState(lesson.id);
  setFoundationPathExpanded(false);
  renderFoundations();
  elements.foundationLesson.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function openFoundationExperience(showPath) {
  setFoundationPathExpanded(showPath === true);
  showView("foundations-view");
}

function setFoundationPathExpanded(expanded) {
  foundationPathExpanded = expanded;
  elements.foundationPathHero.classList.toggle("hidden", !expanded);
  elements.foundationPathRoadmap.classList.toggle("hidden", !expanded);
  elements.toggleFoundationPathButton.setAttribute(
    "aria-expanded",
    String(expanded)
  );
  elements.toggleFoundationPathButton.textContent = expanded
    ? "Hide path"
    : "View path";
}

function renderFoundations() {
  if (!foundationCurriculum) {
    return;
  }

  initializeFoundationState();
  const lesson = getActiveFoundationLesson();

  if (!lesson) {
    return;
  }

  const completedLessons = getCompletedFoundationLessons();
  const completeCount = completedLessons.length;
  const allComplete = completeCount === foundationCurriculum.lessons.length;

  elements.foundationProgressCount.textContent =
    completeCount + "/" + foundationCurriculum.lessons.length;
  elements.foundationProgressLabel.textContent = allComplete
    ? "FOUNDATIONS MASTERED"
    : "LESSONS COMPLETE";
  elements.foundationProgressMark.setAttribute(
    "aria-label",
    completeCount +
      " of " +
      foundationCurriculum.lessons.length +
      " foundation lessons complete"
  );
  elements.foundationRoadmapDescription.textContent = allComplete
    ? "Your beginner foundation is complete. Revisit any lesson or enter the full HSK 1 path."
    : "Complete each lesson to unlock the next communication skill.";

  elements.foundationModuleGrid.innerHTML = foundationCurriculum.lessons
    .map(function (candidate) {
      const complete = completedLessons.includes(candidate.id);
      const active = candidate.id === lesson.id;
      const unlocked = isFoundationLessonUnlocked(candidate);
      const status = complete
        ? "Complete"
        : unlocked
          ? active
            ? "In progress"
            : "Ready"
          : "Locked";

      return (
        '<button class="foundation-module' +
        (active ? " active" : "") +
        (complete ? " completed" : "") +
        (!unlocked ? " locked" : "") +
        '" type="button" data-foundation-lesson-id="' +
        escapeAttribute(candidate.id) +
        '"' +
        (unlocked ? "" : " disabled") +
        ">" +
        "<span>" +
        String(candidate.order).padStart(2, "0") +
        "</span>" +
        '<span class="foundation-module-copy"><strong>' +
        escapeHtml(candidate.shortTitle) +
        "</strong><small>" +
        escapeHtml(candidate.description) +
        '</small><em>' +
        escapeHtml(status) +
        " · " +
        candidate.durationMinutes +
        " min</em></span>" +
        '<span class="foundation-module-status" aria-hidden="true">' +
        (complete ? "✓" : unlocked ? "→" : "锁") +
        "</span></button>"
      );
    })
    .join("");

  const stageId =
    foundationCurriculum.stageOrder[foundationState.stageIndex] ||
    foundationCurriculum.stageOrder[0];
  const showingResult = foundationState.showResult === true;
  const foundationExperience = getFoundationLessonExperience(lesson);
  elements.foundationLesson.classList.toggle(
    "foundation-evidence-lesson",
    Boolean(foundationExperience)
  );
  elements.foundationLesson.classList.toggle(
    "foundation-first-lesson",
    lesson.id === "foundation-01"
  );
  Object.values(FOUNDATION_LESSON_EXPERIENCES).forEach(function (experience) {
    elements.foundationLesson.classList.toggle(
      experience.className,
      Boolean(
        foundationExperience &&
          foundationExperience.className === experience.className
      )
    );
  });
  elements.foundationLesson.classList.toggle(
    "foundation-checkpoint-mode",
    showingResult
  );
  elements.foundationFocusStage.textContent = showingResult
    ? "Checkpoint complete"
    : "Stage " +
      (foundationState.stageIndex + 1) +
      " of " +
      foundationCurriculum.stageOrder.length;
  elements.foundationFocusTitle.textContent =
    "Foundation " + lesson.order + " · " + lesson.shortTitle;
  elements.foundationLessonKicker.textContent = showingResult
    ? "FOUNDATION " + lesson.order + " · CHECKPOINT"
    : "FOUNDATION " +
      lesson.order +
      " · " +
      getFoundationStageLabel(lesson, stageId);
  elements.foundationLessonTitle.textContent = showingResult
    ? foundationExperience
      ? foundationExperience.checkpointTitle
      : "Lesson checkpoint"
    : lesson.title;
  elements.foundationLessonGoal.textContent = showingResult
    ? foundationExperience
      ? foundationExperience.checkpointGoal
      : "See what you understood, what needed repair, and what comes back for review."
    : lesson.goal;
  elements.foundationLessonMeta.textContent = showingResult
    ? foundationState.result && foundationState.result.replay
      ? "Practice replay · Review refreshed"
      : "+40 XP · Review ready"
    : lesson.durationMinutes + " min · " + lesson.skills.join(" + ");
  elements.foundationStageProgress.innerHTML = foundationCurriculum.stageOrder
    .map(function (candidate, index) {
      return (
        '<span class="foundation-stage-step' +
        (showingResult || index < foundationState.stageIndex ? " complete" : "") +
        (!showingResult && index === foundationState.stageIndex ? " current" : "") +
        '">' +
        '<span aria-hidden="true">' +
        (showingResult || index < foundationState.stageIndex ? "✓" : index + 1) +
        "</span><strong>" +
        escapeHtml(getFoundationStageLabel(lesson, candidate)) +
        "</strong></span>"
      );
    })
    .join("") +
    (showingResult
      ? '<span class="foundation-stage-step current checkpoint"><span aria-hidden="true">试</span><strong>Checkpoint</strong></span>'
      : "");

  if (showingResult) {
    renderFoundationResult(lesson);
  } else {
    renderFoundationStage(lesson, stageId);
  }
  renderFoundationStageActions(lesson);
  elements.openHsk1PathButton.textContent = allComplete
    ? "Enter the HSK 1 path"
    : "Preview the full HSK 1 path";
}

function renderFoundationStage(lesson, stageId) {
  if (stageId === "understand") {
    renderFoundationUnderstand(lesson);
  } else if (stageId === "words") {
    renderFoundationWords(lesson);
  } else if (stageId === "pattern") {
    renderFoundationPattern(lesson);
  } else if (stageId === "dialogue") {
    renderFoundationDialogue(lesson);
  } else if (stageId === "practice") {
    renderFoundationPractice(lesson);
  } else {
    renderFoundationProduction(lesson);
  }
}

function renderFoundationUnderstand(lesson) {
  const content = lesson.understand;
  const experience = getFoundationLessonExperience(lesson);
  const audioPlayCount = getFoundationAudioPlayCount();

  elements.foundationStageContent.innerHTML =
    '<div class="foundation-stage-intro"><span class="foundation-stage-icon" aria-hidden="true">听</span>' +
    '<div><p class="section-kicker">' +
    escapeHtml(
      getFoundationStageKicker(
        lesson,
        "understand",
        "FIRST, NOTICE THE IDEA"
      )
    ) +
    '</p><h3>' +
    escapeHtml(content.title) +
    "</h3><p>" +
    escapeHtml(content.body) +
    "</p></div></div>" +
    '<div class="foundation-example-grid">' +
    content.examples
      .map(function (example) {
        return foundationLanguageCard(example, example.audioText || example.hanzi);
      })
      .join("") +
    "</div>" +
    renderFoundationSignatureActivity(lesson, "understand") +
    (experience
      ? '<aside class="foundation-listen-goal"><span aria-hidden="true">耳</span><div><strong>Listening target</strong><p id="foundation-listen-count">' +
        audioPlayCount +
        (audioPlayCount === 1
          ? " model example heard"
          : " model examples heard") +
        ". " +
        escapeHtml(experience.listenTarget) +
        "</p></div></aside>"
      : "") +
    '<aside class="foundation-coach-note"><strong>Lóng’s listening tip</strong><p>' +
    escapeHtml(content.tip) +
    "</p></aside>";
}

function renderFoundationWords(lesson) {
  elements.foundationStageContent.innerHTML =
    '<div class="foundation-stage-intro"><span class="foundation-stage-icon" aria-hidden="true">字</span>' +
    '<div><p class="section-kicker">' +
    escapeHtml(
      getFoundationStageKicker(lesson, "words", "WORDS IN CONTEXT")
    ) +
    '</p><h3>Meet only the words this lesson needs</h3>' +
    "<p>Listen, connect the meaning, then hear each word inside a complete sentence.</p></div></div>" +
    '<div class="foundation-word-grid">' +
    lesson.words
      .map(function (word) {
        return (
          '<article class="foundation-word-card"><div class="foundation-word-heading">' +
          "<div><strong>" +
          escapeHtml(word.hanzi) +
          "</strong><span>" +
          escapeHtml(word.pinyin) +
          "</span></div>" +
          foundationAudioButton(word.hanzi, "Hear " + word.hanzi) +
          "</div><p>" +
          escapeHtml(word.meaning) +
          '</p><div class="foundation-word-example"><strong>' +
          escapeHtml(word.example.hanzi) +
          "</strong><span>" +
          escapeHtml(word.example.pinyin) +
          "</span><small>" +
          escapeHtml(word.example.meaning) +
          "</small>" +
          foundationAudioButton(
            word.example.hanzi,
            "Hear example " + word.example.hanzi
          ) +
          "</div></article>"
        );
      })
      .join("") +
    "</div>" +
    renderFoundationSignatureActivity(lesson, "words");
}

function renderFoundationPattern(lesson) {
  const pattern = lesson.pattern;

  elements.foundationStageContent.innerHTML =
    '<div class="foundation-stage-intro"><span class="foundation-stage-icon" aria-hidden="true">法</span>' +
    '<div><p class="section-kicker">' +
    escapeHtml(getFoundationStageKicker(lesson, "pattern", pattern.label)) +
    "</p><h3>" +
    escapeHtml(pattern.title) +
    "</h3><p>" +
    escapeHtml(pattern.explanation) +
    "</p></div></div>" +
    '<div class="foundation-formula">' +
    escapeHtml(pattern.formula) +
    "</div>" +
    '<div class="foundation-example-list">' +
    pattern.examples
      .map(function (example) {
        return foundationLanguageCard(example, example.hanzi);
      })
      .join("") +
    "</div>" +
    '<aside class="foundation-coach-note pattern-note"><strong>Remember</strong><p>' +
    escapeHtml(pattern.note) +
    "</p></aside>" +
    renderFoundationSignatureActivity(lesson, "pattern");
}

function renderFoundationDialogue(lesson) {
  elements.foundationStageContent.innerHTML =
    '<div class="foundation-stage-intro"><span class="foundation-stage-icon" aria-hidden="true">说</span>' +
    '<div><p class="section-kicker">' +
    escapeHtml(
      getFoundationStageKicker(lesson, "dialogue", "HEAR IT IN REAL LIFE")
    ) +
    '</p><h3>' +
    escapeHtml(lesson.dialogue.scenario) +
    "</h3><p>Listen once for meaning, then replay each line and shadow the speaker.</p></div></div>" +
    '<div class="foundation-dialogue">' +
    lesson.dialogue.lines
      .map(function (line, index) {
        return (
          '<article class="foundation-dialogue-line' +
          (line.speaker === "你" ? " learner" : "") +
          '"><div class="foundation-dialogue-speaker"><span>' +
          escapeHtml(line.speaker) +
          "</span>" +
          foundationAudioButton(line.hanzi, "Hear dialogue line " + (index + 1)) +
          "</div><strong>" +
          escapeHtml(line.hanzi) +
          "</strong><span>" +
          escapeHtml(line.pinyin) +
          "</span><small>" +
          escapeHtml(line.meaning) +
          "</small></article>"
        );
      })
      .join("") +
    "</div>" +
    renderFoundationSignatureActivity(lesson, "dialogue");
}

function renderFoundationPractice(lesson) {
  elements.foundationStageContent.innerHTML =
    '<div class="foundation-stage-intro"><span class="foundation-stage-icon" aria-hidden="true">练</span>' +
    '<div><p class="section-kicker">' +
    escapeHtml(
      getFoundationStageKicker(
        lesson,
        "practice",
        "CHECK YOUR UNDERSTANDING"
      )
    ) +
    '</p><h3>Make the meaning and structure choices yourself</h3>' +
    "<p>Correct both activities before moving to the speaking mission.</p></div></div>" +
    '<div class="foundation-check-list">' +
    lesson.practice
      .map(function (activity, activityIndex) {
        const selected = foundationState.answers[activity.id];
        const isCorrect = selected === activity.answer;

        return (
          '<article class="foundation-check-card"><span class="foundation-check-number">' +
          (activityIndex + 1) +
          "</span><div><h4>" +
          escapeHtml(activity.prompt) +
          "</h4><p>" +
          escapeHtml(activity.support) +
          '</p><div class="foundation-answer-grid">' +
          activity.options
            .map(function (option, optionIndex) {
              const optionSelected = selected === option;
              const optionCorrect = option === activity.answer;
              let stateClass = "";

              if (optionSelected) {
                stateClass = optionCorrect ? " correct" : " incorrect";
              } else if (selected && !isCorrect && optionCorrect) {
                stateClass = " correct-answer";
              }

              return (
                '<button class="foundation-answer' +
                stateClass +
                '" type="button" data-foundation-question-id="' +
                escapeAttribute(activity.id) +
                '" data-foundation-answer="' +
                optionIndex +
                '">' +
                escapeHtml(option) +
                "</button>"
              );
            })
            .join("") +
          "</div>" +
          (selected
            ? '<div class="foundation-check-feedback ' +
              (isCorrect ? "correct" : "incorrect") +
              '"><strong>' +
              (isCorrect ? "Correct" : "Try once more") +
              "</strong><p>" +
              escapeHtml(activity.explanation) +
              "</p></div>"
            : "") +
          "</div></article>"
        );
      })
      .join("") +
    "</div>" +
    renderFoundationSignatureActivity(lesson, "practice");
}

function renderFoundationProduction(lesson) {
  const production = lesson.production;
  const lessonComplete = getCompletedFoundationLessons().includes(lesson.id);
  const experience = getFoundationLessonExperience(lesson);
  const productionLine = getFoundationProductionLine(lesson);

  elements.foundationStageContent.innerHTML =
    '<div class="foundation-stage-intro"><span class="foundation-stage-icon" aria-hidden="true">我</span>' +
    '<div><p class="section-kicker">' +
    escapeHtml(
      getFoundationStageKicker(lesson, "produce", "NOW USE YOUR CHINESE")
    ) +
    '</p><h3>' +
    escapeHtml(production.prompt) +
    "</h3><p>Listen to the model, look away, and produce your own version aloud.</p></div></div>" +
    '<article class="foundation-production-card"><span>YOUR SPEAKING FRAME</span><strong>' +
    escapeHtml(production.frame) +
    "</strong>" +
    foundationAudioButton(production.sample, "Hear the speaking model") +
    '<div class="foundation-sample"><small>Model answer</small><p>' +
    escapeHtml(production.sample) +
    "</p></div></article>" +
    renderFoundationProductionControl(lesson, productionLine) +
    '<fieldset class="foundation-self-check"><legend>Before completing the quest</legend>' +
    production.checklist
      .map(function (item, index) {
        return (
          '<label><input type="checkbox" data-foundation-production-check="' +
          index +
          '"' +
          (foundationState.productionChecks[index] ? " checked" : "") +
          "><span>" +
          escapeHtml(item) +
          "</span></label>"
        );
      })
      .join("") +
    "</fieldset>" +
    (experience
      ? '<p class="foundation-speaking-disclosure"><strong>Honest speaking feedback:</strong> this checkpoint records your self-check and model listening. It does not claim to score tones or pronunciation.</p>'
      : "") +
    '<aside class="foundation-culture-note"><span aria-hidden="true">文</span><div><strong>' +
    escapeHtml(lesson.culture.title) +
    "</strong><p>" +
    escapeHtml(lesson.culture.body) +
    "</p></div></aside>" +
    (lessonComplete
      ? '<div class="foundation-complete-banner"><span aria-hidden="true">✓</span><div><strong>Quest complete</strong><p>These words are now part of your spaced-review queue.</p></div></div>'
      : "");
}

function renderFoundationSignatureActivity(lesson, stageId) {
  if (lesson.id === "foundation-02" && stageId === "words") {
    return (
      '<aside class="foundation-signature-card identity"><span aria-hidden="true">名</span><div><small>IDENTITY MAP</small><strong>我 → 叫 → your name</strong><p>Point to each part as you say it. The order tells the listener who has which name.</p></div></aside>'
    );
  }

  if (lesson.id === "foundation-02" && stageId === "dialogue") {
    return (
      '<aside class="foundation-turn-mission"><small>YOUR TURN</small><strong>Pause after 你叫什么名字？</strong><p>Answer with 我叫 + your name before playing the learner line. Then compare your rhythm with the model.</p></aside>'
    );
  }

  if (lesson.id === "foundation-03" && stageId === "understand") {
    return (
      '<section class="foundation-number-sprint"><div><small>NUMBER ECHO</small><strong>Hear → point → repeat</strong><p>Play these out of order. Say the number before the audio finishes.</p></div><div class="foundation-number-pulses">' +
      ["一", "二", "三"]
        .map(function (number) {
          return foundationAudioButton(number, "Hear number " + number);
        })
        .join("") +
      "</div></section>"
    );
  }

  if (lesson.id === "foundation-03" && stageId === "pattern") {
    return (
      '<aside class="foundation-signature-card number"><span aria-hidden="true">个</span><div><small>MEASURE-WORD BRIDGE</small><strong>number → 个 → person or object</strong><p>Do not jump directly from the number to the noun. 个 is the bridge between them.</p></div></aside>'
    );
  }

  if (lesson.id === "foundation-04" && stageId === "pattern") {
    return (
      '<aside class="foundation-question-transform"><div><small>STATEMENT</small><strong>你是学生。</strong></div><span aria-hidden="true">＋ 吗 →</span><div><small>YES-NO QUESTION</small><strong>你是学生吗？</strong></div></aside>'
    );
  }

  if (lesson.id === "foundation-04" && stageId === "dialogue") {
    return (
      '<section class="foundation-role-switch"><header><small>ROLE SWITCH</small><strong>Perform the exchange twice</strong></header><div><article><span>1</span><p><b>Answering role</b><br>Hear the teacher, then answer as 你.</p></article><article><span>2</span><p><b>Questioning role</b><br>Read 王老师 and wait for the model response.</p></article></div></section>'
    );
  }

  return "";
}

function getFoundationProductionLine(lesson) {
  const experience = getFoundationLessonExperience(lesson);
  const control = experience ? experience.productionControl : null;
  const value = foundationState ? foundationState.productionValue.trim() : "";

  if (!control || !value) {
    return lesson.production.sample;
  }

  return control.prefix + value + control.suffix;
}

function renderFoundationProductionControl(lesson, productionLine) {
  const experience = getFoundationLessonExperience(lesson);
  const control = experience ? experience.productionControl : null;

  if (!control) {
    return "";
  }

  const controlMarkup =
    control.type === "text"
      ? '<label class="foundation-production-input"><span>' +
        escapeHtml(control.label) +
        '</span><input type="text" data-foundation-production-input maxlength="24" autocomplete="name" placeholder="' +
        escapeAttribute(control.placeholder) +
        '" value="' +
        escapeAttribute(foundationState.productionValue) +
        '"></label>'
      : '<div class="foundation-production-choices" aria-label="' +
        escapeAttribute(control.label) +
        '"><span>' +
        escapeHtml(control.label) +
        "</span><div>" +
        control.options
          .map(function (option) {
            return (
              '<button type="button" class="foundation-production-choice' +
              (foundationState.productionValue === option.value
                ? " selected"
                : "") +
              '" data-foundation-production-value="' +
              escapeAttribute(option.value) +
              '" aria-pressed="' +
              String(foundationState.productionValue === option.value) +
              '">' +
              escapeHtml(option.label) +
              "</button>"
            );
          })
          .join("") +
        "</div></div>";

  return (
    '<section class="foundation-personal-line">' +
    controlMarkup +
    '<div><small>YOUR VERSION</small><strong id="foundation-live-production-line">' +
    escapeHtml(productionLine) +
    "</strong>" +
    foundationAudioButton(productionLine, "Hear your current sentence model") +
    "</div></section>"
  );
}

function getFoundationResultMetrics(lesson) {
  const experience = getFoundationLessonExperience(lesson);
  const firstTryCorrect = lesson.practice.filter(function (activity) {
    return foundationState.firstAnswers[activity.id] === activity.answer;
  }).length;
  const mistakes = lesson.practice.filter(function (activity) {
    return Object.prototype.hasOwnProperty.call(
      foundationState.mistakeAnswers,
      activity.id
    );
  });
  const productionChecked = lesson.production.checklist.filter(function (
    item,
    index
  ) {
    return foundationState.productionChecks[index] === true;
  }).length;
  const audioPlays = getFoundationAudioPlayCount();
  const practiceRatio = lesson.practice.length
    ? firstTryCorrect / lesson.practice.length
    : 1;
  const productionRatio = lesson.production.checklist.length
    ? productionChecked / lesson.production.checklist.length
    : 1;
  const evidenceScore = Math.round(
    Math.min(audioPlays / (experience ? experience.listenMinimum : 2), 1) * 25 +
      practiceRatio * 50 +
      productionRatio * 25
  );

  return {
    audioPlays: audioPlays,
    evidenceScore: evidenceScore,
    firstTryCorrect: firstTryCorrect,
    mistakes: mistakes,
    productionChecked: productionChecked
  };
}

function renderFoundationResult(lesson) {
  const metrics = getFoundationResultMetrics(lesson);
  const experience = getFoundationLessonExperience(lesson);
  const nextLesson = foundationCurriculum.lessons[lesson.order];
  const productionLine = getFoundationProductionLine(lesson);
  const mistakeMarkup = metrics.mistakes.length
    ? metrics.mistakes
        .map(function (activity) {
          return (
            '<article class="foundation-result-mistake"><span aria-hidden="true">修</span><div><strong>' +
            escapeHtml(activity.prompt) +
            "</strong><p><b>Your first answer:</b> " +
            escapeHtml(foundationState.mistakeAnswers[activity.id]) +
            "</p><p><b>Correction:</b> " +
            escapeHtml(activity.answer) +
            "</p><small>" +
            escapeHtml(activity.explanation) +
            "</small></div></article>"
          );
        })
        .join("")
    : '<div class="foundation-result-clear"><span aria-hidden="true">✓</span><p><strong>No answer repairs needed.</strong><br>You answered every checkpoint question correctly on the first try.</p></div>';
  const reviewWordMarkup = lesson.words
    .map(function (word) {
      return (
        '<li><strong>' +
        escapeHtml(word.hanzi) +
        "</strong><span>" +
        escapeHtml(word.pinyin) +
        "</span><small>" +
        escapeHtml(word.meaning) +
        "</small></li>"
      );
    })
    .join("");
  const recommendationTitle = metrics.mistakes.length
    ? "Repair the answers that needed help"
    : metrics.audioPlays < (experience ? experience.listenMinimum : 2)
      ? "Replay the listening models once more"
      : nextLesson
        ? "Continue to " + nextLesson.shortTitle
        : "Enter the HSK 1 path";
  const recommendationCopy = metrics.mistakes.length
    ? "Your corrected answers are saved honestly as first-attempt mistakes. Retry only those prompts to strengthen retrieval."
    : metrics.audioPlays < (experience ? experience.listenMinimum : 2)
      ? "Your answers were strong. One more listening pass will make the complete sentence pattern easier to recall."
      : "Your listening, answers, and self-check are ready for the next communication skill.";

  elements.foundationStageContent.innerHTML =
    '<section class="foundation-checkpoint-result" aria-labelledby="foundation-result-title">' +
    '<header class="foundation-result-hero"><div class="foundation-result-seal" aria-hidden="true">' +
    escapeHtml(experience ? experience.resultSeal : "成") +
    '</div><div><p>CHECKPOINT EVIDENCE · NOT AN HSK SCORE</p><h3 id="foundation-result-title">' +
    escapeHtml(
      experience
        ? experience.resultTitle
        : "You completed " + lesson.title
    ) +
    "</h3><span>First-attempt evidence stays visible, even after you correct a mistake.</span></div>" +
    '<div class="foundation-result-score" role="img" aria-label="' +
    metrics.evidenceScore +
    ' percent activity evidence"><strong>' +
    metrics.evidenceScore +
    '%</strong><span>activity<br>evidence</span></div></header>' +
    '<div class="foundation-result-evidence" aria-label="Lesson evidence summary">' +
    '<article><span aria-hidden="true">听</span><small>LISTENING</small><strong>' +
    metrics.audioPlays +
    (metrics.audioPlays === 1 ? " model play" : " model plays") +
    "</strong><p>Model listening recorded; pronunciation was not automatically scored.</p></article>" +
    '<article><span aria-hidden="true">答</span><small>ANSWERS</small><strong>' +
    metrics.firstTryCorrect +
    "/" +
    lesson.practice.length +
    " first try</strong><p>Original mistakes remain part of your learning evidence.</p></article>" +
    '<article><span aria-hidden="true">说</span><small>PRODUCTION</small><strong>' +
    metrics.productionChecked +
    "/" +
    lesson.production.checklist.length +
    " self-checked</strong><p>Your spoken attempt is acknowledged without inventing a tone score.</p></article>" +
    '<article><span aria-hidden="true">忆</span><small>MEMORY</small><strong>' +
    lesson.words.length +
    (lesson.words.length === 1 ? " review word" : " review words") +
    "</strong><p>These lesson words are now available in spaced review.</p></article></div>" +
    '<section class="foundation-result-phrase"><div><small>YOUR USABLE CHINESE</small><strong>' +
    escapeHtml(productionLine) +
    "</strong><p>This is the phrase you built and self-checked in this lesson.</p></div>" +
    foundationAudioButton(productionLine, "Hear the completed lesson phrase") +
    "</section>" +
    '<section class="foundation-result-section"><div class="foundation-result-heading"><p>EXACT REPAIR</p><h4>What needed correction</h4></div><div class="foundation-result-mistakes">' +
    mistakeMarkup +
    "</div></section>" +
    '<section class="foundation-result-section foundation-result-memory"><div class="foundation-result-heading"><p>REVIEW QUEUE</p><h4>What comes back later</h4></div><ul>' +
    reviewWordMarkup +
    "</ul></section>" +
    '<aside class="foundation-result-next"><span aria-hidden="true">今</span><div><small>RECOMMENDED NEXT</small><strong>' +
    escapeHtml(recommendationTitle) +
    "</strong><p>" +
    escapeHtml(recommendationCopy) +
    "</p></div>" +
    (metrics.mistakes.length && !foundationState.resultRetryCompleted
      ? '<button class="button secondary-button" type="button" data-foundation-result-action="retry-mistakes">Retry weak questions</button>'
      : foundationState.resultRetryCompleted
        ? '<span class="foundation-result-recovered">✓ Weak questions retried</span>'
        : "") +
    "</aside></section>";
}

function handleFoundationResultAction(action) {
  if (action !== "retry-mistakes") {
    return;
  }

  const lesson = getActiveFoundationLesson();

  if (!lesson) {
    return;
  }

  Object.keys(foundationState.mistakeAnswers).forEach(function (questionId) {
    delete foundationState.answers[questionId];
  });
  foundationState.stageIndex = foundationCurriculum.stageOrder.indexOf("practice");
  foundationState.showResult = false;
  foundationState.retryingMistakes = true;
  renderFoundations();
  elements.foundationStageContent.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function foundationLanguageCard(example, audioText) {
  return (
    '<article class="foundation-language-card"><div><strong>' +
    escapeHtml(example.hanzi) +
    "</strong><span>" +
    escapeHtml(example.pinyin) +
    "</span><small>" +
    escapeHtml(example.meaning) +
    "</small></div>" +
    foundationAudioButton(audioText, "Hear " + example.hanzi) +
    "</article>"
  );
}

function foundationAudioButton(text, label) {
  return (
    '<button class="foundation-audio-button" type="button" data-foundation-speak="' +
    escapeAttribute(text) +
    '" aria-label="' +
    escapeAttribute(label) +
    '"><span aria-hidden="true">▶</span> Hear</button>'
  );
}

function getFoundationAudioPlayCount() {
  if (!foundationState || !foundationState.audioPlays) {
    return 0;
  }

  return Object.values(foundationState.audioPlays).reduce(function (total, count) {
    return total + Number(count || 0);
  }, 0);
}

function recordFoundationAudioPlay(text) {
  if (!foundationState || !text) {
    return;
  }

  foundationState.audioPlays[text] =
    Number(foundationState.audioPlays[text] || 0) + 1;

  const counter = document.getElementById("foundation-listen-count");

  if (counter) {
    const total = getFoundationAudioPlayCount();
    const lesson = getActiveFoundationLesson();
    const experience = getFoundationLessonExperience(lesson);
    counter.textContent =
      total +
      (total === 1 ? " model example heard" : " model examples heard") +
      ". " +
      (experience
        ? experience.listenTarget
        : "Replay the complete model before continuing.");
  }
}

function answerFoundationPractice(questionId, optionIndex) {
  const lesson = getActiveFoundationLesson();

  if (!lesson) {
    return;
  }

  const activity = lesson.practice.find(function (candidate) {
    return candidate.id === questionId;
  });

  if (!activity || !activity.options[optionIndex]) {
    return;
  }

  const selectedAnswer = activity.options[optionIndex];
  foundationState.answerAttempts[questionId] =
    Number(foundationState.answerAttempts[questionId] || 0) + 1;

  if (
    !Object.prototype.hasOwnProperty.call(
      foundationState.firstAnswers,
      questionId
    )
  ) {
    foundationState.firstAnswers[questionId] = selectedAnswer;
  }

  if (selectedAnswer !== activity.answer) {
    foundationState.mistakeAnswers[questionId] = selectedAnswer;
  }

  foundationState.answers[questionId] = selectedAnswer;
  renderFoundations();
}

function updateFoundationProductionCheck(index, checked) {
  if (!foundationState || !Number.isInteger(index)) {
    return;
  }

  foundationState.productionChecks[index] = checked;
  renderFoundations();
}

function updateFoundationProductionValue(value, shouldRender) {
  const lesson = getActiveFoundationLesson();

  if (!foundationState || !lesson) {
    return;
  }

  foundationState.productionValue = String(value || "").slice(0, 24);

  if (shouldRender) {
    renderFoundations();
    return;
  }

  const liveLine = document.getElementById("foundation-live-production-line");

  if (liveLine) {
    liveLine.textContent = getFoundationProductionLine(lesson);
  }

  renderFoundationStageActions(lesson);
}

function canAdvanceFoundationStage(lesson) {
  const stageId = foundationCurriculum.stageOrder[foundationState.stageIndex];

  if (stageId === "practice") {
    return lesson.practice.every(function (activity) {
      return foundationState.answers[activity.id] === activity.answer;
    });
  }

  if (stageId === "produce") {
    const experience = getFoundationLessonExperience(lesson);
    const controlReady =
      !experience ||
      !experience.productionControl ||
      foundationState.productionValue.trim().length > 0;

    return (
      controlReady &&
      lesson.production.checklist.every(function (item, index) {
        return foundationState.productionChecks[index] === true;
      })
    );
  }

  return true;
}

function renderFoundationStageActions(lesson) {
  const lastStageIndex = foundationCurriculum.stageOrder.length - 1;
  const atLastStage = foundationState.stageIndex === lastStageIndex;
  const lessonComplete = getCompletedFoundationLessons().includes(lesson.id);
  const showingResult = foundationState.showResult === true;

  elements.foundationBackStageButton.classList.toggle("hidden", showingResult);
  elements.foundationBackStageButton.disabled = foundationState.stageIndex === 0;
  elements.foundationNextStageButton.disabled =
    !showingResult &&
    (getFoundationLessonExperience(lesson) ||
      !lessonComplete ||
      foundationState.retryingMistakes) &&
    !canAdvanceFoundationStage(lesson);

  if (showingResult) {
    if (connectedSessionHasNextStep()) {
      const sessionStep = getConnectedSessionCurrentStep();
      elements.foundationNextStageButton.textContent = sessionStep
        ? "Continue guided session · " + sessionStep.label
        : "Continue guided session";
    } else {
      const nextLesson = foundationCurriculum.lessons[lesson.order];
      elements.foundationNextStageButton.textContent = nextLesson
        ? "Continue to " + nextLesson.shortTitle
        : "Enter the HSK 1 path";
    }
  } else if (!atLastStage) {
    elements.foundationNextStageButton.textContent = "Continue to " +
      getFoundationStageLabel(
        lesson,
        foundationCurriculum.stageOrder[foundationState.stageIndex + 1]
      );
  } else if (!lessonComplete) {
    elements.foundationNextStageButton.textContent = "Complete quest";
  } else {
    const nextLesson = foundationCurriculum.lessons[lesson.order];
    elements.foundationNextStageButton.textContent = nextLesson
      ? "Start next quest"
      : "Enter the HSK 1 path";
  }
}

function retreatFoundationStage() {
  if (!foundationState || foundationState.stageIndex === 0) {
    return;
  }

  foundationState.stageIndex -= 1;
  renderFoundations();
}

function advanceFoundationStage() {
  const lesson = getActiveFoundationLesson();

  if (!lesson || !canAdvanceFoundationStage(lesson)) {
    return;
  }

  const lastStageIndex = foundationCurriculum.stageOrder.length - 1;

  if (foundationState.showResult) {
    if (connectedSessionHasNextStep()) {
      startOrContinueConnectedSession();
      return;
    }

    const nextLesson = foundationCurriculum.lessons[lesson.order];

    if (nextLesson) {
      openFoundationLesson(nextLesson.id);
    } else {
      showView("learn-view");
    }
    return;
  }

  if (
    foundationState.retryingMistakes &&
    foundationCurriculum.stageOrder[foundationState.stageIndex] === "practice"
  ) {
    foundationState.retryingMistakes = false;
    foundationState.resultRetryCompleted = true;
    foundationState.showResult = true;
    renderFoundations();
    return;
  }

  if (foundationState.stageIndex < lastStageIndex) {
    foundationState.stageIndex += 1;
    renderFoundations();
    return;
  }

  if (!getCompletedFoundationLessons().includes(lesson.id)) {
    completeFoundationLesson(lesson);
    foundationState.showResult = true;
    renderAll();
    return;
  }

  if (getFoundationLessonExperience(lesson)) {
    foundationState.result = {
      completedAt: new Date().toISOString(),
      newWordCount: 0,
      replay: true
    };
    foundationState.showResult = true;
    renderFoundations();
    return;
  }

  const nextLesson = foundationCurriculum.lessons[lesson.order];

  if (nextLesson) {
    openFoundationLesson(nextLesson.id);
  } else {
    showView("learn-view");
  }
}

function completeFoundationLesson(lesson) {
  const wasComplete = getCompletedFoundationLessons().includes(lesson.id);

  if (wasComplete) {
    return;
  }

  addUnique(progress.foundationLessons, lesson.id);
  let newWordCount = 0;

  lesson.wordIds.forEach(function (wordId) {
    if (!progress.seenWords.includes(wordId)) {
      newWordCount += 1;
    }

    addUnique(progress.seenWords, wordId);

    if (!progress.wordMastery[wordId]) {
      progress.wordMastery[wordId] = createWordMasteryRecord();
    }
  });

  ensureDailyActivity();
  progress.dailyActivity.words += newWordCount;
  if (activeDailyPathMissionId) {
    recordAdaptiveTodayMissionCompletion(activeDailyPathMissionId);
    activeDailyPathMissionId = "";
  }
  progress.bonusXp += 40;
  foundationState.result = {
    completedAt: new Date().toISOString(),
    newWordCount: newWordCount
  };
  saveProgress();
  markFirstLessonCompleted("foundations");
  completeConnectedSessionActivity("lesson", {
    lessonId: lesson.id,
    newWordCount: newWordCount,
    level: selectedLevel
  });
  if (window.CFZMotion) {
    window.CFZMotion.react("complete", elements.foundationFocusStage);
  }
}

function startTodayPrimaryAction() {
  const adaptivePlan = getAdaptiveStudyPlan();

  if (learnerPath === "beginner") {
    if (areFoundationsComplete()) {
      showView("learn-view");
    } else {
      openFoundationExperience(false);
    }
    return;
  }

  if (adaptivePlan.prioritySkill === "grammar") {
    startTodayReview();
    return;
  }

  if (adaptivePlan.prioritySkill === "listening") {
    startPractice({
      scope: "all",
      mode: "listening",
      review: false,
      kind: "practice",
      count: adaptivePlan.practiceCount
    });
    return;
  }

  if (adaptivePlan.prioritySkill === "production") {
    startConversation();
    return;
  }

  continueCourse();
}

function startTodayCourseAction() {
  if (learnerPath === "beginner") {
    if (areFoundationsComplete()) {
      showView("learn-view");
    } else {
      openFoundationExperience(false);
    }
    return;
  }

  continueCourse();
}

function startTodayReview() {
  const adaptivePlan = getAdaptiveStudyPlan();

  if (adaptivePlan.prioritySkill === "grammar") {
    startPractice({
      scope: grammarBand ? grammarBand.id : "grammar",
      mode: "grammar",
      review: false,
      kind: "grammar",
      count: adaptivePlan.practiceCount
    });
    return;
  }

  if (getDueWords().length) {
    startPractice({
      scope: "srs-due",
      mode: "mixed",
      review: true,
      kind: "practice",
      count: adaptivePlan.practiceCount
    });
    return;
  }

  showView("practice-view");
}

function updateBrainCharacterCount() {
  elements.brainCharCount.textContent =
    elements.brainInput.value.length.toLocaleString() + " / 5,000";
}

function setBrainScanStep(step) {
  const allowedSteps = ["source", "review", "understand", "practice", "save"];
  const nextStep = allowedSteps.includes(step) ? step : "source";
  const activeIndex = allowedSteps.indexOf(nextStep);
  const stepElements = [
    elements.scanStepSource,
    elements.scanStepReview,
    elements.scanStepUnderstand,
    elements.scanStepPractise,
    elements.scanStepSave
  ];

  brainScanStep = nextStep;
  elements.brainSourceStage.classList.toggle("hidden", nextStep !== "source");
  elements.brainReviewStage.classList.toggle("hidden", nextStep !== "review");
  elements.brainResults.classList.toggle("hidden", nextStep !== "understand");
  elements.brainPracticeStage.classList.toggle("hidden", nextStep !== "practice");
  elements.brainSaveStage.classList.toggle("hidden", nextStep !== "save");

  stepElements.forEach(function (stepElement, index) {
    const isActive = index === activeIndex;
    stepElement.classList.toggle("active", isActive);
    stepElement.classList.toggle("complete", index < activeIndex);

    if (isActive) {
      stepElement.setAttribute("aria-current", "step");
    } else {
      stepElement.removeAttribute("aria-current");
    }
  });
}

function resetBrainMaterial() {
  brainRequestId += 1;
  brainAnalysis = null;
  brainPracticeWords = [];
  elements.brainInput.value = "";
  elements.brainAnalyzeButton.disabled = false;
  elements.brainStatus.classList.remove("error");
  elements.brainStatus.textContent =
    "Review the text, then create your lesson. No AI key is required.";
  elements.brainSaveLessonButton.disabled = false;
  elements.brainSaveLessonButton.textContent = "Save lesson to this device";
  elements.brainSaveStatus.classList.remove("error");
  elements.brainSaveStatus.textContent =
    "Nothing is uploaded. Saved lessons stay in this browser.";
  updateBrainCharacterCount();
  removeBrainPhoto();
  setBrainScanStep("source");
}

function selectBrainPhoto(event) {
  const file = event.target.files && event.target.files[0];

  if (!file) {
    return;
  }

  if (!SUPPORTED_BRAIN_PHOTO_TYPES.includes(file.type)) {
    setBrainPhotoStatus("Choose a JPEG, PNG, or WebP image.", true);
    elements.brainPhotoInput.value = "";
    return;
  }

  if (file.size > MAX_BRAIN_PHOTO_BYTES) {
    setBrainPhotoStatus("Choose an image smaller than 12 MB.", true);
    elements.brainPhotoInput.value = "";
    return;
  }

  releaseBrainPhotoPreview();
  brainOcrRequestId += 1;
  brainPhotoFile = file;
  brainPhotoUrl = URL.createObjectURL(file);
  elements.brainPhotoImage.src = brainPhotoUrl;
  elements.brainPhotoName.textContent = file.name || "Camera photo";
  elements.brainPhotoSize.textContent = formatFileSize(file.size);
  elements.brainPhotoEmpty.classList.add("hidden");
  elements.brainPhotoPreview.classList.remove("hidden");
  elements.brainPhotoReadButton.disabled = false;
  setBrainPhotoStatus(
    "Photo ready. Read it locally, then check the extracted text before analysis."
  );
}

function removeBrainPhoto() {
  brainOcrRequestId += 1;
  brainPhotoFile = null;
  elements.brainPhotoInput.value = "";
  elements.brainPhotoImage.removeAttribute("src");
  elements.brainPhotoPreview.classList.add("hidden");
  elements.brainPhotoEmpty.classList.remove("hidden");
  elements.brainPhotoReadButton.disabled = false;
  releaseBrainPhotoPreview();
  setBrainPhotoStatus("Photos are processed on this computer and are not saved.");
}

function releaseBrainPhotoPreview() {
  if (brainPhotoUrl) {
    URL.revokeObjectURL(brainPhotoUrl);
    brainPhotoUrl = "";
  }
}

async function readBrainPhoto() {
  if (!brainPhotoFile) {
    setBrainPhotoStatus("Take a photo or choose an image first.", true);
    return;
  }

  const requestId = brainOcrRequestId + 1;
  brainOcrRequestId = requestId;
  elements.brainPhotoReadButton.disabled = true;
  setBrainPhotoStatus(
    "Preparing the photo and reading printed Chinese locally. The first scan may take longer..."
  );

  try {
    const preparedImage = await prepareBrainPhoto(brainPhotoFile);
    const response = await fetch("/api/brain/ocr", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Learner-Id": anonymousLearnerId
      },
      body: JSON.stringify({ image: preparedImage })
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "The local OCR scan failed");
    }

    if (requestId !== brainOcrRequestId) {
      return;
    }

    if (!result.text) {
      throw new Error("No readable text was found. Try a closer, brighter photo.");
    }

    const textWasTrimmed = result.text.length > 5000;
    elements.brainInput.value = result.text.slice(0, 5000);
    updateBrainCharacterCount();
    setBrainScanStep("review");
    elements.brainInput.focus();
    elements.brainInput.scrollIntoView({ behavior: "smooth", block: "center" });

    if (!result.hasChinese) {
      setBrainPhotoStatus(
        "Text was found, but no Chinese characters were recognised. Check the text or try another photo.",
        true
      );
      elements.brainStatus.classList.add("error");
      elements.brainStatus.textContent =
        "No Chinese characters were recognised. Correct the text or choose a clearer photo.";
    } else if (textWasTrimmed) {
      setBrainPhotoStatus(
        "Text extracted at " + result.confidence +
          "% confidence. Only the first 5,000 characters were inserted—review them before continuing."
      );
      elements.brainStatus.classList.remove("error");
      elements.brainStatus.textContent =
        "Only the first 5,000 characters were added. Review them before creating your lesson.";
    } else {
      setBrainPhotoStatus(
        "Text extracted at " + result.confidence +
          "% confidence. Review and correct it, then build your study map.",
        false,
        true
      );
      elements.brainStatus.classList.remove("error");
      elements.brainStatus.textContent =
        "Photo text read at " + result.confidence +
        "% confidence. Correct anything that looks wrong, then create your lesson.";
    }
  } catch (error) {
    if (requestId !== brainOcrRequestId) {
      return;
    }

    console.warn("Local Chinese OCR failed.", error);
    setBrainPhotoStatus(error.message || "The local OCR scan failed.", true);
  } finally {
    if (requestId === brainOcrRequestId) {
      elements.brainPhotoReadButton.disabled = false;
    }
  }
}

async function prepareBrainPhoto(file) {
  const image = await loadBrainPhotoImage(file);
  const scale = Math.min(
    1,
    MAX_BRAIN_PHOTO_EDGE / Math.max(image.naturalWidth, image.naturalHeight)
  );
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("This browser cannot prepare the selected image.");
  }

  canvas.width = width;
  canvas.height = height;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);

  const blob = await new Promise(function (resolve, reject) {
    canvas.toBlob(function (value) {
      if (value) {
        resolve(value);
      } else {
        reject(new Error("The selected image could not be prepared."));
      }
    }, "image/jpeg", 0.9);
  });

  if (blob.size > 6 * 1024 * 1024) {
    throw new Error("The prepared image is still too large. Crop it and try again.");
  }

  return {
    mimeType: "image/jpeg",
    base64: await blobToBase64(blob)
  };
}

function loadBrainPhotoImage(file) {
  return new Promise(function (resolve, reject) {
    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = function () {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = function () {
      URL.revokeObjectURL(url);
      reject(new Error("The selected image could not be opened."));
    };
    image.src = url;
  });
}

function blobToBase64(blob) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();

    reader.onload = function () {
      const value = String(reader.result || "");
      resolve(value.includes(",") ? value.split(",")[1] : value);
    };
    reader.onerror = function () {
      reject(new Error("The prepared image could not be read."));
    };
    reader.readAsDataURL(blob);
  });
}

function setBrainPhotoStatus(message, isError, isSuccess) {
  elements.brainPhotoStatus.textContent = message;
  elements.brainPhotoStatus.classList.toggle("error", Boolean(isError));
  elements.brainPhotoStatus.classList.toggle("success", Boolean(isSuccess));
}

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return Math.max(1, Math.round(bytes / 1024)) + " KB";
  }

  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function clearBrainAnalysis() {
  brainRequestId += 1;
  brainAnalysis = null;
  brainPracticeWords = [];
  elements.brainInput.value = "";
  elements.brainStatus.classList.remove("error");
  elements.brainStatus.textContent =
    "Paste or type Chinese, check it, then create your lesson.";
  elements.brainAnalyzeButton.disabled = false;
  updateBrainCharacterCount();
  setBrainScanStep("review");
  elements.brainInput.focus();
}

async function analyzeBrainMaterial() {
  const text = elements.brainInput.value.trim();

  if (!text) {
    elements.brainStatus.classList.add("error");
    elements.brainStatus.textContent = "Enter some Chinese text first.";
    elements.brainInput.focus();
    return;
  }

  const requestId = brainRequestId + 1;
  brainRequestId = requestId;
  elements.brainAnalyzeButton.disabled = true;
  elements.brainStatus.classList.remove("error");
  elements.brainStatus.textContent =
    "Matching the text against the local HSK curriculum...";

  try {
    const response = await fetch("/api/brain/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Learner-Id": anonymousLearnerId
      },
      body: JSON.stringify({
        text: text,
        knownWordIds: progress.seenWords
      })
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "The local analysis failed");
    }

    if (
      result.method !== "offline-structured-hsk-analysis-v2" ||
      !result.overview ||
      !Array.isArray(result.exercises)
    ) {
      throw new Error(
        "The new lesson engine is installed. Stop the existing server, run npm start again, then retry."
      );
    }

    if (requestId !== brainRequestId) {
      return;
    }

    brainAnalysis = result;
    renderBrainAnalysis();
    elements.brainStatus.textContent =
      "Local analysis complete. No text was sent outside this computer.";
    setBrainScanStep("understand");
    elements.brainResults.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (error) {
    if (requestId !== brainRequestId) {
      return;
    }

    console.warn("Study Brain analysis failed.", error);
    elements.brainStatus.classList.add("error");
    elements.brainStatus.textContent = error.message ||
      "The local Study Brain could not analyse this text. Restart npm start after updating the backend.";
  } finally {
    if (requestId === brainRequestId) {
      elements.brainAnalyzeButton.disabled = false;
    }
  }
}

function renderBrainAnalysis() {
  if (!brainAnalysis) {
    return;
  }

  const currentLevel = LEVELS[selectedLevel];
  const overview = brainAnalysis.overview;
  brainPracticeWords = brainAnalysis.concepts.filter(function (concept) {
    return concept.level === selectedLevel;
  });

  elements.brainLevelSummary.innerHTML = brainAnalysis.levels.length
    ? brainAnalysis.levels
        .map(function (level) {
          return (
            "<span>" +
            escapeHtml(level.label) +
            " · " +
            level.uniqueConcepts +
            "</span>"
          );
        })
        .join("")
    : "<span>No HSK matches</span>";
  elements.brainStatConcepts.textContent = String(
    brainAnalysis.summary.uniqueConcepts
  );
  elements.brainStatOccurrences.textContent = String(
    brainAnalysis.summary.grammarPatterns
  );
  elements.brainStatSentences.textContent = String(
    brainAnalysis.source.sentenceCount
  );
  elements.brainStatCurrentLevel.textContent =
    String(overview.vocabularyCoverage) + "%";
  elements.brainStatCurrentLabel.textContent = "HSK coverage";
  elements.brainTopicLabel.textContent = overview.topic.label;
  elements.brainTopicDescription.textContent = overview.topic.description;
  elements.brainEstimatedLevel.textContent = overview.estimatedLevel.label;
  elements.brainEstimatedReason.textContent = overview.estimatedLevel.reason;
  elements.brainLearningGoals.innerHTML = overview.goals
    .map(function (goal) {
      return "<li>" + escapeHtml(goal) + "</li>";
    })
    .join("");
  elements.brainGrammarCount.textContent =
    brainAnalysis.grammar.length +
    (brainAnalysis.grammar.length === 1 ? " pattern" : " patterns");
  elements.brainGrammarList.innerHTML = renderBrainGrammar();
  elements.brainMapRootLabel.textContent = overview.topic.label;
  elements.brainMap.innerHTML = renderBrainMap();
  elements.brainSentences.innerHTML = renderBrainSentences();
  elements.brainExercises.innerHTML = renderBrainExercises();
  elements.brainPracticeButton.disabled = brainPracticeWords.length === 0;
  elements.brainPracticeButton.textContent = brainPracticeWords.length
    ? "Practise " + brainPracticeWords.length +
      (brainPracticeWords.length === 1 ? " word" : " words")
    : "No " + currentLevel.label + " words to practise";
  elements.brainPracticeDescription.textContent = brainPracticeWords.length
    ? "Build a focused quiz from the " + brainPracticeWords.length + " " +
      currentLevel.label + " words found in this material."
    : "This material contains no " + currentLevel.label +
      " vocabulary. Switch levels or analyse another passage.";
  elements.brainUnknownSection.classList.toggle(
    "hidden",
    brainAnalysis.unknownCharacters.length === 0
  );
  elements.brainUnknownList.textContent = brainAnalysis.unknownCharacters.join(" · ");
  elements.brainReviewSuggestion.textContent = brainAnalysis.reviewPlan.suggestion;
  elements.brainSaveWordCount.textContent = String(brainPracticeWords.length);
  elements.brainSaveGrammarCount.textContent = String(brainAnalysis.grammar.length);
  elements.brainSaveSentenceCount.textContent = String(brainAnalysis.sentences.length);
  elements.brainSaveLessonButton.disabled = false;
  elements.brainSaveLessonButton.textContent = "Save lesson to this device";
  elements.brainSaveStatus.classList.remove("error");
  elements.brainSaveStatus.textContent =
    "Nothing is uploaded. Saved lessons stay in this browser.";
}

function renderBrainMap() {
  if (!brainAnalysis.levels.length) {
    return '<p class="empty-state">No HSK vocabulary was detected. Try a longer Chinese passage.</p>';
  }

  const sentenceConnections = brainAnalysis.sentences
    .map(function (sentence) {
      const sentenceConcepts = brainAnalysis.concepts.filter(function (concept) {
        return concept.sentenceIndexes.includes(sentence.index);
      });
      const conceptLinks = sentenceConcepts.length
        ? sentenceConcepts
            .map(function (concept) {
              return "<span>" + escapeHtml(concept.hanzi) + " · " +
                escapeHtml(concept.levelLabel) + "</span>";
            })
            .join("")
        : "<span>No HSK match</span>";
      const grammarLinks = sentence.grammar.length
        ? sentence.grammar
            .map(function (pattern) {
              return "<span class=\"grammar\">" + escapeHtml(pattern.form) + "</span>";
            })
            .join("")
        : "<span class=\"quiet\">No saved grammar pattern</span>";

      return (
        '<article class="brain-knowledge-lane"><strong>Sentence ' +
        (sentence.index + 1) +
        '</strong><p lang="zh-Hans">' +
        escapeHtml(sentence.text) +
        '</p><div class="brain-knowledge-links"><div><small>WORDS</small>' +
        conceptLinks +
        '</div><div><small>GRAMMAR</small>' +
        grammarLinks +
        "</div></div></article>"
      );
    })
    .join("");

  const levelBranches = brainAnalysis.levels
    .map(function (level) {
      const concepts = brainAnalysis.concepts.filter(function (concept) {
        return concept.level === level.id;
      });

      return (
        '<section class="brain-level-branch" aria-label="' +
        escapeAttribute(level.label + " words") +
        '">' +
        '<div class="brain-level-heading"><strong>' +
        escapeHtml(level.label) +
        "</strong><span>" +
        concepts.length +
        (concepts.length === 1 ? " word" : " words") +
        "</span></div>" +
        '<div class="brain-concept-grid">' +
        concepts.map(renderBrainConcept).join("") +
        "</div></section>"
      );
    })
    .join("");

  return (
    '<div class="brain-knowledge-lanes">' +
    sentenceConnections +
    '</div><div class="brain-level-map">' +
    levelBranches +
    "</div>"
  );
}

function renderBrainConcept(concept) {
  const knownNow =
    concept.level === selectedLevel && progress.seenWords.includes(concept.id);

  return (
    '<article class="brain-concept-node">' +
    '<div class="brain-concept-main"><strong>' +
    escapeHtml(concept.hanzi) +
    "</strong><span>" +
    escapeHtml(concept.pinyin) +
    "</span></div>" +
    '<div class="brain-concept-meta"><span class="' +
    (knownNow ? "" : "new") +
    '">' +
    (knownNow ? "EXPLORED" : "NEW") +
    '</span><button type="button" data-brain-speak-id="' +
    escapeAttribute(concept.id) +
    '" aria-label="Hear ' +
    escapeAttribute(concept.hanzi) +
    '">🔊</button></div><small>' +
    escapeHtml(concept.meaning) +
    " · found " +
    concept.frequency +
    (concept.frequency === 1 ? " time" : " times") +
    "</small></article>"
  );
}

function renderBrainSentences() {
  if (!brainAnalysis.sentences.length) {
    return '<p class="empty-state">No complete sentences were detected.</p>';
  }

  return brainAnalysis.sentences
    .map(function (sentence) {
      const sentenceMarkup = sentence.segments
        .map(function (segment) {
          if (segment.type !== "concept") {
            return '<span class="brain-reading-plain">' +
              escapeHtml(segment.text) + "</span>";
          }

          return (
            '<button class="brain-reading-word" type="button" data-brain-sentence-word="' +
            escapeAttribute(segment.text) +
            '" aria-label="Hear ' +
            escapeAttribute(segment.text + ", " + segment.pinyin + ", " + segment.meaning) +
            '"><strong>' +
            escapeHtml(segment.text) +
            '</strong><small>' +
            escapeHtml(segment.pinyin) +
            " · " +
            escapeHtml(segment.meaning) +
            "</small></button>"
          );
        })
        .join("");
      const structureMarkup = sentence.structure.length
        ? sentence.structure
            .map(function (part) {
              return (
                '<span><small>' +
                escapeHtml(part.role) +
                '</small><strong lang="zh-Hans">' +
                escapeHtml(part.text) +
                '</strong><em>' +
                escapeHtml(part.hint) +
                "</em></span>"
              );
            })
            .join("")
        : '<p class="brain-structure-caution">No confident offline structure sketch is available for this sentence.</p>';
      const grammarMarkup = sentence.grammar.length
        ? sentence.grammar
            .map(function (pattern) {
              return "<span>" + escapeHtml(pattern.form) + "</span>";
            })
            .join("")
        : "<span>No stored grammar pattern detected</span>";

      return (
        '<article class="brain-sentence-item"><div class="brain-sentence-topline"><span>Sentence ' +
        (sentence.index + 1) +
        '</span><button type="button" data-brain-sentence-audio="' +
        sentence.index +
        '" aria-label="Hear sentence ' +
        (sentence.index + 1) +
        '">🔊 Hear sentence</button></div><div class="brain-reading-text" lang="zh-Hans">' +
        sentenceMarkup +
        '</div><div class="brain-sentence-gloss"><small>WORD-SUPPORTED MEANING</small><p>' +
        escapeHtml(sentence.vocabularyGloss) +
        '</p><span>A full natural translation requires the optional AI layer.</span></div>' +
        '<div class="brain-structure-block"><small>SENTENCE STRUCTURE SKETCH</small><div class="brain-structure-flow">' +
        structureMarkup +
        '</div></div><div class="brain-sentence-concepts"><small>GRAMMAR</small>' +
        grammarMarkup +
        "</div></article>"
      );
    })
    .join("");
}

function renderBrainGrammar() {
  if (!brainAnalysis.grammar.length) {
    return (
      '<article class="brain-grammar-empty"><strong>No familiar pattern was detected confidently.</strong>' +
      "<p>The sentence reader and vocabulary practice still work. Optional AI can later explain grammar outside the stored pattern library.</p></article>"
    );
  }

  return brainAnalysis.grammar
    .map(function (pattern, index) {
      return (
        '<article class="brain-grammar-item"><span>' +
        String(index + 1).padStart(2, "0") +
        '</span><div><small>' +
        escapeHtml(pattern.label) +
        '</small><h3>' +
        escapeHtml(pattern.form) +
        '</h3><p>' +
        escapeHtml(pattern.explanation) +
        '</p><blockquote lang="zh-Hans">' +
        escapeHtml(pattern.examples[0] || "") +
        "</blockquote></div></article>"
      );
    })
    .join("");
}

function renderBrainExercises() {
  if (!brainAnalysis.exercises.length) {
    return '<p class="empty-state">Not enough matched material was available to create reliable offline practice.</p>';
  }

  return brainAnalysis.exercises
    .map(function (exercise, index) {
      const options = exercise.type === "choice"
        ? '<div class="brain-exercise-options">' +
          exercise.options
            .map(function (option) {
              return (
                '<button type="button" data-brain-choice="' +
                escapeAttribute(exercise.id) +
                '" data-brain-choice-value="' +
                escapeAttribute(option) +
                '">' +
                escapeHtml(option) +
                "</button>"
              );
            })
            .join("") +
          "</div>"
        : '<button class="brain-exercise-reveal" type="button" data-brain-exercise-reveal="' +
          escapeAttribute(exercise.id) +
          '">' +
          (exercise.type === "production" ? "Show a model sentence" : "Reveal answer") +
          "</button>";

      return (
        '<article class="brain-exercise-card" data-brain-exercise-card="' +
        escapeAttribute(exercise.id) +
        '"><div class="brain-exercise-number">' +
        String(index + 1).padStart(2, "0") +
        '</div><div class="brain-exercise-body"><div class="brain-exercise-heading"><span>' +
        escapeHtml(exercise.skill) +
        "</span><small>FROM YOUR MATERIAL</small></div><p>" +
        escapeHtml(exercise.prompt) +
        '</p><h3 lang="zh-Hans">' +
        escapeHtml(exercise.question) +
        "</h3>" +
        (exercise.type === "production"
          ? '<textarea rows="3" maxlength="180" aria-label="Write your own Chinese sentence" placeholder="Write your sentence here…"></textarea>'
          : "") +
        options +
        '<div class="brain-exercise-answer hidden" data-brain-exercise-answer="' +
        escapeAttribute(exercise.id) +
        '"><strong>Answer: ' +
        escapeHtml(exercise.answer) +
        '</strong><p>' +
        escapeHtml(exercise.explanation) +
        "</p></div></div></article>"
      );
    })
    .join("");
}

function handleBrainExerciseAction(event) {
  const choiceButton = event.target.closest("[data-brain-choice]");
  const revealButton = event.target.closest("[data-brain-exercise-reveal]");

  if (!brainAnalysis || (!choiceButton && !revealButton)) {
    return;
  }

  const exerciseId = choiceButton
    ? choiceButton.dataset.brainChoice
    : revealButton.dataset.brainExerciseReveal;
  const exercise = brainAnalysis.exercises.find(function (candidate) {
    return candidate.id === exerciseId;
  });
  const card = event.target.closest("[data-brain-exercise-card]");
  const answer = card && card.querySelector("[data-brain-exercise-answer]");

  if (!exercise || !card || !answer) {
    return;
  }

  if (choiceButton) {
    if (card.dataset.answered === "true") {
      return;
    }

    card.dataset.answered = "true";
    const correct = choiceButton.dataset.brainChoiceValue === exercise.answer;
    choiceButton.classList.add(correct ? "correct" : "incorrect");
    card.querySelectorAll("[data-brain-choice]").forEach(function (button) {
      button.disabled = true;

      if (button.dataset.brainChoiceValue === exercise.answer) {
        button.classList.add("correct");
      }
    });
  } else {
    revealButton.disabled = true;
    revealButton.textContent = "Answer revealed";
  }

  answer.classList.remove("hidden");
}

function saveBrainLesson() {
  if (!brainAnalysis) {
    return;
  }

  const record = {
    id: "material-" + Date.now(),
    savedAt: new Date().toISOString(),
    topic: brainAnalysis.overview.topic,
    estimatedLevel: brainAnalysis.overview.estimatedLevel,
    sourceText: brainAnalysis.source.text,
    sentences: brainAnalysis.sentences.map(function (sentence) {
      return sentence.text;
    }),
    concepts: brainAnalysis.concepts.map(function (concept) {
      return {
        id: concept.id,
        hanzi: concept.hanzi,
        pinyin: concept.pinyin,
        meaning: concept.meaning,
        level: concept.level
      };
    }),
    grammar: brainAnalysis.grammar,
    reviewPlan: brainAnalysis.reviewPlan
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STUDY_LIBRARY_STORAGE_KEY) || "[]");
    const library = Array.isArray(saved) ? saved : [];
    library.unshift(record);
    localStorage.setItem(STUDY_LIBRARY_STORAGE_KEY, JSON.stringify(library.slice(0, 20)));

    brainPracticeWords.forEach(function (word) {
      if (!progress.wordMastery[word.id]) {
        progress.wordMastery[word.id] = createWordMasteryRecord();
      }
    });
    saveProgress();
    renderAll();
    elements.brainSaveLessonButton.disabled = true;
    elements.brainSaveLessonButton.textContent = "Lesson saved";
    elements.brainSaveStatus.classList.remove("error");
    elements.brainSaveStatus.textContent =
      "Saved on this device. " +
      brainPracticeWords.length +
      (brainPracticeWords.length === 1 ? " word was" : " words were") +
      " added to your current-level review queue.";
  } catch (error) {
    console.warn("The study lesson could not be saved on this device.", error);
    elements.brainSaveStatus.classList.add("error");
    elements.brainSaveStatus.textContent =
      "This browser blocked local saving. The current lesson is still open.";
  }
}

function startBrainPractice() {
  if (!brainPracticeWords.length) {
    return;
  }

  startPractice({
    scope: "brain",
    mode: "meaning",
    review: false,
    kind: "practice",
    count: Math.min(10, brainPracticeWords.length),
    origin: "brain"
  });
}

function changeLevel() {
  selectedLevel = elements.levelSelect.value;
  try {
    localStorage.setItem(STARTING_LEVEL_STORAGE_KEY, selectedLevel);
  } catch (error) {
    console.warn("The selected HSK level could not be saved on this device.");
  }
  curriculum = null;
  foundationCurriculum = null;
  foundationState = null;
  allWords = [];
  grammarExercises = [];
  grammarBand = null;
  conversationLesson = null;
  activeUnit = null;
  selectedChapterIndex = null;
  guidedWordIndex = 0;
  guidedWordRevealed = false;
  conversationState = null;
  quizState = null;
  lastPracticeConfig = {
    scope: "all",
    mode: "meaning",
    review: false,
    kind: "practice",
    count: 10
  };
  elements.wordSearch.value = "";
  progress = loadProgress();
  learnerProfileV2 = initializeLearnerProfileV2();
  bootstrap();
}

async function bootstrap() {
  const level = LEVELS[selectedLevel];

  updateLevelLabels();
  elements.levelSelect.disabled = true;
  elements.loadingState.classList.remove("hidden");
  elements.errorState.classList.add("hidden");
  elements.mainContent.classList.add("hidden");
  elements.bottomNav.classList.add("hidden");

  try {
    const responses = await Promise.all([
      fetch(level.endpoint),
      fetch("/api/grammar?level=" + selectedLevel),
      fetch("/api/conversations/" + selectedLevel),
      fetch("/api/foundations")
    ]);
    const response = responses[0];
    const grammarResponse = responses[1];
    const conversationResponse = responses[2];
    const foundationResponse = responses[3];

    if (
      !response.ok ||
      !grammarResponse.ok ||
      !conversationResponse.ok ||
      !foundationResponse.ok
    ) {
      throw new Error(
        "Curriculum, grammar, conversation, or foundation request failed"
      );
    }

    curriculum = await response.json();
    const grammarData = await grammarResponse.json();
    const conversationData = await conversationResponse.json();
    const foundationData = await foundationResponse.json();
    validateCurriculum(curriculum);
    validateGrammarData(grammarData);
    validateConversationData(conversationData);
    validateFoundationData(foundationData);
    grammarExercises = grammarData.exercises;
    grammarBand = grammarData.band;
    conversationLesson = conversationData.lesson;
    foundationCurriculum = foundationData;
    progress = loadProgress();
    allWords = curriculum.units.flatMap(function (unit) {
      return unit.words.map(function (word) {
        return {
          ...word,
          unitId: unit.id,
          unitTitle: getUnitDisplayTitle(unit)
        };
      });
    });
    migrateSeenWordsToSrs();
    initializeFoundationState();
    await Promise.all([
      syncBackendLearningSummary(),
      loadTutorCapability(),
      syncLearnerProfileV2()
    ]);

    renderPracticeScopes();
    renderAll();
    elements.levelSelect.disabled = learnerPath === "beginner";
    elements.loadingState.classList.add("hidden");
    elements.mainContent.classList.remove("hidden");
    elements.bottomNav.classList.remove("hidden");
    const initialView =
      pendingViewAfterBootstrap || getOnboardingInitialView();
    pendingViewAfterBootstrap = null;
    if (initialView === "onboarding-plan-view") {
      prepareQuickOnboardingPlan();
    }
    if (initialView === "path-ready-view") {
      renderPathReady();
    }
    showView(initialView, {
      scroll: false
    });
  } catch (error) {
    console.error(error);
    elements.levelSelect.disabled = false;
    elements.loadingState.classList.add("hidden");
    elements.errorState.classList.remove("hidden");
  }
}

function validateCurriculum(data) {
  if (
    !data ||
    !Array.isArray(data.units) ||
    data.units.length !== data.unitCount ||
    data.units.flatMap(function (unit) {
      return unit.words;
    }).length !== data.wordCount
  ) {
    throw new Error(LEVELS[selectedLevel].label + " curriculum is incomplete");
  }
}

function validateGrammarData(data) {
  if (
    !data ||
    !data.band ||
    !Array.isArray(data.exercises) ||
    data.exercises.length < 10
  ) {
    throw new Error(LEVELS[selectedLevel].label + " grammar data is incomplete");
  }
}

function validateConversationData(data) {
  if (
    !data ||
    !data.lesson ||
    data.lesson.level !== selectedLevel ||
    !Array.isArray(data.lesson.turns) ||
    data.lesson.turns.length < 1 ||
    data.lesson.turns.some(function (turn) {
      return (
        !turn.partner ||
        !Array.isArray(turn.choices) ||
        turn.choices.length < 2 ||
        turn.choices.filter(function (choice) {
          return choice.correct;
        }).length !== 1
      );
    })
  ) {
    throw new Error(LEVELS[selectedLevel].label + " conversation data is incomplete");
  }
}

function validateFoundationData(data) {
  if (
    !data ||
    data.level !== "hsk1" ||
    !Array.isArray(data.stageOrder) ||
    data.stageOrder.length !== 6 ||
    !Array.isArray(data.lessons) ||
    data.lessons.length !== 4 ||
    data.lessons.some(function (lesson, index) {
      return (
        lesson.order !== index + 1 ||
        !Array.isArray(lesson.words) ||
        lesson.words.length < 2 ||
        !Array.isArray(lesson.practice) ||
        lesson.practice.length < 2 ||
        !lesson.production ||
        !Array.isArray(lesson.production.checklist)
      );
    })
  ) {
    throw new Error("Mandarin Foundations data is incomplete");
  }
}

function renderAll() {
  updateLevelLabels();
  renderGoalSetup();
  renderLearnerStartSetup();
  renderPersonalizationSetup();
  renderPathReady();
  renderToday();
  renderFoundations();
  renderMasterySystem();
  renderSrsReview();
  renderCourseSummary();
  renderUnits();
  renderSearchResults(elements.wordSearch.value);
  renderConversationCard();
  renderReviewCard();
  renderGrammarReviewCard();
  renderPracticeRecommendation();
  renderBrainAnalysis();
  renderProgress();
  renderProductScreens();
}

function renderPracticeRecommendation() {
  const plan = getAdaptiveStudyPlan();
  const actionLabels = {
    vocabulary: "Start vocabulary focus",
    listening: "Start listening focus",
    reading: "Start reading focus",
    grammar: "Start grammar repair",
    hanzi: "Start Hanzi focus",
    production: "Start conversation"
  };
  const recommendationCard =
    elements.practiceRecommendationTitle.closest(".practice-recommendation");

  if (recommendationCard) {
    recommendationCard.dataset.planSource = plan.source;
  }

  if (plan.source === "review" && plan.dueCount > 0) {
    const wordLabel = plan.dueCount === 1 ? "word" : "words";
    const planLevel = plan.selectedLevel || selectedLevel || "hsk1";
    const level =
      LEVELS[planLevel] && LEVELS[planLevel].label
        ? LEVELS[planLevel].label
        : planLevel.toUpperCase();

    elements.practiceRecommendationSource.textContent = "DUE FOR REVIEW";
    elements.practiceRecommendationTitle.textContent =
      plan.dueCount + " " + wordLabel + " are ready";
    elements.practiceRecommendationReason.textContent =
      "Review them now before they become harder to recall.";
    elements.practiceRecommendationEvidence.textContent =
      plan.dueCount + " due \u00b7 " + level;
    elements.practiceRecommendationButton.textContent =
      "Review " + plan.dueCount + " " + wordLabel;
    return;
  }

  elements.practiceRecommendationSource.textContent = plan.sourceLabel;
  elements.practiceRecommendationTitle.textContent =
    plan.focusLabel + " is your next best practice";
  elements.practiceRecommendationReason.textContent = plan.reason;
  elements.practiceRecommendationEvidence.textContent = plan.evidence;
  elements.practiceRecommendationButton.textContent =
    actionLabels[plan.prioritySkill] || "Start recommended practice";
}

function renderMasterySystem() {
  ensureDailyActivity();

  const xp = calculateMasteryXp();
  const rankProgress = getScholarRankProgress(xp);
  const currentRank = rankProgress.currentRank;
  const nextRank = rankProgress.nextRank;
  const rankPercentage = rankProgress.percentage;

  elements.rankEmblem.textContent = currentRank.emblem;
  elements.rankName.textContent = currentRank.name;
  elements.rankXp.textContent = xp.toLocaleString() + " XP";
  elements.rankProgressFill.style.width = rankPercentage + "%";
  elements.rankProgressTrack.setAttribute(
    "aria-valuenow",
    String(rankPercentage)
  );
  elements.rankNextLabel.textContent = nextRank
    ? (nextRank.minimum - xp).toLocaleString() + " XP to " + nextRank.name
    : "Highest mastery rank reached";

  const todayPlan = getAdaptiveTodayPlan(getCurrentTodayContext());
  const focusMission = todayPlan.missions[0];
  const repairMission = todayPlan.missions[1];
  const growthMission = todayPlan.missions[2];

  elements.missionWords.querySelector("strong").textContent =
    focusMission.title;
  elements.missionQuiz.querySelector("strong").textContent =
    repairMission.title;
  elements.missionGrammar.querySelector("strong").textContent =
    growthMission.title;
  elements.missionCompletion.textContent =
    todayPlan.completedCount + "/3 complete";
  renderMissionState(
    elements.missionWords,
    elements.missionWordsStatus,
    Number(focusMission.completed),
    1,
    "mission"
  );
  renderMissionState(
    elements.missionQuiz,
    elements.missionQuizStatus,
    Number(repairMission.completed),
    1,
    "mission"
  );
  renderMissionState(
    elements.missionGrammar,
    elements.missionGrammarStatus,
    Number(growthMission.completed),
    1,
    "mission"
  );
}

function renderMissionState(card, status, value, target, noun) {
  const complete = value >= target;
  card.classList.toggle("complete", complete);
  status.textContent = complete
    ? "Mission complete · +60 XP"
    : value + "/" + target + " " + noun + (target === 1 ? "" : "s") + " today";
}

function calculateMasteryXp() {
  return (
    progress.completedUnits.length * 120 +
    progress.seenWords.length * 4 +
    progress.totalCorrect * 8 +
    progress.attempts * 35 +
    progress.bonusXp
  );
}

function renderSrsReview() {
  const dueWords = getDueWords();
  const masteryRecords = Object.values(progress.wordMastery);
  const learningCount = masteryRecords.filter(function (record) {
    return record.stage < 4;
  }).length;
  const masteredCount = masteryRecords.filter(function (record) {
    return record.stage >= 4;
  }).length;

  elements.srsDueCount.textContent = String(dueWords.length);
  elements.srsLearningCount.textContent = String(learningCount);
  elements.srsMasteredCount.textContent = String(masteredCount);
  elements.startSrsReviewButton.disabled = dueWords.length === 0;
  elements.startSrsReviewButton.textContent = dueWords.length
    ? "Review " +
      Math.min(dueWords.length, 10) +
      (dueWords.length === 1 ? " due word" : " due words")
    : "Nothing due yet";
  elements.srsDescription.textContent = dueWords.length
    ? dueWords.length +
      (dueWords.length === 1 ? " word is" : " words are") +
      " ready for a short memory check."
    : masteryRecords.length
      ? "You are caught up. The next review will appear on its scheduled date."
      : "Explore a unit to add its words to your review schedule.";
}

function migrateSeenWordsToSrs() {
  let changed = false;

  progress.seenWords.forEach(function (wordId) {
    if (!progress.wordMastery[wordId]) {
      progress.wordMastery[wordId] = createWordMasteryRecord();
      changed = true;
    }
  });

  if (changed) {
    saveProgress();
  }
}

function createWordMasteryRecord() {
  return {
    stage: 0,
    dueDate: getTodayKey(),
    correctStreak: 0,
    lapses: 0
  };
}

function getDueWords() {
  const today = getTodayKey();

  return Object.entries(progress.wordMastery)
    .filter(function (entry) {
      return entry[1].dueDate <= today;
    })
    .sort(function (a, b) {
      const mistakeDifference =
        (progress.mistakes[b[0]] || 0) - (progress.mistakes[a[0]] || 0);

      if (mistakeDifference) {
        return mistakeDifference;
      }

      return a[1].stage - b[1].stage;
    })
    .map(function (entry) {
      return allWords.find(function (word) {
        return word.id === entry[0];
      });
    })
    .filter(Boolean);
}

function updateWordMastery(wordId, isCorrect) {
  const record = progress.wordMastery[wordId] || createWordMasteryRecord();

  if (isCorrect) {
    record.stage = Math.min(record.stage + 1, 4);
    record.correctStreak += 1;
    record.dueDate = addDaysToDateKey([0, 1, 3, 7, 21][record.stage]);
  } else {
    record.stage = Math.max(record.stage - 1, 0);
    record.correctStreak = 0;
    record.lapses += 1;
    record.dueDate = getTodayKey();
  }

  progress.wordMastery[wordId] = record;
}

function addDaysToDateKey(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return date.getFullYear() + "-" + month + "-" + day;
}

function ensureDailyActivity() {
  const today = getTodayKey();
  const activity = progress.dailyActivity;

  if (!activity || activity.date !== today) {
    progress.dailyActivity = {
      date: today,
      words: 0,
      quizzes: 0,
      grammarReviews: 0,
      awarded: [],
      planMissions: [],
      varietyPlan: null
    };
    return;
  }

  if (!Array.isArray(progress.dailyActivity.awarded)) {
    progress.dailyActivity.awarded = [];
  }
  if (!Array.isArray(progress.dailyActivity.planMissions)) {
    progress.dailyActivity.planMissions = [];
  }
  if (
    !progress.dailyActivity.varietyPlan ||
    typeof progress.dailyActivity.varietyPlan !== "object"
  ) {
    progress.dailyActivity.varietyPlan = null;
  }
}

function trackDailyActivity(key, amount) {
  ensureDailyActivity();
  progress.dailyActivity[key] += amount;
  awardDailyMissionRewards();
}

function awardDailyMissionRewards() {
  const activity = progress.dailyActivity;
  const missions = [
    ["words", activity.words >= 10],
    ["quiz", activity.quizzes >= 1],
    ["grammar", activity.grammarReviews >= 1]
  ];

  missions.forEach(function (mission) {
    if (mission[1] && !activity.awarded.includes(mission[0])) {
      activity.awarded.push(mission[0]);
      progress.bonusXp += 50;
    }
  });
}

function getTodayKey() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return today.getFullYear() + "-" + month + "-" + day;
}

function updateLevelLabels() {
  const level = LEVELS[selectedLevel];
  const wordCount = curriculum ? curriculum.wordCount : level.wordCount;
  const unitCount = curriculum ? curriculum.unitCount : level.unitCount;

  elements.levelSelect.value = selectedLevel;
  elements.pageTitle.textContent = level.label + " Path";
  elements.levelNumber.textContent = level.number;
  elements.levelBadge.setAttribute("aria-label", "Traditional " + level.label);
  elements.loadingCopy.textContent = "Loading the " + level.label + " curriculum…";
  elements.learnTitle.textContent = level.heroTitle;
  elements.courseProgressTrack.setAttribute(
    "aria-label",
    level.label + " course progress"
  );
  elements.unitsTitle.textContent = unitCount + " mastery stages";
  elements.wordCountPill.textContent = wordCount + " words";
  elements.wordBankTitle.textContent = "Find any " + level.label + " word";
  elements.wordSearchLabel.textContent =
    "Search all " + wordCount + " " + level.label + " words";
  elements.practiceIntroCopy.textContent =
    "Choose what to strengthen in the " + level.label + " skill gym. " +
    "Every activity uses the same official " + wordCount +
    "-word curriculum and your existing progress.";
  elements.practiceLevelLabel.textContent = level.label;
  elements.testLevelLabel.textContent = level.label;
  elements.grammarLevelLabel.textContent = level.label;
  elements.conversationLevelLabel.textContent = level.label;
  elements.unitProgressTitle.textContent = level.label + " coverage";
  document.title = "Chinese From Zero | " + level.label;
}

function renderCourseSummary() {
  const completedCount = progress.completedUnits.length;
  const percentage = Math.round((completedCount / curriculum.units.length) * 100);
  const nextUnit = getNextUnit();

  elements.courseProgressLabel.textContent = percentage + "%";
  elements.courseProgressFill.style.width = percentage + "%";
  elements.courseProgressTrack.setAttribute("aria-valuenow", String(percentage));
  elements.courseProgressDetail.textContent =
    completedCount + " of " + curriculum.units.length + " units completed";
  elements.continueButton.textContent =
    completedCount === curriculum.units.length
      ? "Review the complete course"
      : completedCount === 0
        ? isGoldLessonInProgress(nextUnit)
          ? "Resume Unit 1"
          : "Start Unit 1"
        : isGoldLessonInProgress(nextUnit)
          ? "Resume Unit " + nextUnit.order
          : "Continue with Unit " + nextUnit.order;
}

function getSavedGoldLessonProgress(unit) {
  if (
    !unit ||
    !unit.lesson ||
    !progress.lessonProgress ||
    typeof progress.lessonProgress !== "object"
  ) {
    return null;
  }

  const saved = progress.lessonProgress[unit.id];

  return saved &&
    typeof saved === "object" &&
    saved.lessonVersion === unit.lesson.version
    ? saved
    : null;
}

function isGoldLessonInProgress(unit) {
  const saved = getSavedGoldLessonProgress(unit);

  return Boolean(
    saved &&
      saved.updatedAt &&
      saved.completed !== true &&
      !progress.completedUnits.includes(unit.id)
  );
}

function hasUnitLearningEvidence(unit) {
  return Boolean(
    isGoldLessonInProgress(unit) ||
      Number(progress.unitBestScores[unit.id]) > 0 ||
      unit.words.some(function (word) {
        return progress.seenWords.includes(word.id);
      })
  );
}

function renderUnits() {
  const nextUnit = getNextUnit();
  const nextUnitIndex = curriculum.units.findIndex(function (unit) {
    return unit.id === nextUnit.id;
  });
  const currentChapterIndex = Math.floor(
    Math.max(0, nextUnitIndex) / PATH_CHAPTER_SIZE
  );
  const chapterCount = Math.ceil(
    curriculum.units.length / PATH_CHAPTER_SIZE
  );

  if (
    selectedChapterIndex === null ||
    selectedChapterIndex < 0 ||
    selectedChapterIndex >= chapterCount
  ) {
    selectedChapterIndex = currentChapterIndex;
  }

  const chapterStartIndex = selectedChapterIndex * PATH_CHAPTER_SIZE;
  const chapterUnits = curriculum.units.slice(
    chapterStartIndex,
    chapterStartIndex + PATH_CHAPTER_SIZE
  );
  const chapterStart = chapterStartIndex + 1;
  const chapterEnd = chapterStartIndex + chapterUnits.length;
  const realmName = REALM_NAMES[selectedChapterIndex] || "Mastery Realm";
  const isJourneyRealm = selectedLevel === "hsk1" && selectedChapterIndex === 0;
  const completedInChapter = chapterUnits.filter(function (unit) {
    return progress.completedUnits.includes(unit.id);
  }).length;
  const chapterPercentage = Math.round((completedInChapter / chapterUnits.length) * 100);

  elements.previousChapterButton.disabled = selectedChapterIndex === 0;
  elements.nextChapterButton.disabled = selectedChapterIndex === chapterCount - 1;
  elements.chapterSwitcherLabel.textContent =
    "Realm " + (selectedChapterIndex + 1) + " of " + chapterCount;
  elements.chapterSwitcherDetail.textContent =
    "Units " + chapterStart + "–" + chapterEnd;
  elements.currentChapterButton.classList.toggle(
    "hidden",
    selectedChapterIndex === currentChapterIndex
  );

  const realmTheme = ["river", "bamboo", "lantern", "mountain"][
    selectedChapterIndex % 4
  ];
  const chapterComplete = completedInChapter === chapterUnits.length;
  const currentChapterUnit = chapterUnits.find(function (unit) {
    return unit.id === nextUnit.id;
  });
  const realmMission = chapterComplete
    ? "Realm mastered · the gate to your next world is open"
    : currentChapterUnit
      ? "Next quest · " + getUnitDisplayTitle(currentChapterUnit)
      : selectedChapterIndex < currentChapterIndex
        ? "Revisit any landmark to strengthen this completed route"
        : "Preview this realm, then return to your current glowing quest";

  elements.unitGrid.innerHTML =
    '<div class="realm-map jade-mastery-map realm-theme-' +
    realmTheme +
    (isJourneyRealm ? ' mixed-journey-realm' : "") +
    '" style="--realm-index:' +
    selectedChapterIndex +
    '">' +
    '<div class="realm-scenery" aria-hidden="true"><i class="realm-cloud cloud-one"></i><i class="realm-cloud cloud-two"></i><i class="realm-bamboo"></i><i class="realm-lantern"></i></div>' +
    '<header class="path-chapter realm-story-banner">' +
    '<span class="realm-story-seal" aria-hidden="true">' +
    String(selectedChapterIndex + 1).padStart(2, "0") +
    "</span>" +
    '<div class="realm-chapter-copy"><span class="realm-chapter-number">MASTERY REALM ' +
    String(selectedChapterIndex + 1).padStart(2, "0") +
    "</span><h3>" +
    escapeHtml(realmName) +
    "</h3><p>" +
    escapeHtml(realmMission) +
    "</p><div class=\"realm-reward-line\"><span>✦ " +
    completedInChapter +
    " stages mastered</span><span>◆ " +
    (chapterUnits.length - completedInChapter) +
    " rewards waiting</span></div></div>" +
    '<span class="realm-progress-ring" style="--realm-progress: ' +
    chapterPercentage +
    '%"><strong>' +
    chapterPercentage +
    '%</strong><small>REALM</small></span></header>' +
    '<div class="realm-route" aria-label="' +
    escapeAttribute(realmName) +
    ' mastery route">' +
    '<div class="route-river" aria-hidden="true"><i></i><i></i><i></i></div>' +
    chapterUnits
      .map(function (unit, index) {
        const completed = progress.completedUnits.includes(unit.id);
        const current = !completed && unit.id === nextUnit.id;
        const goldLesson = isGoldStandardLessonUnit(unit);
        const savedLesson = getSavedGoldLessonProgress(unit);
        const resumable = isGoldLessonInProgress(unit);
        const locked =
          selectedLevel === "hsk1" &&
          !completed &&
          !current &&
          !hasUnitLearningEvidence(unit);
        const checkpoint = index === chapterUnits.length - 1;
        const stateClass = completed
          ? " completed"
          : current
            ? " current recommended" + (resumable ? " resumable" : "")
            : resumable
              ? " resumable"
              : locked
                ? " locked"
                : " optional";
        const status = completed
          ? "Mastered ✓"
          : resumable
            ? "Resume · Stage " +
              (Math.min(
                Number(savedLesson.stageIndex) || 0,
                unit.lesson.stageOrder.length - 1
              ) +
                1) +
              " of " +
              unit.lesson.stageOrder.length
            : current
              ? goldLesson
                ? "Start complete lesson"
                : "Continue quest"
              : locked
                ? "Locked · Complete Unit " + nextUnit.order
                : checkpoint
                  ? "Optional chapter checkpoint"
                  : "Optional practice";
        const alignment = ["path-left", "path-right", "path-left", "path-right"][
          index % 4
        ];
        const journeyActivity = isJourneyRealm && !goldLesson
          ? HSK1_REALM_ONE_JOURNEY[index]
          : null;
        const landmark =
          MASTERY_STAGE_LANDMARKS[index] ||
          MASTERY_STAGE_LANDMARKS[index % MASTERY_STAGE_LANDMARKS.length];
        const nodeGlyph = journeyActivity ? journeyActivity.icon : landmark.symbol;
        const nodeTitle = journeyActivity
          ? journeyActivity.label
          : getUnitDisplayTitle(unit);
        const nodeKicker = journeyActivity
          ? journeyActivity.type.toUpperCase() + " · UNIT " + unit.order
          : checkpoint
            ? "CHAPTER CHECKPOINT · UNIT " + unit.order
            : goldLesson
              ? "COMPLETE LESSON · UNIT " + unit.order
            : "UNIT " + unit.order + " · " + landmark.name.toUpperCase();
        const primaryAttributes = locked
          ? ' disabled aria-disabled="true"'
          : journeyActivity && journeyActivity.action !== "unit"
            ? ' data-journey-action="' +
              journeyActivity.action +
              '" data-journey-unit-id="' +
              unit.id +
              '"'
            : ' data-unit-id="' + unit.id + '"';
        const exploreWordsButton =
          journeyActivity && journeyActivity.action !== "unit" && !locked
            ? '<button class="journey-word-link" type="button" data-unit-id="' +
              unit.id +
              '">Open Unit ' +
              unit.order +
              " word scroll</button>"
            : "";
        const companionMarkup = current
          ? '<aside class="current-stage-coach"><img src="assets/remake/long-dragon-coach.jpg" alt="" decoding="async"><span><small>LÓNG SAYS</small><strong>Your next step is glowing.</strong></span></aside>'
          : "";
        const cardMarkup =
          '<button class="unit-card' +
          stateClass +
          (checkpoint ? " checkpoint" : "") +
          '" type="button"' +
          primaryAttributes +
          (current ? ' aria-current="step"' : "") +
          ">" +
          '<span class="stage-landmark" aria-hidden="true"><i></i><b>' +
          landmark.symbol +
          "</b><small>" +
          escapeHtml(landmark.name) +
          "</small></span>" +
          '<span class="path-node-shell"><span class="node-order">' +
          unit.order +
          '</span><span class="unit-number-badge">' +
          (completed ? "✓" : nodeGlyph) +
          "</span></span>" +
          '<span class="unit-card-copy">' +
          '<span class="unit-path-label">' +
          nodeKicker +
          "</span>" +
          "<h3>" +
          escapeHtml(nodeTitle) +
          "</h3>" +
          (journeyActivity
            ? '<span class="journey-topic">' +
              escapeHtml(getUnitDisplayTitle(unit)) +
              "</span>"
            : goldLesson
              ? '<span class="journey-topic">6 stages · personalised · adaptive checkpoint</span>'
              : '<span class="journey-topic">10 words · pronunciation · recall · checkpoint</span>') +
          '<span class="stage-reward"><b aria-hidden="true">◆</b> ' +
          escapeHtml(
            completed
              ? "Reward claimed · +120 XP"
              : locked
                ? "Reward locked"
                : landmark.reward
          ) +
          "</span>" +
          '<span class="unit-status">' +
          status +
          '<span class="unit-arrow" aria-hidden="true"> ' +
          (locked ? "🔒" : "→") +
          "</span></span></span>" +
          "</button>";

        return (
          '<section class="path-stage ' +
          alignment +
          stateClass +
          '" aria-label="Stage ' +
          unit.order +
          ": " +
          escapeAttribute(nodeTitle) +
          '">' +
          companionMarkup +
          (journeyActivity
            ? '<div class="journey-node-wrap">' +
              cardMarkup +
              exploreWordsButton +
              "</div>"
            : cardMarkup) +
          "</section>"
        );
      })
      .join("") +
    '<footer class="realm-gate' +
    (chapterComplete ? " open" : "") +
    '"><span aria-hidden="true">龙</span><div><small>' +
    (chapterComplete ? "REALM COMPLETE" : "FINAL REALM REWARD") +
    "</small><strong>" +
    (chapterComplete ? "The Dragon Gate is open" : "Master every landmark to open the Dragon Gate") +
    "</strong><p>" +
    completedInChapter +
    " of " +
    chapterUnits.length +
    " seals collected</p><button class=\"realm-reward-button\" type=\"button\" data-realm-reward=\"" +
    selectedChapterIndex +
    "\"" +
    (chapterComplete ? "" : " disabled") +
    ">" +
    (chapterComplete
      ? "Open " + escapeHtml(realmName) + " bonus conversation"
      : "Complete all 5 stages to unlock the conversation") +
    "</button></div></footer>" +
    "</div></div>";

  Array.from(
    elements.unitGrid.querySelectorAll("[data-realm-reward]")
  ).forEach(function (button) {
    button.addEventListener("click", launchRealmReward);
  });
}

function launchRealmReward() {
  startConversation();
}

function changeChapter(direction) {
  const chapterCount = Math.ceil(
    curriculum.units.length / PATH_CHAPTER_SIZE
  );
  selectedChapterIndex = Math.max(
    0,
    Math.min(chapterCount - 1, selectedChapterIndex + direction)
  );
  renderUnits();
}

function showCurrentChapter() {
  const nextUnit = getNextUnit();
  const nextUnitIndex = curriculum.units.findIndex(function (unit) {
    return unit.id === nextUnit.id;
  });

  selectedChapterIndex = Math.floor(
    Math.max(0, nextUnitIndex) / PATH_CHAPTER_SIZE
  );
  renderUnits();
}

function launchJourneyActivity(action, unitId) {
  if (action === "grammar") {
    startPractice({
      scope: grammarBand ? grammarBand.id : "grammar",
      mode: "grammar",
      review: false,
      kind: "grammar",
      count: 10,
      origin: "journey"
    });
    return;
  }

  if (action === "trial") {
    startPractice({
      scope: "realm-0",
      mode: "mixed",
      review: false,
      kind: "trial",
      count: 20,
      origin: "journey"
    });
    return;
  }

  if (action === "memory") {
    startPractice({
      scope: "realm-0",
      mode: "mixed",
      review: false,
      kind: "practice",
      count: 10,
      origin: "journey"
    });
    return;
  }

  const mode =
    action === "listening" ? "listening" : action === "recall" ? "hanzi" : "meaning";

  startPractice({
    scope: unitId,
    mode: mode,
    review: false,
    kind: "practice",
    count: 10,
    origin: "journey"
  });
}

function renderSearchResults(searchValue) {
  if (!allWords.length) {
    return;
  }

  const query = String(searchValue || "").trim().toLowerCase();

  if (!query) {
    elements.searchResults.innerHTML =
      '<p class="empty-state">Start typing to search all ' +
      curriculum.wordCount +
      " " +
      LEVELS[selectedLevel].label +
      " words.</p>";
    return;
  }

  const matches = allWords
    .filter(function (word) {
      return (
        word.hanzi.includes(query) ||
        word.pinyin.toLowerCase().includes(query) ||
        word.meaning.toLowerCase().includes(query)
      );
    })
    .slice(0, 12);

  if (!matches.length) {
    elements.searchResults.innerHTML =
      '<p class="empty-state">No ' +
      LEVELS[selectedLevel].label +
      " words match that search.</p>";
    return;
  }

  elements.searchResults.innerHTML = matches
    .map(function (word) {
      return (
        '<article class="search-result">' +
        '<span class="search-result-hanzi">' +
        escapeHtml(word.hanzi) +
        "</span>" +
        '<div class="search-result-detail">' +
        '<p class="search-result-pinyin">' +
        escapeHtml(word.pinyin) +
        "</p>" +
        '<p class="search-result-meaning">' +
        escapeHtml(word.meaning) +
        "</p>" +
        "</div>" +
        speakButtonMarkup(word.id, word.hanzi) +
        "</article>"
      );
    })
    .join("");

  connectSpeakButtons(elements.searchResults);
}

function continueCourse() {
  const nextUnit = getNextUnit();

  if (progress.completedUnits.length === curriculum.units.length) {
    startPractice({ scope: "all", mode: "meaning", review: false });
    return;
  }

  openUnit(nextUnit.id);
}

function getNextUnit() {
  const nextIncomplete = curriculum.units.find(function (unit) {
    return !progress.completedUnits.includes(unit.id);
  });

  return nextIncomplete || curriculum.units[curriculum.units.length - 1];
}

function getUnitDisplayTitle(unit) {
  if (!unit) {
    return "";
  }

  if (!["hsk5", "hsk6"].includes(selectedLevel)) {
    return unit.title;
  }

  const listRange = String(unit.title || "").replace(/\s*→\s*/u, "–");

  return (
    "Vocabulary Set " +
    String(unit.order).padStart(3, "0") +
    (listRange ? " · " + listRange : "")
  );
}

function getUnitDisplayDescription(unit) {
  if (!["hsk5", "hsk6"].includes(selectedLevel)) {
    return unit.description;
  }

  return (
    "Ten words from the traditional " +
    LEVELS[selectedLevel].label +
    " list. Learn their sound and learner-friendly meaning before attempting the checkpoint."
  );
}

function mapPersonalizationFocusToSkill(focusSkill) {
  return {
    balanced: "vocabulary",
    listening: "listening",
    speaking: "production",
    grammar: "grammar",
    characters: "hanzi"
  }[focusSkill] || "vocabulary";
}

function getUnitWeakWords(unit) {
  return unit.words.filter(function (word) {
    const record = progress.wordMastery[word.id];

    return (
      Number(progress.mistakes[word.id] || 0) > 0 ||
      Boolean(
        record &&
          (record.lapses > 0 ||
            (record.correctStreak > 0 && record.stage < 2))
      )
    );
  });
}

function getWordPriorityScore(word) {
  const record = progress.wordMastery[word.id];
  const mistakes = Number(progress.mistakes[word.id] || 0);

  if (
    mistakes === 0 &&
    (!record || (record.lapses === 0 && record.correctStreak === 0))
  ) {
    return 0;
  }

  return (
    mistakes * 100 +
    Number(record?.lapses || 0) * 30 +
    (Number(record?.correctStreak || 0) > 0
      ? Math.max(0, 4 - Number(record?.stage || 0)) * 6
      : 0)
  );
}

function buildPersonalizedGuidedSequence(unit) {
  return unit.words
    .map(function (word, index) {
      return {
        word: word,
        index: index,
        priority: getWordPriorityScore(word)
      };
    })
    .sort(function (a, b) {
      return b.priority - a.priority || a.index - b.index;
    })
    .map(function (entry) {
      return entry.word;
    });
}

function renderPersonalizedLessonBrief(unit) {
  const weakWords = getUnitWeakWords(unit);
  const adaptivePlan = getAdaptiveStudyPlan();
  const primarySkill = adaptivePlan.prioritySkill;
  const focusLabel = formatScholarSkill(primarySkill);
  const interestLabel =
    PERSONALIZATION_LABELS.interest[personalization.interest];
  const learnerName = personalization.displayName || "Scholar";
  let reason;
  let evidence;

  if (weakWords.length) {
    reason =
      "This lesson begins with " +
      weakWords.length +
      (weakWords.length === 1 ? " word that needs" : " words that need") +
      " another pass, then reinforces your " +
      focusLabel.toLowerCase() +
      ".";
    evidence =
      weakWords.length +
      (weakWords.length === 1 ? " weak word" : " weak words") +
      " prioritized";
  } else {
    reason =
      adaptivePlan.reason +
      " This " +
      LEVELS[selectedLevel].label +
      " unit keeps that focus visible while you build the next word set.";
    evidence = adaptivePlan.evidence;
  }

  const routeCopy = {
    listening: [
      "Hear each word before reading",
      "Connect sound, tone, and meaning",
      "Use the example aloud",
      "Finish with an audio-aware checkpoint"
    ],
    production: [
      "Meet the useful words",
      "Study a natural example",
      "Say a similar phrase aloud",
      "Finish with active recall"
    ],
    grammar: [
      "Notice each word in context",
      "Study how the example is built",
      "Reuse the sentence pattern",
      "Finish with a structure checkpoint"
    ],
    hanzi: [
      "Inspect each character shape",
      "Connect Hanzi to sound",
      "Recall the word without hints",
      "Finish with a character checkpoint"
    ],
    vocabulary: [
      "Meet the priority words",
      "Connect sound and meaning",
      "Use each word in context",
      "Finish with active recall"
    ]
  }[primarySkill] || [
    "Meet the priority words",
    "Connect sound and meaning",
    "Use each word in context",
    "Finish with active recall"
  ];

  elements.personalizedLessonName.textContent =
    formatPossessive(learnerName) + " lesson";
  elements.personalizedLessonTime.textContent =
    personalization.dailyMinutes + "-minute rhythm";
  elements.personalizedLessonReason.textContent = reason;
  elements.personalizedLessonFocus.textContent = focusLabel;
  elements.personalizedLessonInterest.textContent = interestLabel;
  elements.personalizedLessonEvidence.textContent = evidence;
  elements.personalizedLessonRoute.innerHTML = routeCopy
    .map(function (copy, index) {
      return (
        "<li><span>" +
        (index + 1) +
        "</span><strong>" +
        escapeHtml(copy) +
        "</strong></li>"
      );
    })
    .join("");
  elements.personalizedLessonCoach.textContent = weakWords.length
    ? "Lóng has moved your weakest words to the beginning of both the lesson and its checkpoint."
    : "Lóng will use your answers to decide which words return first in the next session.";
  elements.unitPracticeButton.textContent = weakWords.length
    ? "Start priority checkpoint"
    : "Start personalized checkpoint";
}

function isGoldStandardLessonUnit(unit) {
  return Boolean(
    unit &&
      unit.lesson &&
      /^gold-standard-\d+$/.test(String(unit.lesson.version || "")) &&
      Array.isArray(unit.lesson.stageOrder)
  );
}

function createGoldLessonState(unit = activeUnit) {
  const checklist =
    unit && unit.lesson && unit.lesson.produce
      ? unit.lesson.produce.checklist || []
      : [];

  return {
    lessonVersion: unit?.lesson?.version || "",
    stageIndex: 0,
    listenedIds: [],
    learnedWordIds: [],
    patternConfirmed: false,
    peopleSelectedId: null,
    matchedPeopleIds: [],
    peopleMapFeedback: "",
    peopleMapAttempts: {},
    peopleMapMistakeIds: [],
    peopleMapWrongTargets: {},
    numberMatchSelectedDigit: null,
    matchedNumberDigits: [],
    numberMatchFeedback: "",
    numberMatchAttempts: {},
    numberMatchMistakeDigits: [],
    numberMatchWrongHanzi: {},
    quantitySelectedId: null,
    matchedQuantityIds: [],
    quantityFeedback: "",
    quantityAttempts: {},
    quantityMistakeIds: [],
    quantityWrongTargets: {},
    timeMatchSelectedClock: null,
    matchedTimeClocks: [],
    timeMatchFeedback: "",
    timeMatchAttempts: {},
    timeMatchMistakeClocks: [],
    timeMatchWrongHanzi: {},
    weatherSelectedDay: null,
    matchedWeatherDays: [],
    weatherMatchFeedback: "",
    menuSelectedVerb: null,
    matchedMenuItemIds: [],
    menuMatchFeedback: "",
    routeSelectedId: null,
    matchedRouteIds: [],
    routeMatchFeedback: "",
    buildExerciseIndex: 0,
    buildSelection: [],
    completedBuildIds: [],
    buildAttempts: {},
    buildMistakeIds: [],
    buildFeedback: "",
    dialogueAnswer: null,
    dialogueFirstAnswer: null,
    dialogueMistakeAnswer: null,
    checkpointAnswer: null,
    productionText: "",
    productionChecks: checklist.map(function () {
      return false;
    }),
    tutorStatus: "",
    tutorFeedback: null,
    tutorError: "",
    tutorSourceText: "",
    pronunciationStatus: "",
    pronunciationHeard: "",
    pronunciationSimilarity: 0,
    completed: false,
    showResult: false,
    result: null,
    resultRetrying: false,
    resultRetryCompleted: false,
    updatedAt: ""
  };
}

function loadGoldLessonState(unit) {
  const freshState = createGoldLessonState(unit);
  const saved =
    progress.lessonProgress && typeof progress.lessonProgress === "object"
      ? progress.lessonProgress[unit.id]
      : null;

  if (
    !saved ||
    typeof saved !== "object"
  ) {
    return freshState;
  }

  const requiresPatternMigration =
    ["unit-03", "unit-04"].includes(unit.id) &&
    unit.lesson.version === "gold-standard-2" &&
    saved.lessonVersion === "gold-standard-1";
  const canMigrate =
    (unit.lesson.generatedBy === "editorial-pilot" &&
      saved.lessonVersion === "gold-standard-2") ||
    (["unit-01", "unit-02", "unit-03", "unit-04"].includes(unit.id) &&
      unit.lesson.version === "gold-standard-2" &&
      saved.lessonVersion === "gold-standard-1");

  if (saved.lessonVersion !== unit.lesson.version && !canMigrate) {
    return freshState;
  }

  const listenIds = new Set(
    unit.lesson.listen.phrases.map(function (phrase) {
      return phrase.id;
    })
  );
  const wordIds = new Set(
    unit.words.map(function (word) {
      return word.id;
    })
  );
  const buildIds = new Set(
    unit.lesson.build.exercises.map(function (exercise) {
      return exercise.id;
    })
  );
  const peopleMapIds = new Set(
    unit.lesson.pattern && Array.isArray(unit.lesson.pattern.pairs)
      ? unit.lesson.pattern.pairs
          .map(function (pair) {
            return pair.personId;
          })
          .filter(Boolean)
      : []
  );
  const numberMatchDigits = new Set(
    unit.lesson.pattern &&
    Array.isArray(unit.lesson.pattern.pairs)
      ? unit.lesson.pattern.pairs.map(function (pair) {
          return pair.digit;
        })
      : []
  );
  const quantityAmountIds = new Set(
    unit.lesson.pattern && Array.isArray(unit.lesson.pattern.amountPairs)
      ? unit.lesson.pattern.amountPairs
          .map(function (pair) {
            return pair.amountId;
          })
          .filter(Boolean)
      : []
  );
  const timeMatchClocks = new Set(
    unit.lesson.pattern &&
    Array.isArray(unit.lesson.pattern.pairs)
      ? unit.lesson.pattern.pairs.map(function (pair) {
          return pair.clock;
        }).filter(Boolean)
      : []
  );
  const weatherMatchDays = new Set(
    unit.lesson.pattern &&
    Array.isArray(unit.lesson.pattern.pairs)
      ? unit.lesson.pattern.pairs.map(function (pair) {
          return pair.dayId;
        }).filter(Boolean)
      : []
  );
  const menuVerbIds = new Set(
    unit.lesson.pattern &&
    Array.isArray(unit.lesson.pattern.verbs)
      ? unit.lesson.pattern.verbs.map(function (verb) {
          return verb.id;
        })
      : []
  );
  const menuItemIds = new Set(
    unit.lesson.pattern &&
    Array.isArray(unit.lesson.pattern.pairs)
      ? unit.lesson.pattern.pairs.map(function (pair) {
          return pair.itemId;
        }).filter(Boolean)
      : []
  );
  const travelRouteIds = new Set(
    unit.lesson.pattern &&
    Array.isArray(unit.lesson.pattern.pairs)
      ? unit.lesson.pattern.pairs.map(function (pair) {
          return pair.routeId;
        }).filter(Boolean)
      : []
  );
  const savedStageIndex = Number.isInteger(saved.stageIndex)
    ? Math.max(0, Math.min(saved.stageIndex, unit.lesson.stageOrder.length - 1))
    : 0;
  const stageIndex = requiresPatternMigration
    ? Math.min(savedStageIndex, unit.lesson.stageOrder.indexOf("pattern"))
    : savedStageIndex;
  const buildExerciseIndex = Number.isInteger(saved.buildExerciseIndex)
    ? Math.max(
        0,
        Math.min(
          saved.buildExerciseIndex,
          unit.lesson.build.exercises.length - 1
        )
      )
    : 0;
  const activeExercise = unit.lesson.build.exercises[buildExerciseIndex];
  const selectionSeen = new Set();

  return {
    ...freshState,
    stageIndex: stageIndex,
    listenedIds: Array.isArray(saved.listenedIds)
      ? saved.listenedIds.filter(function (id) {
          return listenIds.has(id);
        })
      : [],
    learnedWordIds: Array.isArray(saved.learnedWordIds)
      ? saved.learnedWordIds.filter(function (id) {
          return wordIds.has(id);
        })
      : [],
    patternConfirmed: saved.patternConfirmed === true,
    peopleSelectedId:
      peopleMapIds.has(saved.peopleSelectedId) &&
      !(
        Array.isArray(saved.matchedPeopleIds) &&
        saved.matchedPeopleIds.includes(saved.peopleSelectedId)
      )
        ? saved.peopleSelectedId
        : null,
    matchedPeopleIds: Array.isArray(saved.matchedPeopleIds)
      ? saved.matchedPeopleIds.filter(function (personId, index, personIds) {
          return peopleMapIds.has(personId) && personIds.indexOf(personId) === index;
        })
      : [],
    peopleMapFeedback:
      typeof saved.peopleMapFeedback === "string"
        ? saved.peopleMapFeedback
        : "",
    peopleMapAttempts:
      saved.peopleMapAttempts && typeof saved.peopleMapAttempts === "object"
        ? Object.fromEntries(
            Object.entries(saved.peopleMapAttempts)
              .filter(function (entry) {
                return peopleMapIds.has(entry[0]) && Number.isInteger(entry[1]);
              })
              .map(function (entry) {
                return [entry[0], Math.max(0, entry[1])];
              })
          )
        : {},
    peopleMapMistakeIds: Array.isArray(saved.peopleMapMistakeIds)
      ? saved.peopleMapMistakeIds.filter(function (personId, index, personIds) {
          return peopleMapIds.has(personId) && personIds.indexOf(personId) === index;
        })
      : [],
    peopleMapWrongTargets:
      saved.peopleMapWrongTargets &&
      typeof saved.peopleMapWrongTargets === "object"
        ? Object.fromEntries(
            Object.entries(saved.peopleMapWrongTargets).filter(function (entry) {
              return peopleMapIds.has(entry[0]) && typeof entry[1] === "string";
            })
          )
        : {},
    numberMatchSelectedDigit:
      numberMatchDigits.has(saved.numberMatchSelectedDigit) &&
      !(
        Array.isArray(saved.matchedNumberDigits) &&
        saved.matchedNumberDigits.includes(saved.numberMatchSelectedDigit)
      )
        ? saved.numberMatchSelectedDigit
        : null,
    matchedNumberDigits: Array.isArray(saved.matchedNumberDigits)
      ? saved.matchedNumberDigits.filter(function (digit, index, digits) {
          return numberMatchDigits.has(digit) && digits.indexOf(digit) === index;
        })
      : [],
    numberMatchFeedback:
      typeof saved.numberMatchFeedback === "string"
        ? saved.numberMatchFeedback
        : "",
    numberMatchAttempts:
      saved.numberMatchAttempts && typeof saved.numberMatchAttempts === "object"
        ? Object.fromEntries(
            Object.entries(saved.numberMatchAttempts)
              .filter(function (entry) {
                return numberMatchDigits.has(entry[0]) && Number.isInteger(entry[1]);
              })
              .map(function (entry) {
                return [entry[0], Math.max(0, entry[1])];
              })
          )
        : {},
    numberMatchMistakeDigits: Array.isArray(saved.numberMatchMistakeDigits)
      ? saved.numberMatchMistakeDigits.filter(function (digit, index, digits) {
          return numberMatchDigits.has(digit) && digits.indexOf(digit) === index;
        })
      : [],
    numberMatchWrongHanzi:
      saved.numberMatchWrongHanzi &&
      typeof saved.numberMatchWrongHanzi === "object"
        ? Object.fromEntries(
            Object.entries(saved.numberMatchWrongHanzi).filter(function (entry) {
              return numberMatchDigits.has(entry[0]) && typeof entry[1] === "string";
            })
          )
        : {},
    quantitySelectedId:
      quantityAmountIds.has(saved.quantitySelectedId) &&
      !(
        Array.isArray(saved.matchedQuantityIds) &&
        saved.matchedQuantityIds.includes(saved.quantitySelectedId)
      )
        ? saved.quantitySelectedId
        : null,
    matchedQuantityIds: Array.isArray(saved.matchedQuantityIds)
      ? saved.matchedQuantityIds.filter(function (amountId, index, amountIds) {
          return quantityAmountIds.has(amountId) && amountIds.indexOf(amountId) === index;
        })
      : [],
    quantityFeedback:
      typeof saved.quantityFeedback === "string" ? saved.quantityFeedback : "",
    quantityAttempts:
      saved.quantityAttempts && typeof saved.quantityAttempts === "object"
        ? Object.fromEntries(
            Object.entries(saved.quantityAttempts)
              .filter(function (entry) {
                return quantityAmountIds.has(entry[0]) && Number.isInteger(entry[1]);
              })
              .map(function (entry) {
                return [entry[0], Math.max(0, entry[1])];
              })
          )
        : {},
    quantityMistakeIds: Array.isArray(saved.quantityMistakeIds)
      ? saved.quantityMistakeIds.filter(function (amountId, index, amountIds) {
          return quantityAmountIds.has(amountId) && amountIds.indexOf(amountId) === index;
        })
      : [],
    quantityWrongTargets:
      saved.quantityWrongTargets && typeof saved.quantityWrongTargets === "object"
        ? Object.fromEntries(
            Object.entries(saved.quantityWrongTargets).filter(function (entry) {
              return quantityAmountIds.has(entry[0]) && typeof entry[1] === "string";
            })
          )
        : {},
    timeMatchSelectedClock:
      timeMatchClocks.has(saved.timeMatchSelectedClock) &&
      !(
        Array.isArray(saved.matchedTimeClocks) &&
        saved.matchedTimeClocks.includes(saved.timeMatchSelectedClock)
      )
        ? saved.timeMatchSelectedClock
        : null,
    matchedTimeClocks: Array.isArray(saved.matchedTimeClocks)
      ? saved.matchedTimeClocks.filter(function (clock, index, clocks) {
          return timeMatchClocks.has(clock) && clocks.indexOf(clock) === index;
        })
      : [],
    timeMatchFeedback:
      typeof saved.timeMatchFeedback === "string"
        ? saved.timeMatchFeedback
        : "",
    timeMatchAttempts:
      saved.timeMatchAttempts && typeof saved.timeMatchAttempts === "object"
        ? Object.fromEntries(
            Object.entries(saved.timeMatchAttempts)
              .filter(function (entry) {
                return timeMatchClocks.has(entry[0]) && Number.isInteger(entry[1]);
              })
              .map(function (entry) {
                return [entry[0], Math.max(0, entry[1])];
              })
          )
        : {},
    timeMatchMistakeClocks: Array.isArray(saved.timeMatchMistakeClocks)
      ? saved.timeMatchMistakeClocks.filter(function (clock, index, clocks) {
          return timeMatchClocks.has(clock) && clocks.indexOf(clock) === index;
        })
      : [],
    timeMatchWrongHanzi:
      saved.timeMatchWrongHanzi && typeof saved.timeMatchWrongHanzi === "object"
        ? Object.fromEntries(
            Object.entries(saved.timeMatchWrongHanzi).filter(function (entry) {
              return timeMatchClocks.has(entry[0]) && typeof entry[1] === "string";
            })
          )
        : {},
    weatherSelectedDay:
      weatherMatchDays.has(saved.weatherSelectedDay) &&
      !(
        Array.isArray(saved.matchedWeatherDays) &&
        saved.matchedWeatherDays.includes(saved.weatherSelectedDay)
      )
        ? saved.weatherSelectedDay
        : null,
    matchedWeatherDays: Array.isArray(saved.matchedWeatherDays)
      ? saved.matchedWeatherDays.filter(function (dayId, index, dayIds) {
          return weatherMatchDays.has(dayId) && dayIds.indexOf(dayId) === index;
        })
      : [],
    weatherMatchFeedback:
      typeof saved.weatherMatchFeedback === "string"
        ? saved.weatherMatchFeedback
        : "",
    menuSelectedVerb:
      menuVerbIds.has(saved.menuSelectedVerb) ? saved.menuSelectedVerb : null,
    matchedMenuItemIds: Array.isArray(saved.matchedMenuItemIds)
      ? saved.matchedMenuItemIds.filter(function (itemId, index, itemIds) {
          return menuItemIds.has(itemId) && itemIds.indexOf(itemId) === index;
        })
      : [],
    menuMatchFeedback:
      typeof saved.menuMatchFeedback === "string"
        ? saved.menuMatchFeedback
        : "",
    routeSelectedId:
      travelRouteIds.has(saved.routeSelectedId) &&
      !(
        Array.isArray(saved.matchedRouteIds) &&
        saved.matchedRouteIds.includes(saved.routeSelectedId)
      )
        ? saved.routeSelectedId
        : null,
    matchedRouteIds: Array.isArray(saved.matchedRouteIds)
      ? saved.matchedRouteIds.filter(function (routeId, index, routeIds) {
          return travelRouteIds.has(routeId) && routeIds.indexOf(routeId) === index;
        })
      : [],
    routeMatchFeedback:
      typeof saved.routeMatchFeedback === "string"
        ? saved.routeMatchFeedback
        : "",
    buildExerciseIndex: buildExerciseIndex,
    buildSelection: Array.isArray(saved.buildSelection)
      ? saved.buildSelection.filter(function (index) {
          const valid =
            Number.isInteger(index) &&
            index >= 0 &&
            index < activeExercise.tokens.length &&
            !selectionSeen.has(index);
          selectionSeen.add(index);
          return valid;
        })
      : [],
    completedBuildIds: Array.isArray(saved.completedBuildIds)
      ? saved.completedBuildIds.filter(function (id) {
          return buildIds.has(id);
        })
      : [],
    buildAttempts:
      saved.buildAttempts && typeof saved.buildAttempts === "object"
        ? Object.fromEntries(
            Object.entries(saved.buildAttempts)
              .filter(function (entry) {
                return buildIds.has(entry[0]) && Number.isInteger(entry[1]);
              })
              .map(function (entry) {
                return [entry[0], Math.max(0, entry[1])];
              })
          )
        : {},
    buildMistakeIds: Array.isArray(saved.buildMistakeIds)
      ? saved.buildMistakeIds.filter(function (id, index, ids) {
          return buildIds.has(id) && ids.indexOf(id) === index;
        })
      : [],
    buildFeedback:
      typeof saved.buildFeedback === "string" ? saved.buildFeedback : "",
    dialogueAnswer: unit.lesson.dialogue.options.includes(saved.dialogueAnswer)
      ? saved.dialogueAnswer
      : null,
    dialogueFirstAnswer: unit.lesson.dialogue.options.includes(
      saved.dialogueFirstAnswer
    )
      ? saved.dialogueFirstAnswer
      : null,
    dialogueMistakeAnswer: unit.lesson.dialogue.options.includes(
      saved.dialogueMistakeAnswer
    )
      ? saved.dialogueMistakeAnswer
      : null,
    checkpointAnswer:
      unit.lesson.checkpoint &&
      unit.lesson.checkpoint.options.includes(saved.checkpointAnswer)
        ? saved.checkpointAnswer
        : null,
    productionText:
      typeof saved.productionText === "string"
        ? saved.productionText.slice(0, 100)
        : "",
    productionChecks: freshState.productionChecks.map(function (_, index) {
      return Boolean(
        Array.isArray(saved.productionChecks) &&
          saved.productionChecks[index] === true
      );
    }),
    pronunciationStatus:
      typeof saved.pronunciationStatus === "string" &&
      saved.pronunciationStatus === "complete"
        ? "complete"
        : "",
    pronunciationHeard:
      typeof saved.pronunciationHeard === "string"
        ? saved.pronunciationHeard.slice(0, 100)
        : "",
    pronunciationSimilarity: Number.isFinite(saved.pronunciationSimilarity)
      ? Math.max(0, Math.min(100, saved.pronunciationSimilarity))
      : 0,
    completed: !requiresPatternMigration && saved.completed === true,
    showResult: !requiresPatternMigration && saved.showResult === true,
    result:
      !requiresPatternMigration && saved.result && typeof saved.result === "object"
        ? {
            completedAt:
              typeof saved.result.completedAt === "string"
                ? saved.result.completedAt
                : "",
            replay: saved.result.replay === true
          }
        : null,
    resultRetrying: !requiresPatternMigration && saved.resultRetrying === true,
    resultRetryCompleted:
      !requiresPatternMigration && saved.resultRetryCompleted === true,
    updatedAt: typeof saved.updatedAt === "string" ? saved.updatedAt : ""
  };
}

function saveGoldLessonState() {
  if (!goldLessonState || !isGoldStandardLessonUnit(activeUnit)) {
    return;
  }

  if (!progress.lessonProgress || typeof progress.lessonProgress !== "object") {
    progress.lessonProgress = {};
  }

  goldLessonState.lessonVersion = activeUnit.lesson.version;
  goldLessonState.updatedAt = new Date().toISOString();
  progress.lessonProgress[activeUnit.id] = JSON.parse(
    JSON.stringify(goldLessonState)
  );
  saveProgress();
}

function getGoldLessonStageId() {
  if (!goldLessonState || !activeUnit?.lesson) {
    return null;
  }

  return activeUnit.lesson.stageOrder[goldLessonState.stageIndex] || null;
}

function renderGoldLesson() {
  if (!isGoldStandardLessonUnit(activeUnit) || !goldLessonState) {
    return;
  }

  const lesson = activeUnit.lesson;
  const stageId = getGoldLessonStageId();
  const stage = lesson[stageId];
  const meta = GOLD_LESSON_STAGE_META[stageId];
  const stageNumber = goldLessonState.stageIndex + 1;
  const stageTotal = lesson.stageOrder.length;
  const percentage = Math.round((stageNumber / stageTotal) * 100);

  elements.goldLesson.classList.toggle(
    "gold-reference-unit",
    selectedLevel === "hsk1" &&
      ["unit-01", "unit-02", "unit-03", "unit-04"].includes(activeUnit.id)
  );
  elements.goldLesson.classList.toggle(
    "gold-people-unit",
    selectedLevel === "hsk1" && activeUnit.id === "unit-02"
  );
  elements.goldLesson.classList.toggle(
    "gold-quantity-unit",
    selectedLevel === "hsk1" && activeUnit.id === "unit-03"
  );
  elements.goldLesson.classList.toggle(
    "gold-time-unit",
    selectedLevel === "hsk1" && activeUnit.id === "unit-04"
  );

  if (goldLessonState.showResult) {
    renderGoldUnitResult();
    renderGoldLessonActions();
    return;
  }

  elements.goldLessonSeal.textContent = meta.seal;
  elements.goldLessonKicker.textContent =
    "STAGE " + stageNumber + " · " + meta.label.toUpperCase();
  elements.goldLessonTitle.textContent = stage.title;
  elements.goldLessonInstruction.textContent =
    stage.instruction || stage.prompt || stage.scenario || "";
  elements.goldLessonStageCount.textContent =
    stageNumber + " / " + stageTotal + (goldLessonState.updatedAt ? " · Saved" : "");
  elements.goldLessonProgress.setAttribute("aria-valuenow", String(stageNumber));
  elements.goldLessonProgress.setAttribute("aria-valuemax", String(stageTotal));
  elements.goldLessonProgressFill.style.width = percentage + "%";
  elements.goldLessonSteps.innerHTML = lesson.stageOrder
    .map(function (candidate, index) {
      const candidateMeta = GOLD_LESSON_STAGE_META[candidate];

      return (
        '<li class="' +
        (index < goldLessonState.stageIndex
          ? "complete"
          : index === goldLessonState.stageIndex
            ? "current"
            : "") +
        '"' +
        (index === goldLessonState.stageIndex
          ? ' aria-current="step"'
          : "") +
        "><span>" +
        (index < goldLessonState.stageIndex ? "✓" : candidateMeta.seal) +
        "</span><strong>" +
        escapeHtml(candidateMeta.label) +
        "</strong></li>"
      );
    })
    .join("");

  if (stageId === "listen") {
    renderGoldListenStage(stage);
  } else if (stageId === "words") {
    renderGoldWordsStage(stage);
  } else if (stageId === "pattern") {
    renderGoldPatternStage(stage);
  } else if (stageId === "build") {
    renderGoldBuildStage(stage);
  } else if (stageId === "dialogue") {
    renderGoldDialogueStage(stage);
  } else if (stageId === "checkpoint") {
    renderGoldCheckpointStage(stage);
  } else {
    renderGoldProduceStage(stage);
  }

  renderGoldLessonActions();
}

function getGoldUnitResultMetrics() {
  const lesson = activeUnit.lesson;
  const peopleMapPairs =
    lesson.pattern.activityType === "people-map" ? lesson.pattern.pairs : [];
  const peopleMapMistakes = peopleMapPairs.filter(function (pair) {
    return goldLessonState.peopleMapMistakeIds.includes(pair.personId);
  });
  const numberMatchPairs = ["number-match", "quantity-forge"].includes(
    lesson.pattern.activityType
  )
    ? lesson.pattern.pairs
    : [];
  const numberMatchMistakes = numberMatchPairs.filter(function (pair) {
    return goldLessonState.numberMatchMistakeDigits.includes(pair.digit);
  });
  const quantityPairs =
    lesson.pattern.activityType === "quantity-forge" &&
    Array.isArray(lesson.pattern.amountPairs)
      ? lesson.pattern.amountPairs
      : [];
  const quantityMistakes = quantityPairs.filter(function (pair) {
    return goldLessonState.quantityMistakeIds.includes(pair.amountId);
  });
  const timeMatchPairs =
    lesson.pattern.activityType === "time-match" ? lesson.pattern.pairs : [];
  const timeMatchMistakes = timeMatchPairs.filter(function (pair) {
    return goldLessonState.timeMatchMistakeClocks.includes(pair.clock);
  });
  const buildMistakes = lesson.build.exercises.filter(function (exercise) {
    return goldLessonState.buildMistakeIds.includes(exercise.id);
  });
  const productionAnalysis = getGoldProductionAnalysis(lesson.produce);
  const productionPassed = productionAnalysis.checks.filter(function (check) {
    return check.passed;
  }).length;
  const dialogueFirstTry =
    goldLessonState.dialogueFirstAnswer === lesson.dialogue.answer;
  const buildFirstTry = Math.max(
    0,
    lesson.build.exercises.length - buildMistakes.length
  );
  const peopleMapFirstTry = Math.max(
    0,
    peopleMapPairs.length - peopleMapMistakes.length
  );
  const numberMatchFirstTry = Math.max(
    0,
    numberMatchPairs.length - numberMatchMistakes.length
  );
  const quantityFirstTry = Math.max(
    0,
    quantityPairs.length - quantityMistakes.length
  );
  const timeMatchFirstTry = Math.max(
    0,
    timeMatchPairs.length - timeMatchMistakes.length
  );
  const grammarFirstTry =
    buildFirstTry +
    peopleMapFirstTry +
    numberMatchFirstTry +
    quantityFirstTry +
    timeMatchFirstTry;
  const grammarTaskCount =
    lesson.build.exercises.length +
    peopleMapPairs.length +
    numberMatchPairs.length +
    quantityPairs.length +
    timeMatchPairs.length;
  const evidenceScore = Math.round(
    (goldLessonState.listenedIds.length / lesson.listen.phrases.length) * 20 +
      (goldLessonState.learnedWordIds.length / activeUnit.words.length) * 20 +
      (grammarFirstTry / Math.max(grammarTaskCount, 1)) * 20 +
      (dialogueFirstTry ? 15 : 0) +
      (productionPassed / Math.max(productionAnalysis.checks.length, 1)) * 15 +
      (goldLessonState.productionChecks.filter(Boolean).length /
        lesson.produce.checklist.length) *
        10
  );

  return {
    buildFirstTry,
    buildMistakes,
    dialogueFirstTry,
    evidenceScore,
    grammarFirstTry,
    grammarTaskCount,
    numberMatchFirstTry,
    numberMatchMistakes,
    peopleMapFirstTry,
    peopleMapMistakes,
    productionAnalysis,
    productionPassed,
    quantityFirstTry,
    quantityMistakes,
    timeMatchFirstTry,
    timeMatchMistakes
  };
}

function renderGoldUnitResult() {
  const lesson = activeUnit.lesson;
  const metrics = getGoldUnitResultMetrics();
  const dialogueMistake = goldLessonState.dialogueMistakeAnswer;
  const isQuantityLesson = lesson.pattern.activityType === "quantity-forge";
  const isTimeLesson = lesson.pattern.activityType === "time-match";
  const hasMistakes =
    metrics.peopleMapMistakes.length > 0 ||
    metrics.numberMatchMistakes.length > 0 ||
    metrics.quantityMistakes.length > 0 ||
    metrics.timeMatchMistakes.length > 0 ||
    metrics.buildMistakes.length > 0 ||
    Boolean(dialogueMistake);
  const grammarEvidenceCopy = isTimeLesson
    ? "Clock matching plus time-and-date ordering use the original attempts, not later corrections."
    : isQuantityLesson
      ? "Exact-value matching, small-amount placement, and sequence building use the original attempts, not later corrections."
      : metrics.peopleMapMistakes.length ||
        activeUnit.lesson.pattern.activityType === "people-map"
      ? "Relationship mapping and sentence order use the original attempts, not later corrections."
      : "Sentence order is based on the original build attempts, not later corrections.";
  const noRepairCopy =
    isTimeLesson
      ? "You matched all four clocks, built both time and date expressions, and chose the age reply correctly on your first attempt."
      : isQuantityLesson
      ? "You matched all exact values and small amounts, built both sequences, and chose the tea-house reply correctly on your first attempt."
      : activeUnit.lesson.pattern.activityType === "people-map"
      ? "You mapped all four people, built both sentences, and chose the roleplay reply correctly on your first attempt."
      : "You built both sentences and chose the roleplay reply correctly on your first attempt.";
  const peopleRepairMarkup = metrics.peopleMapMistakes
    .map(function (pair) {
      return (
        '<article class="gold-result-repair"><span aria-hidden="true">人</span><div><small>RELATIONSHIP MAP</small><strong>' +
        escapeHtml(pair.clueTitle) +
        "</strong><p><b>Your first match:</b> " +
        escapeHtml(goldLessonState.peopleMapWrongTargets[pair.personId] || "") +
        "</p><p><b>Natural introduction:</b> " +
        escapeHtml(pair.target) +
        " — " +
        escapeHtml(pair.meaning) +
        "</p></div></article>"
      );
    })
    .join("");
  const numberRepairMarkup = metrics.numberMatchMistakes
    .map(function (pair) {
      return (
        '<article class="gold-result-repair"><span aria-hidden="true">数</span><div><small>EXACT VALUE</small><strong>Value ' +
        escapeHtml(pair.digit) +
        "</strong><p><b>Your first match:</b> " +
        escapeHtml(goldLessonState.numberMatchWrongHanzi[pair.digit] || "") +
        "</p><p><b>Correct character:</b> " +
        escapeHtml(pair.hanzi) +
        " — " +
        escapeHtml(pair.pinyin) +
        "</p></div></article>"
      );
    })
    .join("");
  const quantityRepairMarkup = metrics.quantityMistakes
    .map(function (pair) {
      return (
        '<article class="gold-result-repair"><span aria-hidden="true">点</span><div><small>SMALL AMOUNT</small><strong>' +
        escapeHtml(pair.clueTitle) +
        "</strong><p><b>Your first match:</b> " +
        escapeHtml(goldLessonState.quantityWrongTargets[pair.amountId] || "") +
        "</p><p><b>Natural phrase:</b> " +
        escapeHtml(pair.target) +
        " — " +
        escapeHtml(pair.meaning) +
        "</p></div></article>"
      );
    })
    .join("");
  const timeRepairMarkup = metrics.timeMatchMistakes
    .map(function (pair) {
      return (
        '<article class="gold-result-repair"><span aria-hidden="true">时</span><div><small>CLOCK MATCH</small><strong>' +
        escapeHtml(pair.clock) +
        "</strong><p><b>Your first match:</b> " +
        escapeHtml(goldLessonState.timeMatchWrongHanzi[pair.clock] || "") +
        "</p><p><b>Correct time:</b> " +
        escapeHtml(pair.hanzi) +
        " — " +
        escapeHtml(pair.pinyin) +
        "</p></div></article>"
      );
    })
    .join("");
  const repairMarkup = hasMistakes
    ? peopleRepairMarkup +
      numberRepairMarkup +
      quantityRepairMarkup +
      timeRepairMarkup +
      metrics.buildMistakes
        .map(function (exercise) {
          return (
            '<article class="gold-result-repair"><span aria-hidden="true">排</span><div><small>SENTENCE ORDER</small><strong>' +
            escapeHtml(exercise.meaning) +
            "</strong><p><b>Correct sentence:</b> " +
            escapeHtml(exercise.sentence) +
            "</p><p>" +
            escapeHtml(exercise.hint) +
            "</p></div></article>"
          );
        })
        .join("") +
      (dialogueMistake
        ? '<article class="gold-result-repair"><span aria-hidden="true">说</span><div><small>ROLEPLAY REPLY</small><strong>' +
          escapeHtml(lesson.dialogue.question) +
          "</strong><p><b>Your first answer:</b> " +
          escapeHtml(dialogueMistake) +
          "</p><p><b>Natural reply:</b> " +
          escapeHtml(lesson.dialogue.answer) +
          "</p><p>" +
          escapeHtml(lesson.dialogue.explanation) +
          "</p></div></article>"
        : "")
    : '<div class="gold-result-clear"><span aria-hidden="true">✓</span><p><strong>No repairs needed.</strong><br>' +
      noRepairCopy +
      "</p></div>";
  const reviewMarkup = activeUnit.words
    .map(function (word) {
      return (
        '<li><strong>' +
        escapeHtml(word.hanzi) +
        "</strong><span>" +
        escapeHtml(word.pinyin) +
        "</span><small>" +
        escapeHtml(word.meaning) +
        "</small></li>"
      );
    })
    .join("");
  const productionText = goldLessonState.productionText.trim();
  const resultTitle =
    activeUnit.id === "unit-01"
      ? "You can meet someone and introduce yourself"
      : activeUnit.id === "unit-02"
        ? "You can introduce people in your world"
        : activeUnit.id === "unit-03"
          ? "You can count and ask for a small amount"
          : activeUnit.id === "unit-04"
            ? "You can read a clock and say a complete date"
            : "You completed " + activeUnit.title;
  const productionLabel =
    activeUnit.id === "unit-02"
      ? "YOUR PEOPLE INTRODUCTION"
      : activeUnit.id === "unit-03"
        ? "YOUR QUANTITY PHRASES"
        : activeUnit.id === "unit-04"
          ? "YOUR DATE AND TIME"
          : "YOUR USABLE CHINESE";
  const productionSavedCopy =
    activeUnit.id === "unit-04"
      ? "This date-and-time sentence is saved in your lesson progress."
      : activeUnit.id === "unit-03"
      ? "These number-and-amount sentences are saved in your lesson progress."
      : "This introduction is saved in your lesson progress.";
  const productionHearLabel =
    activeUnit.id === "unit-04"
      ? "🔊 Hear your schedule"
      : activeUnit.id === "unit-03"
        ? "🔊 Hear your two sentences"
        : "🔊 Hear your introduction";
  const patternEvidenceLabel = isTimeLesson
    ? "TIME & DATE"
    : isQuantityLesson
      ? "QUANTITY PATTERN"
      : "GRAMMAR";
  const patternEvidenceSeal = isTimeLesson ? "时" : isQuantityLesson ? "数" : "排";

  elements.goldLessonSeal.textContent = "成";
  elements.goldLessonKicker.textContent = "LESSON EVIDENCE · NOT AN HSK SCORE";
  elements.goldLessonTitle.textContent = resultTitle;
  elements.goldLessonInstruction.textContent =
    "Review what worked, what needed repair, and what will return in memory practice.";
  elements.goldLessonStageCount.textContent = "Lesson result · Saved";
  elements.goldLessonProgress.setAttribute("aria-valuenow", "100");
  elements.goldLessonProgress.setAttribute("aria-valuemax", "100");
  elements.goldLessonProgressFill.style.width = "100%";
  elements.goldLessonSteps.innerHTML =
    lesson.stageOrder
      .map(function (candidate) {
        return (
          '<li class="complete"><span>✓</span><strong>' +
          escapeHtml(GOLD_LESSON_STAGE_META[candidate].label) +
          "</strong></li>"
        );
      })
      .join("") +
    '<li class="current" aria-current="step"><span>成</span><strong>Result</strong></li>';
  elements.goldLessonContent.innerHTML =
    '<section class="gold-unit-result" aria-labelledby="gold-unit-result-title"><header><div><small>ACTIVITY EVIDENCE · NOT A CERTIFICATE</small><h3 id="gold-unit-result-title">' +
    escapeHtml(resultTitle) +
    "</h3><p>First-attempt mistakes stay visible after correction so the next practice can respond to real evidence.</p></div>" +
    '<div class="gold-unit-result-score" role="img" aria-label="' +
    metrics.evidenceScore +
    ' percent activity evidence"><strong>' +
    metrics.evidenceScore +
    "%</strong><span>activity evidence</span></div></header>" +
    '<div class="gold-unit-evidence"><article><span aria-hidden="true">听</span><small>LISTENING</small><strong>' +
    goldLessonState.listenedIds.length +
    "/" +
    lesson.listen.phrases.length +
    " phrases</strong><p>Model plays completed; pronunciation is scored only when a supported speech check is used.</p></article>" +
    '<article><span aria-hidden="true">词</span><small>VOCABULARY</small><strong>' +
    goldLessonState.learnedWordIds.length +
    "/" +
    activeUnit.words.length +
    " explored</strong><p>Every unit word was heard in context and added to the learner model.</p></article>" +
    '<article><span aria-hidden="true">' +
    patternEvidenceSeal +
    "</span><small>" +
    patternEvidenceLabel +
    "</small><strong>" +
    metrics.grammarFirstTry +
    "/" +
    metrics.grammarTaskCount +
    " first try</strong><p>" +
    grammarEvidenceCopy +
    "</p></article>" +
    '<article><span aria-hidden="true">说</span><small>PRODUCTION</small><strong>' +
    metrics.productionPassed +
    "/" +
    metrics.productionAnalysis.checks.length +
    " checks</strong><p>The structure check verifies required words and length; naturalness still needs a person or optional AI review.</p></article></div>" +
    '<section class="gold-result-sentence"><div><small>' +
    productionLabel +
    '</small><strong>' +
    escapeHtml(productionText) +
    "</strong><p>" +
    escapeHtml(productionSavedCopy) +
    '</p></div><button type="button" data-gold-speak="' +
    escapeAttribute(productionText) +
    '">' +
    productionHearLabel +
    "</button></section>" +
    '<section class="gold-result-section"><div><small>EXACT REPAIR</small><h4>What needed correction</h4></div><div class="gold-result-repairs">' +
    repairMarkup +
    "</div></section>" +
    '<section class="gold-result-section gold-result-review"><div><small>REVIEW QUEUE</small><h4>What comes back later</h4></div><ul>' +
    reviewMarkup +
    "</ul></section>" +
    '<aside class="gold-result-review-boundary"><span aria-hidden="true">审</span><div><small>CONTENT REVIEW STATUS</small><strong>Editorially reviewed · qualified-teacher verification pending</strong><p>Official HSK membership and order are verified. Examples, explanations, and naturalness remain clearly inside the teacher-review queue.</p></div></aside>' +
    '<aside class="gold-result-next"><span aria-hidden="true">今</span><div><small>RECOMMENDED NEXT</small><strong>Take the 10-question adaptive checkpoint</strong><p>It will mix meaning, listening, and sentence evidence, then move weak words into spaced review.</p></div>' +
    (hasMistakes && !goldLessonState.resultRetryCompleted
      ? '<button type="button" data-gold-result-action="retry">Retry weak lesson steps</button>'
      : goldLessonState.resultRetryCompleted
        ? '<span class="gold-result-retried">✓ Weak steps retried</span>'
        : "") +
    "</aside></section>";
}

function renderGoldListenStage(stage) {
  elements.goldLessonContent.innerHTML =
    '<div class="gold-stage-intro"><span aria-hidden="true">耳</span><div><small>LISTEN FOR THE WHOLE IDEA</small><p>' +
    escapeHtml(stage.instruction) +
    "</p></div></div>" +
    '<div class="gold-listen-grid">' +
    stage.phrases
      .map(function (phrase, index) {
        const listened = goldLessonState.listenedIds.includes(phrase.id);

        return (
          '<button class="gold-listen-card' +
          (listened ? " complete" : "") +
          '" type="button" data-gold-listen-id="' +
          escapeAttribute(phrase.id) +
          '" data-gold-speak="' +
          escapeAttribute(phrase.hanzi) +
          '"><span class="gold-card-number">' +
          (index + 1) +
          '</span><span class="gold-listen-copy"><strong>' +
          escapeHtml(phrase.hanzi) +
          "</strong><em>" +
          escapeHtml(phrase.pinyin) +
          "</em><small>" +
          escapeHtml(phrase.meaning) +
          "</small>" +
          (Array.isArray(phrase.chunks)
            ? '<span class="gold-phrase-chunks" aria-label="Meaningful phrase groups">' +
              phrase.chunks
                .map(function (chunk) {
                  return "<i>" + escapeHtml(chunk) + "</i>";
                })
                .join("") +
              "</span>"
            : "") +
          (phrase.listeningFocus
            ? '<span class="gold-listening-focus">' +
              escapeHtml(phrase.listeningFocus) +
              "</span>"
            : "") +
          '</span><b aria-hidden="true">' +
          (listened ? "✓" : "🔊") +
          "</b></button>"
        );
      })
      .join("") +
    '</div><p class="gold-stage-status">' +
    goldLessonState.listenedIds.length +
    " of " +
    stage.phrases.length +
    " phrases heard</p>";
}

function renderGoldWordsStage(stage) {
  const words = guidedWordSequence.length
    ? guidedWordSequence
    : activeUnit.words;

  elements.goldLessonContent.innerHTML =
    '<div class="gold-stage-intro"><span aria-hidden="true">词</span><div><small>YOUR PRIORITY WORDS COME FIRST</small><p>' +
    escapeHtml(stage.instruction) +
    "</p></div></div>" +
    '<div class="gold-word-grid">' +
    words
      .map(function (word) {
        const learned = goldLessonState.learnedWordIds.includes(word.id);
        const priority = getWordPriorityScore(word) > 0;
        const example = word.example || null;
        const expanded = learned && activeGoldWordContextId === word.id;
        const wordContext = expanded
          ? '<span class="gold-word-context">' +
            (example
              ? '<span class="gold-word-example"><strong>' +
                escapeHtml(example.hanzi) +
                "</strong><small>" +
                escapeHtml(example.pinyin) +
                "</small><em>" +
                escapeHtml(example.meaning) +
                "</em>" +
                (example.attribution
                  ? '<span class="gold-word-source">Source · ' +
                    escapeHtml(example.attribution) +
                    "</span>"
                  : "") +
                "</span>"
              : "") +
            (word.collocation
              ? '<span class="gold-word-usage"><b>USE IT</b><strong>' +
                escapeHtml(word.collocation) +
                "</strong></span>"
              : "") +
            (word.usageNote
              ? '<span class="gold-word-note">' +
                escapeHtml(word.usageNote) +
                "</span>"
              : "") +
            (word.confusedWith
              ? '<span class="gold-word-contrast"><b>NOTICE</b>' +
                escapeHtml(word.confusedWith) +
                "</span>"
              : "") +
            "</span>"
          : "";

        return (
          '<button class="gold-word-card' +
          (learned ? " complete" : "") +
          (expanded && (example || word.usageNote) ? " expanded" : "") +
          (priority ? " priority" : "") +
          '" type="button" data-gold-word-id="' +
          escapeAttribute(word.id) +
          '"><span class="gold-word-hanzi">' +
          escapeHtml(word.hanzi) +
          '</span><span class="gold-word-copy"><strong>' +
          escapeHtml(word.pinyin) +
          "</strong><small>" +
          escapeHtml(word.meaning) +
          "</small></span><b>" +
          (learned ? "Learned ✓" : priority ? "Priority · Hear" : "Hear + learn") +
          "</b>" +
          wordContext +
          "</button>"
        );
      })
      .join("") +
    '</div><p class="gold-stage-status">' +
    goldLessonState.learnedWordIds.length +
    " of " +
    words.length +
    " words actively explored</p>";
}

function renderGoldPatternStage(stage) {
  if (stage.activityType === "people-map") {
    renderGoldPeopleMapStage(stage);
    return;
  }

  if (stage.activityType === "number-match") {
    renderGoldNumberMatchStage(stage);
    return;
  }

  if (stage.activityType === "quantity-forge") {
    renderGoldQuantityForgeStage(stage);
    return;
  }

  if (stage.activityType === "time-match") {
    renderGoldTimeMatchStage(stage);
    return;
  }

  if (stage.activityType === "weather-timeline") {
    renderGoldWeatherTimelineStage(stage);
    return;
  }

  if (stage.activityType === "tea-house-menu") {
    renderGoldTeaHouseMenuStage(stage);
    return;
  }

  if (stage.activityType === "travel-route-map") {
    renderGoldTravelRouteStage(stage);
    return;
  }

  elements.goldLessonContent.innerHTML =
    '<div class="gold-pattern-layout"><article class="gold-pattern-rule"><small>USEFUL SENTENCE FRAME</small><strong>' +
    escapeHtml(stage.formula) +
    "</strong><p>" +
    escapeHtml(stage.explanation) +
    '</p></article><div class="gold-pattern-examples">' +
    stage.examples
      .map(function (example) {
        return (
          '<article><button type="button" data-gold-speak="' +
          escapeAttribute(example.hanzi) +
          '" aria-label="Hear ' +
          escapeAttribute(example.hanzi) +
          '">🔊</button><div><strong>' +
          escapeHtml(example.hanzi) +
          "</strong><em>" +
          escapeHtml(example.pinyin) +
          "</em><small>" +
          escapeHtml(example.meaning) +
          "</small></div></article>"
        );
      })
      .join("") +
    '</div></div><button class="gold-confirm-button' +
    (goldLessonState.patternConfirmed ? " complete" : "") +
    '" type="button" data-gold-confirm-pattern>' +
    (goldLessonState.patternConfirmed
      ? "Pattern understood ✓"
      : stage.confirmation || "I understand this sentence pattern") +
    "</button>";
}

function renderGoldPeopleMapStage(stage) {
  const selectedPersonId = goldLessonState.peopleSelectedId;
  const matchedPeopleIds = goldLessonState.matchedPeopleIds;

  elements.goldLessonContent.innerHTML =
    '<div class="gold-people-intro"><div><small>JADE PHOTO ALBUM</small><h3>' +
    escapeHtml(stage.formula) +
    "</h3><p>" +
    escapeHtml(stage.explanation) +
    '</p></div><strong>' +
    matchedPeopleIds.length +
    " / " +
    stage.pairs.length +
    ' people introduced</strong></div><div class="gold-people-workspace"><section class="gold-people-map" aria-label="People and relationship clues"><small>1 · CHOOSE A PERSON</small><div>' +
    stage.pairs
      .map(function (pair) {
        const matched = matchedPeopleIds.includes(pair.personId);
        const selected = selectedPersonId === pair.personId;

        return (
          '<button class="' +
          (matched ? "matched" : selected ? "selected" : "") +
          '" type="button" data-gold-person-clue="' +
          escapeAttribute(pair.personId) +
          '"' +
          (matched ? " disabled" : "") +
          '><span>' +
          escapeHtml(pair.seal) +
          "</span><div><small>" +
          escapeHtml(pair.kind) +
          "</small><strong>" +
          escapeHtml(pair.clueTitle) +
          "</strong><p>" +
          escapeHtml(pair.clueText) +
          "</p></div><b>" +
          (matched ? "✓" : selected ? "●" : "→") +
          "</b></button>"
        );
      })
      .join("") +
    '</div></section><section class="gold-people-targets"><small>2 · CHOOSE THE NATURAL INTRODUCTION</small><div>' +
    stage.targetOptions
      .map(function (target) {
        const pair = stage.pairs.find(function (candidate) {
          return candidate.target === target;
        });
        const matched = pair && matchedPeopleIds.includes(pair.personId);

        return (
          '<button class="' +
          (matched ? "matched" : "") +
          '" type="button" data-gold-person-target="' +
          escapeAttribute(target) +
          '"' +
          (matched ? " disabled" : "") +
          '><span>' +
          escapeHtml(pair ? pair.seal : "人") +
          "</span><div><strong>" +
          escapeHtml(target) +
          "</strong><em>" +
          escapeHtml(pair ? pair.targetPinyin : "") +
          "</em><small>" +
          (matched ? "Relationship mapped ✓" : escapeHtml(pair ? pair.meaning : "")) +
          "</small></div></button>"
        );
      })
      .join("") +
    '</div></section></div><div class="gold-people-formula" aria-label="Chinese introduction sentence order"><span><small>1</small><strong>他 / 她 / 这</strong><em>person</em></span><b>→</b><span><small>2</small><strong>是</strong><em>identity link</em></span><b>→</b><span><small>3</small><strong>我的 + relationship</strong><em>who they are to you</em></span></div>' +
    (Array.isArray(stage.usageNotes)
      ? '<div class="gold-people-notes">' +
        stage.usageNotes
          .map(function (note) {
            return (
              "<article><strong>" +
              escapeHtml(note.title) +
              "</strong><p>" +
              escapeHtml(note.body) +
              "</p><small>" +
              escapeHtml(note.example) +
              "</small></article>"
            );
          })
          .join("") +
        "</div>"
      : "") +
    (goldLessonState.peopleMapFeedback
      ? '<p class="gold-people-feedback">' +
        escapeHtml(goldLessonState.peopleMapFeedback) +
        "</p>"
      : '<p class="gold-stage-status">Choose a person, then find the introduction that fits the relationship.</p>');
}

function renderGoldNumberMatchStage(stage) {
  const selectedDigit = goldLessonState.numberMatchSelectedDigit;
  const matchedDigits = goldLessonState.matchedNumberDigits;

  elements.goldLessonContent.innerHTML =
    '<div class="gold-number-match-intro"><div><small>NUMBER FORGE</small><h3>' +
    escapeHtml(stage.formula) +
    "</h3><p>" +
    escapeHtml(stage.explanation) +
    '</p></div><strong>' +
    matchedDigits.length +
    " / " +
    stage.pairs.length +
    ' matched</strong></div><div class="gold-number-match-board"><section><small>1 · CHOOSE A DIGIT</small><div class="gold-digit-grid">' +
    stage.pairs
      .map(function (pair) {
        const matched = matchedDigits.includes(pair.digit);
        const selected = selectedDigit === pair.digit;

        return (
          '<button class="' +
          (matched ? "matched" : selected ? "selected" : "") +
          '" type="button" data-gold-number-digit="' +
          escapeAttribute(pair.digit) +
          '"' +
          (matched ? " disabled" : "") +
          '><strong>' +
          escapeHtml(pair.digit) +
          "</strong><small>" +
          (matched ? "Matched ✓" : selected ? "Selected" : "Choose") +
          "</small></button>"
        );
      })
      .join("") +
    '</div></section><section><small>2 · MATCH THE CHARACTER</small><div class="gold-hanzi-match-grid">' +
    stage.hanziOptions
      .map(function (hanzi) {
        const pair = stage.pairs.find(function (candidate) {
          return candidate.hanzi === hanzi;
        });
        const matched = pair && matchedDigits.includes(pair.digit);

        return (
          '<button class="' +
          (matched ? "matched" : "") +
          '" type="button" data-gold-number-hanzi="' +
          escapeAttribute(hanzi) +
          '"' +
          (matched ? " disabled" : "") +
          '><strong>' +
          escapeHtml(hanzi) +
          '</strong><span aria-hidden="true">🔊</span></button>'
        );
      })
      .join("") +
    "</div></section></div>" +
    (goldLessonState.numberMatchFeedback
      ? '<p class="gold-number-match-feedback">' +
        escapeHtml(goldLessonState.numberMatchFeedback) +
        "</p>"
      : '<p class="gold-stage-status">Choose a digit, then find its Chinese character.</p>');
}

function renderGoldQuantityForgeStage(stage) {
  const selectedDigit = goldLessonState.numberMatchSelectedDigit;
  const matchedDigits = goldLessonState.matchedNumberDigits;
  const selectedAmountId = goldLessonState.quantitySelectedId;
  const matchedAmountIds = goldLessonState.matchedQuantityIds;

  elements.goldLessonContent.innerHTML =
    '<div class="gold-quantity-intro"><div><small>JADE QUANTITY FORGE</small><h3>' +
    escapeHtml(stage.formula) +
    "</h3><p>" +
    escapeHtml(stage.explanation) +
    '</p></div><div class="gold-quantity-progress"><span><b>' +
    matchedDigits.length +
    "/" +
    stage.pairs.length +
    '</b> exact values</span><span><b>' +
    matchedAmountIds.length +
    "/" +
    stage.amountPairs.length +
    '</b> small amounts</span></div></div><div class="gold-quantity-workspace"><section class="gold-quantity-exact"><header><span>一</span><div><small>FORGE 1 · EXACT VALUES</small><strong>Match the value to its character</strong></div></header><div class="gold-quantity-clues">' +
    stage.pairs
      .map(function (pair) {
        const matched = matchedDigits.includes(pair.digit);
        const selected = selectedDigit === pair.digit;

        return (
          '<button class="' +
          (matched ? "matched" : selected ? "selected" : "") +
          '" type="button" data-gold-number-digit="' +
          escapeAttribute(pair.digit) +
          '"' +
          (matched ? " disabled" : "") +
          '><span>' +
          escapeHtml(pair.seal) +
          "</span><div><small>VALUE " +
          escapeHtml(pair.digit) +
          "</small><strong>" +
          escapeHtml(pair.challenge) +
          "</strong></div><b>" +
          (matched ? "✓" : selected ? "●" : "→") +
          "</b></button>"
        );
      })
      .join("") +
    '</div><div class="gold-quantity-options" aria-label="Chinese number characters">' +
    stage.hanziOptions
      .map(function (hanzi) {
        const pair = stage.pairs.find(function (candidate) {
          return candidate.hanzi === hanzi;
        });
        const matched = pair && matchedDigits.includes(pair.digit);

        return (
          '<button class="' +
          (matched ? "matched" : "") +
          '" type="button" data-gold-number-hanzi="' +
          escapeAttribute(hanzi) +
          '"' +
          (matched ? " disabled" : "") +
          '><strong>' +
          escapeHtml(hanzi) +
          "</strong><small>" +
          escapeHtml(pair ? pair.pinyin : "") +
          "</small></button>"
        );
      })
      .join("") +
    '</div><p class="gold-quantity-feedback" aria-live="polite">' +
    escapeHtml(
      goldLessonState.numberMatchFeedback ||
        "Choose an exact value, then match its Chinese character."
    ) +
    '</p></section><section class="gold-quantity-amount"><header><span>点</span><div><small>FORGE 2 · SMALL AMOUNTS</small><strong>Place 一点儿 before the thing</strong></div></header><div class="gold-amount-clues">' +
    stage.amountPairs
      .map(function (pair) {
        const matched = matchedAmountIds.includes(pair.amountId);
        const selected = selectedAmountId === pair.amountId;

        return (
          '<button class="' +
          (matched ? "matched" : selected ? "selected" : "") +
          '" type="button" data-gold-quantity-clue="' +
          escapeAttribute(pair.amountId) +
          '"' +
          (matched ? " disabled" : "") +
          '><span>' +
          escapeHtml(pair.seal) +
          "</span><div><small>" +
          escapeHtml(pair.clueTitle) +
          "</small><strong>" +
          escapeHtml(pair.clueText) +
          "</strong></div><b>" +
          (matched ? "✓" : selected ? "●" : "→") +
          "</b></button>"
        );
      })
      .join("") +
    '</div><div class="gold-amount-options">' +
    stage.amountOptions
      .map(function (target) {
        const pair = stage.amountPairs.find(function (candidate) {
          return candidate.target === target;
        });
        const matched = pair && matchedAmountIds.includes(pair.amountId);

        return (
          '<button class="' +
          (matched ? "matched" : "") +
          '" type="button" data-gold-quantity-target="' +
          escapeAttribute(target) +
          '"' +
          (matched ? " disabled" : "") +
          '><strong>' +
          escapeHtml(target) +
          "</strong><small>" +
          escapeHtml(pair ? pair.targetPinyin : "") +
          "</small><em>" +
          escapeHtml(pair ? pair.meaning : "") +
          "</em></button>"
        );
      })
      .join("") +
    '</div><p class="gold-quantity-feedback" aria-live="polite">' +
    escapeHtml(
      goldLessonState.quantityFeedback ||
        "Choose a situation, then match the natural small-amount phrase."
    ) +
    "</p></section></div>" +
    (Array.isArray(stage.usageNotes)
      ? '<div class="gold-quantity-notes">' +
        stage.usageNotes
          .map(function (note, index) {
            return (
              '<article><span>' +
              (index + 1) +
              "</span><div><strong>" +
              escapeHtml(note.title) +
              "</strong><p>" +
              escapeHtml(note.body) +
              "</p><small>" +
              escapeHtml(note.example) +
              "</small></div></article>"
            );
          })
          .join("") +
        "</div>"
      : "");
}

function renderGoldTimeMatchStage(stage) {
  const selectedClock = goldLessonState.timeMatchSelectedClock;
  const matchedClocks = goldLessonState.matchedTimeClocks;

  elements.goldLessonContent.innerHTML =
    '<div class="gold-time-match-intro"><div><small>CLOCK PAVILION</small><h3>' +
    escapeHtml(stage.formula) +
    "</h3><p>" +
    escapeHtml(stage.explanation) +
    '</p></div><strong>' +
    matchedClocks.length +
    " / " +
    stage.pairs.length +
    ' matched</strong></div><div class="gold-time-match-board"><section><small>1 · CHOOSE A CLOCK</small><div class="gold-clock-grid">' +
    stage.pairs
      .map(function (pair) {
        const matched = matchedClocks.includes(pair.clock);
        const selected = selectedClock === pair.clock;
        const hourAngle = (pair.hour % 12) * 30 + pair.minute * 0.5;
        const minuteAngle = pair.minute * 6;

        return (
          '<button class="' +
          (matched ? "matched" : selected ? "selected" : "") +
          '" type="button" data-gold-time-clock="' +
          escapeAttribute(pair.clock) +
          '"' +
          (matched ? " disabled" : "") +
          '><span class="gold-clock-face" style="--hour-angle:' +
          hourAngle +
          "deg;--minute-angle:" +
          minuteAngle +
          'deg"><i class="hour-hand"></i><i class="minute-hand"></i><b></b></span><strong>' +
          escapeHtml(pair.clock) +
          "</strong><small>" +
          (matched ? "Matched ✓" : selected ? "Selected" : "Choose") +
          "</small></button>"
        );
      })
      .join("") +
    '</div></section><section><small>2 · MATCH THE CHINESE TIME</small><div class="gold-time-hanzi-grid">' +
    stage.hanziOptions
      .map(function (hanzi) {
        const pair = stage.pairs.find(function (candidate) {
          return candidate.hanzi === hanzi;
        });
        const matched = pair && matchedClocks.includes(pair.clock);

        return (
          '<button class="' +
          (matched ? "matched" : "") +
          '" type="button" data-gold-time-hanzi="' +
          escapeAttribute(hanzi) +
          '"' +
          (matched ? " disabled" : "") +
          '><strong>' +
          escapeHtml(hanzi) +
          '</strong><span aria-hidden="true">🔊</span></button>'
        );
      })
      .join("") +
    "</div></section></div>" +
    (stage.usageNotes && stage.usageNotes.length
      ? '<div class="gold-time-usage-notes">' +
        stage.usageNotes
          .map(function (note) {
            return (
              "<article><strong>" +
              escapeHtml(note.title) +
              "</strong><p>" +
              escapeHtml(note.body) +
              "</p><small>" +
              escapeHtml(note.example) +
              "</small></article>"
            );
          })
          .join("") +
        "</div>"
      : "") +
    (goldLessonState.timeMatchFeedback
      ? '<p class="gold-time-match-feedback">' +
        escapeHtml(goldLessonState.timeMatchFeedback) +
        "</p>"
      : '<p class="gold-stage-status">Choose a clock, then match the Chinese time.</p>');
}

function renderGoldWeatherTimelineStage(stage) {
  const selectedDay = goldLessonState.weatherSelectedDay;
  const matchedDays = goldLessonState.matchedWeatherDays;

  elements.goldLessonContent.innerHTML =
    '<div class="gold-weather-intro"><div><small>WEATHER TIMELINE</small><h3>' +
    escapeHtml(stage.formula) +
    "</h3><p>" +
    escapeHtml(stage.explanation) +
    '</p></div><strong>' +
    matchedDays.length +
    " / " +
    stage.pairs.length +
    ' forecasts placed</strong></div><section class="gold-weather-timeline" aria-label="Three-day weather timeline"><small>1 · CHOOSE A DAY</small><div class="gold-weather-days">' +
    stage.pairs
      .map(function (pair, index) {
        const matched = matchedDays.includes(pair.dayId);
        const selected = selectedDay === pair.dayId;

        return (
          '<button class="' +
          (matched ? "matched" : selected ? "selected" : "") +
          '" type="button" data-gold-weather-day="' +
          escapeAttribute(pair.dayId) +
          '"' +
          (matched ? " disabled" : "") +
          '><span class="gold-weather-orb"><b>' +
          escapeHtml(pair.icon) +
          '</b></span><small>DAY ' +
          (index + 1) +
          "</small><strong>" +
          escapeHtml(pair.dayHanzi) +
          "</strong><em>" +
          escapeHtml(pair.dayPinyin) +
          "</em><span>" +
          (matched ? "Forecast placed ✓" : selected ? "Selected" : pair.dayMeaning) +
          "</span></button>"
        );
      })
      .join("") +
    '</div></section><section class="gold-weather-phrases"><small>2 · PLACE THE FORECAST</small><div>' +
    stage.phraseOptions
      .map(function (phrase) {
        const pair = stage.pairs.find(function (candidate) {
          return candidate.phrase === phrase;
        });
        const matched = pair && matchedDays.includes(pair.dayId);

        return (
          '<button class="' +
          (matched ? "matched" : "") +
          '" type="button" data-gold-weather-phrase="' +
          escapeAttribute(phrase) +
          '"' +
          (matched ? " disabled" : "") +
          '><span aria-hidden="true">' +
          escapeHtml(pair ? pair.icon : "天") +
          "</span><div><strong>" +
          escapeHtml(phrase) +
          "</strong><em>" +
          escapeHtml(pair ? pair.phrasePinyin : "") +
          "</em><small>" +
          escapeHtml(pair ? pair.meaning : "") +
          "</small></div><b aria-hidden=\"true\">→</b></button>"
        );
      })
      .join("") +
    '</div></section><div class="gold-weather-order" aria-label="Chinese weather sentence order"><span><small>1</small><strong>时间</strong><em>time</em></span><b>→</b><span><small>2</small><strong>天气</strong><em>weather</em></span></div>' +
    (goldLessonState.weatherMatchFeedback
      ? '<p class="gold-weather-feedback">' +
        escapeHtml(goldLessonState.weatherMatchFeedback) +
        "</p>"
      : '<p class="gold-stage-status">Choose a day, then place the forecast that begins with it.</p>');
}

function renderGoldTeaHouseMenuStage(stage) {
  const selectedVerb = goldLessonState.menuSelectedVerb;
  const matchedItemIds = goldLessonState.matchedMenuItemIds;

  elements.goldLessonContent.innerHTML =
    '<div class="gold-menu-intro"><div><small>JADE TEA HOUSE</small><h3>' +
    escapeHtml(stage.formula) +
    "</h3><p>" +
    escapeHtml(stage.explanation) +
    '</p></div><strong>' +
    matchedItemIds.length +
    " / " +
    stage.pairs.length +
    ' items served</strong></div><div class="gold-menu-worktop"><section class="gold-menu-actions"><small>1 · CHOOSE THE ACTION</small><div>' +
    stage.verbs
      .map(function (verb) {
        const selected = selectedVerb === verb.id;

        return (
          '<button class="' +
          (selected ? "selected" : "") +
          '" type="button" data-gold-menu-verb="' +
          escapeAttribute(verb.id) +
          '"><span>' +
          escapeHtml(verb.seal) +
          "</span><div><strong>" +
          escapeHtml(verb.hanzi) +
          "</strong><em>" +
          escapeHtml(verb.pinyin) +
          "</em><small>" +
          escapeHtml(verb.meaning) +
          "</small></div></button>"
        );
      })
      .join("") +
    '</div></section><section class="gold-menu-board"><small>2 · CHOOSE A MENU ITEM</small><div class="gold-menu-grid">' +
    stage.pairs
      .map(function (pair) {
        const matched = matchedItemIds.includes(pair.itemId);
        const verb = stage.verbs.find(function (candidate) {
          return candidate.id === pair.verbId;
        });

        return (
          '<button class="' +
          (matched ? "matched" : "") +
          '" type="button" data-gold-menu-item="' +
          escapeAttribute(pair.itemId) +
          '"' +
          (matched ? " disabled" : "") +
          '><span>' +
          escapeHtml(pair.icon) +
          "</span><strong>" +
          escapeHtml(pair.hanzi) +
          "</strong><em>" +
          escapeHtml(pair.pinyin) +
          "</em><small>" +
          (matched && verb
            ? escapeHtml(verb.hanzi + " " + pair.hanzi + " ✓")
            : escapeHtml(pair.meaning)) +
          "</small></button>"
        );
      })
      .join("") +
    '</div></section></div><div class="gold-menu-ticket"><div><small>YOUR TABLE</small><strong>' +
    (matchedItemIds.length
      ? matchedItemIds.length + " menu items understood"
      : "Choose 吃 or 喝 to begin") +
    '</strong></div><div class="gold-menu-ticket-items">' +
    (matchedItemIds.length
      ? stage.pairs
          .filter(function (pair) {
            return matchedItemIds.includes(pair.itemId);
          })
          .map(function (pair) {
            const verb = stage.verbs.find(function (candidate) {
              return candidate.id === pair.verbId;
            });

            return (
              "<span>" +
              escapeHtml((verb ? verb.hanzi : "") + pair.hanzi) +
              "</span>"
            );
          })
          .join("")
      : '<span class="empty">The order slip is waiting.</span>') +
    "</div></div>" +
    (goldLessonState.menuMatchFeedback
      ? '<p class="gold-menu-feedback">' +
        escapeHtml(goldLessonState.menuMatchFeedback) +
        "</p>"
      : '<p class="gold-stage-status">Choose 吃 or 喝, then serve a matching menu item.</p>');
}

function renderGoldTravelRouteStage(stage) {
  const selectedRouteId = goldLessonState.routeSelectedId;
  const matchedRouteIds = goldLessonState.matchedRouteIds;

  elements.goldLessonContent.innerHTML =
    '<div class="gold-route-intro"><div><small>JADE ROUTE MAP</small><h3>' +
    escapeHtml(stage.formula) +
    "</h3><p>" +
    escapeHtml(stage.explanation) +
    '</p></div><strong>' +
    matchedRouteIds.length +
    " / " +
    stage.pairs.length +
    ' routes discovered</strong></div><section class="gold-route-map"><small>1 · CHOOSE A JOURNEY PURPOSE</small><div class="gold-route-missions">' +
    stage.pairs
      .map(function (pair, index) {
        const matched = matchedRouteIds.includes(pair.routeId);
        const selected = selectedRouteId === pair.routeId;

        return (
          '<button class="' +
          (matched ? "matched" : selected ? "selected" : "") +
          '" type="button" data-gold-route-clue="' +
          escapeAttribute(pair.routeId) +
          '"' +
          (matched ? " disabled" : "") +
          '><span>' +
          escapeHtml(pair.seal) +
          "</span><div><small>" +
          escapeHtml(pair.kind) +
          " · STOP " +
          (index + 1) +
          "</small><strong>" +
          escapeHtml(pair.clueTitle) +
          "</strong><p>" +
          escapeHtml(pair.clueText) +
          "</p></div><b>" +
          (matched ? "✓" : selected ? "●" : "→") +
          "</b></button>"
        );
      })
      .join("") +
    '</div></section><section class="gold-route-targets"><small>2 · FIND THE CHINESE STOP</small><div>' +
    stage.targetOptions
      .map(function (target) {
        const pair = stage.pairs.find(function (candidate) {
          return candidate.target === target;
        });
        const matched = pair && matchedRouteIds.includes(pair.routeId);

        return (
          '<button class="' +
          (matched ? "matched" : "") +
          '" type="button" data-gold-route-target="' +
          escapeAttribute(target) +
          '"' +
          (matched ? " disabled" : "") +
          '><span>' +
          escapeHtml(pair ? pair.seal : "路") +
          "</span><strong>" +
          escapeHtml(target) +
          "</strong><em>" +
          escapeHtml(pair ? pair.targetPinyin : "") +
          "</em><small>" +
          (matched ? "Route found ✓" : escapeHtml(pair ? pair.meaning : "")) +
          "</small></button>"
        );
      })
      .join("") +
    '</div></section><div class="gold-route-legend"><span><i class="place"></i><strong>Places</strong><small>answer where</small></span><b>+</b><span><i class="transport"></i><strong>Transport</strong><small>answers how</small></span></div>' +
    (goldLessonState.routeMatchFeedback
      ? '<p class="gold-route-feedback">' +
        escapeHtml(goldLessonState.routeMatchFeedback) +
        "</p>"
      : '<p class="gold-stage-status">Choose a purpose, then find its Chinese place or transport.</p>');
}

function renderGoldBuildStage(stage) {
  const exercise =
    stage.exercises[goldLessonState.buildExerciseIndex] ||
    stage.exercises[0];
  const selectedIndexes = goldLessonState.buildSelection;
  const selectedTokens = selectedIndexes.map(function (index) {
    return exercise.tokens[index];
  });
  const completed = goldLessonState.completedBuildIds.includes(exercise.id);

  elements.goldLessonContent.innerHTML =
    '<div class="gold-build-heading"><span>' +
    (goldLessonState.buildExerciseIndex + 1) +
    " / " +
    stage.exercises.length +
    "</span><div><small>BUILD THIS MEANING</small><h3>" +
    escapeHtml(exercise.meaning) +
    '</h3></div></div><div class="gold-sentence-workbench"><div class="gold-built-sentence" aria-label="Your sentence">' +
    (selectedTokens.length
      ? selectedTokens
          .map(function (token, index) {
            return (
              '<button type="button" data-gold-built-token="' +
              index +
              '">' +
              escapeHtml(token) +
              "</button>"
            );
          })
          .join("")
      : "<span>" +
        escapeHtml(
          exercise.emptyPrompt ||
            "Tap the pieces below to build the sentence."
        ) +
        "</span>") +
    '</div><div class="gold-token-bank">' +
    exercise.tokens
      .map(function (token, index) {
        return selectedIndexes.includes(index)
          ? ""
          : '<button type="button" data-gold-token="' +
              index +
              '">' +
              escapeHtml(token) +
              "</button>";
      })
      .join("") +
    '</div></div><div class="gold-build-controls"><button class="text-button" type="button" data-gold-reset-build>Reset</button><button class="button primary-button" type="button" data-gold-check-build' +
    (selectedTokens.length ? "" : " disabled") +
    ">" +
    escapeHtml(exercise.checkLabel || "Check sentence") +
    "</button></div>" +
    (goldLessonState.buildFeedback
      ? '<div class="gold-build-feedback ' +
        (completed ? "correct" : "incorrect") +
        '"><strong>' +
        (completed
          ? escapeHtml(exercise.successTitle || "Natural Chinese ✓")
          : "Not quite yet") +
        "</strong><p>" +
        escapeHtml(goldLessonState.buildFeedback) +
        "</p>" +
        (completed &&
        goldLessonState.buildExerciseIndex < stage.exercises.length - 1
          ? '<button class="button secondary-button" type="button" data-gold-next-build>Build the next sentence</button>'
          : "") +
        "</div>"
      : "");
}

function renderGoldDialogueStage(stage) {
  const correct = goldLessonState.dialogueAnswer === stage.answer;
  const lines = correct ? stage.lines : stage.lines.slice(0, 1);
  const roleRounds = Array.isArray(stage.roleRounds)
    ? '<section class="gold-role-rounds"><small>ROLE-SWITCH ROUTE</small><div>' +
      stage.roleRounds
        .map(function (round, index) {
          return (
            '<article><span>' +
            (index + 1) +
            "</span><p><strong>" +
            escapeHtml(round.label) +
            "</strong>" +
            escapeHtml(round.instruction) +
            "</p></article>"
          );
        })
        .join("") +
      "</div></section>"
    : "";

  elements.goldLessonContent.innerHTML =
    '<div class="gold-dialogue-scene"><div class="gold-dialogue-setting"><span aria-hidden="true">' +
    escapeHtml(stage.settingSeal || "门") +
    "</span><div><small>" +
    escapeHtml(stage.settingLabel || "GUIDED ROLEPLAY") +
    "</small><p>" +
    escapeHtml(stage.scenario) +
    "</p></div></div>" +
    lines
      .map(function (line, index) {
        return (
          '<article class="gold-dialogue-line ' +
          (index % 2 ? "learner" : "partner") +
          '"><div><small>' +
          escapeHtml(line.speaker) +
          "</small><strong>" +
          escapeHtml(line.hanzi) +
          "</strong><em>" +
          escapeHtml(line.pinyin) +
          "</em><p>" +
          escapeHtml(line.meaning) +
          '</p></div><button type="button" data-gold-speak="' +
          escapeAttribute(line.hanzi) +
          '" aria-label="Hear dialogue line">🔊</button></article>'
        );
      })
      .join("") +
    "</div>" +
    roleRounds +
    '<div class="gold-dialogue-question"><h3>' +
    escapeHtml(stage.question) +
    '</h3><div class="gold-dialogue-options">' +
    stage.options
      .map(function (option, index) {
        const selected = goldLessonState.dialogueAnswer === option;

        return (
          '<button class="' +
          (selected ? (option === stage.answer ? "correct" : "incorrect") : "") +
          '" type="button" data-gold-dialogue-answer="' +
          escapeAttribute(option) +
          '"><span>' +
          String.fromCharCode(65 + index) +
          "</span><strong>" +
          escapeHtml(option) +
          "</strong></button>"
        );
      })
      .join("") +
    "</div>" +
    (goldLessonState.dialogueAnswer
      ? '<p class="gold-dialogue-feedback ' +
        (correct ? "correct" : "incorrect") +
        '">' +
        escapeHtml(
          correct
            ? stage.explanation
            : stage.retryHint || "Look for the reply that answers the question naturally."
        ) +
        "</p>"
      : "") +
    "</div>";
}

function renderGoldCheckpointStage(stage) {
  const selectedAnswer = goldLessonState.checkpointAnswer;
  const correct = selectedAnswer === stage.answer;

  elements.goldLessonContent.innerHTML =
    '<div class="gold-stage-intro"><span aria-hidden="true">试</span><div><small>ONE LAST RELATIONSHIP CHECK</small><p>' +
    escapeHtml(stage.instruction) +
    "</p></div></div>" +
    '<article class="gold-checkpoint-card"><h3>' +
    escapeHtml(stage.question) +
    '</h3><div class="gold-dialogue-options">' +
    stage.options
      .map(function (option, index) {
        const selected = selectedAnswer === option;

        return (
          '<button class="' +
          (selected ? (option === stage.answer ? "correct" : "incorrect") : "") +
          '" type="button" data-gold-checkpoint-answer="' +
          escapeAttribute(option) +
          '"><span>' +
          String.fromCharCode(65 + index) +
          "</span>" +
          escapeHtml(option) +
          "</button>"
        );
      })
      .join("") +
    "</div>" +
    (selectedAnswer
      ? '<div class="gold-checkpoint-feedback ' +
        (correct ? "correct" : "incorrect") +
        '"><strong>' +
        (correct ? "Relationship understood" : "Compare the two relationships") +
        "</strong><p>" +
        escapeHtml(correct ? stage.explanation : stage.contrast || stage.explanation) +
        "</p></div>"
      : "") +
    "</article>";
}

function renderGoldProduceStage(stage) {
  const productionReady = isGoldProductionReady();
  const unitVocabularyProgress = getGoldUnitVocabularyProgress(stage);
  const productionAnalysis = getGoldProductionAnalysis(stage);
  const profileName = sanitizeDisplayName(personalization.displayName || "");
  const profileNameAction =
    activeUnit.id === "unit-01" && profileName !== "Scholar"
      ? '<button class="gold-use-profile-name" type="button" data-gold-use-profile-name="' +
        escapeAttribute(profileName) +
        '">Use my profile name: ' +
        escapeHtml(profileName) +
        "</button>"
      : "";
  const personChoiceAction =
    activeUnit.id === "unit-02" && Array.isArray(stage.personChoices)
      ? '<section class="gold-person-choice"><small>CHOOSE SOMEONE FROM YOUR WORLD</small><div>' +
        stage.personChoices
          .map(function (choice) {
            return (
              '<button type="button" data-gold-use-person-sentence="' +
              escapeAttribute(choice.sentence) +
              '"><span>' +
              escapeHtml(choice.seal) +
              "</span><div><strong>" +
              escapeHtml(choice.label) +
              "</strong><small>" +
              escapeHtml(choice.sentence) +
              "</small></div></button>"
            );
          })
          .join("") +
        "</div><p>Choose a useful starting point, then edit the sentence if the person in your life is different.</p></section>"
      : "";
  const quantityChoiceAction =
    activeUnit.id === "unit-03" && Array.isArray(stage.quantityChoices)
      ? '<section class="gold-quantity-choice"><small>CHOOSE A REAL-LIFE STARTING POINT</small><div>' +
        stage.quantityChoices
          .map(function (choice) {
            return (
              '<button type="button" data-gold-use-quantity-sentence="' +
              escapeAttribute(choice.sentence) +
              '"><span>' +
              escapeHtml(choice.seal) +
              "</span><div><strong>" +
              escapeHtml(choice.label) +
              "</strong><small>" +
              escapeHtml(choice.sentence) +
              "</small></div></button>"
            );
          })
          .join("") +
        "</div><p>Choose one model, then change the number or thing so the two sentences become yours.</p></section>"
      : "";
  const scheduleChoiceAction =
    activeUnit.id === "unit-04" && Array.isArray(stage.scheduleChoices)
      ? '<section class="gold-schedule-choice"><small>CHOOSE A MOMENT FOR YOUR CALENDAR</small><div>' +
        stage.scheduleChoices
          .map(function (choice) {
            return (
              '<button type="button" data-gold-use-schedule-sentence="' +
              escapeAttribute(choice.sentence) +
              '"><span>' +
              escapeHtml(choice.seal) +
              "</span><div><strong>" +
              escapeHtml(choice.label) +
              "</strong><small>" +
              escapeHtml(choice.sentence) +
              "</small></div></button>"
            );
          })
          .join("") +
        "</div><p>Choose one date and time, then edit the numbers so it becomes a schedule you can actually say.</p></section>"
      : "";
  const unitContext =
    stage.unitContext && typeof stage.unitContext === "object"
      ? '<section class="gold-unit-context"><small>APPLY IT TO THIS UNIT</small><strong>' +
        escapeHtml(stage.unitContext.title || activeUnit.title) +
        "</strong><p>" +
        escapeHtml(stage.unitContext.description || activeUnit.description) +
        "</p></section>"
      : "";
  const pronunciationResult =
    goldLessonState.pronunciationStatus === "complete"
      ? '<p class="gold-pronunciation-result ' +
        (goldLessonState.pronunciationSimilarity >= 80 ? "matched" : "") +
        '"><strong>Browser heard: ' +
        escapeHtml(goldLessonState.pronunciationHeard || "No transcript") +
        "</strong><span>Transcript match " +
        goldLessonState.pronunciationSimilarity +
        "% · this does not score tones.</span></p>"
      : goldLessonState.pronunciationStatus === "listening"
        ? '<p class="gold-pronunciation-result"><strong>Listening…</strong><span>Read the model sentence aloud.</span></p>'
        : goldLessonState.pronunciationStatus
          ? '<p class="gold-pronunciation-result"><strong>' +
            escapeHtml(goldLessonState.pronunciationStatus) +
            "</strong></p>"
          : "";
  const unitVocabularyMarkup = unitVocabularyProgress.words.length
    ? '<section class="gold-unit-vocabulary"><div><small>UNIT VOCABULARY CHALLENGE</small><strong>Use ' +
      unitVocabularyProgress.minimum +
      " different words from this unit</strong><span>" +
      unitVocabularyProgress.matched.length +
      " detected · " +
      unitVocabularyProgress.minimum +
      ' required</span></div><div class="gold-unit-vocabulary-chips">' +
      unitVocabularyProgress.words
        .map(function (word) {
          const matched = unitVocabularyProgress.matched.some(function (
            candidate
          ) {
            return candidate.id === word.id;
          });

          return (
            '<span class="' +
            (matched ? "matched" : "") +
            '" data-unit-word-id="' +
            escapeAttribute(word.id) +
            '" title="' +
            escapeAttribute(word.meaning) +
            '"><b>' +
            escapeHtml(word.hanzi) +
            "</b><small>" +
            escapeHtml(word.pinyin) +
            "</small></span>"
          );
        })
        .join("") +
      "</div></section>"
    : "";

  elements.goldLessonContent.innerHTML =
    '<div class="gold-production-layout"><article class="gold-production-frame"><small>YOUR SPEAKING FRAME</small><strong>' +
    escapeHtml(stage.frame) +
    '</strong><button type="button" data-gold-speak="' +
    escapeAttribute(stage.model) +
    '">🔊 Hear a model</button><button class="gold-pronunciation-button" type="button" data-gold-pronunciation="' +
    escapeAttribute(stage.model) +
    '">🎙 Quick transcript check</button>' +
    pronunciationResult +
    '<small class="gold-pronunciation-note">Hear the model to open Speaking Studio for Azure accuracy, fluency, completeness, word, and phoneme feedback. Quick transcript check remains a browser-only fallback. Azure does not return a separate Mandarin tone score.</small></article><div class="gold-production-work">' +
    unitContext +
    '<label for="gold-production-input">' +
    escapeHtml(stage.inputLabel || "Write your answer") +
    '</label><textarea id="gold-production-input" data-gold-production-input rows="4" maxlength="240" placeholder="' +
    escapeAttribute(stage.placeholder || stage.frame) +
    '">' +
    escapeHtml(goldLessonState.productionText) +
    "</textarea>" +
    profileNameAction +
    personChoiceAction +
    quantityChoiceAction +
    scheduleChoiceAction +
    unitVocabularyMarkup +
    renderGoldProductionFeedback(productionAnalysis) +
    renderGoldTutorPanel(stage) +
    '<div class="gold-production-checklist">' +
    stage.checklist
      .map(function (item, index) {
        return (
          '<label><input type="checkbox" data-gold-production-check="' +
          index +
          '"' +
          (goldLessonState.productionChecks[index] ? " checked" : "") +
          "><span>" +
          escapeHtml(item) +
          "</span></label>"
        );
      })
      .join("") +
    "</div></div></div>" +
    (productionReady
      ? '<p class="gold-production-ready">' +
        escapeHtml(
          stage.readyMessage ||
            "Your response is ready. The adaptive checkpoint will now test what should stay in memory."
        ) +
        "</p>"
      : '<p class="gold-stage-status">' +
        escapeHtml(
          stage.readinessHint ||
            "Complete your response, use the required unit words, and finish both speaking checks."
        ) +
        "</p>");
}

function getGoldProductionAnalysis(stage) {
  if (window.CfzLanguageTools) {
    return window.CfzLanguageTools.analyzeProduction(
      goldLessonState ? goldLessonState.productionText : "",
      stage,
      allWords
    );
  }

  return {
    matchedWords: [],
    checks: [],
    ready: false,
    limitation:
      "The offline language checker could not load. Refresh the page and try again."
  };
}

function renderGoldProductionFeedback(analysis) {
  const passedCount = analysis.checks.filter(function (check) {
    return check.passed;
  }).length;

  return (
    '<section class="gold-production-analysis" aria-live="polite"><div><small>OFFLINE STRUCTURE CHECK</small><strong>' +
    passedCount +
    "/" +
    analysis.checks.length +
    ' requirements ready</strong></div><ul>' +
    analysis.checks
      .map(function (check) {
        return (
          '<li class="' +
          (check.passed ? "passed" : "missing") +
          '"><span aria-hidden="true">' +
          (check.passed ? "✓" : "○") +
          "</span><div><strong>" +
          escapeHtml(check.label) +
          "</strong><small>" +
          escapeHtml(check.detail) +
          "</small></div></li>"
        );
      })
      .join("") +
    '</ul><p class="gold-production-limit">' +
    escapeHtml(analysis.limitation) +
    "</p></section>"
  );
}

function renderGoldTutorPanel(stage) {
  const productionText = goldLessonState
    ? goldLessonState.productionText.trim()
    : "";
  const feedback = goldLessonState ? goldLessonState.tutorFeedback : null;
  const status = goldLessonState ? goldLessonState.tutorStatus : "";
  const canRequest = tutorCapability.enabled && productionText.length >= 2;
  const providerLabel =
    tutorCapability.provider === "ollama"
      ? "LOCAL OLLAMA"
      : tutorCapability.provider === "qwen"
        ? "QWEN CLOUD"
        : "OPTIONAL AI";

  let body = "";

  if (!tutorCapability.enabled) {
    body =
      '<div class="gold-ai-tutor-empty"><p>' +
      escapeHtml(tutorCapability.message) +
      '</p><button type="button" disabled>AI tutor not configured</button><small>The offline structure check above remains fully available and does not need an AI model.</small></div>';
  } else if (status === "loading") {
    body =
      '<div class="gold-ai-tutor-empty loading"><p>Lóng is checking grammar, word choice, naturalness, and the best next retry for your learning preferences.</p><button type="button" disabled><span class="gold-ai-spinner" aria-hidden="true"></span>Checking your Chinese…</button><small>Keep this lesson open while the configured tutor responds.</small></div>';
  } else if (status === "complete" && feedback) {
    body = renderGoldTutorResult(feedback);
  } else {
    body =
      '<div class="gold-ai-tutor-empty">' +
      (status === "error"
        ? '<p class="gold-ai-tutor-error">' +
          escapeHtml(
            goldLessonState.tutorError ||
              "The tutor could not complete this request."
          ) +
          "</p>"
        : '<p>Ask for a second opinion on whether your Chinese sounds natural, with a correction and one focused retry.</p>') +
      '<button type="button" data-gold-tutor' +
      (canRequest ? "" : " disabled") +
      ">" +
      (status === "error" ? "Try AI feedback again" : "Check with AI tutor") +
      '</button><small>' +
      escapeHtml(tutorCapability.privacyMessage) +
      " It is not saved to lesson history.</small></div>";
  }

  return (
    '<section class="gold-ai-tutor ' +
    (tutorCapability.enabled ? "available" : "offline") +
    '" aria-live="polite"><header><div><small>' +
    providerLabel +
    "</small><strong>Natural Chinese coach</strong></div><span>" +
    escapeHtml(tutorCapability.enabled ? tutorCapability.model || "Ready" : "Off") +
    "</span></header>" +
    body +
    "</section>"
  );
}

function renderGoldTutorResult(feedback) {
  const verdictLabels = {
    natural: "Sounds natural",
    understandable: "Understandable",
    needs_revision: "Needs a revision"
  };
  const categoryLabels = {
    word_choice: "Word choice",
    word_order: "Word order",
    grammar: "Grammar",
    missing_word: "Missing word",
    punctuation: "Punctuation",
    naturalness: "Naturalness",
    register: "Register"
  };
  const strengths = Array.isArray(feedback.strengths)
    ? feedback.strengths
    : [];
  const issues = Array.isArray(feedback.issues) ? feedback.issues : [];
  const practice = feedback.practice || {};

  return (
    '<div class="gold-ai-tutor-result"><div class="gold-ai-verdict ' +
    escapeAttribute(feedback.verdict || "needs_revision") +
    '"><span>' +
    escapeHtml(verdictLabels[feedback.verdict] || "Tutor feedback") +
    "</span><small>" +
    escapeHtml((feedback.confidence || "low") + " confidence") +
    "</small></div><p class=\"gold-ai-summary\">" +
    escapeHtml(feedback.summary || "Review the suggestion below.") +
    '</p><div class="gold-ai-sentence-grid"><article><small>CORRECTED</small><strong lang="zh-Hans">' +
    escapeHtml(feedback.corrected || feedback.original || "") +
    "</strong></article><article><small>NATURAL ALTERNATIVE</small><strong lang=\"zh-Hans\">" +
    escapeHtml(feedback.naturalAlternative || feedback.corrected || "") +
    "</strong></article></div>" +
    (feedback.translation
      ? '<p class="gold-ai-translation"><small>MEANING</small>' +
        escapeHtml(feedback.translation) +
        "</p>"
      : "") +
    (strengths.length
      ? '<div class="gold-ai-strengths"><small>WHAT WORKED</small><ul>' +
        strengths
          .map(function (strength) {
            return "<li>" + escapeHtml(strength) + "</li>";
          })
          .join("") +
        "</ul></div>"
      : "") +
    (issues.length
      ? '<div class="gold-ai-issues"><small>WHAT TO REPAIR</small>' +
        issues
          .map(function (issue) {
            return (
              '<article><span>' +
              escapeHtml(categoryLabels[issue.category] || "Grammar") +
              "</span><strong>" +
              escapeHtml(issue.correction || issue.originalFragment || "") +
              "</strong><p>" +
              escapeHtml(issue.explanation || "") +
              "</p></article>"
            );
          })
          .join("") +
        "</div>"
      : "") +
    (practice.prompt
      ? '<details class="gold-ai-practice"><summary>Try one focused follow-up</summary><p>' +
        escapeHtml(practice.prompt) +
        "</p>" +
        (practice.hint
          ? '<p class="gold-ai-practice-hint"><small>HINT</small>' +
            escapeHtml(practice.hint) +
            "</p>"
          : "") +
        (practice.successCriteria
          ? '<p class="gold-ai-practice-goal"><small>SUCCESS LOOKS LIKE</small>' +
            escapeHtml(practice.successCriteria) +
            "</p>"
          : "") +
        (practice.answer
          ? '<div><small>MODEL ANSWER</small><strong lang="zh-Hans">' +
            escapeHtml(practice.answer) +
            "</strong></div>"
          : "") +
        "</details>"
      : "") +
    '<button class="gold-ai-again" type="button" data-gold-tutor>Check this sentence again</button><small class="gold-ai-advisory">AI feedback can be wrong. Use it as coaching, not as an official HSK score.</small></div>'
  );
}

function updateGoldTutorPanel(stage) {
  const container = elements.goldLessonContent.querySelector(".gold-ai-tutor");

  if (!container) {
    return;
  }

  const temporary = document.createElement("div");
  temporary.innerHTML = renderGoldTutorPanel(stage);
  container.replaceWith(temporary.firstElementChild);
}

function updateGoldProductionFeedback(stage) {
  const container = elements.goldLessonContent.querySelector(
    ".gold-production-analysis"
  );

  if (!container) {
    return;
  }

  const temporary = document.createElement("div");
  temporary.innerHTML = renderGoldProductionFeedback(
    getGoldProductionAnalysis(stage)
  );
  container.replaceWith(temporary.firstElementChild);
}

function getGoldUnitVocabularyProgress(stage) {
  const words =
    stage && Array.isArray(stage.unitVocabulary)
      ? stage.unitVocabulary.filter(function (word) {
          return word && typeof word.hanzi === "string" && word.hanzi.trim();
        })
      : [];
  const minimum =
    stage && Number.isInteger(stage.unitWordMinimum)
      ? Math.max(0, Math.min(stage.unitWordMinimum, words.length))
      : 0;
  const matched = window.CfzLanguageTools
    ? window.CfzLanguageTools.getMatchedTargets(
        goldLessonState ? goldLessonState.productionText : "",
        words,
        allWords
      )
    : [];

  return { words, minimum, matched };
}

function updateGoldUnitVocabularyFeedback(stage) {
  const challenge = elements.goldLessonContent.querySelector(
    ".gold-unit-vocabulary"
  );

  if (!challenge) {
    return;
  }

  const progress = getGoldUnitVocabularyProgress(stage);
  const count = challenge.querySelector(
    ".gold-unit-vocabulary > div:first-child > span"
  );
  const matchedIds = new Set(
    progress.matched.map(function (word) {
      return word.id;
    })
  );

  if (count) {
    count.textContent =
      progress.matched.length +
      " detected · " +
      progress.minimum +
      " required";
  }

  challenge
    .querySelectorAll("[data-unit-word-id]")
    .forEach(function (wordChip) {
      wordChip.classList.toggle(
        "matched",
        matchedIds.has(wordChip.dataset.unitWordId)
      );
    });
}

function isGoldProductionReady() {
  if (!goldLessonState) {
    return false;
  }

  const analysis = getGoldProductionAnalysis(activeUnit?.lesson?.produce);

  return analysis.ready && goldLessonState.productionChecks.every(Boolean);
}

function canAdvanceGoldLessonStage() {
  if (!goldLessonState || !activeUnit?.lesson) {
    return false;
  }

  const stageId = getGoldLessonStageId();
  const stage = activeUnit.lesson[stageId];

  if (stageId === "listen") {
    return stage.phrases.every(function (phrase) {
      return goldLessonState.listenedIds.includes(phrase.id);
    });
  }

  if (stageId === "words") {
    return activeUnit.words.every(function (word) {
      return goldLessonState.learnedWordIds.includes(word.id);
    });
  }

  if (stageId === "pattern") {
    if (stage.activityType === "people-map") {
      return stage.pairs.every(function (pair) {
        return goldLessonState.matchedPeopleIds.includes(pair.personId);
      });
    }

    if (stage.activityType === "number-match") {
      return stage.pairs.every(function (pair) {
        return goldLessonState.matchedNumberDigits.includes(pair.digit);
      });
    }

    if (stage.activityType === "quantity-forge") {
      return (
        stage.pairs.every(function (pair) {
          return goldLessonState.matchedNumberDigits.includes(pair.digit);
        }) &&
        stage.amountPairs.every(function (pair) {
          return goldLessonState.matchedQuantityIds.includes(pair.amountId);
        })
      );
    }

    if (stage.activityType === "time-match") {
      return stage.pairs.every(function (pair) {
        return goldLessonState.matchedTimeClocks.includes(pair.clock);
      });
    }

    if (stage.activityType === "weather-timeline") {
      return stage.pairs.every(function (pair) {
        return goldLessonState.matchedWeatherDays.includes(pair.dayId);
      });
    }

    if (stage.activityType === "tea-house-menu") {
      return stage.pairs.every(function (pair) {
        return goldLessonState.matchedMenuItemIds.includes(pair.itemId);
      });
    }

    if (stage.activityType === "travel-route-map") {
      return stage.pairs.every(function (pair) {
        return goldLessonState.matchedRouteIds.includes(pair.routeId);
      });
    }

    return goldLessonState.patternConfirmed;
  }

  if (stageId === "build") {
    return stage.exercises.every(function (exercise) {
      return goldLessonState.completedBuildIds.includes(exercise.id);
    });
  }

  if (stageId === "dialogue") {
    return goldLessonState.dialogueAnswer === stage.answer;
  }

  if (stageId === "checkpoint") {
    return goldLessonState.checkpointAnswer === stage.answer;
  }

  return isGoldProductionReady();
}

function renderGoldLessonActions() {
  if (!goldLessonState || !activeUnit?.lesson) {
    return;
  }

  const lastIndex = activeUnit.lesson.stageOrder.length - 1;
  const lastStage = goldLessonState.stageIndex === lastIndex;

  elements.goldLessonBackButton.classList.toggle(
    "hidden",
    goldLessonState.showResult
  );

  if (goldLessonState.showResult) {
    elements.goldLessonNextButton.disabled = false;
    const sessionStep = getConnectedSessionCurrentStep();
    elements.goldLessonNextButton.textContent = "Start vocabulary quiz →";
    return;
  }

  elements.goldLessonBackButton.disabled = goldLessonState.stageIndex === 0;
  elements.goldLessonNextButton.disabled = !canAdvanceGoldLessonStage();
  elements.goldLessonNextButton.textContent = lastStage
    ? activeUnit.lesson.stageOrder[lastIndex] === "checkpoint"
      ? "Finish lesson →"
      : "Start vocabulary quiz →"
    : "Next: " +
      GOLD_LESSON_STAGE_META[
        activeUnit.lesson.stageOrder[goldLessonState.stageIndex + 1]
      ].label;
}

function handleGoldLessonClick(event) {
  if (!goldLessonState || !activeUnit?.lesson) {
    return;
  }

  const listenButton = event.target.closest("[data-gold-listen-id]");
  const wordButton = event.target.closest("[data-gold-word-id]");
  const speakButton = event.target.closest("[data-gold-speak]");
  const pronunciationButton = event.target.closest(
    "[data-gold-pronunciation]"
  );
  const tutorButton = event.target.closest("[data-gold-tutor]");
  const tokenButton = event.target.closest("[data-gold-token]");
  const builtTokenButton = event.target.closest("[data-gold-built-token]");
  const dialogueButton = event.target.closest("[data-gold-dialogue-answer]");
  const checkpointButton = event.target.closest(
    "[data-gold-checkpoint-answer]"
  );
  const resultAction = event.target.closest("[data-gold-result-action]");
  const profileNameButton = event.target.closest("[data-gold-use-profile-name]");
  const personSentenceButton = event.target.closest(
    "[data-gold-use-person-sentence]"
  );
  const quantitySentenceButton = event.target.closest(
    "[data-gold-use-quantity-sentence]"
  );
  const scheduleSentenceButton = event.target.closest(
    "[data-gold-use-schedule-sentence]"
  );
  const personClueButton = event.target.closest("[data-gold-person-clue]");
  const personTargetButton = event.target.closest("[data-gold-person-target]");
  const numberDigitButton = event.target.closest("[data-gold-number-digit]");
  const numberHanziButton = event.target.closest("[data-gold-number-hanzi]");
  const quantityClueButton = event.target.closest("[data-gold-quantity-clue]");
  const quantityTargetButton = event.target.closest("[data-gold-quantity-target]");
  const timeClockButton = event.target.closest("[data-gold-time-clock]");
  const timeHanziButton = event.target.closest("[data-gold-time-hanzi]");
  const weatherDayButton = event.target.closest("[data-gold-weather-day]");
  const weatherPhraseButton = event.target.closest(
    "[data-gold-weather-phrase]"
  );
  const menuVerbButton = event.target.closest("[data-gold-menu-verb]");
  const menuItemButton = event.target.closest("[data-gold-menu-item]");
  const routeClueButton = event.target.closest("[data-gold-route-clue]");
  const routeTargetButton = event.target.closest("[data-gold-route-target]");

  if (tutorButton) {
    requestGoldTutorFeedback();
    return;
  }

  if (resultAction) {
    retryGoldLessonWeakSteps();
    return;
  }

  if (profileNameButton) {
    goldLessonState.productionText =
      "我叫" + profileNameButton.dataset.goldUseProfileName + "。很高兴认识你。";
    goldLessonState.tutorStatus = "";
    goldLessonState.tutorFeedback = null;
    goldLessonState.tutorError = "";
    goldLessonState.tutorSourceText = "";
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (personSentenceButton) {
    goldLessonState.productionText =
      personSentenceButton.dataset.goldUsePersonSentence;
    goldLessonState.tutorStatus = "";
    goldLessonState.tutorFeedback = null;
    goldLessonState.tutorError = "";
    goldLessonState.tutorSourceText = "";
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (quantitySentenceButton) {
    goldLessonState.productionText =
      quantitySentenceButton.dataset.goldUseQuantitySentence;
    goldLessonState.tutorStatus = "";
    goldLessonState.tutorFeedback = null;
    goldLessonState.tutorError = "";
    goldLessonState.tutorSourceText = "";
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (scheduleSentenceButton) {
    goldLessonState.productionText =
      scheduleSentenceButton.dataset.goldUseScheduleSentence;
    goldLessonState.tutorStatus = "";
    goldLessonState.tutorFeedback = null;
    goldLessonState.tutorError = "";
    goldLessonState.tutorSourceText = "";
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (personClueButton) {
    const stage = activeUnit.lesson.pattern;
    const selectedPersonId = personClueButton.dataset.goldPersonClue;
    const pair = stage.pairs.find(function (candidate) {
      return candidate.personId === selectedPersonId;
    });

    goldLessonState.peopleSelectedId = selectedPersonId;
    goldLessonState.peopleMapFeedback = pair
      ? "Now choose the natural introduction for “" + pair.clueTitle + ".”"
      : "Now choose the introduction that fits this person.";
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (personTargetButton) {
    const stage = activeUnit.lesson.pattern;
    const selectedPersonId = goldLessonState.peopleSelectedId;
    const selectedTarget = personTargetButton.dataset.goldPersonTarget;

    speakWord(selectedTarget);

    if (!selectedPersonId) {
      goldLessonState.peopleMapFeedback =
        "Choose a person first, then select their natural introduction.";
      saveGoldLessonState();
      renderGoldLesson();
      return;
    }

    const pair = stage.pairs.find(function (candidate) {
      return candidate.personId === selectedPersonId;
    });
    const correct = pair && pair.target === selectedTarget;

    goldLessonState.peopleMapAttempts[selectedPersonId] =
      Number(goldLessonState.peopleMapAttempts[selectedPersonId] || 0) + 1;

    if (!correct) {
      addUnique(goldLessonState.peopleMapMistakeIds, selectedPersonId);
      if (!goldLessonState.peopleMapWrongTargets[selectedPersonId]) {
        goldLessonState.peopleMapWrongTargets[selectedPersonId] = selectedTarget;
      }
    }

    if (correct) {
      addUnique(goldLessonState.matchedPeopleIds, selectedPersonId);
      goldLessonState.peopleSelectedId = null;
      goldLessonState.peopleMapFeedback =
        pair.target + " introduces " + pair.clueTitle.toLowerCase() + " naturally.";
    } else {
      goldLessonState.peopleMapFeedback =
        "That sentence introduces someone else. Keep “" +
        (pair ? pair.clueTitle : "the selected person") +
        "” selected and try again.";
    }

    if (window.CFZLearningModel) {
      window.CFZLearningModel.recordEvent({
        skill: "grammar",
        level: selectedLevel,
        source: "gold-lesson",
        itemId: activeUnit.id + "-people-" + selectedPersonId,
        correct: Boolean(correct)
      });
    }
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (listenButton) {
    const phraseId = listenButton.dataset.goldListenId;
    const firstListen = !goldLessonState.listenedIds.includes(phraseId);
    addUnique(goldLessonState.listenedIds, phraseId);
    speakWord(listenButton.dataset.goldSpeak);
    if (firstListen && window.CFZLearningModel) {
      window.CFZLearningModel.recordEvent({
        skill: "listening",
        level: selectedLevel,
        source: "gold-lesson",
        itemId: phraseId,
        correct: true
      });
    }
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (wordButton) {
    const word = activeUnit.words.find(function (candidate) {
      return candidate.id === wordButton.dataset.goldWordId;
    });

    if (!word) {
      return;
    }

    const previousSeenCount = progress.seenWords.length;
    activeGoldWordContextId =
      activeGoldWordContextId === word.id ? "" : word.id;
    addUnique(goldLessonState.learnedWordIds, word.id);
    addUnique(progress.seenWords, word.id);
    if (!progress.wordMastery[word.id]) {
      progress.wordMastery[word.id] = createWordMasteryRecord();
    }
    trackDailyActivity("words", progress.seenWords.length - previousSeenCount);
    speakWord(word.hanzi);
    saveGoldLessonState();
    updateMarkUnitButton();
    renderGoldLesson();
    return;
  }

  if (numberDigitButton) {
    goldLessonState.numberMatchSelectedDigit =
      numberDigitButton.dataset.goldNumberDigit;
    goldLessonState.numberMatchFeedback =
      "Now choose the Chinese character for " +
      goldLessonState.numberMatchSelectedDigit +
      ".";
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (numberHanziButton) {
    const stage = activeUnit.lesson.pattern;
    const selectedDigit = goldLessonState.numberMatchSelectedDigit;
    const selectedHanzi = numberHanziButton.dataset.goldNumberHanzi;

    speakWord(selectedHanzi);

    if (!selectedDigit) {
      goldLessonState.numberMatchFeedback =
        "Choose a digit first, then match its Chinese character.";
      saveGoldLessonState();
      renderGoldLesson();
      return;
    }

    const pair = stage.pairs.find(function (candidate) {
      return candidate.digit === selectedDigit;
    });
    const correct = pair && pair.hanzi === selectedHanzi;

    goldLessonState.numberMatchAttempts[selectedDigit] =
      Number(goldLessonState.numberMatchAttempts[selectedDigit] || 0) + 1;

    if (!correct) {
      addUnique(goldLessonState.numberMatchMistakeDigits, selectedDigit);
      if (!goldLessonState.numberMatchWrongHanzi[selectedDigit]) {
        goldLessonState.numberMatchWrongHanzi[selectedDigit] = selectedHanzi;
      }
    }

    if (correct) {
      addUnique(goldLessonState.matchedNumberDigits, selectedDigit);
      goldLessonState.numberMatchSelectedDigit = null;
      goldLessonState.numberMatchFeedback =
        selectedDigit +
        " matches " +
        pair.hanzi +
        " (" +
        pair.pinyin +
        ").";
    } else {
      goldLessonState.numberMatchFeedback =
        selectedHanzi +
        " is a different number. Keep " +
        selectedDigit +
        " selected and try again.";
    }

    if (window.CFZLearningModel) {
      window.CFZLearningModel.recordEvent({
        skill: "hanzi",
        level: selectedLevel,
        source: "gold-lesson",
        itemId: activeUnit.id + "-number-" + selectedDigit,
        correct: Boolean(correct)
      });
    }
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (timeClockButton) {
    goldLessonState.timeMatchSelectedClock =
      timeClockButton.dataset.goldTimeClock;
    goldLessonState.timeMatchFeedback =
      "Now choose how " +
      goldLessonState.timeMatchSelectedClock +
      " is said in Chinese.";
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (timeHanziButton) {
    const stage = activeUnit.lesson.pattern;
    const selectedClock = goldLessonState.timeMatchSelectedClock;
    const selectedHanzi = timeHanziButton.dataset.goldTimeHanzi;

    speakWord(selectedHanzi);

    if (!selectedClock) {
      goldLessonState.timeMatchFeedback =
        "Choose a clock first, then match its Chinese time.";
      saveGoldLessonState();
      renderGoldLesson();
      return;
    }

    const pair = stage.pairs.find(function (candidate) {
      return candidate.clock === selectedClock;
    });
    const correct = pair && pair.hanzi === selectedHanzi;

    goldLessonState.timeMatchAttempts[selectedClock] =
      Number(goldLessonState.timeMatchAttempts[selectedClock] || 0) + 1;

    if (!correct) {
      addUnique(goldLessonState.timeMatchMistakeClocks, selectedClock);
      if (!goldLessonState.timeMatchWrongHanzi[selectedClock]) {
        goldLessonState.timeMatchWrongHanzi[selectedClock] = selectedHanzi;
      }
    }

    if (correct) {
      addUnique(goldLessonState.matchedTimeClocks, selectedClock);
      goldLessonState.timeMatchSelectedClock = null;
      goldLessonState.timeMatchFeedback =
        selectedClock +
        " matches " +
        pair.hanzi +
        " (" +
        pair.pinyin +
        ").";
    } else {
      goldLessonState.timeMatchFeedback =
        selectedHanzi +
        " is a different time. Keep " +
        selectedClock +
        " selected and try again.";
    }

    if (window.CFZLearningModel) {
      window.CFZLearningModel.recordEvent({
        skill: "listening",
        level: selectedLevel,
        source: "gold-lesson",
        itemId: activeUnit.id + "-clock-" + selectedClock,
        correct: Boolean(correct)
      });
    }
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (weatherDayButton) {
    const stage = activeUnit.lesson.pattern;
    const selectedDay = weatherDayButton.dataset.goldWeatherDay;
    const pair = stage.pairs.find(function (candidate) {
      return candidate.dayId === selectedDay;
    });

    goldLessonState.weatherSelectedDay = selectedDay;
    goldLessonState.weatherMatchFeedback =
      "Now choose the forecast that begins with " +
      (pair ? pair.dayHanzi : "that day") +
      ".";
    if (pair) {
      speakWord(pair.dayHanzi);
    }
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (weatherPhraseButton) {
    const stage = activeUnit.lesson.pattern;
    const selectedDay = goldLessonState.weatherSelectedDay;
    const selectedPhrase = weatherPhraseButton.dataset.goldWeatherPhrase;

    speakWord(selectedPhrase);

    if (!selectedDay) {
      goldLessonState.weatherMatchFeedback =
        "Choose yesterday, today, or tomorrow before placing a forecast.";
      saveGoldLessonState();
      renderGoldLesson();
      return;
    }

    const pair = stage.pairs.find(function (candidate) {
      return candidate.dayId === selectedDay;
    });
    const correct = pair && pair.phrase === selectedPhrase;

    if (correct) {
      addUnique(goldLessonState.matchedWeatherDays, selectedDay);
      goldLessonState.weatherSelectedDay = null;
      goldLessonState.weatherMatchFeedback =
        pair.dayHanzi +
        " is correctly placed: " +
        pair.phrase +
        " Time comes first.";
    } else {
      goldLessonState.weatherMatchFeedback =
        "That forecast begins with a different day. Keep " +
        (pair ? pair.dayHanzi : "the selected day") +
        " selected and try again.";
    }

    if (window.CFZLearningModel) {
      window.CFZLearningModel.recordEvent({
        skill: "grammar",
        level: selectedLevel,
        source: "gold-lesson",
        itemId: activeUnit.id + "-weather-" + selectedDay,
        correct: Boolean(correct)
      });
    }
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (menuVerbButton) {
    const stage = activeUnit.lesson.pattern;
    const selectedVerb = menuVerbButton.dataset.goldMenuVerb;
    const verb = stage.verbs.find(function (candidate) {
      return candidate.id === selectedVerb;
    });

    goldLessonState.menuSelectedVerb = selectedVerb;
    goldLessonState.menuMatchFeedback =
      "Now choose something you can " +
      (verb ? verb.meaning : "use with that action") +
      ".";
    if (verb) {
      speakWord(verb.hanzi);
    }
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (menuItemButton) {
    const stage = activeUnit.lesson.pattern;
    const selectedVerb = goldLessonState.menuSelectedVerb;
    const selectedItemId = menuItemButton.dataset.goldMenuItem;
    const pair = stage.pairs.find(function (candidate) {
      return candidate.itemId === selectedItemId;
    });
    const verb = stage.verbs.find(function (candidate) {
      return candidate.id === selectedVerb;
    });

    if (pair) {
      speakWord(pair.hanzi);
    }

    if (!selectedVerb) {
      goldLessonState.menuMatchFeedback =
        "Choose 吃 or 喝 first, then select a menu item.";
      saveGoldLessonState();
      renderGoldLesson();
      return;
    }

    const correct = pair && pair.verbId === selectedVerb;

    if (correct) {
      addUnique(goldLessonState.matchedMenuItemIds, selectedItemId);
      goldLessonState.menuSelectedVerb = null;
      goldLessonState.menuMatchFeedback =
        (verb ? verb.hanzi : "") +
        pair.hanzi +
        " is natural. The action comes before the menu item.";
    } else {
      goldLessonState.menuMatchFeedback =
        pair.hanzi +
        " does not follow " +
        (verb ? verb.hanzi : "that action") +
        ". Keep the action selected and try another item.";
    }

    if (window.CFZLearningModel) {
      window.CFZLearningModel.recordEvent({
        skill: "grammar",
        level: selectedLevel,
        source: "gold-lesson",
        itemId: activeUnit.id + "-menu-" + selectedItemId,
        correct: Boolean(correct)
      });
    }
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (routeClueButton) {
    const stage = activeUnit.lesson.pattern;
    const selectedRouteId = routeClueButton.dataset.goldRouteClue;
    const pair = stage.pairs.find(function (candidate) {
      return candidate.routeId === selectedRouteId;
    });

    goldLessonState.routeSelectedId = selectedRouteId;
    goldLessonState.routeMatchFeedback =
      "Find the Chinese " +
      (pair ? pair.kind.toLowerCase() : "answer") +
      " for “" +
      (pair ? pair.clueTitle : "this journey") +
      "”.";
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (routeTargetButton) {
    const stage = activeUnit.lesson.pattern;
    const selectedRouteId = goldLessonState.routeSelectedId;
    const selectedTarget = routeTargetButton.dataset.goldRouteTarget;

    speakWord(selectedTarget);

    if (!selectedRouteId) {
      goldLessonState.routeMatchFeedback =
        "Choose a journey purpose first, then find its Chinese stop.";
      saveGoldLessonState();
      renderGoldLesson();
      return;
    }

    const pair = stage.pairs.find(function (candidate) {
      return candidate.routeId === selectedRouteId;
    });
    const correct = pair && pair.target === selectedTarget;

    if (correct) {
      addUnique(goldLessonState.matchedRouteIds, selectedRouteId);
      goldLessonState.routeSelectedId = null;
      goldLessonState.routeMatchFeedback =
        pair.clueTitle +
        " connects to " +
        pair.target +
        " (" +
        pair.targetPinyin +
        ").";
    } else {
      goldLessonState.routeMatchFeedback =
        selectedTarget +
        " solves a different journey. Keep “" +
        (pair ? pair.clueTitle : "the selected purpose") +
        "” selected and try again.";
    }

    if (window.CFZLearningModel) {
      window.CFZLearningModel.recordEvent({
        skill: "hanzi",
        level: selectedLevel,
        source: "gold-lesson",
        itemId: activeUnit.id + "-route-" + selectedRouteId,
        correct: Boolean(correct)
      });
    }
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (event.target.closest("[data-gold-confirm-pattern]")) {
    goldLessonState.patternConfirmed = true;
    if (window.CFZLearningModel) {
      window.CFZLearningModel.recordEvent({
        skill: "grammar",
        level: selectedLevel,
        source: "gold-lesson",
        itemId: activeUnit.id + "-core-pattern",
        correct: true
      });
    }
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (tokenButton) {
    goldLessonState.buildSelection.push(
      Number(tokenButton.dataset.goldToken)
    );
    goldLessonState.buildFeedback = "";
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (builtTokenButton) {
    goldLessonState.buildSelection.splice(
      Number(builtTokenButton.dataset.goldBuiltToken),
      1
    );
    goldLessonState.buildFeedback = "";
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (event.target.closest("[data-gold-reset-build]")) {
    goldLessonState.buildSelection = [];
    goldLessonState.buildFeedback = "";
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (event.target.closest("[data-gold-check-build]")) {
    checkGoldBuildExercise();
    return;
  }

  if (event.target.closest("[data-gold-next-build]")) {
    goldLessonState.buildExerciseIndex += 1;
    goldLessonState.buildSelection = [];
    goldLessonState.buildFeedback = "";
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (dialogueButton) {
    const stage = activeUnit.lesson.dialogue;
    const answer = dialogueButton.dataset.goldDialogueAnswer;
    const correct = answer === stage.answer;

    if (!goldLessonState.dialogueFirstAnswer) {
      goldLessonState.dialogueFirstAnswer = answer;
    }

    if (!correct && !goldLessonState.dialogueMistakeAnswer) {
      goldLessonState.dialogueMistakeAnswer = answer;
    }

    goldLessonState.dialogueAnswer = answer;
    if (window.CFZLearningModel) {
      window.CFZLearningModel.recordEvent({
        skill: "production",
        level: selectedLevel,
        source: "gold-lesson",
        itemId: activeUnit.id + "-dialogue",
        correct: correct
      });
    }
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (checkpointButton) {
    const stage = activeUnit.lesson.checkpoint;
    const answer = checkpointButton.dataset.goldCheckpointAnswer;
    const correct = answer === stage.answer;
    goldLessonState.checkpointAnswer = answer;

    if (window.CFZLearningModel) {
      window.CFZLearningModel.recordEvent({
        skill: "grammar",
        level: selectedLevel,
        source: "lesson-checkpoint",
        itemId: activeUnit.id + "-checkpoint",
        correct
      });
    }

    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (quantityClueButton) {
    const stage = activeUnit.lesson.pattern;
    const selectedAmountId = quantityClueButton.dataset.goldQuantityClue;
    const pair = stage.amountPairs.find(function (candidate) {
      return candidate.amountId === selectedAmountId;
    });

    goldLessonState.quantitySelectedId = selectedAmountId;
    goldLessonState.quantityFeedback = pair
      ? "Now choose the phrase that means “" + pair.clueTitle.toLowerCase() + ".”"
      : "Now choose the phrase that fits this small amount.";
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (quantityTargetButton) {
    const stage = activeUnit.lesson.pattern;
    const selectedAmountId = goldLessonState.quantitySelectedId;
    const selectedTarget = quantityTargetButton.dataset.goldQuantityTarget;

    speakWord(selectedTarget);

    if (!selectedAmountId) {
      goldLessonState.quantityFeedback =
        "Choose a situation first, then match its small-amount phrase.";
      saveGoldLessonState();
      renderGoldLesson();
      return;
    }

    const pair = stage.amountPairs.find(function (candidate) {
      return candidate.amountId === selectedAmountId;
    });
    const correct = pair && pair.target === selectedTarget;

    goldLessonState.quantityAttempts[selectedAmountId] =
      Number(goldLessonState.quantityAttempts[selectedAmountId] || 0) + 1;

    if (!correct) {
      addUnique(goldLessonState.quantityMistakeIds, selectedAmountId);
      if (!goldLessonState.quantityWrongTargets[selectedAmountId]) {
        goldLessonState.quantityWrongTargets[selectedAmountId] = selectedTarget;
      }
    }

    if (correct) {
      addUnique(goldLessonState.matchedQuantityIds, selectedAmountId);
      goldLessonState.quantitySelectedId = null;
      goldLessonState.quantityFeedback =
        pair.target + " places 一点儿 before " + pair.seal + ".";
    } else {
      goldLessonState.quantityFeedback =
        "That phrase describes a different thing. Keep “" +
        (pair ? pair.clueTitle : "this situation") +
        "” selected and try again.";
    }

    if (window.CFZLearningModel) {
      window.CFZLearningModel.recordEvent({
        skill: "grammar",
        level: selectedLevel,
        source: "gold-lesson",
        itemId: activeUnit.id + "-amount-" + selectedAmountId,
        correct: Boolean(correct)
      });
    }
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  if (pronunciationButton) {
    startGoldPronunciationCheck(
      pronunciationButton.dataset.goldPronunciation
    );
    return;
  }

  if (speakButton) {
    speakWord(speakButton.dataset.goldSpeak);
  }
}

async function requestGoldTutorFeedback() {
  if (!goldLessonState || !activeUnit?.lesson?.produce) {
    return;
  }

  const text = goldLessonState.productionText.trim();
  const stage = activeUnit.lesson.produce;

  if (!tutorCapability.enabled || text.length < 2) {
    return;
  }

  goldLessonState.tutorStatus = "loading";
  goldLessonState.tutorFeedback = null;
  goldLessonState.tutorError = "";
  goldLessonState.tutorSourceText = text;
  renderGoldLesson();

  try {
    const grammarFocus = [
      stage.frame,
      Array.isArray(stage.grammarMarkers)
        ? stage.grammarMarkers.join(" / ")
        : ""
    ]
      .filter(Boolean)
      .join(" · ")
      .slice(0, 160);
    const targetVocabulary = Array.isArray(stage.unitVocabulary)
      ? stage.unitVocabulary
          .map(function (word) {
            return word && typeof word.hanzi === "string" ? word.hanzi : "";
          })
          .filter(Boolean)
          .slice(0, 12)
      : [];
    const response = await fetch("/api/tutor/correct", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text,
        level: selectedLevel,
        targetVocabulary,
        grammarFocus,
        learnerPreferences: {
          goal: personalization.learningGoal,
          focusSkill: personalization.focusSkill,
          interest: personalization.interest,
          supportMode: personalization.supportMode
        }
      })
    });
    const payload = await response.json().catch(function () {
      return {};
    });

    if (!response.ok || !payload.feedback) {
      throw new Error(
        payload.error ||
          "The AI tutor could not complete this check. Try again."
      );
    }

    if (
      !goldLessonState ||
      goldLessonState.tutorSourceText !== text ||
      goldLessonState.productionText.trim() !== text
    ) {
      return;
    }

    goldLessonState.tutorStatus = "complete";
    goldLessonState.tutorFeedback = payload.feedback;
    goldLessonState.tutorError = "";
  } catch (error) {
    if (!goldLessonState || goldLessonState.tutorSourceText !== text) {
      return;
    }

    goldLessonState.tutorStatus = "error";
    goldLessonState.tutorFeedback = null;
    goldLessonState.tutorError =
      error && error.message
        ? error.message
        : "The optional AI tutor is unavailable. Offline checks still work.";
  }

  renderGoldLesson();
}

function startGoldPronunciationCheck(expectedText) {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    goldLessonState.pronunciationStatus =
      "Speech recognition is not available in this browser.";
    saveGoldLessonState();
    renderGoldLesson();
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "zh-CN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  goldLessonState.pronunciationStatus = "listening";
  goldLessonState.pronunciationHeard = "";
  goldLessonState.pronunciationSimilarity = 0;
  saveGoldLessonState();
  renderGoldLesson();

  recognition.addEventListener("result", function (event) {
    const heard =
      event.results &&
      event.results[0] &&
      event.results[0][0] &&
      event.results[0][0].transcript
        ? event.results[0][0].transcript
        : "";
    const comparison = window.CfzLanguageTools
      ? window.CfzLanguageTools.compareTranscript(expectedText, heard)
      : { heard, similarity: 0 };

    goldLessonState.pronunciationStatus = "complete";
    goldLessonState.pronunciationHeard = comparison.heard;
    goldLessonState.pronunciationSimilarity = comparison.similarity;
    saveGoldLessonState();
    renderGoldLesson();
  });

  recognition.addEventListener("error", function (event) {
    goldLessonState.pronunciationStatus =
      event.error === "not-allowed"
        ? "Microphone permission was not granted."
        : "The browser could not recognize that attempt. Try again.";
    saveGoldLessonState();
    renderGoldLesson();
  });

  recognition.start();
}

function checkGoldBuildExercise() {
  const stage = activeUnit.lesson.build;
  const exercise = stage.exercises[goldLessonState.buildExerciseIndex];
  const builtTokens = goldLessonState.buildSelection.map(function (index) {
    return exercise.tokens[index];
  });
  const correct =
    JSON.stringify(builtTokens) === JSON.stringify(exercise.answer);

  goldLessonState.buildAttempts[exercise.id] =
    Number(goldLessonState.buildAttempts[exercise.id] || 0) + 1;

  if (!correct) {
    addUnique(goldLessonState.buildMistakeIds, exercise.id);
  }

  goldLessonState.buildFeedback = correct
    ? exercise.success ||
      exercise.sentence + " — the sentence follows natural Chinese order."
    : exercise.hint || "Try placing the person first, then complete the idea.";

  if (correct) {
    addUnique(goldLessonState.completedBuildIds, exercise.id);
  }

  if (window.CFZLearningModel) {
    window.CFZLearningModel.recordEvent({
      skill: "grammar",
      level: selectedLevel,
      source: "gold-lesson",
      itemId: exercise.id,
      correct: correct
    });
  }
  saveGoldLessonState();
  renderGoldLesson();
}

function retryGoldLessonWeakSteps() {
  if (!goldLessonState || !activeUnit?.lesson) {
    return;
  }

  const lesson = activeUnit.lesson;
  const patternStageIndex = lesson.stageOrder.indexOf("pattern");
  const buildStageIndex = lesson.stageOrder.indexOf("build");
  const dialogueStageIndex = lesson.stageOrder.indexOf("dialogue");
  const firstBuildMistakeIndex = lesson.build.exercises.findIndex(function (
    exercise
  ) {
    return goldLessonState.buildMistakeIds.includes(exercise.id);
  });

  goldLessonState.showResult = false;
  goldLessonState.resultRetrying = true;

  if (goldLessonState.peopleMapMistakeIds.length > 0) {
    goldLessonState.stageIndex = patternStageIndex;
    goldLessonState.peopleSelectedId = null;
    goldLessonState.peopleMapFeedback = "";
    goldLessonState.matchedPeopleIds =
      goldLessonState.matchedPeopleIds.filter(function (personId) {
        return !goldLessonState.peopleMapMistakeIds.includes(personId);
      });
  } else if (
    goldLessonState.numberMatchMistakeDigits.length > 0 ||
    goldLessonState.quantityMistakeIds.length > 0
  ) {
    goldLessonState.stageIndex = patternStageIndex;
    goldLessonState.numberMatchSelectedDigit = null;
    goldLessonState.numberMatchFeedback = "";
    goldLessonState.matchedNumberDigits =
      goldLessonState.matchedNumberDigits.filter(function (digit) {
        return !goldLessonState.numberMatchMistakeDigits.includes(digit);
      });
    goldLessonState.quantitySelectedId = null;
    goldLessonState.quantityFeedback = "";
    goldLessonState.matchedQuantityIds =
      goldLessonState.matchedQuantityIds.filter(function (amountId) {
        return !goldLessonState.quantityMistakeIds.includes(amountId);
      });
  } else if (goldLessonState.timeMatchMistakeClocks.length > 0) {
    goldLessonState.stageIndex = patternStageIndex;
    goldLessonState.timeMatchSelectedClock = null;
    goldLessonState.timeMatchFeedback = "";
    goldLessonState.matchedTimeClocks =
      goldLessonState.matchedTimeClocks.filter(function (clock) {
        return !goldLessonState.timeMatchMistakeClocks.includes(clock);
      });
  } else if (firstBuildMistakeIndex >= 0) {
    goldLessonState.stageIndex = buildStageIndex;
    goldLessonState.buildExerciseIndex = firstBuildMistakeIndex;
    goldLessonState.buildSelection = [];
    goldLessonState.buildFeedback = "";
    goldLessonState.completedBuildIds =
      goldLessonState.completedBuildIds.filter(function (id) {
        return !goldLessonState.buildMistakeIds.includes(id);
      });
  } else if (goldLessonState.dialogueMistakeAnswer) {
    goldLessonState.stageIndex = dialogueStageIndex;
  }

  if (goldLessonState.dialogueMistakeAnswer) {
    goldLessonState.dialogueAnswer = null;
  }

  saveGoldLessonState();
  renderGoldLesson();
  elements.goldLesson.scrollIntoView({ behavior: "smooth", block: "start" });
}

function retreatGoldLessonStage() {
  if (!goldLessonState || goldLessonState.stageIndex === 0) {
    return;
  }

  goldLessonState.stageIndex -= 1;
  saveGoldLessonState();
  renderGoldLesson();
  elements.goldLesson.scrollIntoView({ behavior: "smooth", block: "start" });
}

function advanceGoldLessonStage() {
  if (!canAdvanceGoldLessonStage()) {
    return;
  }

  const lastIndex = activeUnit.lesson.stageOrder.length - 1;

  if (goldLessonState.showResult) {
    if (connectedSessionHasNextStep()) {
      startOrContinueConnectedSession();
      return;
    }

    startPractice({
      scope: activeUnit.id,
      mode: "mixed",
      review: false,
      kind: "practice",
      count: 10,
      origin: "journey"
    });
    return;
  }

  if (goldLessonState.stageIndex < lastIndex) {
    goldLessonState.stageIndex += 1;
    saveGoldLessonState();
    renderGoldLesson();
    elements.goldLesson.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
    return;
  }

  const wasCompleted = goldLessonState.completed;

  if (window.CFZLearningModel) {
    window.CFZLearningModel.recordEvent({
      skill: "production",
      level: selectedLevel,
      source: "gold-lesson",
      itemId: activeUnit.id + "-production",
      correct: true
    });
  }
  goldLessonState.completed = true;
  goldLessonState.showResult = true;
  goldLessonState.resultRetryCompleted =
    goldLessonState.resultRetrying || goldLessonState.resultRetryCompleted;
  goldLessonState.resultRetrying = false;
  goldLessonState.result = {
    completedAt: new Date().toISOString(),
    replay: wasCompleted
  };
  saveGoldLessonState();
  if (!wasCompleted) {
    completeConnectedSessionActivity("lesson", {
      unitId: activeUnit.id,
      level: selectedLevel,
      productionCompleted: true
    });
  }
  renderGoldLesson();
  elements.goldLesson.scrollIntoView({ behavior: "smooth", block: "start" });
}

function openUnit(unitId) {
  activeUnit = curriculum.units.find(function (unit) {
    return unit.id === unitId;
  });

  if (!activeUnit) {
    return;
  }

  const guidedWordQuest = isGuidedWordQuestUnit(activeUnit);
  goldLessonState = isGoldStandardLessonUnit(activeUnit)
    ? loadGoldLessonState(activeUnit)
    : null;

  if (!guidedWordQuest && !isGoldStandardLessonUnit(activeUnit)) {
    const previousSeenCount = progress.seenWords.length;

    activeUnit.words.forEach(function (word) {
      addUnique(progress.seenWords, word.id);
      if (!progress.wordMastery[word.id]) {
        progress.wordMastery[word.id] = createWordMasteryRecord();
      }
    });
    trackDailyActivity(
      "words",
      progress.seenWords.length - previousSeenCount
    );
  }
  progress.lastUnitId = activeUnit.id;
  saveProgress();

  elements.unitNumber.textContent =
    "UNIT " + activeUnit.order + " OF " + curriculum.units.length;
  elements.unitTitle.textContent = getUnitDisplayTitle(activeUnit);
  elements.unitDescription.textContent = getUnitDisplayDescription(activeUnit);
  renderPersonalizedLessonBrief(activeUnit);
  elements.unitWordList.innerHTML = activeUnit.words
    .map(function (word) {
      return (
        '<article class="word-card">' +
        '<span class="word-hanzi">' +
        escapeHtml(word.hanzi) +
        "</span>" +
        '<div class="word-details">' +
        '<p class="word-pinyin">' +
        escapeHtml(word.pinyin) +
        "</p>" +
        '<p class="word-meaning">' +
        escapeHtml(word.meaning) +
        "</p>" +
        "</div>" +
        speakButtonMarkup(word.id, word.hanzi) +
        "</article>"
      );
    })
    .join("");

  connectSpeakButtons(elements.unitWordList);
  configureUnitLearningExperience(guidedWordQuest);
  updateMarkUnitButton();
  renderAll();
  showView("unit-view");
}

function isGuidedWordQuestUnit(unit) {
  return selectedLevel === "hsk1" && unit && unit.order <= 10;
}

function configureUnitLearningExperience(guidedWordQuest) {
  const goldLesson = isGoldStandardLessonUnit(activeUnit);

  elements.goldLesson
    .closest("#unit-view")
    .classList.toggle("complete-lesson-active", goldLesson);
  elements.goldLesson.classList.toggle("hidden", !goldLesson);
  elements.guidedWordQuest.classList.toggle(
    "hidden",
    goldLesson || !guidedWordQuest
  );
  elements.toggleUnitWordListButton.classList.toggle(
    "hidden",
    goldLesson || !guidedWordQuest
  );
  elements.unitWordsTitle.textContent = guidedWordQuest
    ? "Complete word list"
    : "Ten words";

  if (goldLesson) {
    guidedWordSequence = buildPersonalizedGuidedSequence(activeUnit);
    elements.unitWordList.classList.add("hidden");
    elements.toggleUnitWordListButton.textContent = "Show all words";
    renderGoldLesson();
    return;
  }

  if (!guidedWordQuest) {
    guidedWordSequence = activeUnit.words.slice();
    elements.unitWordList.classList.remove("hidden");
    return;
  }

  guidedWordSequence = buildPersonalizedGuidedSequence(activeUnit);
  const firstUnseenIndex = guidedWordSequence.findIndex(function (word) {
    return !progress.seenWords.includes(word.id);
  });
  const savedWordId = progress.guidedUnitProgress[activeUnit.id] || "";
  const savedWordIndex = guidedWordSequence.findIndex(function (word) {
    return word.id === savedWordId;
  });

  guidedWordIndex =
    savedWordIndex >= 0
      ? savedWordIndex
      : Math.max(firstUnseenIndex, 0);
  guidedWordRatings = {};
  guidedWordRevealed = progress.seenWords.includes(
    guidedWordSequence[guidedWordIndex].id
  );
  elements.unitWordList.classList.add("hidden");
  elements.toggleUnitWordListButton.textContent = "Show all words";
  renderGuidedWordQuest();
}

function getActiveGuidedWord() {
  return activeUnit && guidedWordSequence.length
    ? guidedWordSequence[guidedWordIndex]
    : null;
}

function renderGuidedWordQuest() {
  const word = getActiveGuidedWord();

  if (!word) {
    return;
  }

  const visibleNumber = guidedWordIndex + 1;
  const totalWords = guidedWordSequence.length;
  const percentage = Math.round((visibleNumber / totalWords) * 100);
  const example = word.example || null;
  const rating = guidedWordRatings[word.id] || null;
  const cultureNote =
    selectedLevel === "hsk1" && activeUnit
      ? HSK1_CULTURE_NOTES[activeUnit.id] || null
      : null;

  elements.guidedWordCount.textContent =
    "Word " + visibleNumber + " of " + totalWords;
  elements.guidedWordProgress.setAttribute("aria-valuenow", String(visibleNumber));
  elements.guidedWordProgress.setAttribute("aria-valuemax", String(totalWords));
  elements.guidedWordProgressFill.style.width = percentage + "%";
  elements.guidedWordHanzi.textContent = word.hanzi;
  elements.guidedWordPinyin.textContent = word.pinyin;
  elements.guidedWordMeaning.textContent = word.meaning;
  elements.guidedWordAnswer.classList.toggle("hidden", !guidedWordRevealed);
  elements.guidedExample.classList.toggle(
    "hidden",
    !guidedWordRevealed || !example
  );
  elements.guidedCultureNote.classList.toggle(
    "hidden",
    !guidedWordRevealed || !cultureNote
  );

  if (cultureNote) {
    elements.guidedCultureLabel.textContent = cultureNote.label;
    elements.guidedCultureTitle.textContent = cultureNote.title;
    elements.guidedCultureCopy.textContent = cultureNote.copy;
  } else {
    elements.guidedCultureLabel.textContent = "";
    elements.guidedCultureTitle.textContent = "";
    elements.guidedCultureCopy.textContent = "";
  }

  if (example) {
    elements.guidedExampleHanzi.textContent = example.hanzi;
    elements.guidedExamplePinyin.textContent = example.pinyin;
    elements.guidedExampleMeaning.textContent = example.meaning;
    elements.guidedExampleAudioButton.setAttribute(
      "aria-label",
      "Hear the example sentence using " + word.hanzi
    );
  } else {
    elements.guidedExampleHanzi.textContent = "";
    elements.guidedExamplePinyin.textContent = "";
    elements.guidedExampleMeaning.textContent = "";
  }

  elements.revealGuidedWordButton.classList.toggle("hidden", guidedWordRevealed);
  elements.revealGuidedWordButton.textContent =
    personalization.supportMode === "guided"
      ? "Show guided pinyin and meaning"
      : personalization.supportMode === "independent"
        ? "Use a pinyin and meaning hint"
        : "Reveal pinyin and meaning";
  elements.guidedWordCheck.classList.toggle("hidden", !guidedWordRevealed);
  elements.guidedAgainButton.classList.toggle("selected", rating === "again");
  elements.guidedRememberedButton.classList.toggle(
    "selected",
    rating === "remembered"
  );
  elements.guidedAgainButton.disabled = Boolean(rating);
  elements.guidedRememberedButton.disabled = Boolean(rating);
  elements.guidedAgainButton.setAttribute(
    "aria-pressed",
    String(rating === "again")
  );
  elements.guidedRememberedButton.setAttribute(
    "aria-pressed",
    String(rating === "remembered")
  );
  elements.guidedCheckFeedback.textContent =
    rating === "remembered"
      ? "Nice. This word will return after a longer interval."
      : rating === "again"
        ? "Good choice. This word stays in your near-term review queue."
        : "";
  elements.guidedWordInstruction.textContent = !guidedWordRevealed
    ? personalization.supportMode === "guided"
      ? "Listen once, then open the guided support when you are ready."
      : personalization.supportMode === "independent"
        ? "Chinese first: listen and retrieve before requesting a hint."
        : "Listen first. Try to recognise the word before revealing it."
    : rating
      ? "Ready. Choose Next word below."
      : "The answer is open. Choose Next word below, or optionally rate your memory.";
  renderGuidedLearningSteps(guidedWordRevealed, Boolean(rating));
  elements.previousGuidedWordButton.disabled = guidedWordIndex === 0;
  elements.nextGuidedWordButton.disabled = !guidedWordRevealed;
  elements.nextGuidedWordButton.textContent =
    guidedWordIndex === totalWords - 1
      ? "Start vocabulary quiz →"
      : "Next word →";
  elements.guidedQuestReward.classList.toggle(
    "hidden",
    !activeUnit.words.every(function (unitWord) {
      return progress.seenWords.includes(unitWord.id);
    })
  );
}

function renderGuidedLearningSteps(revealed, checked) {
  elements.guidedLearningSteps.forEach(function (step, index) {
    const complete = checked || (revealed && index < 3);
    const current = !revealed ? index === 0 : !checked && index === 3;

    step.classList.toggle("complete", complete);
    step.classList.toggle("current", current);

    if (current) {
      step.setAttribute("aria-current", "step");
    } else {
      step.removeAttribute("aria-current");
    }
  });
}

function revealGuidedWord() {
  const word = getActiveGuidedWord();

  if (!word || guidedWordRevealed) {
    return;
  }

  const previousSeenCount = progress.seenWords.length;
  addUnique(progress.seenWords, word.id);

  if (!progress.wordMastery[word.id]) {
    progress.wordMastery[word.id] = createWordMasteryRecord();
  }

  trackDailyActivity("words", progress.seenWords.length - previousSeenCount);
  progress.lastUnitId = activeUnit.id;
  progress.guidedUnitProgress[activeUnit.id] = word.id;
  guidedWordRevealed = true;
  saveProgress();
  renderAll();
  updateMarkUnitButton();
  renderGuidedWordQuest();
}

function checkGuidedWord(remembered) {
  const word = getActiveGuidedWord();

  if (!word || !guidedWordRevealed || guidedWordRatings[word.id]) {
    return;
  }

  guidedWordRatings[word.id] = remembered ? "remembered" : "again";
  updateWordMastery(word.id, remembered);
  saveProgress();
  renderAll();
  renderGuidedWordQuest();
}

function moveGuidedWord(direction) {
  if (!activeUnit || !isGuidedWordQuestUnit(activeUnit)) {
    return;
  }

  if (direction > 0 && !guidedWordRevealed) {
    return;
  }

  if (direction > 0 && guidedWordIndex === guidedWordSequence.length - 1) {
    startPractice({
      scope: activeUnit.id,
      mode: "meaning",
      review: false,
      kind: "practice",
      count: 10,
      origin: "journey"
    });
    return;
  }

  guidedWordIndex = Math.max(
    0,
    Math.min(guidedWordSequence.length - 1, guidedWordIndex + direction)
  );
  guidedWordRevealed = progress.seenWords.includes(
    guidedWordSequence[guidedWordIndex].id
  );
  progress.guidedUnitProgress[activeUnit.id] =
    guidedWordSequence[guidedWordIndex].id;
  saveProgress();
  renderGuidedWordQuest();
  elements.guidedWordQuest.scrollIntoView({ behavior: "auto", block: "start" });
}

function toggleUnitWordList() {
  const showing = !elements.unitWordList.classList.contains("hidden");
  elements.unitWordList.classList.toggle("hidden", showing);
  elements.toggleUnitWordListButton.textContent = showing
    ? "Show all words"
    : "Hide word list";
}

function toggleActiveUnitCompletion() {
  if (!activeUnit) {
    return;
  }

  const index = progress.completedUnits.indexOf(activeUnit.id);
  const readiness = getUnitReadiness(activeUnit);

  if (index === -1) {
    if (!readiness.eligible) {
      return;
    }
    progress.completedUnits.push(activeUnit.id);
  } else if (isGoldStandardLessonUnit(activeUnit)) {
    return;
  } else {
    progress.completedUnits.splice(index, 1);
  }

  saveProgress();
  updateMarkUnitButton();
  renderAll();
}

function updateMarkUnitButton() {
  const completed =
    activeUnit && progress.completedUnits.includes(activeUnit.id);
  const readiness = activeUnit
    ? getUnitReadiness(activeUnit)
    : { wordsExplored: false, bestScore: 0, eligible: false };

  elements.markUnitButton.textContent = completed
    ? isGoldStandardLessonUnit(activeUnit)
      ? "Stage mastered ✓"
      : "Mark stage incomplete"
    : readiness.eligible
      ? "Complete this stage"
      : "Score 80% to complete";
  elements.markUnitButton.disabled =
    (completed && isGoldStandardLessonUnit(activeUnit)) ||
    (!completed && !readiness.eligible);
  elements.unitWordsRequirement.classList.toggle(
    "complete",
    readiness.wordsExplored
  );
  elements.unitWordsRequirement.textContent = readiness.wordsExplored
    ? "✓ All 10 words explored"
    : "Explore all 10 words";
  elements.unitScoreRequirement.classList.toggle(
    "complete",
    readiness.bestScore >= 80
  );
  elements.unitScoreRequirement.textContent =
    (readiness.bestScore >= 80 ? "✓ " : "") +
    "Best unit score: " +
    readiness.bestScore +
    "% / 80%";
}

function getUnitReadiness(unit) {
  const wordsExplored = unit.words.every(function (word) {
    return progress.seenWords.includes(word.id);
  });
  const bestScore = Number(progress.unitBestScores[unit.id]) || 0;

  return {
    wordsExplored: wordsExplored,
    bestScore: bestScore,
    eligible: wordsExplored && bestScore >= 80
  };
}

function renderPracticeScopes() {
  elements.practiceScope.innerHTML =
    '<option value="all">All ' +
    curriculum.wordCount +
    " " +
    LEVELS[selectedLevel].label +
    " words</option>" +
    curriculum.units
      .map(function (unit) {
        return (
          '<option value="' +
          unit.id +
          '">Unit ' +
          unit.order +
          ": " +
          escapeHtml(getUnitDisplayTitle(unit)) +
          "</option>"
        );
      })
      .join("");
}

function renderReviewCard() {
  const mistakeWords = getMistakeWords();
  const count = mistakeWords.length;

  elements.startReviewButton.disabled = count === 0;
  elements.reviewDescription.textContent =
    count === 0
      ? "Make mistakes in a quiz to build your review list."
      : count +
        (count === 1 ? " word needs" : " words need") +
        " more attention.";
}

function renderGrammarReviewCard() {
  const mistakeExercises = getGrammarMistakeExercises();
  const count = mistakeExercises.length;

  elements.startGrammarReviewButton.disabled = count === 0;
  elements.grammarReviewDescription.textContent =
    count === 0
      ? "Make grammar mistakes to build this review list."
      : count +
        (count === 1 ? " grammar rule needs" : " grammar rules need") +
        " more attention.";
}

function renderConversationCard() {
  elements.startConversationButton.disabled = !conversationLesson;
  elements.startAiConversationButton.disabled =
    !conversationLesson || !tutorCapability.enabled;
  elements.conversationCardDescription.textContent = conversationLesson
    ? conversationLesson.title + ": " + conversationLesson.scenario
    : "The conversation lesson for this level could not be loaded.";
  elements.aiConversationStatus.textContent = tutorCapability.enabled
    ? (tutorCapability.provider === "ollama" ? "Local Ollama" : "Qwen cloud") +
      " can adapt this roleplay to your replies. Five-turn limit; nothing is saved."
    : "AI roleplay is optional. The guided conversation above remains available without a model.";
}

function prepareConversationCoachRail() {
  elements.conversationCoachRail.open = window.matchMedia(
    "(min-width: 1180px)"
  ).matches;
}

function renderConversationCoachRail() {
  if (!conversationState || !conversationLesson) {
    return;
  }

  const isAiConversation = conversationState.mode === "ai";
  const totalTurns = isAiConversation
    ? conversationState.maxTurns
    : conversationLesson.turns.length;
  const visibleTurn = isAiConversation
    ? Math.min(conversationState.turnNumber, totalTurns)
    : Math.min(conversationState.index + 1, totalTurns);
  const score = isAiConversation
    ? conversationState.successfulTurns
    : conversationState.score;
  const providerLabel = isAiConversation
    ? tutorCapability.provider === "ollama"
      ? "Local Ollama"
      : tutorCapability.provider === "qwen"
        ? "Qwen cloud"
        : "Unavailable"
    : "Curated lesson";
  const focusLabel =
    PERSONALIZATION_LABELS.focusSkill[personalization.focusSkill] ||
    personalization.focusSkill ||
    "Balanced";

  elements.conversationCoachRail.dataset.mode = isAiConversation
    ? "ai"
    : "guided";
  elements.conversationRailSummary.textContent =
    (isAiConversation ? "AI live" : "Guided") +
    " · Turn " +
    visibleTurn +
    "/" +
    totalTurns;
  elements.conversationRailMode.textContent = isAiConversation
    ? "AI conversation"
    : "Guided roleplay";
  elements.conversationRailLevel.textContent = selectedLevel.toUpperCase();
  elements.conversationRailProgress.textContent =
    "Turn " + visibleTurn + " of " + totalTurns;
  elements.conversationRailScore.textContent =
    score + (isAiConversation ? " successful" : " natural");
  elements.conversationRailProvider.textContent = providerLabel;
  elements.conversationRailFocus.textContent = focusLabel;
  elements.conversationRailPrivacy.textContent = isAiConversation
    ? tutorCapability.privacyMessage + " Raw dialogue is not saved."
    : "This guided lesson does not contact an AI provider.";
  elements.conversationRailGuidedButton.disabled = !isAiConversation;
  elements.conversationRailAiButton.disabled =
    isAiConversation || !tutorCapability.enabled;
  elements.conversationRailGuidedButton.classList.toggle(
    "active",
    !isAiConversation
  );
  elements.conversationRailAiButton.classList.toggle(
    "active",
    isAiConversation
  );
  elements.conversationRailAiButton.classList.toggle(
    "unavailable",
    !tutorCapability.enabled
  );
  elements.conversationRailGuidedButton.setAttribute(
    "aria-pressed",
    String(!isAiConversation)
  );
  elements.conversationRailAiButton.setAttribute(
    "aria-pressed",
    String(isAiConversation)
  );
  elements.conversationRailAiButton.title = tutorCapability.enabled
    ? "Start the optional live AI conversation"
    : "Configure Ollama or Qwen to enable AI live conversation";
}

function startConversation(dailyMissionId) {
  if (!conversationLesson) {
    return;
  }

  conversationState = {
    mode: "scripted",
    index: 0,
    score: 0,
    answered: false,
    selectedIndex: null,
    history: [],
    dailyMissionId:
      typeof dailyMissionId === "string" ? dailyMissionId : "",
    completionRecorded: false
  };

  elements.conversationSessionTitle.textContent = conversationLesson.title;
  elements.conversationScenario.textContent = conversationLesson.scenario;
  elements.conversationModeKicker.textContent = "GUIDED ROLEPLAY";
  elements.conversationPartner.textContent =
    conversationLesson.partnerName + " · " + conversationLesson.partnerRole;
  elements.aiConversationTurn.classList.add("hidden");
  prepareConversationCoachRail();
  showView("conversation-view");
  renderConversationTurn();
}

function startAiConversation() {
  if (!conversationLesson || !tutorCapability.enabled) {
    return;
  }

  const openingTurn = conversationLesson.turns[0];

  conversationState = {
    mode: "ai",
    turnNumber: 1,
    maxTurns: 5,
    successfulTurns: 0,
    currentPartner: { ...openingTurn.partner },
    history: [],
    evaluations: [],
    newWords: [],
    retrying: false,
    loading: false,
    feedback: null,
    error: "",
    summary: "",
    reviewFocus: "",
    closingPartner: null,
    requestId: 0,
    completionRecorded: false,
    dailyMissionId: ""
  };

  elements.conversationSessionTitle.textContent =
    conversationLesson.title + " · Live practice";
  elements.conversationScenario.textContent = conversationLesson.scenario;
  elements.conversationModeKicker.textContent = "AI CONVERSATION PARTNER";
  elements.conversationPartner.textContent =
    conversationLesson.partnerName + " · " + conversationLesson.partnerRole;
  elements.conversationTurn.classList.add("hidden");
  elements.conversationComplete.classList.add("hidden");
  elements.aiConversationTurn.classList.remove("hidden");
  elements.aiConversationInput.value = "";
  elements.aiConversationCharacterCount.textContent = "0";
  prepareConversationCoachRail();
  showView("conversation-view");
  renderAiConversationTurn();
}

function renderAiConversationTurn() {
  if (!conversationState || conversationState.mode !== "ai") {
    return;
  }

  const state = conversationState;
  const visibleTurn = Math.min(state.turnNumber, state.maxTurns);
  const progressPercentage = Math.round(
    (visibleTurn / state.maxTurns) * 100
  );
  const feedback = state.feedback;
  const evaluation = feedback ? feedback.evaluation : null;

  renderConversationCoachRail();
  renderConversationTranscript();
  elements.conversationTurn.classList.add("hidden");
  elements.conversationComplete.classList.add("hidden");
  elements.aiConversationTurn.classList.remove("hidden");
  elements.conversationCount.textContent =
    "Turn " + visibleTurn + " of " + state.maxTurns;
  elements.conversationScore.textContent =
    state.successfulTurns +
    (state.successfulTurns === 1 ? " successful reply" : " successful replies");
  elements.conversationProgress.setAttribute("aria-valuenow", String(visibleTurn));
  elements.conversationProgress.setAttribute("aria-valuemax", String(state.maxTurns));
  elements.conversationProgressFill.style.width = progressPercentage + "%";
  elements.aiConversationSpeaker.textContent =
    conversationLesson.partnerName + " · " + conversationLesson.partnerRole;
  elements.aiConversationPrompt.textContent = state.currentPartner.hanzi;
  elements.aiConversationPinyin.textContent = state.currentPartner.pinyin || "";
  elements.aiConversationMeaning.textContent = state.currentPartner.meaning || "";
  elements.aiConversationInstruction.textContent = state.retrying
    ? "Try this turn once more"
    : "Reply naturally in Chinese";
  elements.aiConversationInput.placeholder = state.retrying
    ? evaluation && evaluation.retryHint
      ? evaluation.retryHint
      : "Try your corrected reply…"
    : "Type your reply in Chinese…";
  elements.aiConversationInput.disabled = state.loading;
  elements.sendAiConversationButton.disabled = state.loading;
  elements.sendAiConversationButton.textContent = state.loading
    ? "Lóng is responding…"
    : state.retrying
      ? "Send retry →"
      : "Send reply →";
  elements.aiConversationPrivacy.textContent = tutorCapability.privacyMessage;

  elements.aiConversationFeedback.classList.toggle("hidden", !evaluation);
  elements.aiConversationFeedback.classList.toggle(
    "incorrect",
    Boolean(evaluation && evaluation.verdict === "needs_revision")
  );
  if (evaluation) {
    const verdictLabels = {
      natural: "Natural reply",
      understandable: "Clear and understandable",
      needs_revision: state.retrying ? "One focused retry" : "Coach correction"
    };
    elements.aiConversationFeedbackTitle.textContent =
      verdictLabels[evaluation.verdict] || "Conversation feedback";
    elements.aiConversationCorrection.textContent =
      evaluation.corrected && evaluation.corrected !== evaluation.original
        ? "Try: " + evaluation.corrected
        : "Your meaning came through.";
    elements.aiConversationExplanation.textContent = evaluation.explanation;
    elements.aiConversationStrength.textContent = evaluation.strength
      ? "What worked: " + evaluation.strength
      : "";
  }

  elements.aiConversationError.textContent = state.error;
  elements.aiConversationError.classList.toggle("hidden", !state.error);

  if (!state.loading) {
    window.setTimeout(function () {
      if (conversationState === state) {
        elements.aiConversationInput.focus();
      }
    }, 0);
  }
}

async function submitAiConversationReply() {
  if (
    !conversationState ||
    conversationState.mode !== "ai" ||
    conversationState.loading
  ) {
    return;
  }

  const state = conversationState;
  const text = elements.aiConversationInput.value.trim();

  if (!text) {
    state.error = "Write a short Chinese reply before sending.";
    renderAiConversationTurn();
    return;
  }

  const requestId = state.requestId + 1;
  state.requestId = requestId;
  state.loading = true;
  state.error = "";
  renderAiConversationTurn();

  const messages = state.history.flatMap(function (exchange) {
    return [
      { role: "partner", text: exchange.partner.hanzi },
      { role: "learner", text: exchange.reply.hanzi }
    ];
  });
  messages.push({ role: "partner", text: state.currentPartner.hanzi });

  try {
    const response = await fetch("/api/tutor/conversation", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text,
        level: selectedLevel,
        attempt: state.retrying ? "retry" : "first",
        turnNumber: state.turnNumber,
        maxTurns: state.maxTurns,
        scenario: {
          title: conversationLesson.title,
          description: conversationLesson.scenario,
          partnerName: conversationLesson.partnerName,
          partnerRole: conversationLesson.partnerRole
        },
        messages: messages.slice(-10),
        targetVocabulary: [],
        learnerPreferences: {
          goal: personalization.learningGoal,
          focusSkill: personalization.focusSkill,
          interest: personalization.interest,
          supportMode: personalization.supportMode
        }
      })
    });
    const payload = await response.json().catch(function () {
      return {};
    });

    if (!response.ok || !payload.turn || !payload.turn.evaluation) {
      throw new Error(
        payload.error || "The conversation partner could not reply. Try again."
      );
    }

    if (
      conversationState !== state ||
      state.requestId !== requestId ||
      state.mode !== "ai"
    ) {
      return;
    }

    const turn = payload.turn;
    const evaluation = turn.evaluation;
    state.loading = false;
    state.feedback = turn;

    if (window.CFZLearningModel) {
      window.CFZLearningModel.recordEvent({
        skill: "production",
        level: selectedLevel,
        source: "ai-conversation",
        itemId:
          selectedLevel + "-ai-conversation-" + String(state.turnNumber),
        correct: evaluation.verdict !== "needs_revision"
      });
    }

    if (evaluation.retryRequired && !state.retrying) {
      state.retrying = true;
      elements.aiConversationInput.value = "";
      elements.aiConversationCharacterCount.textContent = "0";
      if (window.CFZMotion) {
        window.CFZMotion.react("incorrect");
      }
      renderAiConversationTurn();
      return;
    }

    const accepted = evaluation.verdict !== "needs_revision";
    const displayedReply = accepted ? text : evaluation.corrected || text;
    state.history.push({
      partner: { ...state.currentPartner },
      reply: {
        hanzi: displayedReply,
        pinyin: "",
        meaning: accepted ? "Your reply" : "Coach-corrected reply"
      },
      answeredNaturally: accepted,
      ai: true
    });
    state.evaluations.push(evaluation);
    if (accepted) {
      state.successfulTurns += 1;
    }
    if (Array.isArray(turn.newWords)) {
      turn.newWords.forEach(function (word) {
        if (
          word.hanzi &&
          !state.newWords.some(function (savedWord) {
            return savedWord.hanzi === word.hanzi;
          })
        ) {
          state.newWords.push(word);
        }
      });
      state.newWords = state.newWords.slice(0, 8);
    }

    state.currentPartner = {
      hanzi: turn.partnerReply.hanzi || "我们继续吧。",
      pinyin: turn.partnerReply.pinyin || "Wǒmen jìxù ba.",
      meaning: turn.partnerReply.translation || "Let us continue."
    };
    state.summary = turn.session.summary || state.summary;
    state.reviewFocus = turn.session.reviewFocus || state.reviewFocus;
    state.retrying = false;
    state.feedback = null;
    elements.aiConversationInput.value = "";
    elements.aiConversationCharacterCount.textContent = "0";

    if (turn.session.complete || state.turnNumber >= state.maxTurns) {
      state.closingPartner = { ...state.currentPartner };
      if (window.CFZMotion) {
        window.CFZMotion.react("complete");
      }
      renderConversationTranscript();
      renderConversationComplete();
      return;
    }

    state.turnNumber += 1;
    if (window.CFZMotion) {
      window.CFZMotion.react(accepted ? "correct" : "complete");
    }
    renderAiConversationTurn();
  } catch (error) {
    if (conversationState !== state || state.requestId !== requestId) {
      return;
    }

    state.loading = false;
    state.error =
      error && error.message
        ? error.message
        : "The optional AI partner is unavailable. Try the guided roleplay instead.";
    renderAiConversationTurn();
  }
}

function getActiveConversationTurn() {
  return conversationState && conversationLesson
    ? conversationLesson.turns[conversationState.index]
    : null;
}

function getCorrectConversationChoice(turn) {
  return turn
    ? turn.choices.find(function (choice) {
        return choice.correct;
      })
    : null;
}

function renderConversationTurn() {
  if (!conversationState || !conversationLesson) {
    return;
  }

  const totalTurns = conversationLesson.turns.length;
  const turn = getActiveConversationTurn();

  renderConversationTranscript();

  if (!turn) {
    renderConversationComplete();
    return;
  }

  const visibleTurn = conversationState.index + 1;
  const progressPercentage = Math.round((visibleTurn / totalTurns) * 100);
  const bestReply = getCorrectConversationChoice(turn);
  const selectedChoice = conversationState.answered
    ? turn.choices[conversationState.selectedIndex]
    : null;

  renderConversationCoachRail();
  elements.conversationTurn.classList.remove("hidden");
  elements.conversationComplete.classList.add("hidden");
  elements.conversationCount.textContent =
    "Turn " + visibleTurn + " of " + totalTurns;
  elements.conversationScore.textContent =
    conversationState.score +
    (conversationState.score === 1 ? " natural reply" : " natural replies");
  elements.conversationProgress.setAttribute("aria-valuenow", String(visibleTurn));
  elements.conversationProgress.setAttribute("aria-valuemax", String(totalTurns));
  elements.conversationProgressFill.style.width = progressPercentage + "%";
  elements.conversationSpeaker.textContent =
    conversationLesson.partnerName + " · " + conversationLesson.partnerRole;
  elements.conversationPrompt.textContent = turn.partner.hanzi;
  elements.conversationPromptPinyin.textContent = turn.partner.pinyin;
  elements.conversationPromptMeaning.textContent = turn.partner.meaning;
  elements.conversationPromptAudioButton.setAttribute(
    "aria-label",
    "Hear " + conversationLesson.partnerName + " say " + turn.partner.hanzi
  );

  elements.conversationChoices.innerHTML = "";
  turn.choices.forEach(function (choice, index) {
    const button = document.createElement("button");
    const hanzi = document.createElement("strong");
    const pinyin = document.createElement("span");
    const meaning = document.createElement("small");

    button.type = "button";
    button.className = "conversation-choice";
    button.dataset.conversationChoice = String(index);
    button.disabled = conversationState.answered;
    button.setAttribute(
      "aria-label",
      choice.hanzi + ". " + choice.meaning
    );
    hanzi.textContent = choice.hanzi;
    pinyin.textContent = choice.pinyin;
    meaning.textContent = choice.meaning;
    button.append(hanzi, pinyin, meaning);

    if (conversationState.answered && choice.correct) {
      button.classList.add("correct");
    } else if (
      conversationState.answered &&
      index === conversationState.selectedIndex
    ) {
      button.classList.add("incorrect");
    }

    elements.conversationChoices.appendChild(button);
  });

  elements.conversationFeedback.classList.toggle(
    "hidden",
    !conversationState.answered
  );
  elements.nextConversationButton.classList.toggle(
    "hidden",
    !conversationState.answered
  );

  if (conversationState.answered) {
    elements.conversationFeedback.classList.toggle(
      "correct",
      Boolean(selectedChoice && selectedChoice.correct)
    );
    elements.conversationFeedback.classList.toggle(
      "incorrect",
      Boolean(selectedChoice && !selectedChoice.correct)
    );
    elements.conversationFeedbackTitle.textContent =
      selectedChoice && selectedChoice.correct
        ? "Natural reply"
        : "A more natural reply";
    elements.conversationFeedbackAnswer.textContent = bestReply
      ? bestReply.hanzi + " · " + bestReply.pinyin + " · " + bestReply.meaning
      : "";
    elements.conversationFeedbackExplanation.textContent = turn.explanation;
    elements.conversationReplyAudioButton.setAttribute(
      "aria-label",
      "Hear the best reply " + (bestReply ? bestReply.hanzi : "")
    );
    elements.nextConversationButton.textContent =
      visibleTurn === totalTurns ? "Finish conversation →" : "Next turn →";
  }
}

function answerConversationTurn(choiceIndex) {
  const turn = getActiveConversationTurn();

  if (
    !turn ||
    conversationState.answered ||
    !Number.isInteger(choiceIndex) ||
    !turn.choices[choiceIndex]
  ) {
    return;
  }

  conversationState.answered = true;
  conversationState.selectedIndex = choiceIndex;
  const answeredNaturally = turn.choices[choiceIndex].correct;

  if (answeredNaturally) {
    conversationState.score += 1;
  }

  if (window.CFZLearningModel) {
    window.CFZLearningModel.recordEvent({
      skill: "production",
      level: selectedLevel,
      source: "conversation",
      itemId: turn.id || "conversation-" + conversationState.index,
      correct: answeredNaturally
    });
  }
  if (window.CFZMotion) {
    window.CFZMotion.react(answeredNaturally ? "correct" : "incorrect");
  }

  renderConversationTurn();
}

function nextConversationTurn() {
  const turn = getActiveConversationTurn();

  if (!turn || !conversationState.answered) {
    return;
  }

  conversationState.history.push({
    partner: turn.partner,
    reply: getCorrectConversationChoice(turn),
    answeredNaturally: turn.choices[conversationState.selectedIndex].correct
  });
  conversationState.index += 1;
  conversationState.answered = false;
  conversationState.selectedIndex = null;
  renderConversationTurn();
}

function renderConversationTranscript() {
  elements.conversationTranscript.innerHTML = "";

  if (!conversationState || conversationState.history.length === 0) {
    elements.conversationTranscript.classList.add("hidden");
    return;
  }

  elements.conversationTranscript.classList.remove("hidden");
  conversationState.history.forEach(function (exchange) {
    const partnerBubble = createConversationBubble(
      conversationLesson.partnerName,
      exchange.partner,
      "partner"
    );
    const learnerBubble = createConversationBubble(
      "You",
      exchange.reply,
      exchange.answeredNaturally ? "learner" : "learner corrected"
    );

    elements.conversationTranscript.append(partnerBubble, learnerBubble);
  });

  if (
    conversationState.mode === "ai" &&
    conversationState.closingPartner
  ) {
    elements.conversationTranscript.appendChild(
      createConversationBubble(
        conversationLesson.partnerName,
        conversationState.closingPartner,
        "partner"
      )
    );
  }
}

function createConversationBubble(speaker, line, className) {
  const bubble = document.createElement("article");
  const label = document.createElement("span");
  const hanzi = document.createElement("strong");
  const translation = document.createElement("small");

  bubble.className = "conversation-bubble " + className;
  label.textContent = speaker;
  hanzi.textContent = line.hanzi;
  translation.textContent = line.meaning;
  bubble.append(label, hanzi, translation);
  return bubble;
}

function renderConversationComplete() {
  const isAiConversation = conversationState.mode === "ai";
  const totalTurns = isAiConversation
    ? conversationState.maxTurns
    : conversationLesson.turns.length;
  const score = isAiConversation
    ? conversationState.successfulTurns
    : conversationState.score;

  renderConversationCoachRail();

  if (
    conversationState.dailyMissionId &&
    !conversationState.completionRecorded
  ) {
    recordAdaptiveTodayMissionCompletion(
      conversationState.dailyMissionId
    );
    conversationState.completionRecorded = true;
    saveProgress();
  }
  markFirstLessonCompleted("conversation");
  completeConnectedSessionActivity("conversation", {
    score: score,
    total: totalTurns,
    naturalReplyRate: totalTurns
      ? Math.round((score / totalTurns) * 100)
      : 0,
    level: selectedLevel
  });
  elements.conversationTurn.classList.add("hidden");
  elements.aiConversationTurn.classList.add("hidden");
  elements.conversationComplete.classList.remove("hidden");
  elements.conversationCount.textContent = isAiConversation
    ? "Live conversation complete"
    : "Conversation complete";
  elements.conversationScore.textContent =
    score + (isAiConversation ? " successful replies" : " natural replies");
  elements.conversationProgress.setAttribute("aria-valuenow", String(totalTurns));
  elements.conversationProgressFill.style.width = "100%";
  elements.conversationFinalScore.textContent = score + "/" + totalTurns;
  if (isAiConversation) {
    const vocabulary = conversationState.newWords
      .map(function (word) {
        return word.hanzi + " (“" + word.meaning + "”)";
      })
      .join(", ");
    elements.conversationFinalMessage.textContent = [
      conversationState.summary ||
        "You completed a five-turn conversation at your current HSK level.",
      conversationState.reviewFocus
        ? "Review focus: " + conversationState.reviewFocus
        : "",
      vocabulary ? "New language: " + vocabulary + "." : ""
    ]
      .filter(Boolean)
      .join(" ");
    elements.repeatConversationButton.textContent =
      "Try a new live conversation";
  } else {
    elements.conversationFinalMessage.textContent =
      score === totalTurns
        ? "Excellent. Every reply kept the conversation natural."
        : score >= Math.ceil(totalTurns / 2)
          ? "Good conversation. Replay it once to strengthen the corrected replies."
          : "Replay the roleplay and listen closely to each best reply.";
    elements.repeatConversationButton.textContent =
      "Try this conversation again";
  }
  elements.returnToPracticeButton.textContent = connectedSessionHasNextStep()
    ? "Continue guided session →"
    : "Return to Practice";
}

function startPractice(config) {
  resultNextUnitId = null;
  const kind = ["test", "grammar", "trial"].includes(config.kind)
    ? config.kind
    : "practice";
  const requestedDailyMissionId = ["focus", "repair", "growth"].includes(
    config.dailyMissionId
  )
    ? config.dailyMissionId
    : ["focus", "repair", "growth"].includes(activeDailyPathMissionId)
      ? activeDailyPathMissionId
      : "";
  const normalizedConfig = {
    scope: config.scope || "all",
    mode:
      kind === "test"
        ? "mixed"
        : kind === "grammar"
          ? "grammar"
          : config.mode || "meaning",
    review: Boolean(config.review),
    kind: kind,
    count: kind === "test" ? 40 : Number(config.count) || 10,
    personalized: Boolean(config.personalized),
    dailyMissionId: requestedDailyMissionId,
    origin: ["journey", "brain", "today"].includes(config.origin)
      ? config.origin
      : "practice"
  };
  const sourceWords =
    kind === "grammar"
      ? normalizedConfig.review
        ? getGrammarMistakeExercises()
        : grammarExercises
      : getPracticeWords(normalizedConfig);

  if (!sourceWords.length) {
    return;
  }

  const sessionWords =
    kind === "grammar"
      ? shuffle(sourceWords).slice(0, normalizedConfig.count)
      : normalizedConfig.scope === "srs-due"
        ? shuffle(sourceWords).slice(0, normalizedConfig.count)
      : buildSessionWords(
          sourceWords,
          normalizedConfig.count,
          normalizedConfig
        );
  const mixedModes = shuffle(["meaning", "hanzi", "pinyin"]);

  if (requestedDailyMissionId === activeDailyPathMissionId) {
    activeDailyPathMissionId = "";
  }

  quizState = {
    config: normalizedConfig,
    questions: sessionWords.map(function (word, index) {
      if (kind === "grammar") {
        return buildGrammarQuestion(word);
      }

      const mode =
        normalizedConfig.mode === "mixed"
          ? mixedModes[index % mixedModes.length]
          : normalizedConfig.mode;

      return buildQuestion(word, mode);
    }),
    index: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    originalQuestionCount: sessionWords.length,
    repairAttempts: 0,
    repairRecovered: 0,
    locked: false,
    responses: [],
    practicePlan: buildPracticePlanSnapshot(normalizedConfig)
  };

  lastPracticePlan = quizState.practicePlan;
  lastPracticeConfig = normalizedConfig;
  elements.exitQuizButton.textContent = "← Back";
  showView("quiz-view");
  renderQuestion();
}

function buildPracticePlanSnapshot(config) {
  const adaptivePlan = getAdaptiveStudyPlan();
  const sessionSkill = mapPracticeModeToSkill(config.mode);
  const sessionFocusLabel = formatScholarSkill(sessionSkill);
  const followsAdaptivePlan =
    config.personalized ||
    config.origin === "journey" ||
    config.origin === "today";

  return {
    source: followsAdaptivePlan ? adaptivePlan.source : "manual",
    sourceLabel: followsAdaptivePlan
      ? adaptivePlan.sourceLabel
      : "SELF-DIRECTED MISSION",
    focusLabel: sessionFocusLabel,
    reason: followsAdaptivePlan
      ? adaptivePlan.reason
      : "You opened this " +
        sessionFocusLabel.toLowerCase() +
        " session directly. Its results will still become evidence for your adaptive plan.",
    evidence: followsAdaptivePlan
      ? adaptivePlan.evidence
      : "Learner-selected activity · evidence begins with this session",
    goalLabel: adaptivePlan.goalLabel,
    interestLabel: adaptivePlan.interestLabel,
    minutes: adaptivePlan.minutes,
    steps: getQuizMissionSteps(sessionSkill, config)
  };
}

function getQuizMissionSteps(skill, config) {
  if (config.kind === "test") {
    return [
      "Recall across several skills",
      "Hold accuracy through mixed questions",
      "Use the score to guide the next route"
    ];
  }

  const steps = {
    vocabulary: [
      "Retrieve meaning before guessing",
      "Strengthen uncertain words",
      "Save misses for targeted review"
    ],
    listening: [
      "Hear the complete sound first",
      "Connect tone and sound to meaning",
      "Repair sounds that slipped"
    ],
    reading: [
      "Read before checking choices",
      "Switch between word directions",
      "Prove flexible recognition"
    ],
    grammar: [
      "Read the whole sentence",
      "Find the broken relationship",
      "Save the corrected pattern"
    ],
    hanzi: [
      "Picture the character form",
      "Connect form, sound, and meaning",
      "Repair uncertain characters"
    ]
  };

  return steps[skill] || steps.vocabulary;
}

function renderQuizMissionContext() {
  if (!quizState || !quizState.practicePlan) {
    return;
  }

  const plan = quizState.practicePlan;
  elements.quizSessionBrandLabel.textContent = plan.sourceLabel;
  elements.quizSessionBrandTitle.textContent =
    plan.focusLabel + " mission";
  elements.quizFocusLabel.textContent = plan.focusLabel;
  elements.quizMissionSource.textContent = plan.sourceLabel;
  elements.quizMissionTitle.textContent =
    plan.focusLabel + " · " + quizState.questions.length + "-challenge route";
  elements.quizMissionReason.textContent = plan.reason;
  elements.quizMissionGoal.textContent = plan.goalLabel;
  elements.quizMissionContext.textContent = plan.interestLabel;
  elements.quizMissionTime.textContent = plan.minutes + " minutes";

  elements.quizMissionStages.forEach(function (stage, index) {
    const title = stage.querySelector("strong");
    if (title) {
      title.textContent = plan.steps[index];
    }
  });
}

function updateQuizMissionStage() {
  if (!quizState || !elements.quizMissionStages.length) {
    return;
  }

  const total = quizState.questions.length;
  const stageIndex =
    total <= 1
      ? 0
      : Math.min(2, Math.floor((quizState.index * 3) / total));

  elements.quizMissionStages.forEach(function (stage, index) {
    stage.classList.toggle("active", index === stageIndex);
    stage.classList.toggle("complete", index < stageIndex);
  });
}

function getQuizCoachCopy(modePresentation) {
  if (!quizState || !quizState.practicePlan) {
    return modePresentation.coach;
  }

  const visibleNumber = quizState.index + 1;
  const total = quizState.questions.length;
  const plan = quizState.practicePlan;

  if (visibleNumber === 1) {
    return (
      "Your " +
      plan.focusLabel.toLowerCase() +
      " mission starts with retrieval. " +
      modePresentation.coach
    );
  }

  if (visibleNumber === total) {
    return (
      "Final proof: answer from memory before checking the choices. " +
      modePresentation.coach
    );
  }

  if (visibleNumber === Math.ceil(total / 2)) {
    return (
      "You are halfway through your " +
      plan.minutes +
      "-minute route. " +
      modePresentation.coach
    );
  }

  return modePresentation.coach;
}

function getPracticeWords(config) {
  if (config.scope === "brain") {
    return brainPracticeWords;
  }

  if (config.scope === "srs-due") {
    return getDueWords();
  }

  if (config.review) {
    return getMistakeWords();
  }

  if (config.scope === "all") {
    return allWords;
  }

  if (config.scope.startsWith("realm-")) {
    const realmIndex = Number(config.scope.replace("realm-", ""));
    const realmUnits = curriculum.units.slice(
      realmIndex * PATH_CHAPTER_SIZE,
      realmIndex * PATH_CHAPTER_SIZE + PATH_CHAPTER_SIZE
    );

    return realmUnits.flatMap(function (unit) {
      return unit.words;
    });
  }

  const unit = curriculum.units.find(function (candidate) {
    return candidate.id === config.scope;
  });

  return unit ? unit.words : [];
}

function getMistakeWords() {
  return Object.entries(progress.mistakes)
    .filter(function (entry) {
      return entry[1] > 0;
    })
    .sort(function (a, b) {
      return b[1] - a[1];
    })
    .map(function (entry) {
      return allWords.find(function (word) {
        return word.id === entry[0];
      });
    })
    .filter(Boolean);
}

function getGrammarMistakeExercises() {
  return Object.entries(progress.grammarMistakes)
    .filter(function (entry) {
      return entry[1] > 0;
    })
    .sort(function (a, b) {
      return b[1] - a[1];
    })
    .map(function (entry) {
      return grammarExercises.find(function (exercise) {
        return exercise.id === entry[0];
      });
    })
    .filter(Boolean);
}

function buildSessionWords(sourceWords, count, config = {}) {
  if (window.CFZPracticeSelection) {
    const recentWordIds =
      !config.review && config.kind === "practice"
        ? window.CFZPracticeSelection.getRecentWordIds(
            progress.sessionHistory,
            selectedLevel,
            RECENT_VOCABULARY_SESSION_LIMIT
          )
        : new Set();

    if (!config.review && config.kind === "practice") {
      progress.recentPracticeWordIds.forEach(function (wordId) {
        recentWordIds.add(wordId);
      });
    }

    return window.CFZPracticeSelection.selectSessionWords(
      sourceWords,
      allWords,
      count,
      {
        recentWordIds,
        randomize: shuffle,
        getPriorityScore: getWordPriorityScore
      }
    );
  }

  const selected = shuffle(sourceWords)
    .sort(function (a, b) {
      return getWordPriorityScore(b) - getWordPriorityScore(a);
    })
    .slice(0, count);

  if (selected.length < count) {
    const selectedIds = new Set(
      selected.map(function (word) {
        return word.id;
      })
    );
    const extras = shuffle(
      allWords.filter(function (word) {
        return !selectedIds.has(word.id);
      })
    ).slice(0, count - selected.length);

    return selected.concat(extras);
  }

  return selected;
}

function normalizeQuizOption(value) {
  return String(value || "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z0-9\u3400-\u9fff]/g, "");
}

function normalizeQuizMeaning(value) {
  return window.CfzLanguageTools && window.CfzLanguageTools.normalizeMeaning
    ? window.CfzLanguageTools.normalizeMeaning(value)
    : normalizeQuizOption(value);
}

function getDistractorPriority(candidate, word, mode) {
  const candidateValue = getAnswerValue(candidate, mode);
  const correctValue = getAnswerValue(word, mode);
  let score = 0;

  if (candidate.unitId && candidate.unitId === word.unitId) {
    score += 1000;
  }

  if (
    Number.isFinite(Number(candidate.officialOrder)) &&
    Number.isFinite(Number(word.officialOrder))
  ) {
    score += Math.max(
      0,
      80 - Math.abs(Number(candidate.officialOrder) - Number(word.officialOrder))
    );
  }

  score += Math.max(
    0,
    20 - Math.abs(Array.from(candidateValue).length - Array.from(correctValue).length)
  );

  return score;
}

function buildQuestionDistractors(word, mode, correctAnswer) {
  const seenAnswers = new Set([normalizeQuizOption(correctAnswer)]);
  const correctMeaning = normalizeQuizMeaning(word.meaning);
  const distractors = [];
  const eligibleCandidates = window.CFZPracticeSelection
    ? window.CFZPracticeSelection.filterEquivalentMeaningCandidates(
        allWords,
        word
      )
    : allWords.filter(function (candidate) {
        return (
          candidate.id !== word.id &&
          normalizeQuizMeaning(candidate.meaning) !== correctMeaning
        );
      });
  const candidates = shuffle(
    eligibleCandidates
  ).sort(function (left, right) {
    return (
      getDistractorPriority(right, word, mode) -
      getDistractorPriority(left, word, mode)
    );
  });

  candidates.forEach(function (candidate) {
    if (distractors.length >= 3) {
      return;
    }

    const value = getAnswerValue(candidate, mode);
    const normalizedValue = normalizeQuizOption(value);

    if (!normalizedValue || seenAnswers.has(normalizedValue)) {
      return;
    }

    seenAnswers.add(normalizedValue);
    distractors.push(value);
  });

  return distractors;
}

function buildVocabularyQuestionExplanation(word, mode) {
  let explanation;

  if (mode === "hanzi") {
    explanation =
      "The Chinese word for “" +
      word.meaning +
      "” is " +
      word.hanzi +
      ", pronounced " +
      word.pinyin +
      ".";
  } else if (mode === "pinyin") {
    explanation =
      word.hanzi +
      " is pronounced " +
      word.pinyin +
      " and means “" +
      word.meaning +
      ".”";
  } else if (mode === "listening") {
    explanation =
      "You heard " +
      word.hanzi +
      " (" +
      word.pinyin +
      "), meaning “" +
      word.meaning +
      ".”";
  } else {
    explanation =
      word.hanzi +
      " (" +
      word.pinyin +
      ") means “" +
      word.meaning +
      ".”";
  }

  if (
    word.example &&
    word.example.hanzi &&
    word.example.pinyin &&
    word.example.meaning
  ) {
    explanation +=
      "\nExample: " +
      word.example.hanzi +
      " (" +
      word.example.pinyin +
      ") — " +
      word.example.meaning;
  }

  return explanation;
}

function buildQuestion(word, mode) {
  let prompt = word.hanzi;
  let support = word.pinyin;
  let direction = "Choose the English meaning";
  let correctAnswer = word.meaning;

  if (mode === "hanzi") {
    prompt = word.meaning;
    support = "Choose the correct Chinese word";
    direction = "Recall the characters";
    correctAnswer = word.hanzi;
  }

  if (mode === "pinyin") {
    prompt = word.hanzi;
    support = word.meaning;
    direction = "Choose the correct pinyin";
    correctAnswer = word.pinyin;
  }

  if (mode === "listening") {
    prompt = "What did you hear?";
    support = "Play the Mandarin audio, then choose the English meaning.";
    direction = "Listening challenge";
    correctAnswer = word.meaning;
  }

  const distractors = buildQuestionDistractors(word, mode, correctAnswer);

  return {
    word: word,
    mode: mode,
    prompt: prompt,
    support: support,
    direction: direction,
    correctAnswer: correctAnswer,
    options: shuffle([correctAnswer].concat(distractors)),
    explanation: buildVocabularyQuestionExplanation(word, mode)
  };
}

function buildGrammarQuestion(exercise) {
  return {
    word: null,
    grammarId: exercise.id,
    mode: "grammar",
    prompt: "Find the sentence that needs correction",
    support: "Grammar focus · " + exercise.focus,
    direction: "One answer is intentionally incorrect",
    correctAnswer: exercise.answer,
    options: shuffle(exercise.options),
    correction: exercise.correction,
    explanation: exercise.explanation
  };
}

function getAnswerValue(word, mode) {
  if (mode === "hanzi") {
    return word.hanzi;
  }

  if (mode === "pinyin") {
    return word.pinyin;
  }

  return word.meaning;
}

function getQuizModePresentation(mode) {
  const presentations = {
    meaning: {
      symbol: "意",
      coach: "Read the Chinese first. Connect it to an idea before checking the choices."
    },
    hanzi: {
      symbol: "字",
      coach: "Picture the characters in your mind, then compare their shape carefully."
    },
    pinyin: {
      symbol: "音",
      coach: "Say the word quietly and listen for both its sound and tone."
    },
    listening: {
      symbol: "听",
      coach: "Listen once for the whole word, then replay only if you need confirmation."
    },
    grammar: {
      symbol: "修",
      coach: "Read every sentence completely. Look for the relationship between its parts."
    }
  };

  return presentations[mode] || {
    symbol: "练",
    coach: "Take your time and retrieve the answer before choosing."
  };
}

function renderQuestion() {
  if (!quizState || quizState.index >= quizState.questions.length) {
    finishPractice();
    return;
  }

  const question = quizState.questions[quizState.index];
  const visibleNumber = quizState.index + 1;
  const percentage = Math.round(
    (visibleNumber / quizState.questions.length) * 100
  );
  const modePresentation = getQuizModePresentation(question.mode);
  const isRepairRetry = Boolean(question.repairRetry);

  quizState.locked = false;
  quizState.questionStartedAt = Date.now();
  elements.quizMissionBrief.open = false;
  renderQuizMissionContext();
  updateQuizMissionStage();
  elements.quizSessionShell.dataset.mode = question.mode;
  elements.quizModeSymbol.textContent = modePresentation.symbol;
  elements.quizCoachCopy.textContent = isRepairRetry
    ? "Delayed retrieval: recall the correction before looking for clues."
    : getQuizCoachCopy(modePresentation);
  elements.quizCount.textContent =
    "Question " + visibleNumber + " of " + quizState.questions.length;
  elements.quizScore.textContent =
    quizState.config.kind === "test"
      ? "Score hidden"
      : quizState.score + " correct";
  renderQuizMomentum();
  elements.quizProgressTrack.setAttribute("aria-valuenow", String(visibleNumber));
  elements.quizProgressTrack.setAttribute(
    "aria-valuemax",
    String(quizState.questions.length)
  );
  elements.quizProgressFill.style.width = percentage + "%";
  elements.quizDirection.textContent = isRepairRetry
    ? "Memory repair"
    : question.direction;
  elements.quizQuestion.textContent = question.prompt;
  elements.quizQuestion.classList.toggle(
    "long-question",
    question.mode === "grammar" || question.prompt.length > 18
  );
  elements.quizQuestion
    .closest(".quiz-card")
    .classList.toggle("grammar-quiz", question.mode === "grammar");
  const quizSupport = isRepairRetry
    ? "You missed this earlier. Retrieve it again without reopening the explanation."
    : question.support;
  elements.quizSupport.textContent =
    personalization.supportMode === "guided"
      ? quizSupport +
        " Use the direction, choices, and available audio as support."
      : personalization.supportMode === "independent" && !isRepairRetry
        ? "Chinese first. Retrieve your answer before using the choices. " +
          quizSupport
        : quizSupport;
  elements.quizAudioButton.classList.toggle(
    "hidden",
    question.mode !== "listening"
  );
  elements.quizAudioButton.setAttribute(
    "aria-label",
    question.mode === "listening" && question.word
      ? "Play Mandarin audio for question " + visibleNumber
      : "Play Mandarin audio"
  );
  elements.quizFeedback.className = "quiz-feedback hidden";
  elements.quizFeedbackSymbol.textContent = "✓";
  elements.quizFeedbackCoach.textContent = "";
  elements.quizFeedbackCoach.classList.add("hidden");
  elements.quizCard.classList.remove(
    "question-entering",
    "question-resolved-correct",
    "question-resolved-incorrect"
  );
  void elements.quizCard.offsetWidth;
  elements.quizCard.classList.add("question-entering");
  elements.nextQuestionButton.classList.add("hidden");
  elements.nextQuestionButton.textContent =
    visibleNumber === quizState.questions.length
      ? "See results →"
      : question.mode === "grammar"
        ? "Next question →"
        : "Next word →";

  elements.quizAnswers.innerHTML = question.options
    .map(function (option, optionIndex) {
      const optionContent =
        '<span class="answer-choice-label">' +
        String.fromCharCode(65 + optionIndex) +
        '</span><span class="answer-choice-text">' +
        escapeHtml(option) +
        "</span>";

      return (
        '<button class="answer-button' +
        (question.mode === "grammar" ? " sentence-answer" : " choice-answer") +
        '" type="button" data-answer="' +
        escapeAttribute(option) +
        '">' +
        optionContent +
        "</button>"
      );
    })
    .join("");

  Array.from(elements.quizAnswers.querySelectorAll(".answer-button")).forEach(
    function (button) {
      button.addEventListener("click", function () {
        checkAnswer(button.dataset.answer);
      });
    }
  );

  elements.quizQuestion.focus();
}

function renderQuizMomentum() {
  if (!quizState || !elements.quizMomentum) {
    return;
  }

  const streak = Number(quizState.streak) || 0;
  const label = elements.quizMomentum.querySelector("span");

  elements.quizMomentum.classList.toggle("is-hot", streak >= 3);
  label.textContent =
    streak >= 3
      ? streak + " answer chain"
      : streak > 0
        ? streak + " correct"
        : "Build a chain";
}

function checkAnswer(selectedAnswer) {
  if (!quizState || quizState.locked) {
    return;
  }

  quizState.locked = true;
  const question = quizState.questions[quizState.index];
  const isCorrect = selectedAnswer === question.correctAnswer;
  const isTest = quizState.config.kind === "test";
  const isRepairRetry = Boolean(question.repairRetry);
  const questionIsGrammar = question.mode === "grammar";
  const responseTimeMs = Number.isFinite(quizState.questionStartedAt)
    ? Math.max(Date.now() - quizState.questionStartedAt, 0)
    : null;
  const mistake =
    !isCorrect &&
    window.CFZMasteryEngine &&
    typeof window.CFZMasteryEngine.classifyMistake === "function"
      ? window.CFZMasteryEngine.classifyMistake(question.mode)
      : null;
  const answerButtons = Array.from(
    elements.quizAnswers.querySelectorAll(".answer-button")
  );

  quizState.streak = isCorrect ? (Number(quizState.streak) || 0) + 1 : 0;
  quizState.bestStreak = Math.max(
    Number(quizState.bestStreak) || 0,
    quizState.streak
  );
  renderQuizMomentum();
  elements.quizCard.classList.remove("question-entering");
  elements.quizCard.classList.add(
    isCorrect
      ? "question-resolved-correct"
      : "question-resolved-incorrect"
  );

  answerButtons.forEach(function (button) {
    button.disabled = true;

    if (!isTest && button.dataset.answer === question.correctAnswer) {
      button.classList.add("correct-answer");
      button.dataset.resultLabel = "Correct answer";
    }

    if (
      button.dataset.answer === selectedAnswer &&
      selectedAnswer !== question.correctAnswer &&
      !isTest
    ) {
      button.classList.add("incorrect-answer");
      button.dataset.resultLabel = "Your choice";
    }

    if (isTest && button.dataset.answer === selectedAnswer) {
      button.classList.add("selected-answer");
    }
  });

  quizState.responses.push({
    questionNumber: quizState.index + 1,
    question: question,
    selectedAnswer: selectedAnswer,
    correct: isCorrect,
    repairRetry: isRepairRetry,
    repairSourceQuestion: question.repairSourceQuestion || null,
    responseTimeMs: responseTimeMs,
    mistakeType: mistake ? mistake.id : null,
    mistakeLabel: mistake ? mistake.label : null
  });

  if (isRepairRetry) {
    quizState.repairAttempts += 1;
    quizState.repairRecovered += Number(isCorrect);
  }

  if (window.CFZLearningModel && !isRepairRetry) {
    window.CFZLearningModel.recordEvent({
      skill: mapPracticeModeToSkill(question.mode),
      level: selectedLevel,
      source: quizState.config.review
        ? "review"
        : quizState.config.kind || "practice",
      itemId: questionIsGrammar
        ? question.grammarId
        : question.word
          ? question.word.id
          : "",
      correct: isCorrect,
      mode: question.mode,
      responseTimeMs: responseTimeMs,
      mistakeType: mistake ? mistake.id : "",
      mistakeLabel: mistake ? mistake.label : "",
      repair: mistake ? mistake.repair : ""
    });
  }
  if (window.CFZMotion && !isTest) {
    window.CFZMotion.react(isCorrect ? "correct" : "incorrect");
  }

  if (!isRepairRetry) {
    progress.totalQuestions += 1;
  }

  if (isCorrect) {
    if (!isRepairRetry) {
      quizState.score += 1;
      progress.totalCorrect += 1;
      if (questionIsGrammar) {
        reduceGrammarMistakeSignal(question.grammarId);
      } else {
        reduceMistakeSignal(question.word.id);
      }
    }
    if (!isTest) {
      elements.quizFeedback.className = "quiz-feedback correct";
      elements.quizFeedbackSymbol.textContent = "✓";
      elements.quizFeedbackTitle.textContent = isRepairRetry
        ? "Correct — memory recovered"
        : "Correct answer";
    }
  } else {
    if (!isRepairRetry) {
      if (questionIsGrammar) {
        progress.grammarMistakes[question.grammarId] =
          (progress.grammarMistakes[question.grammarId] || 0) + 1;
      } else {
        progress.mistakes[question.word.id] =
          (progress.mistakes[question.word.id] || 0) + 1;
      }
    }
    if (!isTest) {
      elements.quizFeedback.className = "quiz-feedback incorrect";
      elements.quizFeedbackSymbol.textContent = "修";
      elements.quizFeedbackTitle.textContent = isRepairRetry
        ? "Not yet — keep this in review"
        : "Not quite";
    }
  }

  if (!isRepairRetry && !questionIsGrammar && question.word) {
    addUnique(progress.seenWords, question.word.id);
    updateWordMastery(question.word.id, isCorrect);
    progress.recentPracticeWordIds = progress.recentPracticeWordIds
      .filter(function (wordId) {
        return wordId !== question.word.id;
      })
      .concat(question.word.id)
      .slice(-30);
  }
  if (!isTest) {
    elements.quizFeedbackDetail.textContent = questionIsGrammar
      ? "Sentence to fix: " +
        question.correctAnswer +
        "\nCorrection: " +
        question.correction +
        "\nRule: " +
        question.explanation
      : "Correct answer: " +
        question.correctAnswer +
        "\n" +
        (isCorrect ? "" : "Your choice: " + selectedAnswer + "\n") +
        question.explanation;
    elements.quizFeedbackCoach.textContent = isRepairRetry
      ? isCorrect
        ? "Recovery confirmed: you retrieved the correction after a delay. The original miss stays in today’s evidence and this item remains in review."
        : "Keep this item in review. Compare the answer once, then retrieve it again in a future session."
      : questionIsGrammar
        ? isCorrect
          ? "Coach move: read the corrected relationship once more before continuing."
          : "Repair move: compare the original and corrected word order aloud. This question will return later."
        : isCorrect
          ? quizState.streak >= 3
            ? "Momentum: " + quizState.streak + " correct answers in a row. Keep retrieving before looking."
            : "Memory move: say the Chinese, pinyin, and meaning together once."
          : "This word is saved for a later review session. Continue to a new word now.";
    elements.quizFeedbackCoach.classList.remove("hidden");
    elements.quizScore.textContent = quizState.score + " correct";
  }
  elements.nextQuestionButton.classList.remove("hidden");
  saveProgress();
  window.requestAnimationFrame(function () {
    elements.quizFeedback.scrollIntoView({ behavior: "auto", block: "nearest" });
  });
}

function reduceMistakeSignal(wordId) {
  if (!progress.mistakes[wordId]) {
    return;
  }

  progress.mistakes[wordId] -= 1;

  if (progress.mistakes[wordId] <= 0) {
    delete progress.mistakes[wordId];
  }
}

function reduceGrammarMistakeSignal(grammarId) {
  if (!progress.grammarMistakes[grammarId]) {
    return;
  }

  progress.grammarMistakes[grammarId] -= 1;

  if (progress.grammarMistakes[grammarId] <= 0) {
    delete progress.grammarMistakes[grammarId];
  }
}

function nextQuestion() {
  if (!quizState || !quizState.locked) {
    return;
  }

  quizState.index += 1;
  renderQuestion();
  window.requestAnimationFrame(function () {
    elements.quizQuestion.scrollIntoView({ behavior: "auto", block: "center" });
  });
}

function buildSessionEvidence(responses, config, percentage) {
  const wordIds = Array.from(
    new Set(
      responses
        .map(function (response) {
          return response.question.word && response.question.word.id;
        })
        .filter(Boolean)
    )
  );
  const breakdown = LEARNING_SKILLS.map(function (skill) {
    const skillResponses = responses.filter(function (response) {
      return mapPracticeModeToSkill(response.question.mode) === skill;
    });
    const correct = skillResponses.filter(function (response) {
      return response.correct;
    }).length;
    const timedResponses = skillResponses
      .map(function (response) {
        return Number(response.responseTimeMs);
      })
      .filter(function (value) {
        return Number.isFinite(value);
      });
    const mistakeTypes = skillResponses.reduce(function (summary, response) {
      if (!response.correct && response.mistakeLabel) {
        summary[response.mistakeLabel] =
          (summary[response.mistakeLabel] || 0) + 1;
      }
      return summary;
    }, {});

    return {
      skill,
      label: formatScholarSkill(skill),
      correct,
      total: skillResponses.length,
      accuracy: skillResponses.length
        ? Math.round((correct / skillResponses.length) * 100)
        : null,
      averageResponseTimeMs: timedResponses.length
        ? Math.round(
            timedResponses.reduce(function (total, value) {
              return total + value;
            }, 0) / timedResponses.length
          )
        : null,
      mistakeTypes
    };
  });
  const testedSkills = breakdown
    .filter(function (item) {
      return item.total > 0;
    })
    .sort(function (left, right) {
      return right.total - left.total || left.accuracy - right.accuracy;
    });
  const primarySkill = testedSkills.length
    ? testedSkills[0].skill
    : mapPracticeModeToSkill(config.mode);
  const previousSession = progress.sessionHistory
    .slice()
    .reverse()
    .find(function (session) {
      return (
        session.level === selectedLevel &&
        session.mode === config.mode &&
        session.kind === config.kind
      );
    });

  return {
    completedAt: new Date().toISOString(),
    level: selectedLevel,
    mode: config.mode,
    kind: config.kind,
    scope: config.scope,
    review: Boolean(config.review),
    wordIds,
    primarySkill,
    percentage,
    previousPercentage: previousSession
      ? Number(previousSession.percentage)
      : null,
    breakdown
  };
}

function recordSessionEvidence(evidence) {
  progress.sessionHistory.push({
    completedAt: evidence.completedAt,
    level: evidence.level,
    mode: evidence.mode,
    kind: evidence.kind,
    scope: evidence.scope,
    review: evidence.review,
    wordIds: evidence.wordIds,
    primarySkill: evidence.primarySkill,
    percentage: evidence.percentage,
    breakdown: evidence.breakdown.map(function (item) {
      return {
        skill: item.skill,
        correct: item.correct,
        total: item.total,
        accuracy: item.accuracy,
        averageResponseTimeMs: item.averageResponseTimeMs,
        mistakeTypes: item.mistakeTypes
      };
    })
  });
  progress.sessionHistory = progress.sessionHistory.slice(
    -SESSION_HISTORY_LIMIT
  );
}

function renderResultLearningEvidence(evidence, mistakes) {
  const previous = evidence.previousPercentage;
  const currentMastery = getCombinedSkillAnalytics();
  const change =
    Number.isFinite(previous) ? evidence.percentage - previous : null;

  if (change === null) {
    elements.resultComparisonValue.textContent = "First baseline";
    elements.resultComparisonCopy.textContent =
      "This is your first comparable " +
      formatModeLabel(evidence.mode).toLowerCase() +
      " session at " +
      LEVELS[evidence.level].label +
      ". Your next attempt will be measured against it.";
  } else {
    elements.resultComparisonValue.textContent =
      (change > 0 ? "+" : "") + change + " points";
    elements.resultComparisonCopy.textContent =
      "Previous comparable attempt: " +
      previous +
      "%. This attempt: " +
      evidence.percentage +
      "%." +
      (change > 0
        ? " Your recall improved."
        : change < 0
          ? " The weaker questions have been moved into focused repair."
          : " Your accuracy is steady; changing question direction is the best next challenge.");
  }

  elements.resultSkillBreakdown.innerHTML = evidence.breakdown
    .map(function (item) {
      const tested = item.total > 0;
      const mastery = currentMastery.find(function (skill) {
        return skill.skill === item.skill;
      });
      const masteryCopy =
        tested && mastery && Number.isFinite(mastery.displayScore)
          ? " · " +
            mastery.displayScore +
            "% mastery · " +
            mastery.confidenceLabel
          : "";

      return (
        '<article class="result-skill-row' +
        (tested ? " tested" : " untested") +
        '"><span><strong>' +
        escapeHtml(item.label) +
        "</strong><small>" +
        (tested
          ? item.correct + " of " + item.total + " correct" + masteryCopy
          : "Not tested in this session") +
        '</small></span><div aria-hidden="true"><i style="width:' +
        (tested ? item.accuracy : 0) +
        '%"></i></div><b>' +
        (tested ? item.accuracy + "%" : "—") +
        "</b></article>"
      );
    })
    .join("");

  if (!mistakes.length) {
    elements.resultQueueTitle.textContent = "Nothing added";
    elements.resultQueueCopy.textContent =
      "No repair is needed. A different question direction will make this knowledge more flexible.";
    return;
  }

  const queueByCause = mistakes.reduce(function (summary, response) {
    const label =
      response.mistakeLabel ||
      (window.CFZMasteryEngine
        ? window.CFZMasteryEngine.classifyMistake(response.question.mode).label
        : formatScholarSkill(mapPracticeModeToSkill(response.question.mode)));
    summary[label] = (summary[label] || 0) + 1;
    return summary;
  }, {});
  const queueParts = Object.keys(queueByCause).map(function (label) {
    return queueByCause[label] + " " + label.toLowerCase();
  });

  elements.resultQueueTitle.textContent =
    mistakes.length +
    (mistakes.length === 1
      ? " exact question added"
      : " exact questions added");
  elements.resultQueueCopy.textContent =
    queueParts.join(" · ") +
    ". Retry only these questions after reading the causes below.";
}

function getMistakeCause(response) {
  const question = response.question;

  if (question.mode === "grammar") {
    return (
      "Grammar relationship: " +
      question.explanation +
      " Use the corrected sentence as the model."
    );
  }

  if (question.mode === "listening") {
    return (
      "Sound-to-meaning recall: connect " +
      question.word.pinyin +
      " with “" +
      question.word.meaning +
      "” before replaying it."
    );
  }

  if (question.mode === "hanzi") {
    return (
      "Character-form recall: you knew the English cue but selected the wrong written form. Compare the shape of " +
      question.word.hanzi +
      " with the other choices."
    );
  }

  if (question.mode === "pinyin") {
    return (
      "Pronunciation recall: match the syllables and tone marks in " +
      question.word.pinyin +
      " to " +
      question.word.hanzi +
      "."
    );
  }

  return (
    "Meaning recall: connect " +
    question.word.hanzi +
    " directly with “" +
    question.word.meaning +
    "” before looking at the choices."
  );
}

function getMistakeRepairModel(response) {
  const question = response.question;

  if (question.mode === "grammar") {
    return (
      question.correction +
      " Read the corrected relationship once, then change one noun or time phrase and say it again."
    );
  }

  if (
    question.word &&
    question.word.example &&
    question.word.example.hanzi
  ) {
    return (
      question.word.example.hanzi +
      " · " +
      question.word.example.meaning
    );
  }

  if (question.word) {
    return (
      question.word.hanzi +
      " (" +
      question.word.pinyin +
      ") means “" +
      question.word.meaning +
      "”. Say the Chinese before looking at the meaning."
    );
  }

  return "Read the corrected answer, cover it, and retrieve the complete relationship once more.";
}

function startExactMistakeRepair() {
  if (!lastResultMistakes.length || !lastPracticeConfig) {
    return false;
  }

  const questions = lastResultMistakes.map(function (response) {
    return response.question;
  });
  const grammarOnly = questions.every(function (question) {
    return question.mode === "grammar";
  });
  const repairConfig = {
    scope: "last-result",
    mode: grammarOnly ? "grammar" : lastPracticeConfig.mode,
    review: true,
    kind: grammarOnly ? "grammar" : "practice",
    count: questions.length,
    personalized: true,
    dailyMissionId: "",
    origin: lastPracticeConfig.origin || "practice"
  };

  quizState = {
    config: repairConfig,
    questions: questions,
    index: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    originalQuestionCount: questions.length,
    repairAttempts: 0,
    repairRecovered: 0,
    locked: false,
    responses: [],
    practicePlan: buildPracticePlanSnapshot(repairConfig)
  };
  lastPracticePlan = quizState.practicePlan;
  lastPracticeConfig = repairConfig;
  elements.exitQuizButton.textContent = "← Back";
  showView("quiz-view");
  renderQuestion();
  return true;
}

function startResultRepair() {
  if (!lastPracticeConfig) {
    return;
  }

  if (startExactMistakeRepair()) {
    return;
  }

  const isGrammar =
    lastPracticeConfig.kind === "grammar" ||
    lastPracticeConfig.mode === "grammar";
  const repairItems = isGrammar
    ? getGrammarMistakeExercises()
    : getMistakeWords();

  if (!repairItems.length) {
    startPractice(lastPracticeConfig);
    return;
  }

  startPractice({
    scope: isGrammar ? "grammar" : "review",
    mode: isGrammar
      ? "grammar"
      : ["meaning", "hanzi", "pinyin", "listening"].includes(
            lastPracticeConfig.mode
          )
        ? lastPracticeConfig.mode
        : "meaning",
    review: true,
    kind: isGrammar ? "grammar" : "practice",
    count: Math.min(repairItems.length, 10),
    personalized: true,
    origin: lastPracticeConfig.origin
  });
}

function getPersonalizedResultGuidance(
  percentage,
  config,
  reviewCount,
  stageCompleted
) {
  const learnerName = personalization.displayName || "Scholar";
  const skillLabel = formatScholarSkill(mapPracticeModeToSkill(config.mode));

  if (stageCompleted) {
    return (
      learnerName +
      ", this stage is complete. Your next lesson can now build on this " +
      skillLabel.toLowerCase() +
      " evidence."
    );
  }

  if (reviewCount > 0 && config.kind === "grammar") {
    return (
      reviewCount +
      (reviewCount === 1 ? " grammar pattern was" : " grammar patterns were") +
      " added to your priority review. The next grammar session will surface them first."
    );
  }

  if (reviewCount > 0) {
    return (
      reviewCount +
      (reviewCount === 1 ? " missed word now has" : " missed words now have") +
      " priority. Your next practice session will bring those words forward before new material."
    );
  }

  if (percentage === 100) {
    return (
      learnerName +
      ", no repair is needed. Move to a different question direction to make this memory more flexible."
    );
  }

  return (
    "Your " +
    personalization.dailyMinutes +
    "-minute rhythm will continue with " +
    skillLabel.toLowerCase() +
    " as the active focus."
  );
}

function renderAdaptiveResultResponse(
  percentage,
  score,
  total,
  reviewCount,
  stageCompleted,
  practicePlan,
  nextPlan
) {
  const plan = practicePlan || {
    sourceLabel: "SESSION PLAN",
    focusLabel: "Balanced Chinese",
    evidence: "This completed session",
    minutes: personalization.dailyMinutes
  };
  const updatedPlan = nextPlan || getAdaptiveStudyPlan();
  let outcomeTitle;
  let outcomeDetail;
  let nextTitle;
  let nextDetail;

  if (percentage === 100) {
    outcomeTitle = "Clean evidence";
    outcomeDetail =
      score + " of " + total + " correct with no repair queue created.";
    nextTitle = stageCompleted ? "Advance the path" : "Change direction";
    nextDetail = stageCompleted
      ? "The next unlocked stage can now build on this result."
      : "Practise the same material through a different question direction.";
  } else if (percentage >= 80) {
    outcomeTitle = "Strong evidence";
    outcomeDetail =
      score +
      " of " +
      total +
      " correct; " +
      reviewCount +
      (reviewCount === 1 ? " item needs" : " items need") +
      " a short repair.";
    nextTitle = "Repair, then advance";
    nextDetail =
      "Missed material receives priority without blocking new learning.";
  } else if (percentage >= 60) {
    outcomeTitle = "Developing evidence";
    outcomeDetail =
      score +
      " of " +
      total +
      " correct; the weak items now have a clearer signal.";
    nextTitle = "Strengthen this route";
    nextDetail =
      "Review the corrections, then repeat once before expanding the path.";
  } else {
    outcomeTitle = "Rebuild signal";
    outcomeDetail =
      score +
      " of " +
      total +
      " correct; this focus needs a slower second pass.";
    nextTitle = "Relearn, then retry";
    nextDetail =
      "Return to the lesson material before repeating this mission.";
  }

  const routeChanged =
    plan.focusLabel.toLowerCase() !== updatedPlan.focusLabel.toLowerCase();
  nextTitle = routeChanged
    ? "Switch to " + updatedPlan.focusLabel
    : "Continue " + updatedPlan.focusLabel;
  nextDetail = updatedPlan.reason;

  elements.resultPlanSource.textContent = plan.sourceLabel;
  elements.resultPlanFocus.textContent =
    plan.focusLabel + " led this " + plan.minutes + "-minute route.";
  elements.resultPlanOutcome.textContent = outcomeTitle;
  elements.resultPlanOutcomeDetail.textContent = outcomeDetail;
  elements.resultPlanNext.textContent = nextTitle;
  elements.resultPlanNextDetail.textContent = nextDetail;
  elements.resultPlanEvidence.textContent =
    "Before this session: " +
    plan.evidence +
    ". Updated evidence: " +
    updatedPlan.evidence +
    ". This plan changed locally without an account or cloud AI.";
}

function finishPractice() {
  if (!quizState) {
    return;
  }

  const bestStreak = Number(quizState.bestStreak) || 0;
  const config = quizState.config;
  const practicePlan = quizState.practicePlan || lastPracticePlan;
  const responses = quizState.responses.slice();
  const originalResponses = responses.filter(function (response) {
    return !response.repairRetry;
  });
  const score = originalResponses.filter(function (response) {
    return response.correct;
  }).length;
  const total =
    Number(quizState.originalQuestionCount) || originalResponses.length;
  const percentage = total ? Math.round((score / total) * 100) : 0;
  const repairAttempts = Number(quizState.repairAttempts) || 0;
  const repairRecovered = Number(quizState.repairRecovered) || 0;
  const isTest = config.kind === "test";
  const isGrammar = config.kind === "grammar";
  const isTrial = config.kind === "trial";
  const isBrain = config.origin === "brain";
  const resultEvidence = buildSessionEvidence(
    originalResponses,
    config,
    percentage
  );
  lastResultMistakes = originalResponses.filter(function (response) {
    return !response.correct;
  });
  const completedUnit =
    !isTest && !isGrammar && !config.review
      ? curriculum.units.find(function (unit) {
          return unit.id === config.scope;
        })
      : null;
  let stageCompleted = false;
  let unlockedUnit = null;
  resultNextUnitId = null;

  progress.attempts += 1;
  progress.bestScore = Math.max(progress.bestScore, percentage);
  if (completedUnit) {
    progress.unitBestScores[completedUnit.id] = Math.max(
      Number(progress.unitBestScores[completedUnit.id]) || 0,
      percentage
    );
    const readiness = getUnitReadiness(completedUnit);

    if (
      readiness.eligible &&
      !progress.completedUnits.includes(completedUnit.id)
    ) {
      progress.completedUnits.push(completedUnit.id);
      stageCompleted = true;

      if (
        progress.lessonProgress &&
        progress.lessonProgress[completedUnit.id]
      ) {
        progress.lessonProgress[completedUnit.id].completed = true;
        progress.lessonProgress[completedUnit.id].updatedAt =
          new Date().toISOString();
      }

      if (progress.completedUnits.length < curriculum.units.length) {
        unlockedUnit = getNextUnit();
        resultNextUnitId = unlockedUnit.id;
      }
    }
  }
  trackDailyActivity("quizzes", 1);
  if (isGrammar && config.review && score > 0) {
    trackDailyActivity("grammarReviews", 1);
  }
  if (config.dailyMissionId) {
    recordAdaptiveTodayMissionCompletion(config.dailyMissionId);
  }
  recordSessionEvidence(resultEvidence);
  lastResultAdaptivePlan = getAdaptiveStudyPlan();
  saveProgress();
  saveQuizResult({
    level: selectedLevel,
    score: score,
    total: total,
    mode: config.mode,
    scope: config.scope,
    review: config.review
  });
  syncLearnerProfileV2();

  elements.resultScore.textContent = score + "/" + total + " correct";
  const performanceRank =
    percentage === 100
      ? "Golden mastery"
      : percentage >= 80
        ? "Jade clear"
        : percentage >= 60
          ? "Growing scholar"
          : "Foundation training";
  elements.resultPerformanceRank.textContent = performanceRank;
  elements.resultBestStreak.textContent =
    bestStreak + (bestStreak === 1 ? " answer" : " answers");
  elements.resultSavedReview.textContent =
    total - score + (total - score === 1 ? " item" : " items");
  elements.resultScoreRing
    .closest(".result-card")
    .setAttribute(
      "data-performance",
      percentage === 100 ? "gold" : percentage >= 80 ? "jade" : "building"
    );
  elements.resultAccuracy.textContent = percentage + "%";
  elements.resultCorrectStat.textContent = String(score);
  elements.resultReviewStat.textContent = String(total - score);
  elements.resultNextStat.textContent = stageCompleted
    ? "+120 XP"
    : percentage >= 80
      ? "Advance"
      : "Review";
  elements.resultRepairButton.classList.toggle(
    "hidden",
    total - score === 0
  );
  elements.resultRepairButton.textContent =
    "Retry " +
    (total - score) +
    ((total - score) === 1 ? " weak question now" : " weak questions now");
  elements.resultScoreRing.style.setProperty(
    "--result-progress",
    percentage * 3.6 + "deg"
  );
  elements.resultScoreRing.setAttribute(
    "aria-label",
    percentage + " percent accuracy, " + score + " of " + total + " correct"
  );
  elements.resultModeLabel.textContent = stageCompleted
    ? "UNIT " + completedUnit.order + " MASTERED"
    : isTest
    ? LEVELS[selectedLevel].label + " TEST COMPLETE"
    : isGrammar
      ? LEVELS[selectedLevel].label + " GRAMMAR COMPLETE"
      : isTrial
        ? "REALM TRIAL COMPLETE"
        : isBrain
          ? "STUDY BRAIN PRACTICE COMPLETE"
          : "PRACTICE COMPLETE";
  elements.repeatPracticeButton.textContent = isTest
    ? "Take another test"
    : isGrammar
      ? "Try grammar again"
      : isTrial
        ? "Retry realm trial"
        : "Practice different words";
  elements.resultProgressButton.textContent =
    unlockedUnit
      ? "Start Unit " + unlockedUnit.order + " →"
      : "Continue course →";

  if (stageCompleted) {
    elements.resultTitle.textContent = "Stage mastered";
    elements.resultMessage.textContent =
      "You explored every word and passed the checkpoint. +120 XP is secured" +
      (unlockedUnit
        ? ", and Unit " + unlockedUnit.order + " is now unlocked."
        : ". You have completed the course.");
  } else if (isTrial && percentage >= 80) {
    elements.resultTitle.textContent = "Realm trial cleared";
    elements.resultMessage.textContent =
      "You recalled this realm from multiple directions. Keep mastering its units to complete the realm ring.";
  } else if (isTrial) {
    elements.resultTitle.textContent = "The realm needs another pass";
    elements.resultMessage.textContent =
      "Review the missed words below, then return when you are ready to challenge the trial again.";
  } else if (isGrammar && percentage === 100) {
    elements.resultTitle.textContent = "Excellent grammar eye";
    elements.resultMessage.textContent =
      "You found every incorrect sentence. Repeat the challenge to reinforce the rules.";
  } else if (isGrammar) {
    elements.resultTitle.textContent = "Grammar patterns are growing";
    elements.resultMessage.textContent =
      "Review each correction below, then try again and look for the same sentence pattern.";
  } else if (percentage === 100) {
    elements.resultTitle.textContent = "Excellent recall";
    elements.resultMessage.textContent =
      "Every answer was correct. Continue the course, or choose different words for another round.";
  } else if (percentage >= 80) {
    elements.resultTitle.textContent = "Strong session";
    elements.resultMessage.textContent =
      "Your missed answers are saved. Retry only those mistakes, or continue with different words.";
  } else if (percentage >= 60) {
    elements.resultTitle.textContent = "Good foundation";
    elements.resultMessage.textContent =
      "Retry the missed questions now, or move on to a different set of words.";
  } else {
    elements.resultTitle.textContent = "Keep building";
    elements.resultMessage.textContent =
      "Review the missed questions now, or return to the course lesson for more support.";
  }

  elements.resultPersonalNote.textContent =
    getPersonalizedResultGuidance(
      percentage,
      config,
      total - score,
      stageCompleted
    ) +
    (repairAttempts
      ? " Delayed repair: you recovered " +
        repairRecovered +
        " of " +
        repairAttempts +
        " retried " +
        (repairAttempts === 1 ? "item" : "items") +
        ". The original mistakes remain in your review evidence until a future session confirms durable recall."
      : "");
  renderAdaptiveResultResponse(
    percentage,
    score,
    total,
    total - score,
    stageCompleted,
    practicePlan,
    lastResultAdaptivePlan
  );
  renderResultLearningEvidence(resultEvidence, lastResultMistakes);
  lastPracticePlan = practicePlan;
  lastPracticeConfig = config;
  renderResultReview(originalResponses, true, isGrammar);
  quizState = null;
  markFirstLessonCompleted(config.kind || "practice");
  completeConnectedSessionActivity("practice", {
    score: score,
    total: total,
    percentage: percentage,
    mistakes: total - score,
    skill: mapPracticeModeToSkill(config.mode),
    review: Boolean(config.review),
    level: selectedLevel
  });
  renderAll();
  showView("result-view");
}

function getOrCreateAnonymousLearnerId() {
  try {
    const savedLearnerId = localStorage.getItem(
      ANONYMOUS_LEARNER_ID_STORAGE_KEY
    );

    if (isValidAnonymousLearnerId(savedLearnerId)) {
      return savedLearnerId;
    }

    const createdLearnerId = "learner_" + createAnonymousUuid();
    localStorage.setItem(
      ANONYMOUS_LEARNER_ID_STORAGE_KEY,
      createdLearnerId
    );
    return createdLearnerId;
  } catch (error) {
    return "learner_" + createAnonymousUuid();
  }
}

function isValidAnonymousLearnerId(value) {
  return /^learner_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    String(value || "")
  );
}

function createAnonymousUuid() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
    /[xy]/g,
    function (character) {
      const randomValue = Math.floor(Math.random() * 16);
      const value = character === "x" ? randomValue : (randomValue & 3) | 8;
      return value.toString(16);
    }
  );
}

function renderResultReview(responses, showReview, isGrammar) {
  if (!showReview) {
    elements.resultReview.classList.add("hidden");
    elements.resultReviewList.innerHTML = "";
    return;
  }

  const mistakes = responses.filter(function (response) {
    return !response.correct;
  });

  elements.resultReview.classList.remove("hidden");
  elements.resultReviewSummary.textContent =
    mistakes.length === 0
      ? "Perfect score"
      : mistakes.length + (mistakes.length === 1 ? " mistake" : " mistakes");

  if (!mistakes.length) {
    elements.resultReviewList.innerHTML =
      '<p class="empty-state">Nothing to review. You answered every question correctly.</p>';
    return;
  }

  elements.resultReviewList.innerHTML = mistakes
    .map(function (response) {
      const question = response.question;

      return (
        '<article class="result-review-item">' +
        '<span class="review-question-number">' +
        response.questionNumber +
        "</span>" +
        '<div class="review-question-copy"><p class="review-prompt">' +
        escapeHtml(question.prompt) +
        "</p>" +
        '<p><span>' +
        (isGrammar ? "Sentence you chose" : "Your answer") +
        "</span>" +
        escapeHtml(response.selectedAnswer) +
        "</p>" +
        '<p><span>' +
        (isGrammar ? "Incorrect sentence" : "Correct answer") +
        "</span>" +
        escapeHtml(question.correctAnswer) +
        "</p>" +
        '<p class="review-word-note">' +
        (isGrammar
          ? "Correction: " +
            escapeHtml(question.correction) +
            "<br>Why: " +
            escapeHtml(question.explanation)
          : escapeHtml(question.word.hanzi) +
            " · " +
            escapeHtml(question.word.pinyin) +
            " = " +
            escapeHtml(question.word.meaning)) +
        '</p><p class="review-cause"><span>Cause</span>' +
        escapeHtml(getMistakeCause(response)) +
        '</p><p class="review-repair-model"><span>Repair model</span>' +
        escapeHtml(getMistakeRepairModel(response)) +
        "</p></div></article>"
      );
    })
    .join("");
}

async function saveQuizResult(result) {
  try {
    const response = await fetch("/api/results", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Learner-Id": anonymousLearnerId
      },
      body: JSON.stringify(result)
    });

    if (!response.ok) {
      throw new Error("Result API returned HTTP " + response.status);
    }

    await syncBackendLearningSummary();
  } catch (error) {
    console.warn("Quiz result was not saved to the backend.", error);
  }
}

function renderProgress() {
  if (!curriculum) {
    return;
  }

  renderScholarProfile();
  const accuracy =
    progress.totalQuestions > 0
      ? Math.round((progress.totalCorrect / progress.totalQuestions) * 100) + "%"
      : "—";

  elements.statUnits.textContent = String(progress.completedUnits.length);
  elements.statWords.textContent = String(progress.seenWords.length);
  elements.statAccuracy.textContent = accuracy;
  elements.statBest.textContent =
    progress.attempts > 0 ? progress.bestScore + "%" : "—";

  elements.unitProgressList.innerHTML = curriculum.units
    .map(function (unit) {
      const completed = progress.completedUnits.includes(unit.id);

      return (
        '<article class="unit-progress-row' +
        (completed ? " completed" : "") +
        '">' +
        '<span class="unit-progress-dot">' +
        (completed ? "✓" : unit.order) +
        "</span>" +
        '<span class="unit-progress-title">' +
        escapeHtml(getUnitDisplayTitle(unit)) +
        "</span>" +
        '<span class="unit-progress-status">' +
        (completed ? "Complete" : "Not complete") +
        "</span>" +
        "</article>"
      );
    })
    .join("");

  const mistakeWords = getMistakeWords().slice(0, 8);

  if (!mistakeWords.length) {
    elements.difficultWordsList.innerHTML =
      '<p class="empty-state">No difficult words yet. Complete a practice session to generate review signals.</p>';
  } else {
    elements.difficultWordsList.innerHTML = mistakeWords
      .map(function (word) {
        return (
          '<article class="difficult-word">' +
          '<span class="difficult-word-hanzi">' +
          escapeHtml(word.hanzi) +
          "</span>" +
          '<div class="difficult-word-detail">' +
          '<p class="difficult-word-pinyin">' +
          escapeHtml(word.pinyin) +
          "</p>" +
          '<p class="difficult-word-meaning">' +
          escapeHtml(word.meaning) +
          "</p>" +
          "</div>" +
          '<span class="mistake-count">' +
          progress.mistakes[word.id] +
          "×</span>" +
          "</article>"
        );
      })
      .join("");
  }
}

function renderScholarProfile() {
  if (!elements.scholarProfileSummary) {
    return;
  }

  const consistency = window.CFZLearningModel
    ? window.CFZLearningModel.getConsistency(selectedLevel)
    : { activeDays: 0, days: [] };
  const analytics = getCombinedSkillAnalytics();
  const adaptivePlan = getAdaptiveStudyPlan();
  const currentCourseLabel =
    learnerPath === "beginner" ? "Foundations" : LEVELS[selectedLevel].label;
  const reliableSkills = analytics
    .filter(function (item) {
      return item.reliable;
    })
    .sort(function (a, b) {
      return b.accuracy - a.accuracy || b.attempts - a.attempts;
    });

  elements.scholarCurrentCourse.textContent = currentCourseLabel;
  elements.scholarCurrentCourseDetail.textContent =
    progress.completedUnits.length +
    " of " +
    curriculum.units.length +
    " units completed · this is the course you chose to study.";

  elements.weeklyRhythmCount.textContent =
    consistency.activeDays + " / 7 days";
  elements.weeklyRhythmDays.innerHTML = consistency.days
    .map(function (day) {
      const date = new Date(day.date + "T12:00:00");
      const label = date.toLocaleDateString(undefined, { weekday: "narrow" });

      return (
        '<span class="rhythm-day' +
        (day.active ? " active" : "") +
        '" title="' +
        escapeAttribute(day.date) +
        '">' +
        escapeHtml(label) +
        "</span>"
      );
    })
    .join("");

  if (!scholarProfile) {
    elements.scholarProfileSummary.textContent =
      "Complete the Awakening Assessment to establish an evidence-based starting point.";
    elements.scholarProfileReadiness.textContent = "—";
    elements.scholarProfileLevel.textContent = "Not assessed";
    elements.scholarProfileConfidence.textContent =
      "No assessment evidence yet";
    elements.retakeAssessmentButton.textContent = "Take assessment";
    elements.scholarSkillRiver.innerHTML =
      '<p class="empty-state">Your six skill estimates will appear here after the short placement assessment.</p>';
    elements.scholarStrongestSkill.textContent = "Waiting for evidence";
    elements.scholarWeakestSkill.textContent =
      adaptivePlan.focusLabel;
    elements.scholarNextMissionReason.textContent =
      adaptivePlan.reason;
    return;
  }

  elements.scholarProfileSummary.textContent =
    "Your placement estimate and chosen course are shown separately. Skill bars use practice evidence; assessment-only estimates are clearly labelled.";
  elements.scholarProfileReadiness.textContent = "Placement only";
  elements.scholarProfileLevel.textContent =
    scholarProfile.estimatedLevelLabel;
  elements.scholarProfileConfidence.textContent =
    scholarProfile.confidence +
    " confidence · " +
    scholarProfile.answeredCount +
    " assessment answers";
  elements.retakeAssessmentButton.textContent = "Refresh assessment";
  elements.scholarSkillRiver.innerHTML = analytics.length
    ? analytics.map(renderScholarSkillEvidenceRow).join("")
    : buildSkillBarsMarkup(
        scholarProfile.skillScores,
        scholarProfile.skillEvidence
      );
  elements.scholarStrongestSkill.textContent = reliableSkills.length
    ? reliableSkills[0].label +
      " · " +
      reliableSkills[0].accuracy +
      "%"
    : "Complete 5 practice attempts";
  elements.scholarWeakestSkill.textContent = adaptivePlan.focusLabel;
  elements.scholarNextMissionReason.textContent = adaptivePlan.reason;
}

function renderScholarSkillEvidenceRow(item) {
  const hasPractice = item.attempts > 0;
  const hasDisplayScore = Number.isFinite(item.displayScore);
  const scoreLabel = hasPractice
    ? hasDisplayScore
      ? item.displayScore + "%"
      : item.evidenceStage || "Early"
    : item.assessmentItems
      ? item.assessmentItems < 3
        ? "Early signal"
        : "Estimate"
      : "—";
  const evidence = hasPractice
    ? item.attempts +
      (item.attempts === 1 ? " practice attempt" : " practice attempts") +
      " · " +
      (item.evidenceStage || (item.reliable ? "Reliable" : "Building"))
    : item.assessmentItems
      ? item.assessmentItems +
        (item.assessmentItems === 1
          ? " assessment item · not enough for a skill score"
          : " assessment items · early placement evidence")
      : "No evidence yet";

  return (
    '<div class="awakening-skill-row ' +
    (hasPractice ? (item.reliable ? "verified" : "building") : "estimate-only") +
    '"><span><b>' +
    escapeHtml(item.label) +
    "</b><small>" +
    escapeHtml(evidence) +
    '</small></span><div class="awakening-skill-track"><i style="width:' +
    (hasDisplayScore ? item.displayScore : 0) +
    '%"></i></div><strong>' +
    scoreLabel +
    "</strong></div>"
  );
}

function getVisibleActivityViewId() {
  const view = elements.views.find(function (candidate) {
    return !candidate.classList.contains("hidden");
  });
  return view ? view.id : "";
}

function getActivityAiPreferences() {
  return {
    goal: personalization.learningGoal,
    focusSkill: personalization.focusSkill,
    interest: personalization.interest,
    supportMode: personalization.supportMode
  };
}

function getActivityAiContext() {
  const viewId = getVisibleActivityViewId();

  if (viewId === "quiz-view" && quizState) {
    if (quizState.config.kind === "test") {
      return null;
    }

    const question = quizState.questions[quizState.index];
    const resolved = Boolean(quizState.locked);
    const response = resolved
      ? quizState.responses[quizState.responses.length - 1]
      : null;
    const activity =
      question.mode === "grammar"
        ? "grammar"
        : question.mode === "listening"
          ? "listening"
          : "vocabulary";

    return {
      viewId,
      activity,
      phase: resolved ? "after_answer" : "before_answer",
      defaultRequest: resolved ? "explain" : "hint",
      title:
        activity === "grammar"
          ? "Grammar question"
          : activity === "listening"
            ? "Listening question"
            : "Vocabulary question",
      prompt: question.prompt,
      instruction:
        question.direction +
        (resolved ? "" : " Choices: " + question.options.join(" | ")),
      targetVocabulary:
        resolved && question.word ? [question.word.hanzi] : [],
      learnerAnswer: response ? response.selectedAnswer : "",
      correctAnswer: resolved ? question.correctAnswer : "",
      explanation: resolved ? question.explanation : "",
      correct: quizState.score,
      total: quizState.originalQuestionCount,
      mistakes: quizState.responses.filter(function (item) {
        return !item.correct && !item.repairRetry;
      }).length,
      question
    };
  }

  if (viewId === "unit-view" && activeUnit) {
    const guidedWord = getActiveGuidedWord();
    const goldStageId =
      goldLessonState && activeUnit.lesson
        ? activeUnit.lesson.stageOrder[goldLessonState.stageIndex]
        : "";
    const targetWords = guidedWord
      ? [guidedWord.hanzi]
      : activeUnit.words.slice(0, 8).map(function (word) {
          return word.hanzi;
        });

    return {
      viewId,
      activity: "lesson",
      phase: "study",
      defaultRequest: "explain",
      title: getUnitDisplayTitle(activeUnit),
      prompt: guidedWord
        ? guidedWord.hanzi +
          (guidedWordRevealed
            ? " · " + guidedWord.pinyin + " · " + guidedWord.meaning
            : "")
        : elements.goldLessonTitle.textContent,
      instruction: guidedWord
        ? elements.guidedWordInstruction.textContent
        : goldStageId
          ? "Current lesson stage: " +
            (GOLD_LESSON_STAGE_META[goldStageId]?.label || goldStageId) +
            ". " +
            elements.goldLessonInstruction.textContent
          : activeUnit.description,
      targetVocabulary: targetWords,
      correct: 0,
      total: activeUnit.words.length,
      mistakes: 0,
      word: guidedWord || activeUnit.words[0] || null
    };
  }

  if (viewId === "foundations-view" && foundationState) {
    const lesson = foundationCurriculum.lessons.find(function (candidate) {
      return candidate.id === foundationState.lessonId;
    });
    const stageId = foundationCurriculum.stageOrder[foundationState.stageIndex];

    return {
      viewId,
      activity: "lesson",
      phase: foundationState.showResult ? "complete" : "study",
      defaultRequest: foundationState.showResult ? "next_step" : "explain",
      title: lesson ? lesson.title : "Mandarin foundation lesson",
      prompt: lesson ? lesson.goal : elements.foundationFocusTitle.textContent,
      instruction: "Current stage: " + getFoundationStageLabel(lesson, stageId),
      targetVocabulary: lesson
        ? lesson.words.slice(0, 8).map(function (word) {
            return word.hanzi;
          })
        : [],
      correct: 0,
      total: lesson ? lesson.words.length : 0,
      mistakes: 0,
      word: lesson && lesson.words.length ? lesson.words[0] : null
    };
  }

  if (viewId === "conversation-view" && conversationLesson) {
    const latestHistory =
      conversationState && Array.isArray(conversationState.history)
        ? conversationState.history[conversationState.history.length - 1]
        : null;
    const prompt =
      conversationState && conversationState.mode === "ai"
        ? conversationState.currentPartner?.hanzi || ""
        : getActiveConversationTurn()?.partner?.hanzi ||
          elements.conversationPrompt.textContent;

    return {
      viewId,
      activity: "conversation",
      phase: latestHistory ? "after_answer" : "study",
      defaultRequest: latestHistory ? "explain" : "example",
      title: conversationLesson.title,
      prompt,
      instruction: conversationLesson.scenario,
      targetVocabulary: [],
      learnerAnswer: latestHistory ? latestHistory.reply?.hanzi || "" : "",
      correctAnswer: "",
      explanation: latestHistory
        ? latestHistory.evaluation?.explanation || ""
        : "",
      correct: 0,
      total: 0,
      mistakes: 0
    };
  }

  if (viewId === "result-view") {
    const scoreMatch = elements.resultScore.textContent.match(/(\d+)\/(\d+)/);
    const correct = scoreMatch ? Number(scoreMatch[1]) : 0;
    const total = scoreMatch ? Number(scoreMatch[2]) : 0;
    const firstMistake = lastResultMistakes[0];

    return {
      viewId,
      activity: "result",
      phase: "complete",
      defaultRequest: "next_step",
      title: elements.resultTitle.textContent,
      prompt: elements.resultMessage.textContent,
      instruction: lastResultMistakes.length
        ? "Missed items: " +
          lastResultMistakes
            .slice(0, 6)
            .map(function (item) {
              return item.question.word
                ? item.question.word.hanzi
                : item.question.support;
            })
            .join(" · ")
        : "No mistakes in this session.",
      targetVocabulary: lastResultMistakes
        .map(function (item) {
          return item.question.word?.hanzi || "";
        })
        .filter(Boolean)
        .slice(0, 8),
      learnerAnswer: firstMistake ? firstMistake.selectedAnswer : "",
      correctAnswer: firstMistake ? firstMistake.question.correctAnswer : "",
      explanation: firstMistake ? firstMistake.question.explanation : "",
      correct,
      total,
      mistakes: Math.max(total - correct, 0),
      question: firstMistake ? firstMistake.question : null
    };
  }

  return null;
}

function getActivityAiAllowedRequests(context) {
  if (context.phase === "before_answer") {
    return ["hint"];
  }
  if (context.activity === "result") {
    return ["next_step", "explain"];
  }
  if (context.activity === "conversation") {
    return ["explain", "example"];
  }
  return ["explain", "example", "memory"];
}

function buildOfflineActivityCoaching(context, requestType) {
  const question = context.question;
  const word = context.word || (question && question.word) || null;
  const example = word && word.example ? word.example : {};
  let title = "Focused coaching";
  let guidance = context.instruction || context.prompt;
  let memoryTip = "Connect the complete Chinese expression to one clear idea.";
  let nextAction = "Return to the activity and make one focused attempt.";

  if (context.phase === "before_answer" && question) {
    title = "One hint—without the answer";
    guidance = getQuizModePresentation(question.mode).coach;
    memoryTip =
      question.mode === "listening"
        ? "Replay once and listen for the complete syllable shape before translating."
        : question.mode === "grammar"
          ? "Compare the relationship and word order in every complete sentence."
          : "Cover the choices for a moment and retrieve the meaning first.";
    nextAction = "Choose the option only after you can explain your reason.";
  } else if (context.phase === "after_answer" && question) {
    title = "Why the verified answer fits";
    guidance = question.explanation || context.explanation;
    memoryTip = question.word
      ? "Say " +
        question.word.hanzi +
        ", " +
        question.word.pinyin +
        ", and its meaning as one memory chunk."
      : "Read the corrected sentence aloud and notice the changed relationship.";
    nextAction = "Explain the correction in your own words, then choose Next.";
  } else if (context.activity === "result") {
    title = context.mistakes ? "Repair first, then move forward" : "Ready to advance";
    guidance = context.mistakes
      ? context.mistakes +
        " answers need repair. Start with the exact mistake list instead of repeating the whole set."
      : "This session is clear. Continue the course or practise a different set of words.";
    memoryTip = context.targetVocabulary.length
      ? "Group the missed words into one short situation: " +
        context.targetVocabulary.slice(0, 4).join("、") +
        "."
      : "Change the question direction next time to make recall more flexible.";
    nextAction = context.mistakes
      ? "Choose Retry weak questions now."
      : "Choose Continue course.";
  } else if (context.activity === "conversation") {
    title = "Keep the conversation moving";
    guidance =
      context.explanation ||
      "Listen for the partner’s intent, then answer with one complete, natural sentence.";
    memoryTip = "Reuse one phrase from the partner before adding your own information.";
    nextAction = "Say the reply aloud once, then send or select it.";
  } else if (word) {
    title = requestType === "memory" ? "A memory link" : "Use this word naturally";
    guidance =
      word.hanzi +
      " (" +
      word.pinyin +
      ") means “" +
      word.meaning +
      ".” Learn it as part of a situation, not as an isolated translation.";
    memoryTip =
      "Picture one specific situation where you would need “" +
      word.hanzi +
      ".”";
    nextAction = "Say the example once, then continue to the next word or stage.";
  }

  return {
    title,
    guidance,
    example: {
      hanzi: example.hanzi || "",
      pinyin: example.pinyin || "",
      translation: example.meaning || ""
    },
    memoryTip,
    nextAction,
    confidence: "high"
  };
}

function renderActivityAiCoaching(coaching, context, sourceLabel) {
  const verifiedPrefix =
    context.phase === "after_answer" && context.correctAnswer
      ? "Verified answer: " + context.correctAnswer + ". "
      : "";
  const hasExample = Boolean(
    coaching.example &&
      (coaching.example.hanzi ||
        coaching.example.pinyin ||
        coaching.example.translation)
  );

  elements.activityAiStatus.textContent = sourceLabel;
  elements.activityAiResponseTitle.textContent = coaching.title;
  elements.activityAiGuidance.textContent = verifiedPrefix + coaching.guidance;
  elements.activityAiExample.classList.toggle("hidden", !hasExample);
  elements.activityAiExampleHanzi.textContent = coaching.example?.hanzi || "";
  elements.activityAiExamplePinyin.textContent = coaching.example?.pinyin || "";
  elements.activityAiExampleTranslation.textContent =
    coaching.example?.translation || "";
  elements.activityAiMemory.textContent = coaching.memoryTip;
  elements.activityAiNext.textContent = coaching.nextAction;
  elements.activityAiLoading.classList.add("hidden");
  elements.activityAiResponse.classList.remove("hidden");
}

function openActivityAiCoach() {
  activityAiContext = getActivityAiContext();
  elements.activityAiResponse.classList.add("hidden");
  elements.activityAiError.classList.add("hidden");

  if (!elements.activityAiCoach.open) {
    elements.activityAiCoach.showModal();
  }

  if (!activityAiContext) {
    elements.activityAiTitle.textContent = "AI coach unlocks after this test";
    elements.activityAiContext.textContent =
      "Finish the scored test first so coaching cannot reveal an answer.";
    elements.activityAiActions.classList.add("hidden");
    elements.activityAiProvider.textContent = tutorCapability.privacyMessage;
    return;
  }

  const allowed = getActivityAiAllowedRequests(activityAiContext);
  elements.activityAiActions.classList.remove("hidden");
  elements.activityAiRequestButtons.forEach(function (button) {
    button.classList.toggle(
      "hidden",
      !allowed.includes(button.dataset.aiCoachRequest)
    );
  });
  elements.activityAiTitle.textContent = "Ask Lóng about this activity";
  elements.activityAiContext.textContent =
    activityAiContext.title + " · " + LEVELS[selectedLevel].label;
  elements.activityAiProvider.textContent = tutorCapability.enabled
    ? tutorCapability.privacyMessage
    : "AI is unavailable, so the verified offline coach is being used.";
  requestActivityAiCoaching(activityAiContext.defaultRequest);
}

async function requestActivityAiCoaching(requestType) {
  const context = activityAiContext || getActivityAiContext();
  if (!context) {
    return;
  }

  const allowed = getActivityAiAllowedRequests(context);
  const normalizedRequest = allowed.includes(requestType)
    ? requestType
    : context.defaultRequest;
  const offline = buildOfflineActivityCoaching(context, normalizedRequest);
  const cacheKey = JSON.stringify({
    level: selectedLevel,
    activity: context.activity,
    phase: context.phase,
    requestType: normalizedRequest,
    prompt: context.prompt,
    learnerAnswer: context.learnerAnswer,
    correctAnswer: context.correctAnswer
  });

  elements.activityAiRequestButtons.forEach(function (button) {
    button.classList.toggle(
      "selected",
      button.dataset.aiCoachRequest === normalizedRequest
    );
  });
  elements.activityAiError.classList.add("hidden");

  if (activityAiCache.has(cacheKey)) {
    renderActivityAiCoaching(
      activityAiCache.get(cacheKey),
      context,
      tutorCapability.enabled ? "AI COACH · CACHED" : "OFFLINE COACH"
    );
    return;
  }

  if (!tutorCapability.enabled) {
    activityAiCache.set(cacheKey, offline);
    renderActivityAiCoaching(offline, context, "OFFLINE COACH");
    return;
  }

  if (activityAiController) {
    activityAiController.abort();
  }
  activityAiController = new AbortController();
  const requestId = activityAiRequestId + 1;
  activityAiRequestId = requestId;
  renderActivityAiCoaching(
    offline,
    context,
    "VERIFIED COACH · AI REFINING"
  );
  elements.activityAiLoading.classList.remove("hidden");

  try {
    const response = await fetch("/api/tutor/activity", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: activityAiController.signal,
      body: JSON.stringify({
        activity: context.activity,
        phase: context.phase,
        requestType: normalizedRequest,
        level: selectedLevel,
        title: context.title,
        prompt: context.prompt,
        instruction: context.instruction,
        targetVocabulary: context.targetVocabulary,
        learnerAnswer: context.learnerAnswer || "",
        correctAnswer: context.correctAnswer || "",
        explanation: context.explanation || "",
        correct: context.correct,
        total: context.total,
        mistakes: context.mistakes,
        learnerPreferences: getActivityAiPreferences()
      })
    });
    const payload = await response.json().catch(function () {
      return {};
    });

    if (!response.ok || !payload.coaching) {
      throw new Error(payload.error || "AI coaching is temporarily unavailable.");
    }

    if (requestId !== activityAiRequestId || !elements.activityAiCoach.open) {
      return;
    }

    const coaching = {
      ...offline,
      ...payload.coaching,
      example: {
        ...offline.example,
        ...(payload.coaching.example || {})
      }
    };
    activityAiCache.set(cacheKey, coaching);
    if (activityAiCache.size > 20) {
      activityAiCache.delete(activityAiCache.keys().next().value);
    }
    renderActivityAiCoaching(
      coaching,
      context,
      "AI COACH · " + (payload.model || tutorCapability.model || "READY").toUpperCase()
    );
  } catch (error) {
    if (error && error.name === "AbortError") {
      return;
    }
    elements.activityAiError.textContent =
      "Local AI took too long or could not respond. Verified coaching remains available instantly.";
    elements.activityAiError.classList.remove("hidden");
    renderActivityAiCoaching(offline, context, "OFFLINE FALLBACK");
  } finally {
    if (requestId === activityAiRequestId) {
      activityAiController = null;
    }
  }
}

async function loadTutorCapability() {
  try {
    const response = await fetch("/api/tutor/status");

    if (!response.ok) {
      throw new Error("Tutor status returned HTTP " + response.status);
    }

    const status = await response.json();
    tutorCapability = {
      enabled: status.enabled === true,
      provider: ["ollama", "qwen"].includes(status.provider)
        ? status.provider
        : "disabled",
      model: typeof status.model === "string" ? status.model : null,
      mode: ["local-ai", "hosted-ai"].includes(status.mode)
        ? status.mode
        : "offline-only",
      dataPath: ["local", "remote"].includes(status.dataPath)
        ? status.dataPath
        : "offline",
      message:
        typeof status.message === "string"
          ? status.message
          : "Offline structure checks are available.",
      privacyMessage:
        typeof status.privacyMessage === "string"
          ? status.privacyMessage
          : "No learner sentence is sent to an AI provider."
    };
  } catch (error) {
    tutorCapability = {
      enabled: false,
      provider: "disabled",
      model: null,
      mode: "offline-only",
      dataPath: "offline",
      message:
        "The optional AI tutor is unavailable. Offline structure checks still work.",
      privacyMessage: "No learner sentence is sent to an AI provider."
    };
  }
}

async function loadBackendProgressSummary() {
  const requestId = backendSummaryRequestId + 1;
  backendSummaryRequestId = requestId;
  elements.refreshBackendSummaryButton.disabled = true;
  elements.backendSummaryContent.hidden = true;
  elements.backendSummaryStatus.hidden = false;
  elements.backendSummaryStatus.classList.remove("error");
  elements.backendSummaryStatus.textContent = "Loading saved practice sessions...";

  try {
    const response = await fetch(
      "/api/progress/summary?level=" + encodeURIComponent(selectedLevel),
      {
        cache: "no-store",
        headers: {
          "X-Learner-Id": anonymousLearnerId
        }
      }
    );

    if (!response.ok) {
      throw new Error("Summary API returned HTTP " + response.status);
    }

    const summary = await response.json();
    backendLearningSummary = summary;

    if (requestId !== backendSummaryRequestId) {
      return;
    }

    if (!summary.totalSessions) {
      elements.backendSummaryStatus.textContent =
        "No backend sessions yet. Finish a practice quiz, then return here.";
      return;
    }

    renderBackendProgressSummary(summary);
    elements.backendSummaryStatus.hidden = true;
    elements.backendSummaryContent.hidden = false;
  } catch (error) {
    if (requestId !== backendSummaryRequestId) {
      return;
    }

    console.warn("Backend progress summary could not be loaded.", error);
    elements.backendSummaryStatus.classList.add("error");
    elements.backendSummaryStatus.textContent =
      "The backend summary is unavailable. Make sure npm start is still running, then choose Refresh.";
  } finally {
    if (requestId === backendSummaryRequestId) {
      elements.refreshBackendSummaryButton.disabled = false;
    }
  }
}

async function syncBackendLearningSummary() {
  try {
    const response = await fetch(
      "/api/progress/summary?level=" + encodeURIComponent(selectedLevel),
      {
        cache: "no-store",
        headers: {
          "X-Learner-Id": anonymousLearnerId
        }
      }
    );

    backendLearningSummary = response.ok ? await response.json() : null;
  } catch (error) {
    backendLearningSummary = null;
  }
}

function renderBackendProgressSummary(summary) {
  elements.backendCurrentLevelTitle.textContent =
    LEVELS[selectedLevel].label + " course";
  elements.backendStatSessions.textContent = String(summary.totalSessions);
  elements.backendStatQuestions.textContent = String(summary.totalQuestions);
  elements.backendStatAccuracy.textContent = formatAccuracy(summary.accuracy);
  elements.backendStatBest.textContent =
    String(summary.bestSessionPercentage) + "%";

  elements.backendLevelSummary.innerHTML = renderSummaryRows([
    [LEVELS[selectedLevel].label, summary.levels[selectedLevel]]
  ]);
  elements.backendModeSummary.innerHTML = renderSummaryRows([
    ["Meaning", summary.questionModes.meaning],
    ["Hanzi", summary.questionModes.hanzi],
    ["Pinyin", summary.questionModes.pinyin],
    ["Mixed test", summary.questionModes.mixed],
    ["Grammar", summary.questionModes.grammar]
  ]);
  elements.backendRecentSessions.innerHTML = summary.recentSessions
    .map(renderRecentSession)
    .join("");
}

async function deleteBackendHistory() {
  const confirmed = window.confirm(
    "Permanently delete every saved practice session for this anonymous learner? This cannot be undone. Learning progress stored in this browser will remain."
  );

  if (!confirmed) {
    return;
  }

  elements.deleteBackendHistoryButton.disabled = true;
  elements.dataControlStatus.hidden = false;
  elements.dataControlStatus.classList.remove("error");
  elements.dataControlStatus.textContent = "Deleting saved practice history...";

  try {
    const response = await fetch("/api/results", {
      method: "DELETE",
      headers: {
        "X-Learner-Id": anonymousLearnerId
      }
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "History deletion failed");
    }

    elements.dataControlStatus.textContent = result.deletedCount
      ? result.deletedCount +
        (result.deletedCount === 1 ? " saved session was" : " saved sessions were") +
        " permanently deleted."
      : "There was no saved practice history to delete.";
    backendLearningSummary = null;
    await loadBackendProgressSummary();
  } catch (error) {
    console.warn("Saved practice history could not be deleted.", error);
    elements.dataControlStatus.classList.add("error");
    elements.dataControlStatus.textContent =
      "Saved history could not be deleted. Check that the server is running, then try again.";
  } finally {
    elements.deleteBackendHistoryButton.disabled = false;
  }
}

function renderSummaryRows(rows) {
  return rows
    .map(function (entry) {
      const label = entry[0];
      const data = entry[1];

      return (
        '<div class="backend-summary-row">' +
        "<span>" +
        escapeHtml(label) +
        "</span>" +
        "<strong>" +
        (data ? formatAccuracy(data.accuracy) : "No sessions") +
        "</strong>" +
        "</div>"
      );
    })
    .join("");
}

function renderRecentSession(session) {
  const percentage = Math.round((session.score / session.total) * 100);
  const completedDate = new Date(session.completedAt);
  const dateLabel = Number.isNaN(completedDate.getTime())
    ? "Saved session"
    : completedDate.toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short"
      });

  return (
    '<div class="recent-session-row">' +
    '<div><strong>' +
    escapeHtml(formatLevelLabel(session.level)) +
    " &middot; " +
    escapeHtml(formatModeLabel(session.mode)) +
    "</strong><span>" +
    escapeHtml(dateLabel) +
    "</span></div>" +
    '<span class="recent-session-score">' +
    session.score +
    "/" +
    session.total +
    " (" +
    percentage +
    "%)</span></div>"
  );
}

function formatAccuracy(value) {
  return Math.round(Number(value || 0) * 100) + "%";
}

function formatLevelLabel(level) {
  return LEVELS[level] ? LEVELS[level].label : String(level).toUpperCase();
}

function formatModeLabel(mode) {
  const labels = {
    meaning: "Meaning",
    hanzi: "Hanzi",
    pinyin: "Pinyin",
    mixed: "Mixed test",
    grammar: "Grammar"
  };

  return labels[mode] || mode;
}

function mapPracticeModeToSkill(mode) {
  return {
    grammar: "grammar",
    listening: "listening",
    hanzi: "hanzi",
    pinyin: "hanzi",
    meaning: "vocabulary",
    mixed: "reading"
  }[mode] || "vocabulary";
}

function resetProgress() {
  const confirmed = window.confirm(
    "Reset completed units, explored words, scores, review schedules, and mistake signals for this HSK level on this device?"
  );

  if (!confirmed) {
    return;
  }

  progress = cloneDefaultProgress();
  localStorage.removeItem(LEVELS[selectedLevel].storageKey);
  if (window.CFZSessionConductor) {
    window.CFZSessionConductor.clear();
  }
  activeUnit = null;
  renderAll();
  showView("learn-view");
}

function showView(viewId, options) {
  const settings = options || {};

  if (
    activeDailyPathMissionId &&
    !["unit-view", "foundations-view", "quiz-view"].includes(viewId)
  ) {
    activeDailyPathMissionId = "";
  }

  document.body.classList.toggle(
    "journey-system-active",
    ["today-view", "personalization-view", "path-ready-view"].includes(viewId)
  );
  document.body.classList.toggle(
    "foundation-focus-active",
    viewId === "foundations-view"
  );
  document.body.classList.toggle(
    "onboarding-system-active",
    [
      "goal-setup-view",
      "learner-start-view",
      "level-setup-view",
      "onboarding-plan-view",
      "assessment-view",
      "personalization-view",
      "path-ready-view"
    ].includes(viewId)
  );
  document.body.classList.toggle(
    "lesson-system-active",
    ["foundations-view", "unit-view", "quiz-view", "conversation-view"].includes(
      viewId
    )
  );

  elements.views.forEach(function (view) {
    view.classList.toggle("hidden", view.id !== viewId);
  });

  const isMainView = MAIN_VIEWS.includes(viewId);
  elements.bottomNav.classList.toggle("hidden", !isMainView);

  elements.navButtons.forEach(function (button) {
    const isLearningView = ["foundations-view", "unit-view"].includes(viewId);
    const active =
      button.dataset.view === viewId ||
      (isLearningView && button.dataset.view === "learn-view");
    button.classList.toggle("active", active);

    if (active) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  if (viewId === "progress-view") {
    renderProgress();
    renderInsightsOverview();
    loadBackendProgressSummary();
  }

  if (viewId === "profile-view") {
    renderProfileScreen();
  }

  if (viewId === "today-view") {
    renderToday();
    maybeShowWorldGateway();
  }

  if (viewId === "practice-view") {
    renderReviewCard();
    renderGrammarReviewCard();
    renderDailyMissionHub();
  }

  if (viewId === "learn-view") {
    renderPathWorldSummary();
  }

  renderConnectedSessionUI();

  if (settings.scroll !== false) {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

function speakButtonMarkup(wordId, hanzi) {
  return (
    '<button class="speak-button" type="button" data-speak-id="' +
    wordId +
    '" aria-label="Hear ' +
    escapeAttribute(hanzi) +
    ' pronounced">🔊</button>'
  );
}

function connectSpeakButtons(container) {
  Array.from(container.querySelectorAll("[data-speak-id]")).forEach(
    function (button) {
      button.addEventListener("click", function () {
        const word = allWords.find(function (candidate) {
          return candidate.id === button.dataset.speakId;
        });

        if (word) {
          speakWord(word.hanzi);
        }
      });
    }
  );
}

function speakWord(text, pinyin) {
  if (window.CFZAudio && typeof window.CFZAudio.speak === "function") {
    window.CFZAudio.speak(text, {
      rate: 0.82,
      pinyin: pinyin || ""
    }).catch(function () {
      // The shared audio controller reports a visible, accessible error.
    });
    return;
  }

  if (!("speechSynthesis" in window)) {
    window.alert("Speech is not available in this browser.");
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "zh-CN";
  utterance.rate = 0.82;
  window.speechSynthesis.speak(utterance);
}

function exportDeviceBackup() {
  const values = {};

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);

    if (key && key.startsWith("chinese-from-zero-")) {
      values[key] = localStorage.getItem(key);
    }
  }

  const backup = {
    format: "chinese-from-zero-device-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    values
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download =
    "chinese-from-zero-backup-" + getTodayKey() + ".json";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function importDeviceBackup(event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = "";

  if (!file) {
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    window.alert("That backup is too large. Choose a Chinese From Zero JSON backup under 2 MB.");
    return;
  }

  try {
    const backup = JSON.parse(await file.text());
    const entries =
      backup &&
      backup.format === "chinese-from-zero-device-backup" &&
      backup.version === 1 &&
      backup.values &&
      typeof backup.values === "object"
        ? Object.entries(backup.values)
        : [];
    const safeEntries = entries.filter(function ([key, value]) {
      return (
        key.startsWith("chinese-from-zero-") &&
        typeof value === "string"
      );
    });

    if (!safeEntries.length) {
      throw new Error("No supported progress data was found.");
    }

    if (
      !window.confirm(
        "Restore " +
          safeEntries.length +
          " local app records? This replaces matching progress on this device."
      )
    ) {
      return;
    }

    safeEntries.forEach(function ([key, value]) {
      localStorage.setItem(key, value);
    });
    window.location.reload();
  } catch (error) {
    console.error(error);
    window.alert(
      "This file is not a valid Chinese From Zero device backup."
    );
  }
}

function loadProgress() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(LEVELS[selectedLevel].storageKey)
    );

    if (!saved) {
      return cloneDefaultProgress();
    }

    const migrated = migrateSavedWordIds(saved);
    const hydrated = {
      ...cloneDefaultProgress(),
      ...migrated,
      completedUnits: Array.isArray(migrated.completedUnits)
        ? migrated.completedUnits
        : [],
      foundationLessons: Array.isArray(migrated.foundationLessons)
        ? migrated.foundationLessons
        : [],
      seenWords: Array.isArray(migrated.seenWords) ? migrated.seenWords : [],
      mistakes:
        migrated.mistakes && typeof migrated.mistakes === "object"
          ? migrated.mistakes
          : {},
      grammarMistakes:
        migrated.grammarMistakes &&
        typeof migrated.grammarMistakes === "object"
          ? migrated.grammarMistakes
          : {},
      wordMastery:
        migrated.wordMastery && typeof migrated.wordMastery === "object"
          ? migrated.wordMastery
          : {},
      unitBestScores:
        migrated.unitBestScores &&
        typeof migrated.unitBestScores === "object"
          ? migrated.unitBestScores
          : {},
      lessonProgress:
        migrated.lessonProgress &&
        typeof migrated.lessonProgress === "object"
          ? migrated.lessonProgress
          : {},
      sessionHistory: Array.isArray(migrated.sessionHistory)
        ? migrated.sessionHistory.slice(-SESSION_HISTORY_LIMIT)
        : [],
      recentPracticeWordIds: Array.isArray(migrated.recentPracticeWordIds)
        ? migrated.recentPracticeWordIds
            .filter(function (wordId) {
              return typeof wordId === "string";
            })
            .slice(-30)
        : [],
      guidedUnitProgress:
        migrated.guidedUnitProgress &&
        typeof migrated.guidedUnitProgress === "object" &&
        !Array.isArray(migrated.guidedUnitProgress)
          ? migrated.guidedUnitProgress
          : {},
      bonusXp: Number.isFinite(migrated.bonusXp) ? migrated.bonusXp : 0,
      dailyActivity:
        migrated.dailyActivity && typeof migrated.dailyActivity === "object"
          ? {
              date:
                typeof migrated.dailyActivity.date === "string"
                  ? migrated.dailyActivity.date
                  : "",
              words: Number(migrated.dailyActivity.words) || 0,
              quizzes: Number(migrated.dailyActivity.quizzes) || 0,
              grammarReviews:
                Number(migrated.dailyActivity.grammarReviews) || 0,
              awarded: Array.isArray(migrated.dailyActivity.awarded)
                ? migrated.dailyActivity.awarded
                : [],
              planMissions: Array.isArray(
                migrated.dailyActivity.planMissions
              )
                ? migrated.dailyActivity.planMissions.filter(function (
                    missionId
                  ) {
                    return ["focus", "repair", "growth"].includes(
                      missionId
                    );
                  })
                : [],
              varietyPlan:
                migrated.dailyActivity.varietyPlan &&
                typeof migrated.dailyActivity.varietyPlan === "object" &&
                typeof migrated.dailyActivity.varietyPlan.signature ===
                  "string" &&
                Array.isArray(migrated.dailyActivity.varietyPlan.families)
                  ? {
                      signature:
                        migrated.dailyActivity.varietyPlan.signature,
                      families:
                        migrated.dailyActivity.varietyPlan.families.filter(
                          function (family) {
                            return [
                              "discover",
                              "recognize",
                              "build",
                              "understand",
                              "produce"
                            ].includes(family);
                          }
                        ).slice(0, 3),
                      reason:
                        typeof migrated.dailyActivity.varietyPlan.reason ===
                        "string"
                          ? migrated.dailyActivity.varietyPlan.reason
                          : ""
                    }
                  : null
            }
          : cloneDefaultProgress().dailyActivity
    };

    if (migrated !== saved) {
      localStorage.setItem(
        LEVELS[selectedLevel].storageKey,
        JSON.stringify(hydrated)
      );
    }

    return hydrated;
  } catch (error) {
    console.warn("Saved progress could not be read.", error);
    return cloneDefaultProgress();
  }
}

function migrateSavedWordIds(saved) {
  if (
    !window.CFZProgressMigration ||
    typeof window.CFZProgressMigration.migrateProgress !== "function"
  ) {
    return saved;
  }

  const result = window.CFZProgressMigration.migrateProgress(
    saved,
    curriculum
  );

  if (!result.changed) {
    return saved;
  }

  migrateStoredLearningEventIds(result.globalIdMap, result.retiredMap);
  migrateStudyLibraryIds(result.globalIdMap, result.retiredMap);
  return result.progress;
}

function migrateStoredLearningEventIds(globalIdMap, retiredMap) {
  [
    "chinese-from-zero-learning-events-v1",
    "chinese-from-zero-pending-learning-events-v2"
  ].forEach(function (storageKey) {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey));

      if (!Array.isArray(stored)) {
        return;
      }

      const migrated = window.CFZProgressMigration.migrateEvents(
        stored,
        globalIdMap,
        retiredMap
      );
      localStorage.setItem(storageKey, JSON.stringify(migrated));
    } catch (error) {
      console.warn("Stored learning evidence could not be migrated.", error);
    }
  });
}

function migrateStudyLibraryIds(globalIdMap, retiredMap) {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STUDY_LIBRARY_STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(stored)) {
      return;
    }

    const migrated = window.CFZProgressMigration.migrateStudyLibrary(
      stored,
      globalIdMap,
      retiredMap
    );
    localStorage.setItem(STUDY_LIBRARY_STORAGE_KEY, JSON.stringify(migrated));
  } catch (error) {
    console.warn("Saved Study Library IDs could not be migrated.", error);
  }
}

function saveProgress() {
  localStorage.setItem(
    LEVELS[selectedLevel].storageKey,
    JSON.stringify(progress)
  );
}

function cloneDefaultProgress() {
  return JSON.parse(JSON.stringify(defaultProgress));
}

function addUnique(list, value) {
  if (!list.includes(value)) {
    list.push(value);
  }
}

function shuffle(items) {
  const result = items.slice();

  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    const temporary = result[index];
    result[index] = result[randomIndex];
    result[randomIndex] = temporary;
  }

  return result;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttribute(value) {
  return escapeHtml(value);
}
