import { isMuted } from './audio';

/**
 * Rich multi-track procedural Web Audio study soundtrack for "Vịnh Bé Cua".
 * Features 3 distinct calm Grade 1 moods (16-bar A+B arrangements with multi-layer
 * instruments: kalimba, Rhodes electric piano, celesta, harp arpeggio, warm bass,
 * lush pads, ultra-soft shaker/wood taps, and a warm room echo bus), plus automatic
 * track rotation and smooth voice ducking when the mascot speaks.
 */

export type BgmTrackId = 'morning' | 'reading' | 'garden';

export interface BgmTrackMeta {
  id: BgmTrackId;
  name: string;
  shortName: string;
  subtitle: string;
}

export const BGM_TRACKS: BgmTrackMeta[] = [
  {
    id: 'morning',
    name: 'Nắng Sớm Vịnh Xanh',
    shortName: 'Nắng Sớm',
    subtitle: 'Kalimba tươi vui · Đô trưởng',
  },
  {
    id: 'reading',
    name: 'Sóng Nhẹ Đọc Bài',
    shortName: 'Đọc Bài',
    subtitle: 'Piano ấm êm · Fa trưởng 7',
  },
  {
    id: 'garden',
    name: 'Khu Vườn Sao Đêm',
    shortName: 'Sao Đêm',
    subtitle: 'Hộp nhạc lấp lánh · Sol trưởng',
  },
];

export interface BgmSnapshot {
  enabled: boolean;
  playing: boolean;
  trackId: BgmTrackId;
  autoRotate: boolean;
}

const BGM_KEY = 'vinh_be_cua_bgm_v1';
const BGM_TRACK_KEY = 'vinh_be_cua_bgm_track_v1';
const BGM_AUTO_KEY = 'vinh_be_cua_bgm_auto_v1';
const BASE_VOLUME = 0.09;
const DUCKED_VOLUME = 0.022;

function loadBgmPreference(): boolean {
  try {
    return localStorage.getItem(BGM_KEY) !== '0';
  } catch {
    return true;
  }
}

function loadTrackPreference(): BgmTrackId {
  try {
    const raw = localStorage.getItem(BGM_TRACK_KEY);
    if (raw === 'morning' || raw === 'reading' || raw === 'garden') return raw;
  } catch {
    // ignore
  }
  return 'morning';
}

function loadAutoRotate(): boolean {
  try {
    return localStorage.getItem(BGM_AUTO_KEY) !== '0';
  } catch {
    return true;
  }
}

let enabled = loadBgmPreference();
let currentTrackId: BgmTrackId = loadTrackPreference();
let autoRotate = loadAutoRotate();
let isPlaying = false;
let isDucked = false;
let unlockedByGesture = false;
let gestureHooked = false;

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let filterNode: BiquadFilterNode | null = null;
let echoInput: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let stepTimer: number | null = null;
let stepIndex = 0;
let loopsCompleted = 0;

type BgmListener = (playing: boolean, bgmEnabled: boolean, snap: BgmSnapshot) => void;
const listeners = new Set<BgmListener>();

export function getBgmSnapshot(): BgmSnapshot {
  return {
    enabled,
    playing: isPlaying,
    trackId: currentTrackId,
    autoRotate,
  };
}

function emit() {
  const snap = getBgmSnapshot();
  listeners.forEach((fn) => fn(isPlaying, enabled, snap));
}

export function subscribeBgm(listener: BgmListener): () => void {
  listeners.add(listener);
  listener(isPlaying, enabled, getBgmSnapshot());
  return () => {
    listeners.delete(listener);
  };
}

export function isBgmEnabled(): boolean {
  return enabled;
}

export function isBgmPlaying(): boolean {
  return isPlaying;
}

// Frequencies (Hz) across octaves 2–6
const N = {
  C2: 65.41, D2: 73.42, E2: 82.41, F2: 87.31, G2: 98.0, A2: 110.0, Bb2: 116.54, B2: 123.47,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5, D6: 1174.66,
} as const;

type LeadVoice = 'kalimba' | 'rhodes' | 'celesta';

