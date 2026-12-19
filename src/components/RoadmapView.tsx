import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Calculator,
  Check,
  Flame,
  Flower2,
  Globe,
  Lamp,
  Lock,
  Play,
  Sprout,
  Star,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SEASON_META, SUBJECT_META } from '../data/assets';
import { getCurriculumForGrade } from '../data/curriculum';
import { ChildProfile, CurriculumWeek, SeasonId, SubjectId } from '../types/game';
import { isMuted, playBubble, playLocked, playTap, setMuted } from '../utils/audio';
import { narrate, stopNarration } from '../utils/narrator';
import { isWeekUnlocked } from '../utils/storage';
import { MascotBadge } from './MascotBadge';
import { VoiceGuideStrip } from './VoiceGuideBar';

interface RoadmapViewProps {
  profile: ChildProfile;
  onStartDaily: () => void;
  onStartWeek: (week: number) => void;
  onStartSubject: (subject: SubjectId, week: number) => void;
  onOpenCustomize: () => void;
}

const SEASON_TABS: Array<{ id: SeasonId; shortLabel: string; Icon: typeof Sprout }> = [
  { id: 'spring_start', shortLabel: 'Mùa 1', Icon: Flower2 },
  { id: 'seed_grow', shortLabel: 'Mùa 2', Icon: Sprout },
  { id: 'bloom_high', shortLabel: 'Mùa 3', Icon: Sun },
  { id: 'golden_harvest', shortLabel: 'Mùa 4', Icon: Lamp },
];

