import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Delete,
  Flame,
  HelpCircle,
  Play,
  RotateCcw,
  Star,
  Sun,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { MASCOTS, SUBJECT_META } from '../data/assets';
import {
  ChildProfile,
  GameSessionConfig,
  GameSessionResult,
  Question,
  StickerItem,
  SubjectId,
} from '../types/game';
import {
  isMuted,
  playBubble,
  playCorrect,
  playRetry,
  playTap,
  playUnlock,
  playVictory,
  setMuted,
} from '../utils/audio';
import { burstCombo, burstCorrect, burstVictory } from '../utils/effects';
import {
  narrate,
  speakGuidePhrase,
  stopNarration,
  toggleAutoVoice,
} from '../utils/narrator';
import { MascotBadge } from './MascotBadge';
import { PraisePopup } from './PraisePopup';
import { useNarratorState, VoiceGuideStrip } from './VoiceGuideBar';

interface GameSessionProps {
  profile: ChildProfile;
  session: GameSessionConfig;
  onComplete: (
    result: Omit<GameSessionResult, 'newStickers' | 'unlockedNextWeek'>,
    questionSubjects: Array<{ id: string; subject: SubjectId; isCorrect: boolean }>
  ) => { newStickers: StickerItem[]; unlockedNextWeek?: number };
  onExit: () => void;
  onReplay: () => void;
  onPlayNextWeek?: (week: number) => void;
}

