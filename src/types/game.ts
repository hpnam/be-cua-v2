export type GradeLevel = 1;

export type SubjectId = 'vietnamese' | 'math' | 'english';

export type ThemeId = 'bamboo' | 'lagoon' | 'sun' | 'blossom';

export type MascotId = 'be_cua' | 'soc_nau' | 'tho_trang' | 'sao_dao' | 'rua_nho';

export type DailyPace = 'gentle' | 'balanced' | 'challenge';

export type SeasonId = 'spring_start' | 'seed_grow' | 'bloom_high' | 'golden_harvest';

export type AppView = 'roadmap' | 'practice' | 'garden' | 'parent';

export type QuestionKind = 'choice' | 'word_builder' | 'match_pairs' | 'number_pad';

export interface MatchPair {
  left: string;
  right: string;
}

export interface Question {
  id: string;
  grade: GradeLevel;
  subject: SubjectId;
  season: SeasonId;
  weekRange: [number, number];
  kind: QuestionKind;
  prompt: string;
  speakText?: string;
  speakLang?: 'vi-VN' | 'en-US';
  subtext?: string;
  hint: string;
  explanation: string;
  /** Visual counting dots/items for younger learners in Math */
  visualCount?: {
    a: number;
    b?: number;
    operator?: '+' | '-';
    label: string;
  };
  /** For choice */
  options?: string[];
  answer?: string;
  /** For word_builder */
  tiles?: string[];
  targetSequence?: string[];
  /** For match_pairs */
  pairs?: MatchPair[];
  /** For number_pad */
  numericAnswer?: number;
}

export interface CurriculumWeek {
  week: number;
  season: SeasonId;
  semester: 1 | 2;
  title: string;
  vietnameseTopic: string;
  mathTopic: string;
  englishTopic: string;
  isReviewWeek?: boolean;
}

export interface WeakItemRecord {
  questionId: string;
  subject: SubjectId;
  missedCount: number;
  lastMissedAt: string;
}

export interface WeekProgress {
  stars: number; // 0 to 3
  bestScore: number; // percentage
  completedCount: number;
  subjectsDone: SubjectId[];
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  questionsAnswered: number;
  correctCount: number;
  starsEarned: number;
}

export interface ChildProfile {
  id: string;
  name: string;
  nickname: string;
  grade: GradeLevel;
  mascotId: MascotId;
  themeId: ThemeId;
  pace: DailyPace;
  currentWeek: number; // 1..35
  favoriteSubject: SubjectId;
  goalNote: string;
  totalStars: number;
  suns: number; // Spendable reward currency
  streakDays: number;
  lastPlayedDate: string | null;
  todayCompleted: boolean;
  equippedAccessoryId: string | null;
  ownedAccessoryIds: string[];
  unlockedStickerIds: string[];
  weekProgress: Record<number, WeekProgress>;
  subjectStats: Record<SubjectId, { answered: number; correct: number }>;
  weakQueue: WeakItemRecord[];
  recentActivity: DailyActivity[];
  unlockAllForParent?: boolean;
  createdAt: string;
}

export interface MascotInfo {
  id: MascotId;
  name: string;
  title: string;
  personality: string;
  image: string;
  fallbackColor: string;
  cheers: string[];
  hints: string[];
}

export interface ThemeInfo {
  id: ThemeId;
  name: string;
  description: string;
  accentHex: string;
  softHex: string;
  swatchClass: string;
}

export interface AccessoryItem {
  id: string;
  name: string;
  cost: number;
  description: string;
  badgeColor: string;
  iconKey: 'crown' | 'non_la' | 'star' | 'flower' | 'glasses' | 'lantern';
}

export interface StickerItem {
  id: string;
  name: string;
  season: SeasonId;
  description: string;
  conditionLabel: string;
  color: string;
  iconKey: 'sprout' | 'book' | 'abacus' | 'globe' | 'flame' | 'sun' | 'lotus' | 'rice' | 'lantern' | 'trophy' | 'music' | 'bird';
}

export interface GameSessionConfig {
  mode: 'daily' | 'week' | 'subject' | 'review';
  title: string;
  week?: number;
  subject?: SubjectId;
  questions: Question[];
}

export interface GameSessionResult {
  total: number;
  correct: number;
  starsEarned: number;
  sunsEarned: number;
  newStickers: StickerItem[];
  unlockedNextWeek?: number;
  week?: number;
  subject?: SubjectId;
  missedQuestionIds: Array<{ id: string; subject: SubjectId }>;
  mode: GameSessionConfig['mode'];
}