interface TrackData {
  id: BgmTrackId;
  stepMs: number;
  filterHz: number;
  leadVoice: LeadVoice;
  echoWet: number;
  /** 16 chords, each lasting 8 steps (total 128 steps per full A+B playthrough) */
  chords: number[][];
  /** Optional bass root per chord (16 entries) */
  bass: number[];
  /** Melody A (64 steps) and B (64 steps) concatenated -> 128 steps */
  melody: Array<number | 0>;
  /** Light counter-arp pattern cycled per 8-step chord (offsets into chord or direct flags) */
  arpPattern: number[];
  /** Subtle percussion pattern per 8-step bar: 's' = soft shaker, 't' = gentle wood tap, '' = rest */
  percPattern: Array<'s' | 't' | ''>;
}

const TRACK_DATA: Record<BgmTrackId, TrackData> = {
  // 1) Nắng Sớm Vịnh Xanh — C major, lively-calm 82 BPM kalimba + harp + light shaker
  morning: {
    id: 'morning',
    stepMs: 365,
    filterHz: 1950,
    leadVoice: 'kalimba',
    echoWet: 0.24,
    chords: [
      // Section A
      [N.C4, N.E4, N.G4], [N.A3, N.C4, N.E4], [N.F3, N.A3, N.C4], [N.G3, N.B3, N.D4],
      [N.E3, N.G3, N.C4], [N.A3, N.C4, N.E4], [N.D3, N.F3, N.A3], [N.G3, N.B3, N.D4],
      // Section B (brighter lift)
      [N.F3, N.A3, N.C4, N.E4], [N.G3, N.B3, N.D4], [N.E3, N.G3, N.B3], [N.A3, N.C4, N.E4],
      [N.D3, N.F3, N.A3], [N.G3, N.B3, N.D4], [N.F3, N.A3, N.C4], [N.G3, N.B3, N.D4],
    ],
    bass: [
      N.C3, N.A2, N.F2, N.G2,
      N.E2, N.A2, N.D3, N.G2,
      N.F2, N.G2, N.E2, N.A2,
      N.D3, N.G2, N.F2, N.G2,
    ],
    melody: [
      // A1-A4
      N.E5, 0, N.G5, 0, N.E5, N.D5, N.C5, 0,
      N.A4, 0, N.C5, 0, N.E5, 0, N.D5, 0,
      N.C5, 0, N.A4, 0, N.C5, N.D5, N.E5, 0,
      N.D5, 0, 0, 0, N.G4, 0, N.B4, 0,
      // A5-A8
      N.C5, 0, N.E5, 0, N.G5, 0, N.A5, 0,
      N.G5, 0, N.E5, 0, N.C5, 0, 0, 0,
      N.D5, 0, N.F5, 0, N.E5, 0, N.D5, 0,
      N.B4, 0, N.D5, 0, N.G4, 0, 0, 0,
      // B1-B4
      N.A5, 0, N.G5, 0, N.E5, 0, N.C5, 0,
      N.B4, 0, N.D5, 0, N.G5, 0, N.D5, 0,
      N.E5, 0, N.G5, 0, N.B5, 0, N.G5, 0,
      N.A5, 0, N.E5, 0, N.C5, 0, 0, 0,
      // B5-B8
      N.F5, 0, N.E5, 0, N.D5, 0, N.A4, 0,
      N.G4, 0, N.B4, 0, N.D5, 0, N.G5, 0,
      N.A5, 0, N.F5, 0, N.E5, 0, N.C5, 0,
      N.D5, 0, N.B4, 0, N.G4, 0, 0, 0,
    ],
    arpPattern: [-1, 0, 1, 2, -1, 2, 1, 0],
    percPattern: ['', '', 's', '', 't', '', 's', ''],
  },

  // 2) Sóng Nhẹ Đọc Bài — F major 7 lofi-cozy Rhodes electric piano at ~76 BPM
  reading: {
    id: 'reading',
    stepMs: 395,
    filterHz: 1500,
    leadVoice: 'rhodes',
    echoWet: 0.28,
    chords: [
      // Section A: Fmaj7 - Dm7 - Bbmaj7 - C9
      [N.F3, N.A3, N.C4, N.E4], [N.D3, N.F3, N.A3, N.C4], [N.Bb3, N.D4, N.F4, N.A4], [N.C4, N.E4, N.G4, N.Bb4],
      [N.A3, N.C4, N.E4, N.G4], [N.D3, N.F3, N.A3, N.C4], [N.G3, N.Bb3, N.D4, N.F4], [N.C4, N.E4, N.G4, N.A4],
      // Section B: softer turnaround
      [N.Bb3, N.D4, N.F4, N.A4], [N.C4, N.E4, N.G4, N.Bb4], [N.A3, N.C4, N.E4, N.G4], [N.D3, N.F3, N.A3, N.C4],
      [N.G3, N.Bb3, N.D4, N.F4], [N.A3, N.C4, N.E4, N.G4], [N.Bb3, N.D4, N.F4, N.A4], [N.C4, N.E4, N.G4, N.Bb4],
    ],
    bass: [
      N.F2, N.D2, N.Bb2, N.C3,
      N.A2, N.D2, N.G2, N.C3,
      N.Bb2, N.C3, N.A2, N.D2,
      N.G2, N.A2, N.Bb2, N.C3,
    ],
    melody: [
      // A1-A4
      N.A4, 0, 0, N.C5, N.E5, 0, N.D5, 0,
      N.C5, 0, 0, N.A4, N.F4, 0, 0, 0,
      N.D5, 0, N.F5, 0, N.E5, 0, N.D5, 0,
      N.C5, 0, 0, 0, N.Bb4, 0, N.A4, 0,
      // A5-A8
      N.G4, 0, N.C5, 0, N.E5, 0, N.C5, 0,
      N.D5, 0, 0, N.A4, N.F4, 0, 0, 0,
      N.Bb4, 0, N.D5, 0, N.F5, 0, N.D5, 0,
      N.E5, 0, N.C5, 0, N.A4, 0, 0, 0,
      // B1-B4
      N.F5, 0, 0, N.D5, N.A4, 0, N.C5, 0,
      N.E5, 0, N.D5, 0, N.C5, 0, 0, 0,
      N.E5, 0, N.G5, 0, N.E5, 0, N.C5, 0,
      N.D5, 0, N.A4, 0, N.F4, 0, 0, 0,
      // B5-B8
      N.Bb4, 0, N.D5, 0, N.G5, 0, N.F5, 0,
      N.E5, 0, N.C5, 0, N.A4, 0, 0, 0,
      N.D5, 0, N.F5, 0, N.A5, 0, N.F5, 0,
      N.E5, 0, N.D5, 0, N.C5, 0, 0, 0,
    ],
    arpPattern: [-1, 0, -1, 2, -1, 1, -1, 3],
    percPattern: ['t', '', 's', '', '', 's', 't', ''],
  },

  // 3) Khu Vườn Sao Đêm — G major dreamy celesta music-box at ~72 BPM
  garden: {
    id: 'garden',
    stepMs: 415,
    filterHz: 2200,
    leadVoice: 'celesta',
    echoWet: 0.36,
    chords: [
      // Section A: G - Em - C - D
      [N.G3, N.B3, N.D4], [N.E3, N.G3, N.B3], [N.C4, N.E4, N.G4], [N.D4, N.Fs4, N.A4],
      [N.G3, N.B3, N.D4], [N.B3, N.D4, N.Fs4], [N.C4, N.E4, N.G4], [N.D4, N.Fs4, N.A4],
      // Section B: Em - C - G - D
      [N.E3, N.G3, N.B3], [N.C4, N.E4, N.G4], [N.G3, N.B3, N.D4], [N.D4, N.Fs4, N.A4],
      [N.C4, N.E4, N.G4], [N.B3, N.D4, N.Fs4], [N.A3, N.C4, N.E4], [N.D4, N.Fs4, N.A4],
    ],
    bass: [
      N.G2, N.E2, N.C3, N.D3,
      N.G2, N.B2, N.C3, N.D3,
      N.E2, N.C3, N.G2, N.D3,
      N.C3, N.B2, N.A2, N.D3,
    ],
    melody: [
      // A1-A4
      N.B5, 0, N.G5, 0, N.D5, 0, N.G5, 0,
      N.E5, 0, N.G5, 0, N.B5, 0, 0, 0,
      N.C6, 0, N.G5, 0, N.E5, 0, N.G5, 0,
      N.Fs5, 0, N.A5, 0, N.D5, 0, 0, 0,
      // A5-A8
      N.G5, 0, N.B5, 0, N.D6, 0, N.B5, 0,
      N.A5, 0, N.Fs5, 0, N.D5, 0, 0, 0,
      N.E5, 0, N.G5, 0, N.C6, 0, N.G5, 0,
      N.A5, 0, N.Fs5, 0, N.D5, 0, 0, 0,
      // B1-B4
      N.G5, 0, N.E5, 0, N.B4, 0, N.E5, 0,
      N.G5, 0, N.C6, 0, N.B5, 0, N.G5, 0,
      N.D5, 0, N.G5, 0, N.B5, 0, N.G5, 0,
      N.Fs5, 0, N.D5, 0, N.A4, 0, 0, 0,
      // B5-B8
      N.E5, 0, N.G5, 0, N.C6, 0, N.E5, 0,
      N.D5, 0, N.Fs5, 0, N.B5, 0, 0, 0,
      N.C5, 0, N.E5, 0, N.A5, 0, N.E5, 0,
      N.Fs5, 0, N.A5, 0, N.D5, 0, 0, 0,
    ],
    arpPattern: [0, 1, 2, 1, 0, 2, 1, -1],
    percPattern: ['', '', '', 's', '', '', '', 's'],
  },
};

