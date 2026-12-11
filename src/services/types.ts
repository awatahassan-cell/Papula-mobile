/**
 * Domain types and repository interfaces for Papula (Kurdish Kids App)
 * Designed for Phase 1 (mock data) and seamless Phase 2 (backend API swap).
 */

export interface ExampleWord {
  id: string;
  word: string;
  transliteration?: string;
  meaningEn: string;
  meaningKu: string;
  imageEmoji: string; // kid-friendly icon/emoji/svg
  imageUrl?: string;
  soundPlaceholder: string;
  verifiedByTeacher: boolean; // Flag indicating native Kurdish teacher verification status
}

export interface LetterForms {
  isolated: string;
  initial: string;
  medial: string;
  final: string;
}

export interface StrokePoint {
  x: number; // Normalized 0-100 coordinate
  y: number; // Normalized 0-100 coordinate
}

export interface StrokeGuide {
  outlinePath?: string; // Exact bundled-font outline in normalized board coordinates.
  componentIds?: number[]; // Separate ink components (body, dots, diacritics) for each centerline.
  letterId: string;
  strokes: StrokePoint[][]; // array of strokes, each stroke is an array of points
  instructionKu: string;
  suggestedSpeedMs?: number;
}

export interface LetterItem {
  phonemeAudioUri?: string; // Reviewed isolated sound recording, distinct from the spoken letter name.
  id: string;
  glyph: string;
  name: string;
  soundPlaceholder: string;
  phoneticAudioFreq?: number; // fallback synthetic frequency
  forms: LetterForms;
  exampleWords: ExampleWord[];
  isHeavySound?: boolean; // e.g. ڕ and ڵ
  strokeGuide?: StrokeGuide;
}

export interface StoryWordTiming {
  word: string;
  startMs: number;
  endMs: number;
}

export interface StoryQuiz {
  questionKu: string;
  options: {
    id: string;
    textKu: string;
    imageEmoji: string;
    isCorrect: boolean;
  }[];
}

export interface StoryPage {
  illustrationAspectRatio?: number;
  illustrationImage?: number;
  additionalImages?: number[];
  pageNumber: number;
  textKu: string;
  illustrationTheme: string;
  illustrationSvgId: string;
  audioDurationMs: number;
  wordTimings: StoryWordTiming[];
}

export interface StoryItem {
  journeyLetterId?: string;
  targetLetterIds?: string[];
  sourceBook?: string;
  authorKu?: string;
  coverImage?: number;
  targetLetterId?: string;
  practiceMode?: 'listen' | 'read';
  id: string;
  titleKu: string;
  titleEn: string;
  level: 1 | 2 | 3;
  durationMinutes: number;
  isPremium: boolean;
  coverEmoji: string;
  coverThemeColor: string;
  summaryKu: string;
  /** An open question for the child, shown when the story is finished. */
  questionKu?: string;
  pages: StoryPage[];
  quiz?: StoryQuiz;
}

export interface StickerItem {
  id: string;
  nameKu: string;
  emoji: string;
  unlockedAtStars: number;
  category: 'animals' | 'nature' | 'space' | 'kurdish_culture';
}

export interface BadgeItem {
  id: string;
  titleKu: string;
  titleEn: string;
  descriptionKu: string;
  icon: string;
  badgeColor: string;
  category: 'letters' | 'stories' | 'stars' | 'writing' | 'streak';
  targetType: 'mastered_letters' | 'read_stories' | 'total_stars' | 'streak_days' | 'saved_words';
  targetCount: number;
}

export interface DailyMission {
  id: string;
  titleKu: string;
  titleEn: string;
  descriptionKu: string;
  icon: string;
  targetType: 'trace_letters' | 'read_stories' | 'match_game' | 'save_word' | 'daily_practice';
  targetCount: number;
  currentCount: number;
  starReward: number;
  completed: boolean;
  claimed: boolean;
  actionRoute: 'writing' | 'stories' | 'match-game' | 'alphabet' | 'daily-practice';
}

