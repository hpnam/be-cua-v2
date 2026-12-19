let audioCtx: AudioContext | null = null;
let muted = false;
const muteListeners = new Set<(val: boolean) => void>();

export function onMuteChange(listener: (val: boolean) => void): () => void {
  muteListeners.add(listener);
  return () => {
    muteListeners.delete(listener);
  };
}

export function setMuted(val: boolean) {
  muted = val;
  muteListeners.forEach((fn) => fn(val));
}

export function isMuted(): boolean {
  return muted;
}

function getContext(): AudioContext | null {
  if (muted || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  gain = 0.08,
  slideToFreq?: number
) {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideToFreq) {
    osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
  }
  g.gain.setValueAtTime(0.001, now);
  g.gain.exponentialRampToValueAtTime(gain, now + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

/** Crisp wooden marimba tap */
export function playTap() {
  playTone(540, 0, 0.065, 'triangle', 0.055, 620);
}

/** Playful ocean bubble pop for selecting tiles & stepping stones */
export function playBubble() {
  playTone(340, 0, 0.085, 'sine', 0.065, 680);
}

/** Rising xylophone combo chime — pitches up with streak! */
export function playCorrect(combo = 1) {
  const step = Math.min(combo - 1, 5);
  const mult = Math.pow(1.06, step);
  playTone(523.25 * mult, 0, 0.14, 'triangle', 0.09);
  playTone(659.25 * mult, 0.06, 0.16, 'triangle', 0.09);
  playTone(783.99 * mult, 0.12, 0.24, 'triangle', 0.1);
  if (combo >= 3) {
    playTone(1046.5 * mult, 0.19, 0.3, 'sine', 0.08);
  }
}

/** Friendly gentle boop wobble on retry */
export function playRetry() {
  playTone(280, 0, 0.11, 'sine', 0.06, 220);
  playTone(220, 0.09, 0.13, 'sine', 0.05, 180);
}

/** Soft wood knock when tapping a locked level */
export function playLocked() {
  playTone(190, 0, 0.07, 'square', 0.03, 140);
  playTone(160, 0.08, 0.08, 'square', 0.025, 120);
}

/** Shimmering harp glissando when a NEW level unlocks! */
export function playUnlock() {
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
  notes.forEach((n, i) => {
    playTone(n, i * 0.065, 0.28, 'triangle', 0.08);
  });
}

/** Cheerful victory fanfare melody */
export function playVictory() {
  playTone(523.25, 0, 0.16, 'triangle', 0.09);
  playTone(659.25, 0.1, 0.16, 'triangle', 0.09);
  playTone(783.99, 0.2, 0.16, 'triangle', 0.09);
  playTone(1046.5, 0.32, 0.42, 'triangle', 0.11);
  playTone(1318.5, 0.44, 0.42, 'sine', 0.08);
}

export function speakPhrase(text: string, lang: 'vi-VN' | 'en-US' = 'vi-VN') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = lang === 'en-US' ? 0.88 : 0.92;
    utter.pitch = 1.05;
    window.speechSynthesis.speak(utter);
  } catch {
    // Gracefully ignore speech synthesis errors on unsupported browsers
  }
}