function ensureNoiseBuffer(audio: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const length = Math.floor(audio.sampleRate * 0.12);
  const buf = audio.createBuffer(1, length, audio.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }
  noiseBuffer = buf;
  return buf;
}

function ensureGraph(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();

    filterNode = ctx.createBiquadFilter();
    filterNode.type = 'lowpass';
    filterNode.frequency.value = TRACK_DATA[currentTrackId].filterHz;
    filterNode.Q.value = 0.55;

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    // Gentle room echo feedback loop for lush warmth
    echoInput = ctx.createGain();
    echoInput.gain.value = TRACK_DATA[currentTrackId].echoWet;
    const delay = ctx.createDelay(0.8);
    delay.delayTime.value = 0.34;
    const echoFilter = ctx.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.value = 1250;
    const echoFeedback = ctx.createGain();
    echoFeedback.gain.value = 0.32;

    filterNode.connect(masterGain);
    filterNode.connect(echoInput);
    echoInput.connect(delay);
    delay.connect(echoFilter);
    echoFilter.connect(masterGain);
    echoFilter.connect(echoFeedback);
    echoFeedback.connect(delay);

    masterGain.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function humanize(baseVol: number, variance = 0.08): number {
  return baseVol * (1 + (Math.random() * 2 - 1) * variance);
}

function playKalimba(freq: number, vol: number, duration: number) {
  if (!ctx || !filterNode) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(vol, now + 0.016);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(g);
  g.connect(filterNode);
  osc.start(now);
  osc.stop(now + duration + 0.05);

  const over = ctx.createOscillator();
  const og = ctx.createGain();
  over.type = 'triangle';
  over.frequency.setValueAtTime(freq * 2, now);
  og.gain.setValueAtTime(0.0001, now);
  og.gain.linearRampToValueAtTime(vol * 0.14, now + 0.01);
  og.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.32);

  over.connect(og);
  og.connect(filterNode);
  over.start(now);
  over.stop(now + duration * 0.38 + 0.03);
}

