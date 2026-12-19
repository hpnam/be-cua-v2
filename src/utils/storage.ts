import { STICKERS } from '../data/assets';
import {
  ChildProfile,
  DailyActivity,
  GameSessionResult,
  StickerItem,
  SubjectId,
} from '../types/game';

const STORAGE_KEY = 'vinh_be_cua_profiles_v2';
const ACTIVE_KEY = 'vinh_be_cua_active_id_v2';

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createSeededProfiles(): ChildProfile[] {
  return [
    {
      id: 'child_be_cua',
      name: 'Cua',
      nickname: 'Bé Cua',
      grade: 1,
      mascotId: 'be_cua',
      themeId: 'lagoon',
      pace: 'gentle',
      currentWeek: 6,
      favoriteSubject: 'math',
      goalNote: 'Học vui mỗi tối 5–10 phút bên biển xanh, đọc vần rõ ràng và tính nhẩm tự tin.',
      totalStars: 16,
      suns: 32,
      streakDays: 3,
      lastPlayedDate: daysAgoISO(1),
      todayCompleted: false,
      equippedAccessoryId: 'non_la',
      ownedAccessoryIds: ['non_la', 'star_pin'],
      unlockedStickerIds: ['first_sprout', 'vn_reader', 'math_counter', 'streak_3', 'stars_10'],
      weekProgress: {
        1: { stars: 3, bestScore: 100, completedCount: 2, subjectsDone: ['vietnamese', 'math', 'english'] },
        2: { stars: 3, bestScore: 100, completedCount: 1, subjectsDone: ['vietnamese', 'math', 'english'] },
        3: { stars: 3, bestScore: 95, completedCount: 1, subjectsDone: ['vietnamese', 'math', 'english'] },
        4: { stars: 3, bestScore: 95, completedCount: 2, subjectsDone: ['vietnamese', 'math', 'english'] },
        5: { stars: 3, bestScore: 100, completedCount: 1, subjectsDone: ['vietnamese', 'math', 'english'] },
      },
      subjectStats: {
        vietnamese: { answered: 14, correct: 12 },
        math: { answered: 16, correct: 15 },
        english: { answered: 12, correct: 9 },
      },
      weakQueue: [
        { questionId: 'g1_vn_4', subject: 'vietnamese', missedCount: 1, lastMissedAt: daysAgoISO(1) },
        { questionId: 'g1_en_2', subject: 'english', missedCount: 1, lastMissedAt: daysAgoISO(2) },
      ],
      recentActivity: [
        { date: daysAgoISO(4), questionsAnswered: 5, correctCount: 4, starsEarned: 2 },
        { date: daysAgoISO(3), questionsAnswered: 5, correctCount: 5, starsEarned: 3 },
        { date: daysAgoISO(2), questionsAnswered: 5, correctCount: 4, starsEarned: 2 },
        { date: daysAgoISO(1), questionsAnswered: 8, correctCount: 7, starsEarned: 3 },
      ],
      createdAt: daysAgoISO(14),
    },
  ];
}

function normalizeGrade1Profiles(list: ChildProfile[]): ChildProfile[] {
  return list.map((p) => ({
    ...p,
    grade: 1,
    weakQueue: Array.isArray(p.weakQueue)
      ? p.weakQueue.filter((w) => !/^(g2_|g3_|k2_|k3_|gen_g2_|gen_g3_)/.test(w.questionId))
      : [],
  }));
}

export function loadProfiles(): ChildProfile[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeededProfiles();
    const parsed = JSON.parse(raw) as ChildProfile[];
    if (!Array.isArray(parsed) || parsed.length === 0) return createSeededProfiles();
    return normalizeGrade1Profiles(parsed);
  } catch {
    return createSeededProfiles();
  }
}

export function saveProfiles(profiles: ChildProfile[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
  } catch {
    // ignore quota errors
  }
}

export function loadActiveProfileId(profiles: ChildProfile[]): string {
  try {
    const id = localStorage.getItem(ACTIVE_KEY);
    if (id && profiles.some((p) => p.id === id)) return id;
  } catch {
    // ignore
  }
  return profiles[0].id;
}

export function saveActiveProfileId(id: string) {
  try {
    localStorage.setItem(ACTIVE_KEY, id);
  } catch {
    // ignore
  }
}

function checkNewStickers(profile: ChildProfile): StickerItem[] {
  const unlocked = new Set(profile.unlockedStickerIds);
  const newlyUnlocked: StickerItem[] = [];

  const grant = (id: string) => {
    if (!unlocked.has(id)) {
      const found = STICKERS.find((s) => s.id === id);
      if (found) {
        newlyUnlocked.push(found);
        unlocked.add(id);
      }
    }
  };

  const totalAnswered =
    profile.subjectStats.vietnamese.answered +
    profile.subjectStats.math.answered +
    profile.subjectStats.english.answered;
  if (totalAnswered >= 1) grant('first_sprout');
  if (profile.subjectStats.vietnamese.correct >= 5) grant('vn_reader');
  if (profile.subjectStats.math.correct >= 5) grant('math_counter');
  if (profile.subjectStats.english.correct >= 5) grant('eng_hello');
  if (profile.streakDays >= 3) grant('streak_3');
  if (profile.streakDays >= 7) grant('streak_7');
  if (profile.totalStars >= 10) grant('stars_10');
  if (profile.totalStars >= 30) grant('stars_30');
  if (profile.totalStars >= 60) grant('year_champion');

  const weeksWith2Plus = Object.values(profile.weekProgress).filter((w) => w.stars >= 2).length;
  if (weeksWith2Plus >= 3) grant('lotus_bloom');

  const reviewWeeksDone = [8, 17, 18, 27, 34, 35].some((wk) => (profile.weekProgress[wk]?.stars ?? 0) >= 1);
  if (reviewWeeksDone) grant('autumn_lantern');

  if (
    profile.subjectStats.vietnamese.correct >= 15 &&
    profile.subjectStats.math.correct >= 15 &&
    profile.subjectStats.english.correct >= 15
  ) {
    grant('rice_harvest');
  }

  return newlyUnlocked;
}