export type LessonStep = 'listening' | 'forms' | 'example' | 'recognition';
export interface LessonProgress {
  listened: boolean;
  formsPassed: boolean;
  seenExampleIds: string[];
  recognizedExampleIds: string[];
  completedAt?: string;
}

export interface DayLog { seconds: number; lessons: number; stars: number; }
export interface ChildProfile {
  /** Chosen by a parent: how many new letters a day, and the letter the lessons begin with (default: 1 a day, from the first letter). */
  learningPlan?: { lettersPerDay?: number; startLetterId?: string; storiesPerDay?: number };
  /** Day each educational story was first opened; limits how many new stories open per day (re-reading is always free). */
  storyFirstDays?: Record<string, string>;
  /** First unassisted listening answer per local day; separate from finishing a guided lesson. */
  letterChecks?: Record<string, { passDates: string[]; lastAttemptDate: string }>;
  playJourneys?: Record<string,{rounds:('sound'|'picture'|'missing')[];completedAt?:string}>;
  gardenQuest?: { steps: ('listen' | 'find' | 'build' | 'write' | 'story')[]; flowerSpot?: number };
  gardenQuests?: Record<string, { steps: ('listen' | 'find' | 'build' | 'write' | 'story')[]; flowerSpot?: number }>;
  checkpoint?: LearningCheckpoint;
  /** Actual foreground learning time, independent of writing-attempt estimates. */
  screenTimeLog?: Record<string, number>;
  lessonProgress?: Record<string, LessonProgress>;
  skillProgress?: Partial<Record<LearningSkill, SkillProgress>>;
  writingProgress?: Record<string, WritingProgress>;
  placement?: { completedAt: string; correct: number; total: number; recommendedLevel: 1 | 2 | 3; letterIds: string[] };
  practiceSeconds?: number;
  /** Per local day (YYYY-MM-DD): practice seconds, newly mastered letters and stars earned. Kept for 28 days. */
  dailyLog?: Record<string, DayLog>;
  letterReviews?: Record<string, LetterReview>;
  learnedWordIds?: string[];
  /** Spaced review of picture words and short sentences, keyed by word id. */
  wordReviews?: Record<string, LetterReview>;
  /** The growing butterfly friend: times fed, nectar earned from adventures, the day of the last feeding, and the day it was welcomed back. */
  pet?: { fed: number; bonus: number; lastFedDate?: string; welcomedDate?: string };
  /** Garden butterflies the child has already seen being revealed. */
  seenButterflyIds?: string[];
  /** True once the child has already received the first-launch welcome on the home screen. */
  firstWelcomeSeen?: boolean;
  /** Days on which the child learned something (a gap does not reset it, unlike the streak). */
  activeDays?: number;
  /** Day each adventure was last finished (its nectar reward is given once per day). */
  questDates?: Record<string, string>;
  dailyPracticeRewardDate?: string;
  gameRewardDates?: Record<string, string>;
  storyPracticeDates?: Record<string, string>;
  id: string;
  name: string;
  avatar: string; // 🦊, 🐻, 🦁, 🐰, 🦋, 🐬
  ageGroup: '3-4' | '5-6' | '7-8';
  stars: number;
  streakDays: number;
  lastActiveDate: string;
  masteredLetterIds: string[];
  inProgressLetterIds: string[];
  readStoryIds: string[];
  unlockedStickerIds: string[];
  unlockedBadgeIds?: string[];
  savedWords: string[];
  dailyPracticeCompletedToday: boolean;
  letterScores?: Record<string, LetterScoreRecord>;
  dailyMissions?: DailyMission[];
  lastMissionsDate?: string;
  dailyMissionsBonusClaimedDate?: string;
}