function playRhodes(freq: number, vol: number, duration: number) {
  if (!ctx || !filterNode) return;
  const now = ctx.currentTime;

  // Warm electric-piano dual detuned sine + faint bell tine
  const detunes = [-3.5, 3.5];
  for (const det of detunes) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.detune.setValueAtTime(det, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol * 0.55, now + 0.025);
    g.gain.exponentialRampToValueAtTime(vol * 0.28, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g);
    g.connect(filterNode);
    osc.start(now);
    osc.stop(now + duration + 0.06);
  }

  const tine = ctx.createOscillator();
  const tg = ctx.createGain();
  tine.type = 'sine';
  tine.frequency.setValueAtTime(freq * 3, now);
  tg.gain.setValueAtTime(0.0001, now);
  tg.gain.linearRampToValueAtTime(vol * 0.09, now + 0.008);
  tg.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
  tine.connect(tg);
  tg.connect(filterNode);
  tine.start(now);
  tine.stop(now + 0.2);
}

function playCelesta(freq: number, vol: number, duration: number) {
  if (!ctx || !filterNode) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);

  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(vol * 0.72, now + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration * 1.15);

  osc.connect(g);
  g.connect(filterNode);
  osc.start(now);
  osc.stop(now + duration * 1.2 + 0.05);

  const sparkle = ctx.createOscillator();
  const sg = ctx.createGain();
  sparkle.type = 'sine';
  sparkle.frequency.setValueAtTime(freq * 2, now);
  sg.gain.setValueAtTime(0.0001, now);
  sg.gain.linearRampToValueAtTime(vol * 0.22, now + 0.009);
  sg.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.45);
  sparkle.connect(sg);
  sg.connect(filterNode);
  sparkle.start(now);
  sparkle.stop(now + duration * 0.5 + 0.03);
}