export function isWeekUnlocked(profile: ChildProfile, week: number): boolean {
  if (profile.unlockAllForParent) return true;
  if (week <= 1) return true;
  // Unlocked if previous week has at least 1 star OR week is within currentWeek frontier
  const prevStars = profile.weekProgress[week - 1]?.stars ?? 0;
  return prevStars >= 1 || week <= profile.currentWeek;
}

export function applySessionResult(
  profile: ChildProfile,
  result: Omit<GameSessionResult, 'newStickers' | 'unlockedNextWeek'>,
  questionSubjects: Array<{ id: string; subject: SubjectId; isCorrect: boolean }>
): { updatedProfile: ChildProfile; newStickers: StickerItem[]; unlockedNextWeek?: number } {
  const today = todayISO();
  const yesterday = daysAgoISO(1);

  const nextStreak =
    profile.lastPlayedDate === today
      ? Math.max(1, profile.streakDays)
      : profile.lastPlayedDate === yesterday
        ? profile.streakDays + 1
        : 1;

  const subjectStats = {
    vietnamese: { ...profile.subjectStats.vietnamese },
    math: { ...profile.subjectStats.math },
    english: { ...profile.subjectStats.english },
  };

  for (const q of questionSubjects) {
    subjectStats[q.subject].answered += 1;
    if (q.isCorrect) subjectStats[q.subject].correct += 1;
  }

  // Update weak queue (remove correctly answered, add/increment missed)
  const weakMap = new Map(profile.weakQueue.map((w) => [w.questionId, { ...w }]));
  for (const q of questionSubjects) {
    if (q.isCorrect) {
      weakMap.delete(q.id);
    } else {
      const existing = weakMap.get(q.id);
      weakMap.set(q.id, {
        questionId: q.id,
        subject: q.subject,
        missedCount: (existing?.missedCount ?? 0) + 1,
        lastMissedAt: today,
      });
    }
  }

  const weekProgress = { ...profile.weekProgress };
  const targetWeek = result.week ?? profile.currentWeek;
  const wasClearedBefore = (weekProgress[targetWeek]?.stars ?? 0) >= 1;
  const scorePct = result.total > 0 ? Math.round((result.correct / result.total) * 100) : 0;
  const prevWeek = weekProgress[targetWeek];
  const subjectsDone = new Set<SubjectId>(prevWeek?.subjectsDone ?? []);
  questionSubjects.forEach((q) => subjectsDone.add(q.subject));

  weekProgress[targetWeek] = {
    stars: Math.max(prevWeek?.stars ?? 0, result.starsEarned),
    bestScore: Math.max(prevWeek?.bestScore ?? 0, scorePct),
    completedCount: (prevWeek?.completedCount ?? 0) + 1,
    subjectsDone: Array.from(subjectsDone),
  };

  // Update daily activity log
  const activity: DailyActivity[] = [...profile.recentActivity];
  const existingIdx = activity.findIndex((a) => a.date === today);
  if (existingIdx >= 0) {
    activity[existingIdx] = {
      ...activity[existingIdx],
      questionsAnswered: activity[existingIdx].questionsAnswered + result.total,
      correctCount: activity[existingIdx].correctCount + result.correct,
      starsEarned: activity[existingIdx].starsEarned + result.starsEarned,
    };
  } else {
    activity.push({
      date: today,
      questionsAnswered: result.total,
      correctCount: result.correct,
      starsEarned: result.starsEarned,
    });
  }

  // Sequential level unlock: clearing targetWeek unlocks targetWeek + 1!
  let unlockedNextWeek: number | undefined;
  let nextCurrentWeek = profile.currentWeek;
  if (result.starsEarned >= 1 && targetWeek >= profile.currentWeek && targetWeek < 35) {
    nextCurrentWeek = targetWeek + 1;
    if (!wasClearedBefore || targetWeek === profile.currentWeek) {
      unlockedNextWeek = targetWeek + 1;
    }
  }

  const draft: ChildProfile = {
    ...profile,
    totalStars: profile.totalStars + result.starsEarned,
    suns: profile.suns + result.sunsEarned,
    streakDays: nextStreak,
    lastPlayedDate: today,
    todayCompleted: true,
    currentWeek: nextCurrentWeek,
    subjectStats,
    weekProgress,
    weakQueue: Array.from(weakMap.values()).slice(0, 12),
    recentActivity: activity.slice(-14),
  };

  const newStickers = checkNewStickers(draft);
  if (newStickers.length > 0) {
    draft.unlockedStickerIds = [...draft.unlockedStickerIds, ...newStickers.map((s) => s.id)];
  }

  return { updatedProfile: draft, newStickers, unlockedNextWeek };
}
