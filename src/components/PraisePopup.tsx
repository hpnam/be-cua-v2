import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Flame, Sparkles, Star, Trophy, Volume2 } from 'lucide-react';
import { MASCOTS } from '../data/assets';
import { MascotId } from '../types/game';
import { narrate } from '../utils/narrator';
import { MascotBadge } from './MascotBadge';
import { useNarratorState } from './VoiceGuideBar';

interface PraisePopupProps {
  open: boolean;
  mascotId: MascotId;
  accessoryId: string | null;
  cheerLine: string;
  explanation: string;
  combo: number;
  firstTry: boolean;
  isLastQuestion: boolean;
  questionNumber: number;
  totalQuestions: number;
  onNext: () => void;
}

export function PraisePopup({
  open,
  mascotId,
  accessoryId,
  cheerLine,
  explanation,
  combo,
  firstTry,
  isLastQuestion,
  questionNumber,
  totalQuestions,
  onNext,
}: PraisePopupProps) {
  const mascot = MASCOTS[mascotId];
  const narratorSnap = useNarratorState();
  const isStreak = firstTry && combo >= 3;

  // Allow Enter / Space to quickly advance when popup is visible
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onNext]);

  const handleReplayCheer = () => {
    const speakLine = isStreak
      ? `${cheerLine} Đúng liên tiếp ${combo} câu luôn!`
      : cheerLine;
    void narrate({
      text: speakLine,
      mascotId,
      lang: 'vi-VN',
      force: true,
    });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="praise-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 bg-slate-900/35 backdrop-blur-[3px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Lời khen"
        >
          <motion.div
            key="praise-card"
            initial={{ opacity: 0, scale: 0.76, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 21 }}
            className={`relative w-full max-w-md max-h-[90dvh] overflow-y-auto bg-white rounded-[32px] p-6 sm:p-7 text-center shadow-2xl border-[3px] space-y-4 ${
              isStreak ? 'border-amber-400' : 'border-emerald-400'
            }`}
          >
            {/* Soft celebratory glow behind mascot */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-56 h-56 rounded-full blur-2xl opacity-55 ${
                isStreak ? 'bg-amber-200' : 'bg-emerald-200'
              }`}
            />

            {/* Top status badge */}
            <div className="relative flex items-center justify-center gap-2">
              <motion.span
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.08 }}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-display font-bold text-sm shadow-xs ${
                  isStreak
                    ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-amber-950'
                    : firstTry
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-sky-100 text-sky-800 border border-sky-200'
                }`}
              >
                {isStreak ? (
                  <>
                    <Flame className="w-4 h-4 fill-orange-600 text-orange-700" />
                    <span>Liên tiếp x{combo}!</span>
                  </>
                ) : firstTry ? (
                  <>
                    <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                    <span>Đúng ngay lần đầu!</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-sky-600" />
                    <span>Kiên trì tuyệt vời!</span>
                  </>
                )}
              </motion.span>
            </div>

            {/* Mascot centerpiece with floating stars */}
            <div className="relative flex items-center justify-center py-1">
              <motion.span
                aria-hidden="true"
                initial={{ scale: 0, rotate: -25 }}
                animate={{ scale: [0, 1.2, 1], y: [0, -5, 0], rotate: [-12, 8, -12] }}
                transition={{
                  scale: { duration: 0.4, delay: 0.12 },
                  y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
                  rotate: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
                }}
                className="absolute left-8 sm:left-14 top-2 text-amber-400"
              >
                <Star className="w-7 h-7 fill-amber-300 text-amber-500 drop-shadow-xs" />
              </motion.span>

              <motion.span
                aria-hidden="true"
                initial={{ scale: 0, rotate: 20 }}
                animate={{ scale: [0, 1.15, 1], y: [0, -6, 0], rotate: [10, -10, 10] }}
                transition={{
                  scale: { duration: 0.4, delay: 0.18 },
                  y: { duration: 2.5, repeat: Infinity, ease: 'easeInOut' },
                  rotate: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
                }}
                className="absolute right-8 sm:right-14 top-3 text-emerald-400"
              >
                <Sparkles className="w-7 h-7 text-amber-500" />
              </motion.span>

              <motion.button
                type="button"
                onClick={handleReplayCheer}
                whileTap={{ scale: 0.92 }}
                aria-label={`Nghe ${mascot.name} khen`}
                animate={
                  narratorSnap.isSpeaking
                    ? { y: [0, -8, 0], rotate: [0, -4, 4, 0] }
                    : { y: [0, -4, 0] }
                }
                transition={
                  narratorSnap.isSpeaking
                    ? { duration: 0.6, repeat: Infinity }
                    : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
                }
                className="relative cursor-pointer"
              >
                <MascotBadge
                  mascotId={mascotId}
                  accessoryId={accessoryId}
                  size="lg"
                />
                {narratorSnap.hasCurrentAudio && (
                  <span
                    className={`absolute -bottom-1 -right-1 w-8 h-8 rounded-full text-white flex items-center justify-center border-2 border-white shadow-sm ${
                      isStreak ? 'bg-amber-500' : 'bg-emerald-600'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </span>
                )}
              </motion.button>
            </div>

            {/* Praise headline */}
            <div className="relative space-y-1.5">
              <h2
                className={`font-display text-2xl sm:text-3xl font-extrabold leading-tight text-balance ${
                  isStreak ? 'text-amber-700' : 'text-emerald-700'
                }`}
              >
                {cheerLine}
              </h2>
              <p className="text-xs font-medium text-[var(--theme-muted)] tabular-nums">
                Câu {questionNumber}/{totalQuestions}
              </p>
            </div>

            {/* Short lesson explanation card */}
            <div
              className={`relative rounded-2xl px-4 py-3 text-sm sm:text-base font-medium leading-relaxed border ${
                isStreak
                  ? 'bg-amber-50 border-amber-200 text-amber-950'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-950'
              }`}
            >
              {explanation}
            </div>

            {/* Primary CTA Button */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={onNext}
              autoFocus
              className={`relative w-full min-h-[56px] px-6 py-3.5 rounded-2xl text-white font-display font-bold text-xl flex items-center justify-center gap-2.5 shadow-md cursor-pointer transition-colors ${
                isLastQuestion
                  ? 'bg-amber-500 hover:bg-amber-600'
                  : isStreak
                    ? 'bg-orange-500 hover:bg-orange-600'
                    : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {isLastQuestion ? (
                <>
                  <Trophy className="w-5 h-5" />
                  <span>Xem kết quả</span>
                </>
              ) : (
                <>
                  <span>Câu tiếp theo</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