function playLead(voice: LeadVoice, freq: number, vol: number, duration: number) {
  if (voice === 'rhodes') playRhodes(freq, vol, duration);
  else if (voice === 'celesta') playCelesta(freq, vol, duration);
  else playKalimba(freq, vol, duration);
}

function playHarpPluck(freq: number, vol: number, duration: number) {
  if (!ctx || !filterNode) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(vol, now + 0.014);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(g);
  g.connect(filterNode);
  osc.start(now);
  osc.stop(now + duration + 0.04);
}

function playBass(freq: number, duration: number) {
  if (!ctx || !filterNode) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(0.22, now + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(g);
  g.connect(filterNode);
  osc.start(now);
  osc.stop(now + duration + 0.05);
}

function playPadChord(notes: number[], chordDur: number) {
  if (!ctx || !filterNode) return;
  const now = ctx.currentTime;
  const perNote = 0.075 / Math.max(1, notes.length / 3);

  for (const freq of notes) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(perNote, now + 0.6);
    g.gain.setValueAtTime(perNote * 0.9, now + Math.max(0.7, chordDur - 0.85));
    g.gain.exponentialRampToValueAtTime(0.0001, now + chordDur + 0.35);

    osc.connect(g);
    g.connect(filterNode);
    osc.start(now);
    osc.stop(now + chordDur + 0.4);
  }
}

