import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Volume2 } from 'lucide-react';
import { MASCOTS } from '../data/assets';
import { MascotId } from '../types/game';
import {
  getNarratorSnapshot,
  hasAudioForText,
  narrate,
  NarratorSnapshot,
  subscribeNarrator,
} from '../utils/narrator';
import { MascotBadge } from './MascotBadge';

export function useNarratorState(): NarratorSnapshot {
  const [snap, setSnap] = useState<NarratorSnapshot>(() => getNarratorSnapshot());
  useEffect(() => subscribeNarrator(setSnap), []);
  return snap;
}

function SoundBars({ active }: { active: boolean }) {
  return (
    <span className="inline-flex items-center gap-[3px] h-4 shrink-0" aria-hidden="true">
      {[0, 1, 2].map((bar) => (
        <motion.span
          key={bar}
          className="w-[3px] rounded-full bg-current"
          animate={
            active
              ? {
                  height: ['5px', bar === 1 ? '16px' : '12px', '6px'],
                }
              : { height: '5px' }
          }
          transition={
            active
              ? {
                  duration: 0.52,
                  repeat: Infinity,
                  repeatType: 'reverse',
                  delay: bar * 0.12,
                  ease: 'easeInOut',
                }
              : { duration: 0.15 }
          }
        />
      ))}
    </span>
  );
}

interface VoiceGuideStripProps {
  mascotId: MascotId;
  accessoryId?: string | null;
  text: string;
  lang?: 'vi-VN' | 'en-US';
  variant?: 'buddy' | 'compact';
  className?: string;
}

export function VoiceGuideStrip({
  mascotId,
  accessoryId,
  text,
  lang = 'vi-VN',
  variant = 'compact',
  className = '',
}: VoiceGuideStripProps) {
  const snap = useNarratorState();
  const mascot = MASCOTS[mascotId];
  const activeText = snap.currentText || text;
  const replayKey = snap.lastSpokenText || activeText;
  const speaking = snap.isSpeaking;
  const loading = snap.isLoading;
  const audioAvailable =
    snap.hasCurrentAudio || hasAudioForText(replayKey) || hasAudioForText(activeText);

  const handlePlay = () => {
    if (!audioAvailable) return;
    void narrate({
      text: replayKey,
      caption: activeText,
      mascotId,
      lang: snap.currentText ? snap.lastLang : lang,
      force: true,
    });
  };

  if (variant === 'buddy') {
    return (
      <div
        className={`w-full rounded-2xl border-2 px-3.5 py-2.5 text-left transition-colors ${
          speaking
            ? 'bg-[var(--theme-accent-soft)] border-[var(--theme-accent)]'
            : 'bg-[#faf9f5] border-[var(--theme-line)]'
        } ${className}`}
      >
        <div className="flex items-start justify-between gap-2.5">
          <p className="text-xs sm:text-[13px] font-medium text-[var(--theme-ink)] leading-snug flex-1">
            {activeText}
          </p>
          {audioAvailable && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={handlePlay}
              aria-label={`Nghe ${mascot.name} nói`}
              className="w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 cursor-pointer shadow-xs"
              style={{ backgroundColor: 'var(--theme-accent)' }}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : speaking ? (
                <SoundBars active />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </motion.button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex items-center gap-3 rounded-2xl border-2 px-3 py-2 transition-colors ${
        speaking
          ? 'bg-[var(--theme-accent-soft)] border-[var(--theme-accent)]'
          : 'bg-[#faf9f5] border-[var(--theme-line)]'
      } ${className}`}
    >
      <motion.div
        animate={speaking ? { y: [0, -3, 0], rotate: [0, -4, 4, 0] } : { y: 0, rotate: 0 }}
        transition={speaking ? { duration: 0.7, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
        className="shrink-0"
      >
        <MascotBadge mascotId={mascotId} accessoryId={accessoryId} size="sm" />
      </motion.div>

      <div className="min-w-0 flex-1">
        <p className="text-xs sm:text-sm font-medium text-[var(--theme-ink)] leading-snug">
          {activeText}
        </p>
      </div>

      {audioAvailable && (
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={handlePlay}
          aria-label={`Nghe ${mascot.name} đọc lại`}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-white font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer"
          style={{ backgroundColor: 'var(--theme-accent)' }}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : speaking ? (
            <SoundBars active />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
          <span>{speaking ? 'Đang nói' : 'Nghe'}</span>
        </motion.button>
      )}
    </div>
  );
}
