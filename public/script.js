"use strict";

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
const ANONYMOUS_LEARNER_ID_STORAGE_KEY =
  "chinese-from-zero-anonymous-learner-id-v1";
const anonymousLearnerId = getOrCreateAnonymousLearnerId();
const PERSONALIZATION_DEFAULTS = {
  displayName: "Scholar",
  avatar: "dragon",
  dailyMinutes: 10,
  focusSkill: "balanced",
  interest: "daily-life"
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
  interest: {
    "daily-life": "Daily life",
    travel: "Travel",
    food: "Food",
    culture: "Culture",
    work: "Work"
  }
};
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

const GOLD_LESSON_STAGE_META = {
  listen: { label: "Listen", seal: "听" },
  words: { label: "Words", seal: "词" },
  pattern: { label: "Pattern", seal: "法" },
  build: { label: "Build", seal: "排" },
  dialogue: { label: "Dialogue", seal: "说" },
  produce: { label: "Produce", seal: "用" }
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
  bonusXp: 0,
  dailyActivity: {
    date: "",
    words: 0,
    quizzes: 0,
    grammarReviews: 0,
    awarded: []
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
  bottomNav: document.getElementById("bottom-nav"),
  navButtons: Array.from(document.querySelectorAll(".nav-button")),
  views: Array.from(document.querySelectorAll(".app-view")),

  welcomeStartButton: document.getElementById("welcome-start-btn"),
  goalOptions: Array.from(document.querySelectorAll("[data-learning-goal]")),
  cancelGoalSetupButton: document.getElementById("cancel-goal-setup-btn"),
  learnerOptions: Array.from(document.querySelectorAll("[data-learner-path]")),
  cancelLearnerStartButton: document.getElementById("cancel-learner-start-btn"),
  startingLevelSelect: document.getElementById("starting-level-select"),
  confirmStartingLevelButton: document.getElementById("confirm-starting-level-btn"),
  backToLearnerStartButton: document.getElementById("back-to-learner-start-btn"),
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
  personalizationPreview: document.getElementById("personalization-preview"),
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
  enterJourneyButton: document.getElementById("enter-journey-btn"),
  jadeDaypart: document.getElementById("jade-daypart"),
  jadeGreeting: document.getElementById("jade-greeting"),
  jadeProfileSettingsButton: document.getElementById("jade-profile-settings-btn"),
  jadeAvatarSymbol: document.getElementById("jade-avatar-symbol"),
  jadeStreak: document.getElementById("jade-streak"),
  jadeRank: document.getElementById("jade-rank"),
  jadeLevel: document.getElementById("jade-level"),
  jadeDragonTitle: document.getElementById("jade-dragon-title"),
  jadeDragonCopy: document.getElementById("jade-dragon-copy"),
  jadeMissionTitle: document.getElementById("jade-mission-title"),
  jadeMissionTime: document.getElementById("jade-mission-time"),
  jadeMissionDescription: document.getElementById("jade-mission-description"),
  jadeMissionReason: document.getElementById("jade-mission-reason"),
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
  practiceIntroCopy: document.getElementById("practice-intro-copy"),
  startReviewButton: document.getElementById("start-review-btn"),
  reviewDescription: document.getElementById("review-description"),
  dailyMissionHubCopy: document.getElementById("daily-mission-hub-copy"),
  dailyMissionHubStatus: document.getElementById("daily-mission-hub-status"),
  hubTaskWords: document.getElementById("hub-task-words"),
  hubTaskWordsStatus: document.getElementById("hub-task-words-status"),
  hubTaskListening: document.getElementById("hub-task-listening"),
  hubTaskSentence: document.getElementById("hub-task-sentence"),
  hubTaskSentenceStatus: document.getElementById("hub-task-sentence-status"),
  hubTaskReview: document.getElementById("hub-task-review"),
  hubTaskReviewStatus: document.getElementById("hub-task-review-status"),
  dailyMissionStartButton: document.getElementById("daily-mission-start-btn"),

  exitConversationButton: document.getElementById("exit-conversation-btn"),
  conversationSessionTitle: document.getElementById("conversation-session-title"),
  conversationScenario: document.getElementById("conversation-scenario"),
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
  conversationComplete: document.getElementById("conversation-complete"),
  conversationFinalScore: document.getElementById("conversation-final-score"),
  conversationFinalMessage: document.getElementById(
    "conversation-final-message"
  ),
  repeatConversationButton: document.getElementById(
    "repeat-conversation-btn"
  ),
  returnToPracticeButton: document.getElementById("return-to-practice-btn"),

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
  profileRhythmDisplay: document.getElementById("profile-rhythm-display"),
  profileFocusDisplay: document.getElementById("profile-focus-display"),
  profileInterestDisplay: document.getElementById("profile-interest-display"),
  profileSkillList: document.getElementById("profile-skill-list"),
  profilePersonalizeButton: document.getElementById(
    "profile-personalize-btn"
  ),
  profileAssessmentButton: document.getElementById("profile-assessment-btn"),
  profileScanButton: document.getElementById("profile-scan-btn"),

  exitQuizButton: document.getElementById("exit-quiz-btn"),
  quizCount: document.getElementById("quiz-count"),
  quizScore: document.getElementById("quiz-score"),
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
  nextQuestionButton: document.getElementById("next-question-btn"),

  resultTitle: document.getElementById("result-title"),
  resultModeLabel: document.getElementById("result-mode-label"),
  resultScoreRing: document.getElementById("result-score-ring"),
  resultAccuracy: document.getElementById("result-accuracy"),
  resultScore: document.getElementById("result-score"),
  resultMessage: document.getElementById("result-message"),
  resultCorrectStat: document.getElementById("result-correct-stat"),
  resultReviewStat: document.getElementById("result-review-stat"),
  resultNextStat: document.getElementById("result-next-stat"),
  resultPersonalNote: document.getElementById("result-personal-note"),
  resultReview: document.getElementById("result-review"),
  resultReviewSummary: document.getElementById("result-review-summary"),
  resultReviewList: document.getElementById("result-review-list"),
  repeatPracticeButton: document.getElementById("repeat-practice-btn"),
  resultProgressButton: document.getElementById("result-progress-btn")
};

let selectedLevel = loadStartingLevel();
let learningGoal = loadLearningGoal();
let learnerPath = loadLearnerPath();
let personalization = loadPersonalization();
let personalizationDraft = { ...personalization };
let scholarProfile = loadScholarProfile();
let assessmentSession = null;
let learnerSetupEntryMode = learnerPath ? "settings" : "onboarding";
let personalizationEntryMode = "settings";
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
let conversationState = null;
let quizState = null;
let resultNextUnitId = null;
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
elements.welcomeStartButton.addEventListener("click", function () {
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
    speakWord(question.word.hanzi);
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
    saveGoldLessonState();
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
elements.exitConversationButton.addEventListener("click", function () {
  conversationState = null;
  showView("practice-view");
});
elements.conversationPromptAudioButton.addEventListener("click", function () {
  const turn = getActiveConversationTurn();

  if (turn) {
    speakWord(turn.partner.hanzi);
  }
});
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
elements.repeatConversationButton.addEventListener("click", startConversation);
elements.returnToPracticeButton.addEventListener("click", function () {
  conversationState = null;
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
  startRecommendedMission
);
elements.insightNextButton.addEventListener("click", startRecommendedMission);
elements.profilePersonalizeButton.addEventListener(
  "click",
  openPersonalizationSetup
);
elements.profileAssessmentButton.addEventListener(
  "click",
  startAwakeningAssessment
);
elements.profileScanButton.addEventListener("click", function () {
  showView("brain-view");
});
elements.exitQuizButton.addEventListener("click", function () {
  const destination =
    quizState && quizState.config.origin === "journey"
      ? "learn-view"
      : quizState && quizState.config.origin === "brain"
        ? "brain-view"
        : "practice-view";
  quizState = null;
  renderAll();
  showView(destination);
});
elements.nextQuestionButton.addEventListener("click", nextQuestion);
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

  const destination =
    lastPracticeConfig.origin === "journey"
      ? "learn-view"
      : lastPracticeConfig.origin === "brain"
        ? "brain-view"
        : "progress-view";
  showView(destination);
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
  if (learnerPath) {
    showView("today-view");
  }
});
elements.confirmStartingLevelButton.addEventListener(
  "click",
  confirmExistingLearnerLevel
);
elements.backToLearnerStartButton.addEventListener("click", openLearnerStartSetup);
elements.exitAssessmentButton.addEventListener("click", function () {
  assessmentSession = null;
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
    openLearnerStartSetup();
    return;
  }

  showView("today-view");
});
elements.savePersonalizationButton.addEventListener(
  "click",
  savePersonalization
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
elements.enterJourneyButton.addEventListener("click", function () {
  showView("today-view");
});
elements.jadeProfileSettingsButton.addEventListener(
  "click",
  openPersonalizationSetup
);
elements.jadePrimaryMissionButton.addEventListener(
  "click",
  startTodayPrimaryAction
);
elements.jadeAttentionButton.addEventListener("click", function () {
  showView("practice-view");
});
elements.jadeReviewButton.addEventListener("click", startTodayReview);
elements.jadeConversationButton.addEventListener("click", startConversation);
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

  if (lessonButton) {
    openFoundationLesson(lessonButton.dataset.foundationLessonId);
  } else if (speakButton) {
    speakWord(speakButton.dataset.foundationSpeak);
  } else if (answerButton) {
    answerFoundationPractice(
      answerButton.dataset.foundationQuestionId,
      Number(answerButton.dataset.foundationAnswer)
    );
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

    return { displayName, avatar, dailyMinutes, focusSkill, interest };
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

function openPersonalizationSetup() {
  personalizationEntryMode = "settings";
  showPersonalizationSetup();
}

function startPersonalizationOnboarding() {
  personalizationEntryMode = "onboarding";
  showPersonalizationSetup();
}

function showPersonalizationSetup() {
  personalizationDraft = { ...personalization };
  renderPersonalizationSetup();
  showView("personalization-view");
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
  } else if (key === "focusSkill") {
    personalizationDraft.focusSkill = value;
  } else if (key === "interest") {
    personalizationDraft.interest = value;
  } else if (key === "avatar") {
    personalizationDraft.avatar = value;
  }

  renderPersonalizationSetup();
}

function renderPersonalizationSetup() {
  if (elements.profileDisplayName.value !== personalizationDraft.displayName) {
    elements.profileDisplayName.value = personalizationDraft.displayName;
  }

  elements.personalizationOptions.forEach(function (button) {
    const group = button.closest("[data-personalization-group]");
    const key = group ? group.dataset.personalizationGroup : "";
    const selected = String(personalizationDraft[key]) === button.dataset.personalizationValue;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });

  elements.cancelPersonalizationButton.textContent =
    personalizationEntryMode === "onboarding" ? "Back" : "Cancel";
  elements.savePersonalizationButton.textContent =
    personalizationEntryMode === "onboarding"
      ? "Build my Jade Path"
      : "Save my path";
  renderPersonalizationPreview();
}

function renderPersonalizationPreview() {
  const name = sanitizeDisplayName(personalizationDraft.displayName);

  elements.personalizationPreview.textContent =
    name +
    " · " +
    personalizationDraft.dailyMinutes +
    " minutes · " +
    PERSONALIZATION_LABELS.focusSkill[personalizationDraft.focusSkill] +
    " · " +
    PERSONALIZATION_LABELS.interest[personalizationDraft.interest];
}

function savePersonalization() {
  personalization = {
    ...personalizationDraft,
    displayName: sanitizeDisplayName(personalizationDraft.displayName)
  };
  personalizationDraft = { ...personalization };

  try {
    localStorage.setItem(
      PERSONALIZATION_STORAGE_KEY,
      JSON.stringify(personalization)
    );
  } catch (error) {
    console.warn("Your personalized study plan could not be saved on this device.");
  }

  renderToday();

  if (personalizationEntryMode === "onboarding") {
    startAwakeningAssessment();
    return;
  }

  showView("today-view");
}

async function startAwakeningAssessment() {
  assessmentSession = {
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
      "?path=" +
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
  elements.assessmentStepLabel.textContent = "Awakening assessment";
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

  assessmentSession.answers.push({
    questionId: question.id,
    answerIndex: assessmentSession.selectedIndex
  });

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
    assessmentSession = null;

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

  elements.pathReadyAvatar.textContent = avatar.symbol;
  elements.pathReadyTitle.textContent =
    personalization.displayName + ", your Jade Path is ready";
  elements.pathReadyDescription.textContent =
    "Your daily Journey will now favor " +
    PERSONALIZATION_LABELS.focusSkill[personalization.focusSkill].toLowerCase() +
    " through " +
    PERSONALIZATION_LABELS.interest[personalization.interest].toLowerCase() +
    " situations. The path adapts as you learn.";
  elements.pathReadyLevel.textContent = levelLabel;
  elements.pathReadyGoal.textContent = formatGoalLabel(goal.label);
  elements.pathReadyTime.textContent = personalization.dailyMinutes + " minutes";
  elements.pathReadyFocus.textContent =
    PERSONALIZATION_LABELS.focusSkill[personalization.focusSkill];
  elements.pathReadyInterest.textContent =
    PERSONALIZATION_LABELS.interest[personalization.interest];

  if (!scholarProfile) {
    elements.pathReadyReadiness.textContent = "—";
    elements.pathReadyConfidence.textContent =
      "Complete the assessment to calculate confidence.";
    elements.pathReadyEstimate.textContent = levelLabel;
    elements.pathReadyEvidence.textContent =
      "No assessment evidence has been saved yet.";
    elements.pathReadyStrength.textContent = "Building your baseline";
    elements.pathReadyWeakness.textContent = "A balanced beginning";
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
    "Estimated from the questions shown near your starting level.";
  elements.pathReadyStrength.textContent = formatScholarSkill(
    scholarProfile.strongestSkill
  );
  elements.pathReadyWeakness.textContent = formatScholarSkill(
    scholarProfile.weakestSkill
  );
  elements.pathReadySkills.innerHTML = buildSkillBarsMarkup(
    scholarProfile.skillScores
  );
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

  const activity = progress.dailyActivity;
  const dueWords = getDueWords();
  const weakestSkill = scholarProfile
    ? scholarProfile.weakestSkill
    : getPersonalizationSkill();
  const wordsComplete = activity.words >= 10;
  const listeningComplete = activity.quizzes >= 1;
  const sentenceComplete = activity.grammarReviews >= 1;
  const reviewComplete =
    dueWords.length === 0 && Object.keys(progress.wordMastery).length > 0;
  const completedCount =
    Number(wordsComplete) +
    Number(listeningComplete) +
    Number(sentenceComplete) +
    Number(reviewComplete);

  elements.dailyMissionHubCopy.textContent =
    "Today’s route emphasizes " +
    formatScholarSkill(weakestSkill).toLowerCase() +
    " and fits your " +
    personalization.dailyMinutes +
    "-minute rhythm.";
  elements.dailyMissionHubStatus.textContent = completedCount + " / 4 tasks";
  elements.hubTaskWordsStatus.textContent =
    Math.min(activity.words, 10) + " / 10";
  elements.hubTaskSentenceStatus.textContent =
    Math.min(activity.grammarReviews, 1) + " / 1";
  elements.hubTaskReviewStatus.textContent = dueWords.length
    ? Math.min(dueWords.length, 10) + " words due"
    : Object.keys(progress.wordMastery).length
      ? "Review queue cleared"
      : "Unlock after your first lesson";

  setMissionHubTaskState(elements.hubTaskWords, wordsComplete);
  setMissionHubTaskState(elements.hubTaskListening, listeningComplete);
  setMissionHubTaskState(elements.hubTaskSentence, sentenceComplete);
  setMissionHubTaskState(elements.hubTaskReview, reviewComplete);
}

function setMissionHubTaskState(task, complete) {
  task.classList.toggle("complete", complete);
  const marker = task.querySelector(":scope > b");

  if (marker) {
    marker.textContent = complete ? "✓" : "○";
  }
}

function renderInsightsOverview() {
  const analytics = window.CFZLearningModel
    ? window.CFZLearningModel.getSkillAnalytics(scholarProfile)
    : [];
  const practiced = analytics.filter(function (item) {
    return item.attempts > 0 || item.accuracy > 0;
  });
  const improving =
    practiced.find(function (item) {
      return item.trend === "improving";
    }) ||
    practiced.slice().sort(function (a, b) {
      return b.accuracy - a.accuracy;
    })[0];
  const attention =
    practiced.slice().sort(function (a, b) {
      return a.accuracy - b.accuracy;
    })[0] || null;

  elements.insightImprovedSkill.textContent = improving
    ? improving.label
    : "Your first baseline";
  elements.insightImprovedDetail.textContent = improving
    ? improving.accuracy +
      "% recent accuracy across " +
      improving.attempts +
      " verified attempts."
    : "Complete a lesson to start measuring skill growth.";
  elements.insightAttentionSkill.textContent = attention
    ? attention.label
    : scholarProfile
      ? formatScholarSkill(scholarProfile.weakestSkill)
      : "Not enough evidence yet";
  elements.insightAttentionDetail.textContent = attention
    ? attention.accuracy +
      "% recent accuracy · your next mission will reinforce this skill."
    : "Take the short assessment to find the best starting focus.";
  elements.insightNextTitle.textContent = attention
    ? "Focus on " + attention.label.toLowerCase()
    : "Establish your learner map";
  elements.insightNextCopy.textContent = attention
    ? "A short " +
      personalization.dailyMinutes +
      "-minute plan will strengthen the skill with the clearest room to grow."
    : "The Awakening Assessment creates a starting estimate across six connected skills.";
  elements.insightNextButton.textContent = attention
    ? "Start " + attention.label + " plan"
    : "Take assessment";
}

function renderProfileScreen() {
  const avatar =
    PERSONALIZATION_LABELS.avatar[personalization.avatar] ||
    PERSONALIZATION_LABELS.avatar.dragon;
  const analytics = window.CFZLearningModel
    ? window.CFZLearningModel.getSkillAnalytics(scholarProfile)
    : [];
  const levelLabel = scholarProfile
    ? scholarProfile.estimatedLevelLabel
    : learnerPath === "beginner"
      ? "Foundations"
      : LEVELS[selectedLevel].label;

  elements.profileLevelDisplay.textContent = levelLabel;
  elements.profileReadinessDisplay.textContent = scholarProfile
    ? scholarProfile.overallReadiness +
      "/100 readiness · " +
      scholarProfile.confidence +
      " confidence"
    : "Assessment not completed";
  elements.profileAvatarDisplay.textContent = avatar.symbol;
  elements.profileTitle.textContent = personalization.displayName;
  elements.profileSummaryCopy.textContent = scholarProfile
    ? "Your route now combines assessment evidence with real lesson and practice history."
    : "Your route currently follows your goal and preferences. Add assessment evidence whenever you are ready.";
  elements.profileRhythmDisplay.textContent =
    personalization.dailyMinutes + " minutes";
  elements.profileFocusDisplay.textContent =
    PERSONALIZATION_LABELS.focusSkill[personalization.focusSkill];
  elements.profileInterestDisplay.textContent =
    PERSONALIZATION_LABELS.interest[personalization.interest];
  elements.profileAssessmentButton.querySelector("strong").textContent =
    scholarProfile ? "Refresh assessment" : "Take assessment";
  elements.profileSkillList.innerHTML = analytics
    .map(function (item) {
      return (
        '<div class="profile-skill-row"><span>' +
        escapeHtml(item.label) +
        '</span><div><i style="width:' +
        item.accuracy +
        '%"></i></div><strong>' +
        (item.accuracy ? item.accuracy + "%" : "—") +
        "</strong></div>"
      );
    })
    .join("");
}

function startRecommendedMission() {
  const dueWords = getDueWords();
  const weakestSkill = scholarProfile
    ? scholarProfile.weakestSkill
    : getPersonalizationSkill();

  if (!scholarProfile && progress.attempts === 0) {
    startAwakeningAssessment();
    return;
  }

  if (dueWords.length) {
    startPractice({
      scope: "srs-due",
      mode: "mixed",
      review: true,
      kind: "practice",
      count: 10
    });
    return;
  }

  if (weakestSkill === "grammar") {
    startPractice({
      scope: grammarBand ? grammarBand.id : "grammar",
      mode: "grammar",
      review: false,
      kind: "grammar",
      count: 10
    });
    return;
  }

  if (weakestSkill === "listening") {
    startPractice({
      scope: "all",
      mode: "listening",
      review: false,
      kind: "practice",
      count: 10
    });
    return;
  }

  startTodayPrimaryAction();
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

function buildSkillBarsMarkup(skillScores) {
  const scores =
    skillScores && typeof skillScores === "object" ? skillScores : {};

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

      return (
        '<div class="awakening-skill-row">' +
        "<span>" +
        escapeHtml(formatScholarSkill(skill)) +
        '</span><div class="awakening-skill-track"><i style="width:' +
        score +
        '%"></i></div><strong>' +
        score +
        "%</strong></div>"
      );
    })
    .join("");
}

function chooseLearningGoal(goal) {
  if (!Object.prototype.hasOwnProperty.call(LEARNING_GOALS, goal)) {
    return;
  }

  learningGoal = goal;

  try {
    localStorage.setItem(LEARNING_GOAL_STORAGE_KEY, goal);
  } catch (error) {
    console.warn("The learning goal could not be saved on this device.");
  }

  renderGoalSetup();
  renderToday();

  if (!learnerPath) {
    learnerSetupEntryMode = "onboarding";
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
  elements.cancelLearnerStartButton.classList.toggle("hidden", !learnerPath);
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
  saveLearnerSetup("hsk1");
  personalizationEntryMode = learnerSetupEntryMode;

  if (selectedLevel !== "hsk1") {
    selectedLevel = "hsk1";
    elements.levelSelect.value = selectedLevel;
    pendingViewAfterBootstrap = "personalization-view";
    bootstrap();
    return;
  }

  renderLearnerStartSetup();
  renderToday();
  elements.levelSelect.disabled = true;

  if (personalizationEntryMode === "onboarding") {
    startPersonalizationOnboarding();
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
  saveLearnerSetup(nextLevel);
  personalizationEntryMode = learnerSetupEntryMode;

  if (selectedLevel !== nextLevel) {
    selectedLevel = nextLevel;
    elements.levelSelect.value = selectedLevel;
    pendingViewAfterBootstrap = "personalization-view";
    bootstrap();
    return;
  }

  renderLearnerStartSetup();
  renderToday();
  elements.levelSelect.disabled = false;

  if (personalizationEntryMode === "onboarding") {
    startPersonalizationOnboarding();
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

function renderToday() {
  if (!curriculum) {
    return;
  }

  const goal = LEARNING_GOALS[learningGoal] || LEARNING_GOALS.both;
  const nextUnit = getNextUnit();
  const dueWords = getDueWords();
  const courseComplete =
    progress.completedUnits.length === curriculum.units.length;
  const coursePercentage = Math.round(
    (progress.completedUnits.length / curriculum.units.length) * 100
  );

  renderJadeVillageHome({
    goal: goal,
    nextUnit: nextUnit,
    dueWords: dueWords,
    courseComplete: courseComplete,
    coursePercentage: coursePercentage
  });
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
        PERSONALIZATION_LABELS.focusSkill[
          personalization.focusSkill
        ].toLowerCase() +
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
      personalization.dailyMinutes +
      "-minute line gives extra attention to " +
      PERSONALIZATION_LABELS.focusSkill[personalization.focusSkill].toLowerCase() +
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
    ? window.CFZLearningModel.getConsistency()
    : { activeDays: progress.attempts ? 1 : 0 };
  const weakestSkill = scholarProfile
    ? scholarProfile.weakestSkill
    : getPersonalizationSkill();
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
      ? "Your village is ready"
      : name + ", your village is ready";
  elements.jadeAvatarSymbol.textContent = avatar.symbol;
  elements.jadeStreak.textContent =
    Math.max(consistency.activeDays, 1) +
    (Math.max(consistency.activeDays, 1) === 1 ? " day" : " days");
  elements.jadeRank.textContent = masteryXp.toLocaleString() + " XP";
  elements.jadeLevel.textContent = currentLabel;
  elements.jadeAttentionTitle.textContent = weakestLabel;
  elements.jadeAttentionCopy.textContent = scholarProfile
    ? "Your assessment currently shows the most room to grow here."
    : "Complete the assessment or a focused practice session to sharpen this signal.";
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
    elements.jadeMissionTitle.textContent = "Enter the HSK 1 village";
    elements.jadeMissionDescription.textContent =
      "Turn your sound, greeting and sentence foundations into a complete HSK path.";
    elements.jadeMissionReason.textContent =
      "You completed every Mandarin Foundation lesson.";
    elements.jadePrimaryMissionButton.textContent = "Enter HSK 1";
    return;
  }

  if (
    personalization.focusSkill === "grammar" ||
    (scholarProfile && scholarProfile.weakestSkill === "grammar")
  ) {
    elements.jadeDragonTitle.textContent = "Let’s repair a weak pattern";
    elements.jadeDragonCopy.textContent =
      "One focused correction can improve every sentence you build.";
    elements.jadeMissionTitle.textContent = "Grammar repair quest";
    elements.jadeMissionDescription.textContent =
      "Find the sentence that feels wrong, understand why, and rebuild it naturally.";
    elements.jadeMissionReason.textContent =
      scholarProfile && scholarProfile.weakestSkill === "grammar"
        ? "Grammar is currently your lowest assessment score."
        : "You asked the path to give grammar extra attention.";
    elements.jadePrimaryMissionButton.textContent = "Begin grammar repair";
    return;
  }

  if (
    learningGoal === "everyday" ||
    ["listening", "speaking"].includes(personalization.focusSkill) ||
    (scholarProfile &&
      ["listening", "production"].includes(scholarProfile.weakestSkill))
  ) {
    elements.jadeDragonTitle.textContent = "A conversation is waiting";
    elements.jadeDragonCopy.textContent =
      "Listen for the meaning and choose a reply that keeps the exchange natural.";
    elements.jadeMissionTitle.textContent = conversationLesson
      ? conversationLesson.title
      : "Guided conversation";
    elements.jadeMissionDescription.textContent = conversationLesson
      ? conversationLesson.scenario
      : context.goal.description;
    elements.jadeMissionReason.textContent = scholarProfile
      ? weakestLabel + " needs the most verified attention right now."
      : "Your learning goal prioritizes Chinese you can use in real situations.";
    elements.jadePrimaryMissionButton.textContent = "Start conversation";
    return;
  }

  elements.jadeDragonTitle.textContent = context.courseComplete
    ? "This realm is ready for mastery"
    : "I found the next lesson on your path";
  elements.jadeDragonCopy.textContent = context.courseComplete
    ? "Review the realm once more or open the next HSK level."
    : "One lesson today keeps the village route opening.";
  elements.jadeMissionTitle.textContent = context.courseComplete
    ? LEVELS[selectedLevel].label + " mastery review"
    : getUnitDisplayTitle(context.nextUnit);
  elements.jadeMissionDescription.textContent = context.courseComplete
    ? "Strengthen the full level with mixed recall and meaning practice."
    : "Understand the next vocabulary group, hear it, and practise it in context.";
  elements.jadeMissionReason.textContent = scholarProfile
    ? "This lesson fits your estimated " +
      scholarProfile.estimatedLevelLabel +
      " starting point and " +
      personalization.dailyMinutes +
      "-minute plan."
    : "It is the next incomplete lesson in your chosen HSK path.";
  elements.jadePrimaryMissionButton.textContent = context.courseComplete
    ? "Review this realm"
    : "Begin " + getUnitDisplayTitle(context.nextUnit);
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
  const completedObjectives =
    Number(activity.words >= 10) +
    Number(activity.quizzes >= 1) +
    Number(activity.grammarReviews >= 1);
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
  const minutes = personalization.dailyMinutes;
  const durations = minutes === 5 ? [2, 1, 2] : minutes === 20 ? [8, 6, 6] : [4, 3, 3];
  const focus = personalization.focusSkill;
  const focusLabel = PERSONALIZATION_LABELS.focusSkill[focus];
  const interestLabel = PERSONALIZATION_LABELS.interest[personalization.interest];
  const practiceCount = getPersonalizedPracticeCount();
  let order = [
    elements.todayCourseCard,
    elements.todayReviewCard,
    elements.todayConversationCard
  ];

  elements.todayPlanTitle.textContent = "More ways to practise";
  elements.todayPlanMeta.textContent =
    "Optional · " + focusLabel + " · " + interestLabel;
  elements.todayCourseType.textContent =
    (focus === "characters" ? "CHARACTER PATH" : "CORE LESSON") +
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
      : focus === "speaking"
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
  } else if (["listening", "speaking"].includes(focus)) {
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
  } else if (focus === "characters") {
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
  if (personalization.focusSkill === "grammar") {
    elements.todayTitle.textContent = elements.todayReviewTitle.textContent;
    elements.todayDescription.textContent = elements.todayReviewDetail.textContent;
    elements.todayPrimaryButton.textContent = elements.todayReviewButton.textContent;
    return;
  }

  if (
    learningGoal === "everyday" ||
    ["listening", "speaking"].includes(personalization.focusSkill)
  ) {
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
  return personalization.dailyMinutes === 5
    ? 5
    : personalization.dailyMinutes === 20
      ? 15
      : 10;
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
    productionChecks: {}
  };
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
  elements.foundationFocusStage.textContent =
    "Stage " +
    (foundationState.stageIndex + 1) +
    " of " +
    foundationCurriculum.stageOrder.length;
  elements.foundationFocusTitle.textContent =
    "Foundation " + lesson.order + " · " + lesson.shortTitle;
  elements.foundationLessonKicker.textContent =
    "FOUNDATION " + lesson.order + " · " + FOUNDATION_STAGE_LABELS[stageId];
  elements.foundationLessonTitle.textContent = lesson.title;
  elements.foundationLessonGoal.textContent = lesson.goal;
  elements.foundationLessonMeta.textContent =
    lesson.durationMinutes + " min · " + lesson.skills.join(" + ");
  elements.foundationStageProgress.innerHTML = foundationCurriculum.stageOrder
    .map(function (candidate, index) {
      return (
        '<span class="foundation-stage-step' +
        (index < foundationState.stageIndex ? " complete" : "") +
        (index === foundationState.stageIndex ? " current" : "") +
        '">' +
        '<span aria-hidden="true">' +
        (index < foundationState.stageIndex ? "✓" : index + 1) +
        "</span><strong>" +
        escapeHtml(FOUNDATION_STAGE_LABELS[candidate]) +
        "</strong></span>"
      );
    })
    .join("");

  renderFoundationStage(lesson, stageId);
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

  elements.foundationStageContent.innerHTML =
    '<div class="foundation-stage-intro"><span class="foundation-stage-icon" aria-hidden="true">听</span>' +
    '<div><p class="section-kicker">FIRST, NOTICE THE IDEA</p><h3>' +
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
    '<aside class="foundation-coach-note"><strong>Lóng’s listening tip</strong><p>' +
    escapeHtml(content.tip) +
    "</p></aside>";
}

function renderFoundationWords(lesson) {
  elements.foundationStageContent.innerHTML =
    '<div class="foundation-stage-intro"><span class="foundation-stage-icon" aria-hidden="true">字</span>' +
    '<div><p class="section-kicker">WORDS IN CONTEXT</p><h3>Meet only the words this lesson needs</h3>' +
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
    "</div>";
}

function renderFoundationPattern(lesson) {
  const pattern = lesson.pattern;

  elements.foundationStageContent.innerHTML =
    '<div class="foundation-stage-intro"><span class="foundation-stage-icon" aria-hidden="true">法</span>' +
    '<div><p class="section-kicker">' +
    escapeHtml(pattern.label) +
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
    "</p></aside>";
}

function renderFoundationDialogue(lesson) {
  elements.foundationStageContent.innerHTML =
    '<div class="foundation-stage-intro"><span class="foundation-stage-icon" aria-hidden="true">说</span>' +
    '<div><p class="section-kicker">HEAR IT IN REAL LIFE</p><h3>' +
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
    "</div>";
}

function renderFoundationPractice(lesson) {
  elements.foundationStageContent.innerHTML =
    '<div class="foundation-stage-intro"><span class="foundation-stage-icon" aria-hidden="true">练</span>' +
    '<div><p class="section-kicker">CHECK YOUR UNDERSTANDING</p><h3>Make the meaning and structure choices yourself</h3>' +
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
    "</div>";
}

function renderFoundationProduction(lesson) {
  const production = lesson.production;
  const lessonComplete = getCompletedFoundationLessons().includes(lesson.id);

  elements.foundationStageContent.innerHTML =
    '<div class="foundation-stage-intro"><span class="foundation-stage-icon" aria-hidden="true">我</span>' +
    '<div><p class="section-kicker">NOW USE YOUR CHINESE</p><h3>' +
    escapeHtml(production.prompt) +
    "</h3><p>Listen to the model, look away, and produce your own version aloud.</p></div></div>" +
    '<article class="foundation-production-card"><span>YOUR SPEAKING FRAME</span><strong>' +
    escapeHtml(production.frame) +
    "</strong>" +
    foundationAudioButton(production.sample, "Hear the speaking model") +
    '<div class="foundation-sample"><small>Model answer</small><p>' +
    escapeHtml(production.sample) +
    "</p></div></article>" +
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
    '<aside class="foundation-culture-note"><span aria-hidden="true">文</span><div><strong>' +
    escapeHtml(lesson.culture.title) +
    "</strong><p>" +
    escapeHtml(lesson.culture.body) +
    "</p></div></aside>" +
    (lessonComplete
      ? '<div class="foundation-complete-banner"><span aria-hidden="true">✓</span><div><strong>Quest complete</strong><p>These words are now part of your spaced-review queue.</p></div></div>'
      : "");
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

  foundationState.answers[questionId] = activity.options[optionIndex];
  renderFoundations();
}

function updateFoundationProductionCheck(index, checked) {
  if (!foundationState || !Number.isInteger(index)) {
    return;
  }

  foundationState.productionChecks[index] = checked;
  renderFoundations();
}

function canAdvanceFoundationStage(lesson) {
  const stageId = foundationCurriculum.stageOrder[foundationState.stageIndex];

  if (stageId === "practice") {
    return lesson.practice.every(function (activity) {
      return foundationState.answers[activity.id] === activity.answer;
    });
  }

  if (stageId === "produce") {
    return lesson.production.checklist.every(function (item, index) {
      return foundationState.productionChecks[index] === true;
    });
  }

  return true;
}

function renderFoundationStageActions(lesson) {
  const lastStageIndex = foundationCurriculum.stageOrder.length - 1;
  const atLastStage = foundationState.stageIndex === lastStageIndex;
  const lessonComplete = getCompletedFoundationLessons().includes(lesson.id);

  elements.foundationBackStageButton.disabled = foundationState.stageIndex === 0;
  elements.foundationNextStageButton.disabled =
    !lessonComplete && !canAdvanceFoundationStage(lesson);

  if (!atLastStage) {
    elements.foundationNextStageButton.textContent = "Continue to " +
      FOUNDATION_STAGE_LABELS[
        foundationCurriculum.stageOrder[foundationState.stageIndex + 1]
      ];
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

  if (foundationState.stageIndex < lastStageIndex) {
    foundationState.stageIndex += 1;
    renderFoundations();
    return;
  }

  if (!getCompletedFoundationLessons().includes(lesson.id)) {
    completeFoundationLesson(lesson);
    renderAll();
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
  progress.bonusXp += 40;
  saveProgress();
  if (window.CFZMotion) {
    window.CFZMotion.react("complete", elements.foundationFocusStage);
  }
}

function startTodayPrimaryAction() {
  if (learnerPath === "beginner") {
    if (areFoundationsComplete()) {
      showView("learn-view");
    } else {
      openFoundationExperience(false);
    }
    return;
  }

  if (
    personalization.focusSkill === "grammar" ||
    (scholarProfile && scholarProfile.weakestSkill === "grammar")
  ) {
    startTodayReview();
    return;
  }

  if (
    learningGoal === "everyday" ||
    ["listening", "speaking"].includes(personalization.focusSkill) ||
    (scholarProfile &&
      ["listening", "production"].includes(scholarProfile.weakestSkill))
  ) {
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
  if (
    personalization.focusSkill === "grammar" ||
    (scholarProfile && scholarProfile.weakestSkill === "grammar")
  ) {
    startPractice({
      scope: grammarBand ? grammarBand.id : "grammar",
      mode: "grammar",
      review: false,
      kind: "grammar",
      count: getPersonalizedPracticeCount()
    });
    return;
  }

  if (getDueWords().length) {
    startPractice({
      scope: "srs-due",
      mode: "mixed",
      review: true,
      kind: "practice",
      count: getPersonalizedPracticeCount()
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

    renderPracticeScopes();
    renderAll();
    elements.levelSelect.disabled = learnerPath === "beginner";
    elements.loadingState.classList.add("hidden");
    elements.mainContent.classList.remove("hidden");
    elements.bottomNav.classList.remove("hidden");
    const initialView =
      pendingViewAfterBootstrap ||
      (!learningGoal
        ? "goal-setup-view"
        : !learnerPath
          ? "learner-start-view"
          : "today-view");
    pendingViewAfterBootstrap = null;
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
  renderBrainAnalysis();
  renderProgress();
  renderProductScreens();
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

  const activity = progress.dailyActivity;
  const wordsDone = Math.min(activity.words, 10);
  const quizzesDone = Math.min(activity.quizzes, 1);
  const grammarDone = Math.min(activity.grammarReviews, 1);
  const completedMissions =
    Number(wordsDone >= 10) +
    Number(quizzesDone >= 1) +
    Number(grammarDone >= 1);

  elements.missionCompletion.textContent = completedMissions + "/3 complete";
  renderMissionState(
    elements.missionWords,
    elements.missionWordsStatus,
    wordsDone,
    10,
    "word"
  );
  renderMissionState(
    elements.missionQuiz,
    elements.missionQuizStatus,
    quizzesDone,
    1,
    "challenge"
  );
  renderMissionState(
    elements.missionGrammar,
    elements.missionGrammarStatus,
    grammarDone,
    1,
    "repair"
  );
}

function renderMissionState(card, status, value, target, noun) {
  const complete = value >= target;
  card.classList.toggle("complete", complete);
  status.textContent = complete
    ? "Mission complete · +50 XP"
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
      awarded: []
    };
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
  const currentChapterIndex = Math.floor(Math.max(0, nextUnitIndex) / 10);
  const chapterCount = Math.ceil(curriculum.units.length / 10);

  if (
    selectedChapterIndex === null ||
    selectedChapterIndex < 0 ||
    selectedChapterIndex >= chapterCount
  ) {
    selectedChapterIndex = currentChapterIndex;
  }

  const chapterStartIndex = selectedChapterIndex * 10;
  const chapterUnits = curriculum.units.slice(chapterStartIndex, chapterStartIndex + 10);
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
        const stateClass = completed
          ? " completed"
          : current
            ? " current" + (resumable ? " resumable" : "")
            : resumable
              ? " resumable"
              : locked
                ? " locked"
                : " upcoming";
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
                : "Ready to explore";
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
    " seals collected</p></div></footer>" +
    "</div></div>";
}

function changeChapter(direction) {
  const chapterCount = Math.ceil(curriculum.units.length / 10);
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

  selectedChapterIndex = Math.floor(Math.max(0, nextUnitIndex) / 10);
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
  const preferenceSkill = mapPersonalizationFocusToSkill(
    personalization.focusSkill
  );
  const primarySkill =
    scholarProfile && scholarProfile.weakestSkill
      ? scholarProfile.weakestSkill
      : preferenceSkill;
  const focusLabel = formatScholarSkill(primarySkill);
  const interestLabel =
    PERSONALIZATION_LABELS.interest[personalization.interest];
  const goal = LEARNING_GOALS[learningGoal] || LEARNING_GOALS.both;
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
  } else if (scholarProfile) {
    reason =
      focusLabel +
      " is currently your clearest growth opportunity. This unit keeps that skill visible while building the next ten words.";
    evidence = "Assessment + practice";
  } else {
    reason =
      "This " +
      LEVELS[selectedLevel].label +
      " unit matches your " +
      goal.label.toLowerCase() +
      " goal and your chosen " +
      focusLabel.toLowerCase() +
      " focus.";
    evidence = "Level + preferences";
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
    selectedLevel === "hsk1" &&
      unit &&
      unit.lesson &&
      unit.lesson.version === "gold-standard-1" &&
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
    numberMatchSelectedDigit: null,
    matchedNumberDigits: [],
    numberMatchFeedback: "",
    timeMatchSelectedClock: null,
    matchedTimeClocks: [],
    timeMatchFeedback: "",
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
    buildFeedback: "",
    dialogueAnswer: null,
    productionText: "",
    productionChecks: checklist.map(function () {
      return false;
    }),
    completed: false,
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
    typeof saved !== "object" ||
    saved.lessonVersion !== unit.lesson.version
  ) {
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
  const numberMatchDigits = new Set(
    unit.lesson.pattern &&
    Array.isArray(unit.lesson.pattern.pairs)
      ? unit.lesson.pattern.pairs.map(function (pair) {
          return pair.digit;
        })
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
  const stageIndex = Number.isInteger(saved.stageIndex)
    ? Math.max(0, Math.min(saved.stageIndex, unit.lesson.stageOrder.length - 1))
    : 0;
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
    buildFeedback:
      typeof saved.buildFeedback === "string" ? saved.buildFeedback : "",
    dialogueAnswer: unit.lesson.dialogue.options.includes(saved.dialogueAnswer)
      ? saved.dialogueAnswer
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
    completed: saved.completed === true,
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
  } else {
    renderGoldProduceStage(stage);
  }

  renderGoldLessonActions();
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
          '</small></span><b aria-hidden="true">' +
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

        return (
          '<button class="gold-word-card' +
          (learned ? " complete" : "") +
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
          "</b></button>"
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
  if (stage.activityType === "number-match") {
    renderGoldNumberMatchStage(stage);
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
    '</div><div class="gold-dialogue-question"><h3>' +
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

function renderGoldProduceStage(stage) {
  const productionReady = isGoldProductionReady();

  elements.goldLessonContent.innerHTML =
    '<div class="gold-production-layout"><article class="gold-production-frame"><small>YOUR SPEAKING FRAME</small><strong>' +
    escapeHtml(stage.frame) +
    '</strong><button type="button" data-gold-speak="' +
    escapeAttribute(stage.model) +
    '">🔊 Hear a model</button></article><div class="gold-production-work"><label for="gold-production-input">' +
    escapeHtml(stage.inputLabel || "Write your answer") +
    '</label><textarea id="gold-production-input" data-gold-production-input rows="3" maxlength="100" placeholder="' +
    escapeAttribute(stage.placeholder || stage.frame) +
    '">' +
    escapeHtml(goldLessonState.productionText) +
    '</textarea><div class="gold-production-checklist">' +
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
            "Complete your response and both speaking checks."
        ) +
        "</p>");
}

function isGoldProductionReady() {
  if (!goldLessonState) {
    return false;
  }

  const stage = activeUnit?.lesson?.produce;
  const introduction = goldLessonState.productionText.replace(/\s+/g, "");
  const requiredText =
    stage && Array.isArray(stage.requiredText) ? stage.requiredText : [];
  const requiredAny =
    stage && Array.isArray(stage.requiredAny) ? stage.requiredAny : [];
  const requiredGroups =
    stage && Array.isArray(stage.requiredGroups) ? stage.requiredGroups : [];
  const minimumLength =
    stage && Number.isInteger(stage.minimumLength) ? stage.minimumLength : 4;
  const requiredCharacters =
    stage && Array.isArray(stage.requiredCharacters)
      ? stage.requiredCharacters
      : [];
  const minimumCharacterCount =
    stage && Number.isInteger(stage.minimumCharacterCount)
      ? stage.minimumCharacterCount
      : 0;
  const requiredCharacterCount = Array.from(introduction).filter(function (
    character
  ) {
    return requiredCharacters.includes(character);
  }).length;

  return (
    introduction.length >= minimumLength &&
    requiredCharacterCount >= minimumCharacterCount &&
    requiredText.every(function (text) {
      return introduction.includes(text);
    }) &&
    (!requiredAny.length ||
      requiredAny.some(function (text) {
        return introduction.includes(text);
      })) &&
    requiredGroups.every(function (group) {
      return (
        Array.isArray(group) &&
        group.some(function (text) {
          return introduction.includes(text);
        })
      );
    }) &&
    goldLessonState.productionChecks.every(Boolean)
  );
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
    if (stage.activityType === "number-match") {
      return stage.pairs.every(function (pair) {
        return goldLessonState.matchedNumberDigits.includes(pair.digit);
      });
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

  return isGoldProductionReady();
}

function renderGoldLessonActions() {
  if (!goldLessonState || !activeUnit?.lesson) {
    return;
  }

  const lastIndex = activeUnit.lesson.stageOrder.length - 1;
  const lastStage = goldLessonState.stageIndex === lastIndex;

  elements.goldLessonBackButton.disabled = goldLessonState.stageIndex === 0;
  elements.goldLessonNextButton.disabled = !canAdvanceGoldLessonStage();
  elements.goldLessonNextButton.textContent = lastStage
    ? "Enter adaptive checkpoint →"
    : "Continue to " +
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
  const tokenButton = event.target.closest("[data-gold-token]");
  const builtTokenButton = event.target.closest("[data-gold-built-token]");
  const dialogueButton = event.target.closest("[data-gold-dialogue-answer]");
  const numberDigitButton = event.target.closest("[data-gold-number-digit]");
  const numberHanziButton = event.target.closest("[data-gold-number-hanzi]");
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

  if (speakButton) {
    speakWord(speakButton.dataset.goldSpeak);
  }
}

function checkGoldBuildExercise() {
  const stage = activeUnit.lesson.build;
  const exercise = stage.exercises[goldLessonState.buildExerciseIndex];
  const builtTokens = goldLessonState.buildSelection.map(function (index) {
    return exercise.tokens[index];
  });
  const correct =
    JSON.stringify(builtTokens) === JSON.stringify(exercise.answer);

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

  if (window.CFZLearningModel) {
    window.CFZLearningModel.recordEvent({
      skill: "production",
      level: selectedLevel,
      source: "gold-lesson",
      itemId: activeUnit.id + "-production",
      correct: true
    });
  }
  saveGoldLessonState();
  startPractice({
    scope: activeUnit.id,
    mode: "mixed",
    review: false,
    kind: "practice",
    count: 10,
    origin: "journey"
  });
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

  if (!guidedWordQuest) {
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
  const hasPriorityWords = guidedWordSequence.some(function (word) {
    return getWordPriorityScore(word) > 0;
  });

  guidedWordIndex = hasPriorityWords
    ? 0
    : firstUnseenIndex === -1
      ? 0
      : firstUnseenIndex;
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
    ? "Listen first. Try to recognise the word before revealing it."
    : rating
      ? "Say the word and its example once more before moving on."
      : "Read the example, say the word aloud, then check your memory honestly.";
  renderGuidedLearningSteps(guidedWordRevealed, Boolean(rating));
  elements.previousGuidedWordButton.disabled = guidedWordIndex === 0;
  elements.nextGuidedWordButton.disabled = !guidedWordRevealed || !rating;
  elements.nextGuidedWordButton.textContent =
    guidedWordIndex === totalWords - 1
      ? "Enter the checkpoint gate →"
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
  renderGuidedWordQuest();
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
  elements.conversationCardDescription.textContent = conversationLesson
    ? conversationLesson.title + ": " + conversationLesson.scenario
    : "The conversation lesson for this level could not be loaded.";
}

function startConversation() {
  if (!conversationLesson) {
    return;
  }

  conversationState = {
    index: 0,
    score: 0,
    answered: false,
    selectedIndex: null,
    history: []
  };

  elements.conversationSessionTitle.textContent = conversationLesson.title;
  elements.conversationScenario.textContent = conversationLesson.scenario;
  elements.conversationPartner.textContent =
    conversationLesson.partnerName + " · " + conversationLesson.partnerRole;
  showView("conversation-view");
  renderConversationTurn();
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
  const totalTurns = conversationLesson.turns.length;
  const score = conversationState.score;

  elements.conversationTurn.classList.add("hidden");
  elements.conversationComplete.classList.remove("hidden");
  elements.conversationCount.textContent = "Conversation complete";
  elements.conversationScore.textContent = score + " natural replies";
  elements.conversationProgress.setAttribute("aria-valuenow", String(totalTurns));
  elements.conversationProgressFill.style.width = "100%";
  elements.conversationFinalScore.textContent = score + "/" + totalTurns;
  elements.conversationFinalMessage.textContent =
    score === totalTurns
      ? "Excellent. Every reply kept the conversation natural."
      : score >= Math.ceil(totalTurns / 2)
        ? "Good conversation. Replay it once to strengthen the corrected replies."
        : "Replay the roleplay and listen closely to each best reply.";
}

function startPractice(config) {
  resultNextUnitId = null;
  const kind = ["test", "grammar", "trial"].includes(config.kind)
    ? config.kind
    : "practice";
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
    origin: ["journey", "brain"].includes(config.origin)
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
      : buildSessionWords(sourceWords, normalizedConfig.count);
  const mixedModes = shuffle(["meaning", "hanzi", "pinyin"]);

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
    locked: false,
    responses: []
  };

  lastPracticeConfig = normalizedConfig;
  elements.exitQuizButton.textContent =
    normalizedConfig.kind === "test"
      ? "← Exit test"
      : normalizedConfig.kind === "grammar"
        ? "← Exit grammar"
        : normalizedConfig.kind === "trial"
          ? "← Exit realm trial"
          : "← Exit practice";
  showView("quiz-view");
  renderQuestion();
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
    const realmUnits = curriculum.units.slice(realmIndex * 10, realmIndex * 10 + 10);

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

function buildSessionWords(sourceWords, count) {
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

  const distractors = [];

  shuffle(allWords).forEach(function (candidate) {
    const value = getAnswerValue(candidate, mode);

    if (
      candidate.id !== word.id &&
      value !== correctAnswer &&
      !distractors.includes(value) &&
      distractors.length < 3
    ) {
      distractors.push(value);
    }
  });

  return {
    word: word,
    mode: mode,
    prompt: prompt,
    support: support,
    direction: direction,
    correctAnswer: correctAnswer,
    options: shuffle([correctAnswer].concat(distractors))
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

  quizState.locked = false;
  elements.quizSessionShell.dataset.mode = question.mode;
  elements.quizModeSymbol.textContent = modePresentation.symbol;
  elements.quizCoachCopy.textContent = modePresentation.coach;
  elements.quizCount.textContent =
    "Question " + visibleNumber + " of " + quizState.questions.length;
  elements.quizScore.textContent =
    quizState.config.kind === "test"
      ? "Score hidden"
      : quizState.score + " correct";
  elements.quizProgressTrack.setAttribute("aria-valuenow", String(visibleNumber));
  elements.quizProgressTrack.setAttribute(
    "aria-valuemax",
    String(quizState.questions.length)
  );
  elements.quizProgressFill.style.width = percentage + "%";
  elements.quizDirection.textContent = question.direction;
  elements.quizQuestion.textContent = question.prompt;
  elements.quizQuestion.classList.toggle(
    "long-question",
    question.mode === "grammar" || question.prompt.length > 18
  );
  elements.quizQuestion
    .closest(".quiz-card")
    .classList.toggle("grammar-quiz", question.mode === "grammar");
  elements.quizSupport.textContent = question.support;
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
  elements.nextQuestionButton.classList.add("hidden");
  elements.nextQuestionButton.textContent =
    visibleNumber === quizState.questions.length
      ? "See result"
      : "Next question";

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

function checkAnswer(selectedAnswer) {
  if (!quizState || quizState.locked) {
    return;
  }

  quizState.locked = true;
  const question = quizState.questions[quizState.index];
  const isCorrect = selectedAnswer === question.correctAnswer;
  const isTest = quizState.config.kind === "test";
  const isGrammar = quizState.config.kind === "grammar";
  const answerButtons = Array.from(
    elements.quizAnswers.querySelectorAll(".answer-button")
  );

  answerButtons.forEach(function (button) {
    button.disabled = true;

    if (!isTest && button.dataset.answer === question.correctAnswer) {
      button.classList.add("correct-answer");
    }

    if (
      button.dataset.answer === selectedAnswer &&
      selectedAnswer !== question.correctAnswer &&
      !isTest
    ) {
      button.classList.add("incorrect-answer");
    }

    if (isTest && button.dataset.answer === selectedAnswer) {
      button.classList.add("selected-answer");
    }
  });

  quizState.responses.push({
    questionNumber: quizState.index + 1,
    question: question,
    selectedAnswer: selectedAnswer,
    correct: isCorrect
  });

  if (window.CFZLearningModel) {
    window.CFZLearningModel.recordEvent({
      skill: mapPracticeModeToSkill(question.mode),
      level: selectedLevel,
      source: quizState.config.kind || "practice",
      itemId: isGrammar ? question.grammarId : question.word.id,
      correct: isCorrect
    });
  }
  if (window.CFZMotion && !isTest) {
    window.CFZMotion.react(isCorrect ? "correct" : "incorrect");
  }

  progress.totalQuestions += 1;

  if (isCorrect) {
    quizState.score += 1;
    progress.totalCorrect += 1;
    if (isGrammar) {
      reduceGrammarMistakeSignal(question.grammarId);
    } else {
      reduceMistakeSignal(question.word.id);
    }
    if (!isTest) {
      elements.quizFeedback.className = "quiz-feedback correct";
      elements.quizFeedbackSymbol.textContent = "✓";
      elements.quizFeedbackTitle.textContent = isGrammar
        ? "Well spotted"
        : "Memory strengthened";
    }
  } else {
    if (isGrammar) {
      progress.grammarMistakes[question.grammarId] =
        (progress.grammarMistakes[question.grammarId] || 0) + 1;
    } else {
      progress.mistakes[question.word.id] =
        (progress.mistakes[question.word.id] || 0) + 1;
    }
    if (!isTest) {
      elements.quizFeedback.className = "quiz-feedback incorrect";
      elements.quizFeedbackSymbol.textContent = "修";
      elements.quizFeedbackTitle.textContent = isGrammar
        ? "Let’s repair this pattern"
        : "Let’s connect this one";
    }
  }

  if (!isGrammar) {
    addUnique(progress.seenWords, question.word.id);
    updateWordMastery(question.word.id, isCorrect);
  }
  if (!isTest) {
    elements.quizFeedbackDetail.textContent = isGrammar
      ? "Sentence to fix: " +
        question.correctAnswer +
        "\nCorrection: " +
        question.correction +
        "\nRule: " +
        question.explanation
      : question.word.hanzi +
        " · " +
        question.word.pinyin +
        " = " +
        question.word.meaning;
    elements.quizScore.textContent = quizState.score + " correct";
  }
  elements.nextQuestionButton.classList.remove("hidden");
  saveProgress();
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

function finishPractice() {
  if (!quizState) {
    return;
  }

  const score = quizState.score;
  const total = quizState.questions.length;
  const percentage = Math.round((score / total) * 100);
  const config = quizState.config;
  const responses = quizState.responses.slice();
  const isTest = config.kind === "test";
  const isGrammar = config.kind === "grammar";
  const isTrial = config.kind === "trial";
  const isBrain = config.origin === "brain";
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
  saveProgress();
  saveQuizResult({
    level: selectedLevel,
    score: score,
    total: total,
    mode: config.mode,
    scope: config.scope,
    review: config.review
  });

  elements.resultScore.textContent = score + "/" + total + " correct";
  elements.resultAccuracy.textContent = percentage + "%";
  elements.resultCorrectStat.textContent = String(score);
  elements.resultReviewStat.textContent = String(total - score);
  elements.resultNextStat.textContent = stageCompleted
    ? "+120 XP"
    : percentage >= 80
      ? "Advance"
      : "Review";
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
        : "Practise again";
  elements.resultProgressButton.textContent =
    unlockedUnit
      ? "Start Unit " + unlockedUnit.order + " →"
      : config.origin === "journey"
      ? "Return to realm"
      : config.origin === "brain"
        ? "Return to Brain"
        : "View progress";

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
      "Every answer was correct. Try another direction to strengthen the same words.";
  } else if (percentage >= 80) {
    elements.resultTitle.textContent = "Strong session";
    elements.resultMessage.textContent =
      "You are recalling most of these words. Your mistakes are ready for focused review.";
  } else if (percentage >= 60) {
    elements.resultTitle.textContent = "Good foundation";
    elements.resultMessage.textContent =
      "Review the missed words, then repeat this session to make them easier to retrieve.";
  } else {
    elements.resultTitle.textContent = "Keep building";
    elements.resultMessage.textContent =
      "Open the unit vocabulary again, listen to each word, and return when you feel ready.";
  }

  elements.resultPersonalNote.textContent = getPersonalizedResultGuidance(
    percentage,
    config,
    total - score,
    stageCompleted
  );
  lastPracticeConfig = config;
  renderResultReview(responses, isTest || isGrammar || isTrial, isGrammar);
  quizState = null;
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
    ? window.CFZLearningModel.getConsistency()
    : { activeDays: 0, days: [] };
  const analytics = window.CFZLearningModel
    ? window.CFZLearningModel.getSkillAnalytics(scholarProfile)
    : [];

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
      "Start with a balanced lesson";
    elements.scholarNextMissionReason.textContent =
      "The recommendation currently follows your chosen goal, level, and daily study time.";
    return;
  }

  elements.scholarProfileSummary.textContent =
    "This estimate combines your assessment answers with verified practice events saved on this device.";
  elements.scholarProfileReadiness.textContent =
    scholarProfile.overallReadiness + "%";
  elements.scholarProfileLevel.textContent =
    scholarProfile.estimatedLevelLabel;
  elements.scholarProfileConfidence.textContent =
    scholarProfile.confidence +
    " confidence · " +
    scholarProfile.answeredCount +
    " assessment answers";
  elements.retakeAssessmentButton.textContent = "Refresh assessment";
  elements.scholarSkillRiver.innerHTML = analytics.length
    ? analytics
        .map(function (item) {
          return (
            '<div class="awakening-skill-row"><span>' +
            escapeHtml(item.label) +
            '</span><div class="awakening-skill-track"><i style="width:' +
            item.accuracy +
            '%"></i></div><strong>' +
            item.accuracy +
            "%</strong></div>"
          );
        })
        .join("")
    : buildSkillBarsMarkup(scholarProfile.skillScores);
  elements.scholarStrongestSkill.textContent = formatScholarSkill(
    scholarProfile.strongestSkill
  );
  elements.scholarWeakestSkill.textContent = formatScholarSkill(
    scholarProfile.weakestSkill
  );
  elements.scholarNextMissionReason.textContent =
    formatScholarSkill(scholarProfile.weakestSkill) +
    " is currently your lowest verified skill. The mission also fits your " +
    personalization.dailyMinutes +
    "-minute daily plan.";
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
    const response = await fetch("/api/progress/summary", {
      cache: "no-store",
      headers: {
        "X-Learner-Id": anonymousLearnerId
      }
    });

    if (!response.ok) {
      throw new Error("Summary API returned HTTP " + response.status);
    }

    const summary = await response.json();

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

function renderBackendProgressSummary(summary) {
  elements.backendStatSessions.textContent = String(summary.totalSessions);
  elements.backendStatQuestions.textContent = String(summary.totalQuestions);
  elements.backendStatAccuracy.textContent = formatAccuracy(summary.accuracy);
  elements.backendStatBest.textContent =
    String(summary.bestSessionPercentage) + "%";

  elements.backendLevelSummary.innerHTML = renderSummaryRows([
    ["HSK 1", summary.levels.hsk1],
    ["HSK 2", summary.levels.hsk2],
    ["HSK 3", summary.levels.hsk3],
    ["HSK 4", summary.levels.hsk4],
    ["HSK 5", summary.levels.hsk5],
    ["HSK 6", summary.levels.hsk6]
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
  activeUnit = null;
  renderAll();
  showView("learn-view");
}

function showView(viewId, options) {
  const settings = options || {};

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
  }

  if (viewId === "practice-view") {
    renderReviewCard();
    renderGrammarReviewCard();
    renderDailyMissionHub();
  }

  if (viewId === "learn-view") {
    renderPathWorldSummary();
  }

  if (settings.scroll !== false) {
    window.scrollTo({ top: 0, behavior: "smooth" });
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

function speakWord(text) {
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

function loadProgress() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(LEVELS[selectedLevel].storageKey)
    );

    if (!saved) {
      return cloneDefaultProgress();
    }

    return {
      ...cloneDefaultProgress(),
      ...saved,
      completedUnits: Array.isArray(saved.completedUnits)
        ? saved.completedUnits
        : [],
      foundationLessons: Array.isArray(saved.foundationLessons)
        ? saved.foundationLessons
        : [],
      seenWords: Array.isArray(saved.seenWords) ? saved.seenWords : [],
      mistakes:
        saved.mistakes && typeof saved.mistakes === "object"
          ? saved.mistakes
          : {},
      grammarMistakes:
        saved.grammarMistakes && typeof saved.grammarMistakes === "object"
          ? saved.grammarMistakes
          : {},
      wordMastery:
        saved.wordMastery && typeof saved.wordMastery === "object"
          ? saved.wordMastery
          : {},
      unitBestScores:
        saved.unitBestScores && typeof saved.unitBestScores === "object"
          ? saved.unitBestScores
          : {},
      lessonProgress:
        saved.lessonProgress && typeof saved.lessonProgress === "object"
          ? saved.lessonProgress
          : {},
      bonusXp: Number.isFinite(saved.bonusXp) ? saved.bonusXp : 0,
      dailyActivity:
        saved.dailyActivity && typeof saved.dailyActivity === "object"
          ? {
              date:
                typeof saved.dailyActivity.date === "string"
                  ? saved.dailyActivity.date
                  : "",
              words: Number(saved.dailyActivity.words) || 0,
              quizzes: Number(saved.dailyActivity.quizzes) || 0,
              grammarReviews:
                Number(saved.dailyActivity.grammarReviews) || 0,
              awarded: Array.isArray(saved.dailyActivity.awarded)
                ? saved.dailyActivity.awarded
                : []
            }
          : cloneDefaultProgress().dailyActivity
    };
  } catch (error) {
    console.warn("Saved progress could not be read.", error);
    return cloneDefaultProgress();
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