function playSoftShaker() {
  if (!ctx || !filterNode) return;
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = ensureNoiseBuffer(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = 'highpass';
  bp.frequency.value = 3400;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(humanize(0.032, 0.2), now + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
  src.connect(bp);
  bp.connect(g);
  g.connect(filterNode);
  src.start(now);
  src.stop(now + 0.09);
}

function playWoodTap() {
  if (!ctx || !filterNode) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(160, now + 0.045);
  g.gain.setValueAtTime(0.0001, now);
  g.gain.linearRampToValueAtTime(humanize(0.075, 0.15), now + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
  osc.connect(g);
  g.connect(filterNode);
  osc.start(now);
  osc.stop(now + 0.08);
}

function applyTrackTone(track: TrackData) {
  if (!ctx) return;
  const now = ctx.currentTime;
  if (filterNode) {
    filterNode.frequency.setTargetAtTime(track.filterHz, now, 0.4);
  }
  if (echoInput) {
    echoInput.gain.setTargetAtTime(track.echoWet, now, 0.3);
  }
}

function restartTimer(track: TrackData) {
  if (stepTimer !== null) {
    window.clearInterval(stepTimer);
    stepTimer = null;
  }
  stepTimer = window.setInterval(tick, track.stepMs);
}

function rotateToNextTrack() {
  const idx = BGM_TRACKS.findIndex((t) => t.id === currentTrackId);
  const next = BGM_TRACKS[(idx + 1) % BGM_TRACKS.length];
  currentTrackId = next.id;
  stepIndex = 0;
  loopsCompleted = 0;
  const track = TRACK_DATA[currentTrackId];
  applyTrackTone(track);
  if (isPlaying) restartTimer(track);
  emit();
}

function tick() {
  if (!isPlaying || !ctx || isMuted() || !enabled) return;

  const track = TRACK_DATA[currentTrackId];
  const s = stepIndex % track.melody.length;
  const barIdx = Math.floor(s / 8);
  const stepInBar = s % 8;
  const chord = track.chords[barIdx];
  const chordDur = (track.stepMs * 8) / 1000;

  // Warm pad & bass on chord downbeat + gentle bass pickup on beat 5
  if (stepInBar === 0) {
    playPadChord(chord, chordDur);
    playBass(track.bass[barIdx], chordDur * 0.58);
  } else if (stepInBar === 4 && track.bass[barIdx]) {
    playBass(track.bass[barIdx] * 1.5, chordDur * 0.38);
  }

  // Soft plucked harp harmony arpeggio
  const arpNoteIdx = track.arpPattern[stepInBar];
  if (arpNoteIdx >= 0 && chord[arpNoteIdx]) {
    const arpFreq = chord[arpNoteIdx] * 2;
    playHarpPluck(arpFreq, humanize(0.11, 0.12), 0.72);
  }

  // Lead melody line with subtle ornament echo in 2nd loop
  const mel = track.melody[s];
  if (mel) {
    const vol = loopsCompleted > 0 && stepInBar === 0 ? 0.34 : 0.3;
    playLead(track.leadVoice, mel, humanize(vol, 0.1), 1.45);
  }

  // Ultra-gentle organic percussion
  const perc = track.percPattern[stepInBar];
  if (perc === 's') playSoftShaker();
  else if (perc === 't') playWoodTap();

  const nextStep = (stepIndex + 1) % track.melody.length;
  stepIndex = nextStep;
  if (nextStep === 0) {
    loopsCompleted += 1;
    // After 2 full 16-bar cycles (~1.5–1.8 mins), smoothly rotate to keep listening fresh
    if (autoRotate && loopsCompleted >= 2) {
      rotateToNextTrack();
    }
  }
}

function updateGainLevel() {
  if (!ctx || !masterGain) return;
  const target = !enabled || isMuted() || !isPlaying ? 0.0001 : isDucked ? DUCKED_VOLUME : BASE_VOLUME;
  const now = ctx.currentTime;
  masterGain.gain.cancelScheduledValues(now);
  masterGain.gain.setTargetAtTime(target, now, target < 0.01 ? 0.12 : 0.3);
}

export function setBgmDucking(ducked: boolean) {
  isDucked = ducked;
  updateGainLevel();
}

export function selectBgmTrack(trackId: BgmTrackId) {
  if (trackId === currentTrackId && isPlaying) return;
  currentTrackId = trackId;
  stepIndex = 0;
  loopsCompleted = 0;
  try {
    localStorage.setItem(BGM_TRACK_KEY, trackId);
  } catch {
    // ignore
  }
  const track = TRACK_DATA[trackId];
  unlockedByGesture = true;
  if (!enabled) {
    enabled = true;
    try {
      localStorage.setItem(BGM_KEY, '1');
    } catch {
      // ignore
    }
  }
  if (!isMuted()) {
    const audio = ensureGraph();
    if (audio) {
      applyTrackTone(track);
      isPlaying = true;
      updateGainLevel();
      tick();
      restartTimer(track);
    }
  }
  emit();
}

export function setBgmAutoRotate(next: boolean) {
  autoRotate = next;
  try {
    localStorage.setItem(BGM_AUTO_KEY, next ? '1' : '0');
  } catch {
    // ignore
  }
  emit();
}

export function startBgm() {
  if (!enabled || isMuted()) return;
  const audio = ensureGraph();
  if (!audio) return;
  const track = TRACK_DATA[currentTrackId];
  applyTrackTone(track);
  if (isPlaying) {
    updateGainLevel();
    return;
  }
  isPlaying = true;
  updateGainLevel();
  tick();
  restartTimer(track);
  emit();
}

export function stopBgm() {
  if (stepTimer !== null) {
    window.clearInterval(stepTimer);
    stepTimer = null;
  }
  isPlaying = false;
  updateGainLevel();
  emit();
}

export function syncBgmWithMute() {
  if (isMuted() || !enabled) {
    stopBgm();
  } else if (unlockedByGesture) {
    startBgm();
  }
}

export function toggleBgm(): boolean {
  enabled = !enabled;
  try {
    localStorage.setItem(BGM_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
  if (enabled) {
    unlockedByGesture = true;
    if (!isMuted()) startBgm();
  } else {
    stopBgm();
  }
  emit();
  return enabled;
}

/**
 * Call once from App root: softly starts study music on the first user tap
 * if background music is enabled and sound is not muted.
 */
export function initBgmAutoStart() {
  if (gestureHooked || typeof window === 'undefined') return;
  gestureHooked = true;
  const unlock = () => {
    unlockedByGesture = true;
    if (enabled && !isMuted() && !isPlaying) {
      startBgm();
    }
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('keydown', unlock);
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
}