export type LearningSkill = 'recognition' | 'forms' | 'phonics' | 'syllables' | 'word' | 'writing' | 'reading';
export type WritingMode = 'trace' | 'copy' | 'independent';
export interface SkillProgress { independentCorrect?: number; attempts: number; correct: number; helped: number; lastAt: string; }
export interface WritingProgress { tracePassed: boolean; copyPassed: boolean; independentPassDates: string[]; }

export interface LetterReview {
  attempts: number;
  correct: number;
  errors: number;
  level: number;
  lastPracticedAt: string;
  lastCorrectDate?: string;
  dueAt: string;
}

export interface ParentSettings {
  activeProfileId?: string;
  bedtimeStart?: string;
  bedtimeEnd?: string;
  /** Colour palette chosen by a parent: cloud, lagoon or blossom (older saved names are migrated). */
  appearanceTheme?: 'cloud' | 'lagoon' | 'blossom' | 'classic' | 'garden' | 'sky' | 'lavender' | 'rose' | 'sunset';
  /** Day, night, or follow the clock (night from 19:00 to 06:00). */
  appearanceMode?: 'day' | 'night' | 'auto';
  dailyLimitMinutes: number;
  bedtimeLockEnabled: boolean;
  soundFxEnabled: boolean;
  narrationVolume: number; // 0 to 1
  isSubscribed: boolean;
  activePlan: 'none' | 'monthly' | 'yearly';
  trialEndDate?: string;
  language: 'sorani' | 'kurmanji';
}

export interface LearningCheckpoint {
  kind: 'lesson' | 'story' | 'writing';
  contentId: string;
  journeyLetterId?: string;
  step?: number;
  wordIndex?: number;
  round?: number;
  listenCount?: number;
  pageIndex?: number;
  readMode?: 'read_to_me' | 'i_read';
  writingMode?: WritingMode;
}

export interface WeeklyStats {
  minutesSpent: number;
  lettersMasteredCount: number;
  storiesReadCount: number;
  accuracyAverage: number;
  needsPracticeLetterIds: string[];
}

// ================= REPOSITORY INTERFACES =================

export interface LetterScoreRecord {
  letterId: string;
  bestScore: number; // 0-100 score
  bestStars: number; // 1-3 stars
  updatedAt: string;
}

export interface WritingRepository {
  saveBestScore(
    childId: string,
    letterId: string,
    score: number,
    stars: number
  ): Promise<LetterScoreRecord>;
  getBestScore(childId: string, letterId: string): Promise<LetterScoreRecord | undefined>;
  getAllBestScores(childId: string): Promise<Record<string, LetterScoreRecord>>;
}

export interface LettersRepository {
  getAllLetters(): Promise<LetterItem[]>;
  getLetterById(id: string): Promise<LetterItem | undefined>;
  getStrokeGuide(id: string): Promise<StrokeGuide | undefined>;
  getExampleWords(id: string): Promise<ExampleWord[]>;
}

export interface StoriesRepository {
  getAllStories(): Promise<StoryItem[]>;
  getStoryById(id: string): Promise<StoryItem | undefined>;
  getFeaturedStory(): Promise<StoryItem>;
}

export interface ProgressRepository {
  getChildProfile(id: string): Promise<ChildProfile | undefined>;
  saveChildProfile(profile: ChildProfile): Promise<void>;
  getAllProfiles(): Promise<ChildProfile[]>;
  recordLetterPractice(childId: string, letterId: string, starsEarned: number): Promise<void>;
  recordStoryCompleted(childId: string, storyId: string): Promise<void>;
  getWeeklyStats(childId: string): Promise<WeeklyStats>;
}

export interface AuthRepository {
  getParentSettings(): Promise<ParentSettings>;
  saveParentSettings(settings: ParentSettings): Promise<void>;
  verifyParentGate(questionAnswer: number, userAnswer: number): Promise<boolean>;
  mockSubscribe(plan: 'monthly' | 'yearly'): Promise<boolean>;
  mockRestorePurchases(): Promise<boolean>;
}