export function RoadmapView({
  profile,
  onStartDaily,
  onStartWeek,
  onStartSubject,
  onOpenCustomize,
}: RoadmapViewProps) {
  const weeks = useMemo(() => getCurriculumForGrade(profile.grade), [profile.grade]);
  const [selectedSeason, setSelectedSeason] = useState<SeasonId>(() => {
    const wk = weeks.find((w) => w.week === profile.currentWeek);
    return wk ? wk.season : 'spring_start';
  });
  const [selectedWeekNum, setSelectedWeekNum] = useState<number>(profile.currentWeek);
  const [shakeWeek, setShakeWeek] = useState<number | null>(null);
  const [lockedHintWeek, setLockedHintWeek] = useState<number | null>(null);
  const [mutedState, setMutedState] = useState(isMuted());
  const hintTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const wk = weeks.find((w) => w.week === profile.currentWeek);
    setSelectedSeason(wk ? wk.season : 'spring_start');
    setSelectedWeekNum(profile.currentWeek);
  }, [profile.id, profile.currentWeek, weeks]);

  useEffect(() => {
    return () => {
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    };
  }, []);

  const selectedWeek: CurriculumWeek =
    weeks.find((w) => w.week === selectedWeekNum) ?? weeks[profile.currentWeek - 1] ?? weeks[0];

  const seasonWeeks = weeks.filter((w) => w.season === selectedSeason);
  const seasonMeta = SEASON_META[selectedSeason];
  const displayName = profile.name.startsWith('Bé ') ? profile.name : `Bé ${profile.name}`;
  const greetingLine = `Chào ${displayName}! Mình đang ở Vòng ${profile.currentWeek}. Bé bấm nút Chơi Vòng ${profile.currentWeek} nha!`;
  const selectedUnlocked = isWeekUnlocked(profile, selectedWeek.week);
  const currentSeasonMeta = SEASON_META[
    (weeks.find((w) => w.week === profile.currentWeek)?.season ?? 'spring_start')
  ];

  useEffect(() => {
    narrate({
      text: greetingLine,
      mascotId: profile.mascotId,
      lang: 'vi-VN',
    });
  }, [profile.id, profile.mascotId, profile.currentWeek, greetingLine]);

  const triggerLockedFeedback = (weekNum: number) => {
    playLocked();
    setShakeWeek(weekNum);
    setLockedHintWeek(weekNum);
    narrate({
      text: `Ôi, Vòng ${weekNum} đang khoá rồi! Bé hoàn thành Vòng ${weekNum - 1} trước nha!`,
      mascotId: profile.mascotId,
      lang: 'vi-VN',
      force: true,
    });
    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    window.setTimeout(() => setShakeWeek((cur) => (cur === weekNum ? null : cur)), 460);
    hintTimerRef.current = window.setTimeout(() => {
      setLockedHintWeek((cur) => (cur === weekNum ? null : cur));
    }, 2600);
  };

  const handleJumpToActiveWeek = () => {
    playBubble();
    const wk = weeks.find((w) => w.week === profile.currentWeek);
    if (wk) {
      setSelectedSeason(wk.season);
      setSelectedWeekNum(wk.week);
      narrate({
        text: `Mình quay về Vòng ${wk.week} rồi nè! Sẵn sàng chơi chưa nào?`,
        mascotId: profile.mascotId,
        lang: 'vi-VN',
      });
    }
  };

  const toggleMute = () => {
    const next = !mutedState;
    setMuted(next);
    setMutedState(next);
    if (next) stopNarration();
    else playTap();
  };

  return (
    <div className="flex-1 min-h-0 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch lg:h-full">
      <section className="lg:col-span-4 relative bg-white border border-[var(--theme-line)] rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-5">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={mutedState ? 'Bật âm thanh' : 'Tắt âm thanh'}
          className="absolute top-4 right-4 w-10 h-10 rounded-2xl border border-[var(--theme-line)] bg-[#faf9f5] flex items-center justify-center text-[var(--theme-muted)] hover:text-[var(--theme-ink)] cursor-pointer transition-transform active:scale-95"
        >
          {mutedState ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <div className="flex-1 flex flex-col items-center justify-center text-center gap-2.5 pt-1">
          <motion.button
            type="button"
            onClick={() => {
              playTap();
              onOpenCustomize();
            }}
            aria-label="Tuỳ chỉnh bạn đồng hành và màu sắc"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.94 }}
            className="cursor-pointer"
          >
            <MascotBadge
              mascotId={profile.mascotId}
              accessoryId={profile.equippedAccessoryId}
              size="lg"
            />
          </motion.button>

          <div className="space-y-0.5">
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--theme-ink)] leading-tight">
              Chào {displayName}!
            </h1>
            <p className="text-xs sm:text-sm font-medium text-[var(--theme-muted)]">
              Lớp 1 · Đang ở Vòng {profile.currentWeek}/35
            </p>
          </div>

          <VoiceGuideStrip
            mascotId={profile.mascotId}
            accessoryId={profile.equippedAccessoryId}
            text={greetingLine}
            variant="buddy"
            className="mt-1"
          />
        </div>

        <div className="grid grid-cols-3 divide-x divide-[var(--theme-line)] bg-[#faf9f5] border border-[var(--theme-line)] rounded-2xl py-3 text-center shrink-0">
          <div className="px-2">
            <p className="text-[11px] font-medium text-[var(--theme-muted)]">Sao</p>
            <p className="font-display text-xl font-bold text-amber-600 tabular-nums inline-flex items-center gap-1 justify-center">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              {profile.totalStars}
            </p>
          </div>
          <div className="px-2">
            <p className="text-[11px] font-medium text-[var(--theme-muted)]">Ngày</p>
            <p className="font-display text-xl font-bold text-orange-600 tabular-nums inline-flex items-center gap-1 justify-center">
              <Flame className="w-4 h-4" />
              {profile.streakDays}
            </p>
          </div>
          <div className="px-2">
            <p className="text-[11px] font-medium text-[var(--theme-muted)]">Nắng</p>
            <p className="font-display text-xl font-bold text-[var(--theme-accent)] tabular-nums inline-flex items-center gap-1 justify-center">
              <Sun className="w-4 h-4" />
              {profile.suns}
            </p>
          </div>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.02, y: -1 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => {
            playBubble();
            onStartDaily();
          }}
          className="w-full shrink-0 flex items-center justify-center gap-3 py-4 px-6 rounded-2xl text-white font-display font-bold text-2xl cursor-pointer shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)]"
          style={{ backgroundColor: 'var(--theme-accent)' }}
        >
          <Play className="w-6 h-6 fill-current shrink-0" />
          <span>Chơi Vòng {profile.currentWeek}</span>
        </motion.button>
      </section>

      <section className="lg:col-span-8 min-h-0 flex flex-col bg-white border border-[var(--theme-line)] rounded-3xl p-4 sm:p-5 gap-3.5 relative">
        <div className="grid grid-cols-4 gap-2.5 shrink-0">
          {SEASON_TABS.map(({ id, shortLabel, Icon }) => {
            const sm = SEASON_META[id];
            const active = selectedSeason === id;
            const seasonHasUnlocked = weeks.some(
              (w) => w.season === id && isWeekUnlocked(profile, w.week)
            );
            return (
              <motion.button
                key={id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  playTap();
                  setSelectedSeason(id);
                  const matchingSeasonWeeks = weeks.filter((w) => w.season === id);
                  const activeInSeason = matchingSeasonWeeks.find((w) => w.week === profile.currentWeek);
                  const firstWk = activeInSeason ?? matchingSeasonWeeks[0];
                  if (firstWk) setSelectedWeekNum(firstWk.week);
                }}
                className={`py-3 px-2 rounded-2xl border-2 flex items-center justify-center gap-1.5 font-display font-bold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-white border-transparent shadow-xs'
                    : seasonHasUnlocked
                      ? 'bg-[#faf9f5] border-[var(--theme-line)] text-[var(--theme-muted)] hover:text-[var(--theme-ink)]'
                      : 'bg-[#f4f3ef] border-[#e6e3dc] text-[#9c978d]'
                }`}
                style={active ? { backgroundColor: sm.accentHex } : undefined}
              >
                {!seasonHasUnlocked ? (
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Icon className="w-4 h-4 shrink-0" />
                )}
                <span>{shortLabel}</span>
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {lockedHintWeek !== null && (
            <motion.div
              key="locked-hint"
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="shrink-0 bg-amber-50 border border-amber-300 rounded-2xl px-4 py-2 flex items-center justify-center gap-2 text-sm font-semibold text-amber-950"
            >
              <Lock className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Hoàn thành Vòng {lockedHintWeek - 1} để mở khoá Vòng {lockedHintWeek} nha!</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-3 gap-3 sm:gap-3.5 flex-1 min-h-0 content-start sm:content-center lg:overflow-y-auto py-1">
          {seasonWeeks.map((wk, idx) => {
            const prog = profile.weekProgress[wk.week];
            const unlocked = isWeekUnlocked(profile, wk.week);
            const stars = prog?.stars ?? 0;
            const completed = stars >= 1;
            const isFrontier = unlocked && !completed && wk.week === profile.currentWeek;
            const isSelected = wk.week === selectedWeek.week && unlocked;
            const isShaking = shakeWeek === wk.week;

            return (
              <motion.button
                key={wk.week}
                type="button"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={
                  isShaking
                    ? { opacity: 1, scale: 1, x: [0, -8, 8, -5, 5, 0] }
                    : isFrontier
                      ? { opacity: 1, scale: [1, 1.03, 1], x: 0 }
                      : { opacity: 1, scale: 1, x: 0 }
                }
                transition={
                  isShaking
                    ? { duration: 0.36 }
                    : isFrontier
                      ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                      : { duration: 0.22, delay: idx * 0.025 }
                }
                whileHover={unlocked ? { y: -3, scale: 1.03 } : undefined}
                whileTap={unlocked ? { scale: 0.94 } : undefined}
                onClick={() => {
                  if (!unlocked) {
                    triggerLockedFeedback(wk.week);
                    return;
                  }
                  playBubble();
                  setSelectedWeekNum(wk.week);
                  setLockedHintWeek(null);
                  narrate({
                    text: `Vòng ${wk.week}, ${wk.title}. Bé chọn một môn hoặc bấm Chơi vòng này nhé!`,
                    mascotId: profile.mascotId,
                    lang: 'vi-VN',
                  });
                }}
                aria-disabled={!unlocked}
                aria-label={
                  unlocked
                    ? `Vòng ${wk.week}, ${completed ? `${stars} sao` : 'sẵn sàng chơi'}`
                    : `Vòng ${wk.week}, đang khoá`
                }
                className={`relative rounded-3xl border-2 py-4 sm:py-5 px-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--theme-accent)] ${
                  !unlocked
                    ? 'border-[#e4e1d9] bg-[#f2f0eb] text-[#9b958a]'
                    : isSelected
                      ? 'border-[var(--theme-accent)] bg-[var(--theme-accent-soft)] shadow-sm'
                      : isFrontier
                        ? 'border-amber-400 bg-amber-50/90 shadow-xs'
                        : completed
                          ? 'border-emerald-300 bg-emerald-50/55 hover:border-emerald-400'
                          : 'border-[var(--theme-line)] bg-[#faf9f5] hover:border-[#c9c4b8]'
                }`}
              >
                {completed && unlocked && (
                  <span
                    aria-hidden="true"
                    className="absolute top-2 right-2 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center"
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}

                {isFrontier && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-2 px-2 py-0.5 rounded-full bg-amber-400 text-amber-950 text-[10px] font-bold whitespace-nowrap shadow-xs"
                  >
                    Vòng tiếp
                  </span>
                )}

                {!unlocked ? (
                  <>
                    <Lock className="w-6 h-6 sm:w-7 sm:h-7 text-[#a8a296]" />
                    <span className="font-display text-lg sm:text-xl font-bold leading-none tabular-nums text-[#8e887c]">
                      Vòng {wk.week}
                    </span>
                  </>
                ) : (
                  <>
                    <span
                      className="font-display text-3xl sm:text-4xl font-extrabold leading-none tabular-nums"
                      style={{ color: isSelected ? seasonMeta.accentHex : 'var(--theme-ink)' }}
                    >
                      {wk.week}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`w-4 h-4 sm:w-5 sm:h-5 ${
                            stars >= n ? 'fill-amber-400 text-amber-500' : 'text-[#dcd8ce]'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </motion.button>
            );
          })}
        </div>

        <div className="shrink-0 bg-[#faf9f5] border border-[var(--theme-line)] rounded-3xl p-4 space-y-3">
          {selectedUnlocked ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--theme-ink)] leading-snug">
                  Vòng {selectedWeek.week} · {selectedWeek.title}
                </h2>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    playBubble();
                    onStartWeek(selectedWeek.week);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-white font-display font-bold text-sm sm:text-base whitespace-nowrap shrink-0 cursor-pointer"
                  style={{ backgroundColor: 'var(--theme-accent)' }}
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Chơi vòng này</span>
                </motion.button>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {(
                  [
                    { id: 'vietnamese' as SubjectId, Icon: BookOpen },
                    { id: 'math' as SubjectId, Icon: Calculator },
                    { id: 'english' as SubjectId, Icon: Globe },
                  ] as const
                ).map(({ id, Icon }) => {
                  const sm = SUBJECT_META[id];
                  return (
                    <motion.button
                      key={id}
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => {
                        playBubble();
                        onStartSubject(id, selectedWeek.week);
                      }}
                      className="py-3 px-2 rounded-2xl border-2 flex items-center justify-center gap-2 font-display font-bold text-sm sm:text-base transition-shadow cursor-pointer bg-white hover:shadow-xs"
                      style={{ borderColor: sm.colorHex, color: sm.colorHex }}
                    >
                      <span
                        className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: sm.softBg }}
                      >
                        <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                      </span>
                      <span className="leading-tight whitespace-nowrap">{sm.shortName}</span>
                    </motion.button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 py-1">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-2xl bg-[#eceae3] flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5 text-[#8a8478]" />
                </span>
                <div>
                  <h2 className="font-display text-base sm:text-lg font-bold text-[var(--theme-ink)] leading-snug">
                    Vòng {selectedWeek.week} đang khoá
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--theme-muted)]">
                    Bé chơi qua Vòng {selectedWeek.week - 1} trước để mở khoá nhé!
                  </p>
                </div>
              </div>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleJumpToActiveWeek}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-white font-display font-bold text-sm whitespace-nowrap shrink-0 cursor-pointer"
                style={{ backgroundColor: currentSeasonMeta.accentHex }}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Về Vòng {profile.currentWeek}</span>
              </motion.button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