export function GameSession({
  profile,
  session,
  onComplete,
  onExit,
  onReplay,
  onPlayNextWeek,
}: GameSessionProps) {
  const [index, setIndex] = useState(0);
  const [mutedState, setMutedState] = useState(isMuted());
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);
  const [combo, setCombo] = useState(0);
  const [shakeTick, setShakeTick] = useState(0);
  const [results, setResults] = useState<Array<{ id: string; subject: SubjectId; isCorrect: boolean }>>([]);
  const [summary, setSummary] = useState<GameSessionResult | null>(null);

  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [pickedTiles, setPickedTiles] = useState<number[]>([]);
  const [numInput, setNumInput] = useState('');
  const [matchedLefts, setMatchedLefts] = useState<string[]>([]);
  const [activeLeft, setActiveLeft] = useState<string | null>(null);
  const [wrongRightFlash, setWrongRightFlash] = useState<string | null>(null);

  const mascot = MASCOTS[profile.mascotId];
  const narratorSnap = useNarratorState();
  const currentQ: Question | undefined = session.questions[index];

  const shuffledRights = useMemo(() => {
    if (!currentQ?.pairs) return [];
    const list = currentQ.pairs.map((p) => p.right);
    return [...list].sort((a, b) => ((a.length * 7 + index) % 5) - ((b.length * 7 + index) % 5));
  }, [currentQ, index]);

  useEffect(() => {
    setIndex(0);
    setResults([]);
    setSummary(null);
    setCombo(0);
  }, [session]);

  useEffect(() => {
    setShowHint(false);
    setFeedback('idle');
    setHadWrongAttempt(false);
    setSelectedChoice(null);
    setPickedTiles([]);
    setNumInput('');
    setMatchedLefts([]);
    setActiveLeft(null);
    setWrongRightFlash(null);
  }, [index, session]);

  // Guide character automatically reads each question aloud
  useEffect(() => {
    if (summary || !currentQ) return;
    const actionCue =
      currentQ.kind === 'choice'
        ? 'Bé chọn đáp án đúng nha!'
        : currentQ.kind === 'word_builder'
          ? 'Bé xếp các thẻ chữ theo đúng thứ tự nha!'
          : currentQ.kind === 'match_pairs'
            ? 'Bé nối hai cột cho đúng cặp nhé!'
            : 'Bé tính rồi bấm số kết quả nha!';
    const readText = currentQ.subtext
      ? `${currentQ.prompt}. ${currentQ.subtext} ${actionCue}`
      : `${currentQ.prompt}. ${actionCue}`;
    const timer = window.setTimeout(() => {
      narrate({
        text: readText,
        caption: currentQ.prompt,
        mascotId: profile.mascotId,
        lang: 'vi-VN',
      });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [index, session, summary, currentQ, profile.mascotId]);

  const toggleMute = () => {
    const next = !mutedState;
    setMuted(next);
    setMutedState(next);
    if (next) stopNarration();
    else playTap();
  };

  if (summary) {
    const pct = summary.total > 0 ? Math.round((summary.correct / summary.total) * 100) : 0;
    return (
      <div className="flex-1 min-h-0 max-w-[780px] w-full mx-auto px-4 sm:px-6 py-4 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24 }}
          className="w-full bg-white border border-[var(--theme-line)] rounded-3xl p-5 sm:p-7 text-center space-y-4"
        >
          <div className="flex justify-center">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                const displayName = profile.name.startsWith('Bé ') ? profile.name : `Bé ${profile.name}`;
                narrate({
                  text: summary.unlockedNextWeek
                    ? `Hoan hô ${displayName}! Con được ${summary.starsEarned} sao và mở khoá Vòng ${summary.unlockedNextWeek} rồi!`
                    : `Hoan hô ${displayName}! Con hoàn thành bài học và nhận được ${summary.starsEarned} ngôi sao!`,
                  mascotId: profile.mascotId,
                  lang: 'vi-VN',
                  force: true,
                });
              }}
              aria-label={`Nghe ${mascot.name} chúc mừng`}
              animate={narratorSnap.isSpeaking ? { y: [0, -6, 0], rotate: [0, -3, 3, 0] } : { y: 0 }}
              transition={narratorSnap.isSpeaking ? { duration: 0.65, repeat: Infinity } : { duration: 0.2 }}
              className="cursor-pointer relative"
            >
              <MascotBadge
                mascotId={profile.mascotId}
                accessoryId={profile.equippedAccessoryId}
                size="lg"
                className="animate-celebrate"
              />
              <span
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full text-white flex items-center justify-center shadow-sm border-2 border-white"
                style={{ backgroundColor: 'var(--theme-accent)' }}
              >
                <Volume2 className="w-4 h-4" />
              </span>
            </motion.button>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold text-[var(--theme-accent)]">
              Hoàn thành · {session.title}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--theme-ink)]">
              {pct >= 80
                ? `Xuất sắc lắm, ${profile.name} ơi!`
                : pct >= 50
                  ? `${profile.name} làm rất cố gắng!`
                  : `Cảm ơn ${profile.name} đã kiên trì nhé!`}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--theme-muted)] max-w-md mx-auto">
              {mascot.name} đã cất giữ phần thưởng và cập nhật khu vườn tri thức cho bé rồi.
            </p>
          </div>

          <div className="flex items-center justify-center gap-3">
            {[1, 2, 3].map((n) => {
              const earned = summary.starsEarned >= n;
              return (
                <motion.div
                  key={n}
                  initial={{ scale: 0, rotate: -35 }}
                  animate={{ scale: earned ? 1.1 : 0.95, rotate: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 420,
                    damping: 16,
                    delay: 0.1 + n * 0.14,
                  }}
                >
                  <Star
                    className={`w-11 h-11 sm:w-12 sm:h-12 ${
                      earned ? 'fill-amber-400 text-amber-500 drop-shadow-xs' : 'text-[#e0dcd2]'
                    }`}
                  />
                </motion.div>
              );
            })}
          </div>

          {summary.unlockedNextWeek && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 360, damping: 20, delay: 0.45 }}
              className="bg-amber-50 border-2 border-amber-400 rounded-2xl px-4 py-3 flex items-center justify-center gap-2.5 text-amber-950"
            >
              <span className="w-8 h-8 rounded-xl bg-amber-400 text-amber-950 flex items-center justify-center shrink-0">
                <Unlock className="w-4 h-4 stroke-[2.5]" />
              </span>
              <p className="font-display font-bold text-base sm:text-lg">
                Mở khoá Vòng {summary.unlockedNextWeek} rồi!
              </p>
            </motion.div>
          )}

          <div className="grid grid-cols-3 divide-x divide-[var(--theme-line)] bg-[#faf9f5] border border-[var(--theme-line)] rounded-2xl py-3">
            <div>
              <p className="text-xs text-[var(--theme-muted)]">Đúng ngay lần đầu</p>
              <p className="font-display text-2xl font-bold text-[var(--theme-ink)] tabular-nums">
                {summary.correct}/{summary.total}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--theme-muted)]">Sao nhận thêm</p>
              <p className="font-display text-2xl font-bold text-amber-600 tabular-nums">
                +{summary.starsEarned}
              </p>
            </div>
            <div>
              <p className="text-xs text-[var(--theme-muted)]">Hạt nắng đổi quà</p>
              <p className="font-display text-2xl font-bold text-[var(--theme-accent)] tabular-nums flex items-center justify-center gap-1">
                <Sun className="w-4 h-4" />+{summary.sunsEarned}
              </p>
            </div>
          </div>

          {summary.newStickers.length > 0 && (
            <div className="bg-[var(--theme-accent-soft)] border border-[var(--theme-accent-border)] rounded-2xl p-3 text-left space-y-1">
              <p className="text-xs font-semibold text-[var(--theme-accent)]">
                Nhãn dán mới vừa mở khoá!
              </p>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                {summary.newStickers.map((st) => (
                  <div key={st.id} className="text-xs sm:text-sm font-semibold text-[var(--theme-ink)]">
                    {st.name}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                playTap();
                onReplay();
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border border-[var(--theme-line)] bg-white text-[var(--theme-ink)] font-semibold text-sm hover:bg-[#faf9f5] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Chơi lại</span>
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                playTap();
                onExit();
              }}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl font-semibold text-sm cursor-pointer ${
                summary.unlockedNextWeek && onPlayNextWeek
                  ? 'border border-[var(--theme-line)] bg-white text-[var(--theme-ink)] hover:bg-[#faf9f5]'
                  : 'text-white'
              }`}
              style={
                !(summary.unlockedNextWeek && onPlayNextWeek)
                  ? { backgroundColor: 'var(--theme-accent)' }
                  : undefined
              }
            >
              <span>Về bản đồ</span>
              {!(summary.unlockedNextWeek && onPlayNextWeek) && <ArrowRight className="w-4 h-4" />}
            </motion.button>
            {summary.unlockedNextWeek && onPlayNextWeek && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  playBubble();
                  onPlayNextWeek(summary.unlockedNextWeek!);
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-2xl text-white font-display font-bold text-base cursor-pointer shadow-sm"
                style={{ backgroundColor: 'var(--theme-accent)' }}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Chơi Vòng {summary.unlockedNextWeek} ngay</span>
              </motion.button>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  if (!currentQ) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-16 text-center space-y-4">
        <p className="font-display text-2xl font-bold">Chưa có câu hỏi cho mục này.</p>
        <button
          type="button"
          onClick={onExit}
          className="px-5 py-2.5 rounded-xl text-white font-semibold text-sm cursor-pointer"
          style={{ backgroundColor: 'var(--theme-accent)' }}
        >
          Quay lại
        </button>
      </div>
    );
  }

  const subjectMeta = SUBJECT_META[currentQ.subject];
  const cheerLine = mascot.cheers[index % mascot.cheers.length].replace('{name}', profile.name);
  const hintLead = mascot.hints[index % mascot.hints.length].replace('{name}', profile.name);

  const recordCorrect = () => {
    const nextCombo = !hadWrongAttempt ? combo + 1 : 1;
    setCombo(!hadWrongAttempt ? nextCombo : 0);
    playCorrect(nextCombo);
    if (!hadWrongAttempt && nextCombo >= 3) {
      burstCombo();
      narrate({
        text: `${cheerLine} Đúng liên tiếp ${nextCombo} câu luôn!`,
        mascotId: profile.mascotId,
        lang: 'vi-VN',
      });
    } else {
      burstCorrect();
      narrate({
        text: cheerLine,
        mascotId: profile.mascotId,
        lang: 'vi-VN',
      });
    }
    setFeedback('correct');
  };

  const recordWrong = () => {
    playRetry();
    setCombo(0);
    setShakeTick((t) => t + 1);
    setFeedback('wrong');
    setHadWrongAttempt(true);
    setShowHint(true);
    narrate({
      text: `${hintLead} ${currentQ.hint}`,
      caption: currentQ.hint,
      mascotId: profile.mascotId,
      lang: 'vi-VN',
    });
  };

  const handleChoice = (option: string) => {
    if (feedback === 'correct') return;
    setSelectedChoice(option);
    if (option === currentQ.answer) {
      recordCorrect();
    } else {
      recordWrong();
    }
  };

  const handleWordCheck = () => {
    if (!currentQ.tiles || !currentQ.targetSequence || feedback === 'correct') return;
    const built = pickedTiles.map((i) => currentQ.tiles![i]);
    if (built.length !== currentQ.targetSequence.length) {
      setShowHint(true);
      playRetry();
      narrate({
        text: 'Bé xếp thêm đủ các thẻ chữ bên dưới rồi kiểm tra nhé!',
        mascotId: profile.mascotId,
        lang: 'vi-VN',
      });
      return;
    }
    const isMatch = built.every((w, i) => w === currentQ.targetSequence![i]);
    if (isMatch) {
      recordCorrect();
    } else {
      recordWrong();
    }
  };

  const handleNumberCheck = () => {
    if (currentQ.numericAnswer === undefined || feedback === 'correct' || numInput === '') return;
    if (Number(numInput) === currentQ.numericAnswer) {
      recordCorrect();
    } else {
      recordWrong();
    }
  };

  const handleLeftPick = (left: string) => {
    if (matchedLefts.includes(left) || feedback === 'correct') return;
    playBubble();
    setActiveLeft(left);
    setWrongRightFlash(null);
  };

  const handleRightPick = (right: string) => {
    if (!activeLeft || !currentQ.pairs || feedback === 'correct') return;
    const pair = currentQ.pairs.find((p) => p.left === activeLeft);
    if (pair && pair.right === right) {
      const nextMatched = [...matchedLefts, activeLeft];
      setMatchedLefts(nextMatched);
      setActiveLeft(null);
      setWrongRightFlash(null);
      playBubble();
      if (nextMatched.length === currentQ.pairs.length) {
        recordCorrect();
      }
    } else {
      setWrongRightFlash(right);
      playRetry();
      setCombo(0);
      setShakeTick((t) => t + 1);
      setHadWrongAttempt(true);
      setTimeout(() => setWrongRightFlash(null), 500);
    }
  };

  const handleNext = () => {
    playTap();
    const isFirstTryCorrect = !hadWrongAttempt;
    const nextResults = [...results, { id: currentQ.id, subject: currentQ.subject, isCorrect: isFirstTryCorrect }];
    setResults(nextResults);

    if (index + 1 >= session.questions.length) {
      const total = nextResults.length;
      const correct = nextResults.filter((r) => r.isCorrect).length;
      const ratio = total > 0 ? correct / total : 0;
      const starsEarned = ratio >= 0.8 ? 3 : ratio >= 0.5 ? 2 : 1;
      const sunsEarned = correct * 2 + starsEarned * 2;
      const missedQuestionIds = nextResults.filter((r) => !r.isCorrect).map((r) => ({ id: r.id, subject: r.subject }));

      const baseResult: Omit<GameSessionResult, 'newStickers' | 'unlockedNextWeek'> = {
        total,
        correct,
        starsEarned,
        sunsEarned,
        week: session.week,
        subject: session.subject,
        missedQuestionIds,
        mode: session.mode,
      };
      const { newStickers, unlockedNextWeek } = onComplete(baseResult, nextResults);
      playVictory();
      burstVictory();
      if (unlockedNextWeek) {
        window.setTimeout(() => playUnlock(), 380);
      }
      const displayName = profile.name.startsWith('Bé ') ? profile.name : `Bé ${profile.name}`;
      const victorySpeech = unlockedNextWeek
        ? `Hoan hô ${displayName}! Con được ${starsEarned} sao và mở khoá Vòng ${unlockedNextWeek} rồi! Bấm Chơi Vòng ${unlockedNextWeek} ngay nhé!`
        : `Hoan hô ${displayName}! Con hoàn thành bài học và nhận được ${starsEarned} ngôi sao lấp lánh!`;
      window.setTimeout(() => {
        narrate({
          text: victorySpeech,
          mascotId: profile.mascotId,
          lang: 'vi-VN',
        });
      }, 450);
      setSummary({ ...baseResult, newStickers, unlockedNextWeek });
    } else {
      setIndex((prev) => prev + 1);
    }
  };

  return (
    <div className="flex-1 min-h-0 max-w-[1040px] w-full mx-auto px-4 sm:px-5 py-3 sm:py-3.5 flex flex-col gap-3 lg:h-full">
      {/* Clean Kid Game HUD: Back + Big Visual Dots + Mute */}
      <div className="flex items-center justify-between gap-4 shrink-0">
        <button
          type="button"
          onClick={() => {
            playTap();
            onExit();
          }}
          aria-label="Quay lại"
          className="w-11 h-11 rounded-2xl border-2 border-[var(--theme-line)] bg-white flex items-center justify-center text-[var(--theme-ink)] hover:border-[#c9c4b8] cursor-pointer shrink-0 active:scale-95 transition-transform"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Visual Stepping Progress Dots */}
        <div className="flex items-center justify-center gap-1.5 flex-1 flex-wrap max-w-lg" aria-label={`Câu ${index + 1} trên ${session.questions.length}`}>
          {session.questions.map((q, qIdx) => {
            const done = qIdx < index || (qIdx === index && feedback === 'correct');
            const current = qIdx === index && feedback !== 'correct';
            return (
              <span
                key={`${q.id}-${qIdx}`}
                className={`rounded-full transition-all duration-200 ${
                  done
                    ? 'w-3.5 h-3.5 bg-amber-400'
                    : current
                      ? 'w-7 h-3.5'
                      : 'w-3 h-3 bg-[#e2dfd7]'
                }`}
                style={current ? { backgroundColor: 'var(--theme-accent)' } : undefined}
              />
            );
          })}
        </div>

        <AnimatePresence>
          {combo >= 2 && (
            <motion.div
              key={`combo-${combo}`}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 450, damping: 18 }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-100 border border-orange-300 text-orange-700 font-display font-bold text-sm whitespace-nowrap shrink-0"
            >
              <Flame className="w-4 h-4 fill-orange-500 text-orange-600" />
              <span>x{combo}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => {
            playTap();
            toggleAutoVoice();
          }}
          aria-pressed={narratorSnap.autoVoice}
          className={`h-11 px-3 rounded-2xl border-2 text-xs font-display font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            narratorSnap.autoVoice
              ? 'bg-[var(--theme-accent-soft)] border-[var(--theme-accent)] text-[var(--theme-accent)]'
              : 'bg-white border-[var(--theme-line)] text-[var(--theme-muted)]'
          }`}
        >
          {narratorSnap.autoVoice ? 'Tự đọc: Bật' : 'Tự đọc: Tắt'}
        </button>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={mutedState ? 'Bật âm thanh' : 'Tắt âm thanh'}
          className="w-11 h-11 rounded-2xl border-2 border-[var(--theme-line)] bg-white flex items-center justify-center text-[var(--theme-muted)] hover:text-[var(--theme-ink)] cursor-pointer shrink-0 active:scale-95 transition-transform"
        >
          {mutedState ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence mode="wait">
      <motion.div
        key={`${currentQ.id}-${index}`}
        initial={{ opacity: 0, x: 18, scale: 0.985 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: -18, scale: 0.985 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        className="flex-1 min-h-0 flex flex-col lg:overflow-hidden"
      >
      <motion.div
        key={`shake-${shakeTick}`}
        animate={shakeTick > 0 ? { x: [0, -9, 9, -6, 6, -3, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.34 }}
        className="flex-1 min-h-0 relative bg-white border border-[var(--theme-line)] rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3.5 lg:overflow-y-auto"
      >
        <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--theme-line)]">
          <div className="text-xs font-semibold flex items-center gap-2">
            <span style={{ color: subjectMeta.colorHex }}>{subjectMeta.name}</span>
            <span aria-hidden="true" className="text-[var(--theme-line)]">·</span>
            <span className="text-[var(--theme-muted)] font-normal">
              {currentQ.kind === 'choice' && 'Chọn đáp án đúng'}
              {currentQ.kind === 'word_builder' && 'Xếp thẻ theo thứ tự'}
              {currentQ.kind === 'match_pairs' && 'Nối cặp tương ứng'}
              {currentQ.kind === 'number_pad' && 'Nhập số kết quả'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {currentQ.speakText && (
              <button
                type="button"
                onClick={() =>
                  speakGuidePhrase(
                    currentQ.speakText!,
                    currentQ.speakLang ?? 'vi-VN',
                    profile.mascotId
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--theme-line)] bg-[#faf9f5] text-xs font-semibold text-[var(--theme-ink)] hover:border-[#c9c4b8] cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" style={{ color: subjectMeta.colorHex }} />
                <span>Nghe mẫu</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                playTap();
                setShowHint(true);
                narrate({
                  text: `${hintLead} ${currentQ.hint}`,
                  caption: currentQ.hint,
                  mascotId: profile.mascotId,
                  lang: 'vi-VN',
                  force: true,
                });
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--theme-line)] bg-[#faf9f5] text-xs font-semibold text-[var(--theme-ink)] hover:border-[#c9c4b8] cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
              <span>Gợi ý</span>
            </button>
          </div>
        </div>

        <VoiceGuideStrip
          mascotId={profile.mascotId}
          accessoryId={profile.equippedAccessoryId}
          text={currentQ.prompt}
          variant="compact"
        />

        <div className="space-y-1 text-center sm:text-left">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--theme-ink)] leading-snug text-balance">
            {currentQ.prompt}
          </h2>
          {currentQ.subtext && <p className="text-sm sm:text-base text-[var(--theme-muted)]">{currentQ.subtext}</p>}
        </div>

        {/* Visual dot helper for Grade 1/early Math (compact inline strip) */}
        {currentQ.visualCount && currentQ.kind !== 'number_pad' && (
          <div className="bg-[#faf9f5] border border-[var(--theme-line)] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-center gap-3">
            <div className="flex flex-wrap gap-1.5 max-w-[200px] justify-center">
              {Array.from({ length: currentQ.visualCount.a }).map((_, idx) => (
                <span
                  key={`a-${idx}`}
                  className={`w-5 h-5 rounded-full inline-block ${
                    currentQ.visualCount!.operator === '-' && idx >= currentQ.visualCount!.a - (currentQ.visualCount!.b ?? 0)
                      ? 'bg-[#e6e3db] border border-dashed border-[#9a9488] opacity-55'
                      : 'bg-sky-600'
                  }`}
                />
              ))}
            </div>
            {currentQ.visualCount.operator === '+' && currentQ.visualCount.b && (
              <>
                <span className="font-display text-xl font-bold text-[var(--theme-muted)]">+</span>
                <div className="flex flex-wrap gap-1.5 max-w-[200px] justify-center">
                  {Array.from({ length: currentQ.visualCount.b }).map((_, idx) => (
                    <span key={`b-${idx}`} className="w-5 h-5 rounded-full inline-block bg-amber-500" />
                  ))}
                </div>
              </>
            )}
            <span className="text-xs text-[var(--theme-muted)] ml-1">
              {currentQ.visualCount.label}
            </span>
          </div>
        )}

        {/* ===== MECHANIC 1: CHOICE ===== */}
        {currentQ.kind === 'choice' && currentQ.options && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {currentQ.options.map((opt) => {
              const isPicked = selectedChoice === opt;
              const isRight = feedback === 'correct' && opt === currentQ.answer;
              const isWrong = feedback === 'wrong' && isPicked && opt !== currentQ.answer;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChoice(opt)}
                  disabled={feedback === 'correct'}
                  className={`min-h-[76px] px-6 py-4 rounded-3xl border-2 text-left font-display font-bold text-xl sm:text-2xl transition-all cursor-pointer active:scale-[0.98] flex items-center justify-between gap-3 ${
                    isRight
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-950'
                      : isWrong
                        ? 'bg-rose-50 border-rose-500 text-rose-950'
                        : 'bg-[#faf9f5] border-[var(--theme-line)] hover:border-[var(--theme-accent)] hover:bg-[var(--theme-accent-soft)] text-[var(--theme-ink)]'
                  }`}
                >
                  <span>{opt}</span>
                  {isRight && <Check className="w-6 h-6 text-emerald-700 shrink-0" />}
                  {isWrong && <X className="w-6 h-6 text-rose-600 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}

        {/* ===== MECHANIC 2: WORD BUILDER ===== */}
        {currentQ.kind === 'word_builder' && currentQ.tiles && (
          <div className="space-y-5">
            <div className="min-h-[72px] p-4 rounded-2xl border-2 border-dashed border-[#d4cfc4] bg-[#faf9f5] flex flex-wrap items-center gap-2.5">
              {pickedTiles.length === 0 ? (
                <span className="text-sm text-[var(--theme-muted)]">
                  Bấm các thẻ chữ bên dưới theo đúng thứ tự...
                </span>
              ) : (
                pickedTiles.map((tileIdx) => (
                  <button
                    key={`picked-${tileIdx}`}
                    type="button"
                    disabled={feedback === 'correct'}
                    onClick={() => {
                      playTap();
                      setPickedTiles((prev) => prev.filter((i) => i !== tileIdx));
                      if (feedback === 'wrong') setFeedback('idle');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-white border-2 border-[var(--theme-accent)] text-[var(--theme-ink)] font-display font-bold text-lg cursor-pointer shadow-xs"
                  >
                    {currentQ.tiles![tileIdx]}
                  </button>
                ))
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {currentQ.tiles.map((tile, idx) => {
                const used = pickedTiles.includes(idx);
                return (
                  <button
                    key={`tile-${idx}`}
                    type="button"
                    disabled={used || feedback === 'correct'}
                    onClick={() => {
                      playBubble();
                      setPickedTiles((prev) => [...prev, idx]);
                      if (feedback === 'wrong') setFeedback('idle');
                    }}
                    className={`px-5 py-3 rounded-2xl border-2 font-display font-bold text-lg transition-all ${
                      used
                        ? 'opacity-30 border-[var(--theme-line)] bg-[#f3f1ec] cursor-default'
                        : 'bg-white border-[var(--theme-line)] hover:border-[var(--theme-accent)] text-[var(--theme-ink)] cursor-pointer shadow-xs active:scale-95'
                    }`}
                  >
                    {tile}
                  </button>
                );
              })}
            </div>

            {feedback !== 'correct' && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleWordCheck}
                  className="px-6 py-3 rounded-2xl text-white font-semibold text-sm cursor-pointer"
                  style={{ backgroundColor: 'var(--theme-accent)' }}
                >
                  Kiểm tra câu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTap();
                    setPickedTiles([]);
                    setFeedback('idle');
                  }}
                  className="px-4 py-3 rounded-2xl border border-[var(--theme-line)] text-sm font-medium text-[var(--theme-muted)] hover:text-[var(--theme-ink)] cursor-pointer"
                >
                  Xếp lại
                </button>
              </div>
            )}
          </div>
        )}

        {/* ===== MECHANIC 3: MATCH PAIRS ===== */}
        {currentQ.kind === 'match_pairs' && currentQ.pairs && (
          <div className="grid grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-2.5">
              {currentQ.pairs.map((p) => {
                const done = matchedLefts.includes(p.left);
                const active = activeLeft === p.left;
                return (
                  <button
                    key={p.left}
                    type="button"
                    disabled={done}
                    onClick={() => handleLeftPick(p.left)}
                    className={`w-full min-h-[54px] px-4 py-3 rounded-2xl border-2 font-semibold text-sm sm:text-base transition-all text-left flex items-center justify-between ${
                      done
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 opacity-85 cursor-default'
                        : active
                          ? 'bg-[var(--theme-accent-soft)] border-[var(--theme-accent)] text-[var(--theme-ink)] cursor-pointer'
                          : 'bg-white border-[var(--theme-line)] hover:border-[#c9c4b8] text-[var(--theme-ink)] cursor-pointer'
                    }`}
                  >
                    <span>{p.left}</span>
                    {done && <Check className="w-4 h-4 text-emerald-700 shrink-0" />}
                  </button>
                );
              })}
            </div>
            <div className="space-y-2.5">
              {shuffledRights.map((right) => {
                const owner = currentQ.pairs!.find((p) => p.right === right);
                const done = owner ? matchedLefts.includes(owner.left) : false;
                const flash = wrongRightFlash === right;
                return (
                  <button
                    key={right}
                    type="button"
                    disabled={done || !activeLeft}
                    onClick={() => handleRightPick(right)}
                    className={`w-full min-h-[54px] px-4 py-3 rounded-2xl border-2 font-semibold text-sm sm:text-base transition-all text-left flex items-center justify-between ${
                      done
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 opacity-85 cursor-default'
                        : flash
                          ? 'bg-rose-50 border-rose-500 text-rose-900'
                          : activeLeft
                            ? 'bg-white border-[var(--theme-line)] hover:border-[var(--theme-accent)] text-[var(--theme-ink)] cursor-pointer'
                            : 'bg-[#faf9f5] border-[var(--theme-line)] text-[var(--theme-muted)] cursor-default'
                    }`}
                  >
                    <span>{right}</span>
                    {done && <Check className="w-4 h-4 text-emerald-700 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ===== MECHANIC 4: NUMBER PAD (2-col tablet friendly) ===== */}
        {currentQ.kind === 'number_pad' && (
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-6 space-y-3">
              <div className="h-16 sm:h-20 rounded-2xl border-2 border-[var(--theme-accent)] bg-[#faf9f5] flex items-center justify-center font-display text-4xl sm:text-5xl font-bold text-[var(--theme-ink)] tabular-nums">
                {numInput || '?'}
              </div>

              {currentQ.visualCount && (
                <div className="bg-[#faf9f5] border border-[var(--theme-line)] rounded-2xl p-3 flex flex-wrap items-center justify-center gap-3">
                  <div className="flex flex-wrap gap-1.5 max-w-[160px] justify-center">
                    {Array.from({ length: currentQ.visualCount.a }).map((_, idx) => (
                      <span
                        key={`np-a-${idx}`}
                        className={`w-5 h-5 rounded-full inline-block ${
                          currentQ.visualCount!.operator === '-' && idx >= currentQ.visualCount!.a - (currentQ.visualCount!.b ?? 0)
                            ? 'bg-[#e6e3db] border border-dashed border-[#9a9488] opacity-55'
                            : 'bg-sky-600'
                        }`}
                      />
                    ))}
                  </div>
                  {currentQ.visualCount.operator === '+' && currentQ.visualCount.b && (
                    <>
                      <span className="font-display text-xl font-bold text-[var(--theme-muted)]">+</span>
                      <div className="flex flex-wrap gap-1.5 max-w-[160px] justify-center">
                        {Array.from({ length: currentQ.visualCount.b }).map((_, idx) => (
                          <span key={`np-b-${idx}`} className="w-5 h-5 rounded-full inline-block bg-amber-500" />
                        ))}
                      </div>
                    </>
                  )}
                  <span className="w-full text-center text-[11px] text-[var(--theme-muted)]">
                    {currentQ.visualCount.label}
                  </span>
                </div>
              )}

              {feedback !== 'correct' && (
                <button
                  type="button"
                  onClick={handleNumberCheck}
                  disabled={!numInput}
                  className="w-full py-3 rounded-2xl text-white font-semibold text-base disabled:opacity-45 cursor-pointer"
                  style={{ backgroundColor: 'var(--theme-accent)' }}
                >
                  Kiểm tra kết quả
                </button>
              )}
            </div>

            {feedback !== 'correct' && (
              <div className="sm:col-span-6 grid grid-cols-3 gap-2">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => {
                      playTap();
                      setNumInput((prev) => (prev.length < 4 ? prev + digit : prev));
                      if (feedback === 'wrong') setFeedback('idle');
                    }}
                    className={`h-12 sm:h-14 rounded-2xl border border-[var(--theme-line)] bg-white hover:bg-[#faf9f5] font-display text-2xl font-bold text-[var(--theme-ink)] cursor-pointer active:scale-95 transition-transform ${
                      digit === '0' ? 'col-span-2' : ''
                    }`}
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  aria-label="Xoá số cuối"
                  onClick={() => {
                    playTap();
                    setNumInput((prev) => prev.slice(0, -1));
                  }}
                  className="h-12 sm:h-14 rounded-2xl border border-[var(--theme-line)] bg-[#faf9f5] flex items-center justify-center text-[var(--theme-muted)] hover:text-[var(--theme-ink)] cursor-pointer"
                >
                  <Delete className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        )}
        </div>

        {/* Hint Box with Mascot */}
        {showHint && feedback !== 'correct' && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3.5 animate-gentle-pop">
            <MascotBadge mascotId={profile.mascotId} size="sm" />
            <div className="text-sm leading-relaxed text-amber-950">
              <p className="font-semibold">{hintLead}</p>
              <p className="mt-0.5">{currentQ.hint}</p>
            </div>
          </div>
        )}

      </motion.div>
      </motion.div>
      </AnimatePresence>

      {/* Interactive Praise Popup */}
      <PraisePopup
        open={feedback === 'correct'}
        mascotId={profile.mascotId}
        accessoryId={profile.equippedAccessoryId}
        cheerLine={cheerLine}
        explanation={currentQ.explanation}
        combo={combo}
        firstTry={!hadWrongAttempt}
        isLastQuestion={index + 1 >= session.questions.length}
        questionNumber={index + 1}
        totalQuestions={session.questions.length}
        onNext={handleNext}
      />
    </div>
  );
}
