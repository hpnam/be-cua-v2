import { MascotId } from '../types/game';
import { isMuted } from './audio';

export interface AudioManifestEntry {
  id?: string;
  category?: string;
  lang?: 'vi-VN' | 'en-US';
  text: string;
  file: string;
}

interface AudioManifestFile {
  version?: string;
  audioBasePath?: string;
  note?: string;
  entries?: AudioManifestEntry[];
}

export interface NarratorSnapshot {
  isSpeaking: boolean;
  isLoading: boolean;
  currentText: string;
  lastSpokenText: string;
  autoVoice: boolean;
  hasCurrentAudio: boolean;
  manifestLoaded: boolean;
  lastMascotId: MascotId;
  lastLang: 'vi-VN' | 'en-US';
}

const AUTO_VOICE_KEY = 'vinh_be_cua_auto_voice_v1';
const MANIFEST_URL = '/audioManifestMeta.json';

function loadAutoVoice(): boolean {
  try {
    const val = localStorage.getItem(AUTO_VOICE_KEY);
    if (val === '0') return false;
    return true;
  } catch {
    return true;
  }
}

function normalizeKey(text: string): string {
  return text.trim().replace(/\s+/g, ' ').toLowerCase();
}

function resolveAudioPath(rawFile: string, basePath: string): string {
  const file = rawFile.trim();
  if (!file) return '';
  if (/^(https?:\/\/|\/|data:)/i.test(file)) return file;
  const cleanBase = basePath.replace(/\/+$/, '');
  return `${cleanBase}/${file.replace(/^\/+/, '')}`;
}

let state: NarratorSnapshot = {
  isSpeaking: false,
  isLoading: false,
  currentText: '',
  lastSpokenText: '',
  autoVoice: loadAutoVoice(),
  hasCurrentAudio: false,
  manifestLoaded: false,
  lastMascotId: 'be_cua',
  lastLang: 'vi-VN',
};

const listeners = new Set<(snap: NarratorSnapshot) => void>();
const exactMap = new Map<string, string>();
const normalizedMap = new Map<string, string>();
const missingUrls = new Set<string>();

let manifestPromise: Promise<void> | null = null;
let activeAudio: HTMLAudioElement | null = null;
let activeRequestId = 0;
let pendingUnlockSpeak: (() => void) | null = null;
let gestureHookBound = false;

function emit() {
  const snap = { ...state };
  listeners.forEach((fn) => fn(snap));
}

function setState(patch: Partial<NarratorSnapshot>) {
  state = { ...state, ...patch };
  emit();
}

function indexEntry(text: string, resolvedUrl: string) {
  const clean = text.trim();
  if (!clean || !resolvedUrl) return;
  exactMap.set(clean, resolvedUrl);
  normalizedMap.set(normalizeKey(clean), resolvedUrl);
}

export function loadAudioManifest(): Promise<void> {
  if (manifestPromise) return manifestPromise;
  manifestPromise = (async () => {
    try {
      const res = await fetch(MANIFEST_URL, { cache: 'no-cache' });
      if (!res.ok) {
        setState({ manifestLoaded: true });
        return;
      }
      const data = (await res.json()) as AudioManifestFile | Record<string, string>;
      exactMap.clear();
      normalizedMap.clear();

      if (Array.isArray((data as AudioManifestFile).entries)) {
        const mf = data as AudioManifestFile;
        const basePath = typeof mf.audioBasePath === 'string' && mf.audioBasePath.trim()
          ? mf.audioBasePath.trim()
          : '/audio';
        for (const entry of mf.entries ?? []) {
          if (typeof entry?.text === 'string' && typeof entry?.file === 'string') {
            const url = resolveAudioPath(entry.file, basePath);
            if (url) indexEntry(entry.text, url);
          }
        }
      } else if (data && typeof data === 'object') {
        // Also support flat { "text": "/audio/file.mp3" } format if edited manually
        for (const [k, v] of Object.entries(data)) {
          if (typeof v === 'string') {
            const url = resolveAudioPath(v, '/audio');
            if (url) indexEntry(k, url);
          }
        }
      }

      const currentUrl =
        lookupAudioUrl(state.lastSpokenText) ?? lookupAudioUrl(state.currentText);
      setState({
        manifestLoaded: true,
        hasCurrentAudio: Boolean(currentUrl && !missingUrls.has(currentUrl)),
      });
    } catch {
      // Silently continue if manifest is absent or unreadable
      setState({ manifestLoaded: true });
    }
  })();
  return manifestPromise;
}

export function lookupAudioUrl(text: string): string | null {
  const clean = text.trim();
  if (!clean) return null;
  const url = exactMap.get(clean) ?? normalizedMap.get(normalizeKey(clean)) ?? null;
  if (!url || missingUrls.has(url)) return null;
  return url;
}

export function hasAudioForText(text: string): boolean {
  return Boolean(lookupAudioUrl(text));
}

export function getNarratorSnapshot(): NarratorSnapshot {
  return { ...state };
}

export function subscribeNarrator(listener: (snap: NarratorSnapshot) => void): () => void {
  listeners.add(listener);
  listener(getNarratorSnapshot());
  void loadAudioManifest();
  return () => {
    listeners.delete(listener);
  };
}

export function setAutoVoice(enabled: boolean) {
  try {
    localStorage.setItem(AUTO_VOICE_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
  setState({ autoVoice: enabled });
  if (!enabled) {
    stopNarration();
  }
}

export function toggleAutoVoice(): boolean {
  const next = !state.autoVoice;
  setAutoVoice(next);
  return next;
}

export function stopNarration() {
  activeRequestId += 1;
  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.onplaying = null;
    activeAudio.pause();
    activeAudio.currentTime = 0;
    activeAudio = null;
  }
  setState({ isSpeaking: false, isLoading: false });
}

function bindGestureUnlock() {
  if (gestureHookBound || typeof window === 'undefined') return;
  gestureHookBound = true;
  const handler = () => {
    if (pendingUnlockSpeak) {
      const fn = pendingUnlockSpeak;
      pendingUnlockSpeak = null;
      fn();
    }
  };
  window.addEventListener('pointerdown', handler, { passive: true });
}

export interface NarrateOptions {
  text: string;
  mascotId?: MascotId;
  lang?: 'vi-VN' | 'en-US';
  /** If true, ignores autoVoice setting (used when child taps "Nghe"). */
  force?: boolean;
  /** Optional caption shown inside the speech bubble (defaults to text). */
  caption?: string;
}

export async function narrate(opts: NarrateOptions): Promise<void> {
  bindGestureUnlock();
  const cleanText = opts.text.trim();
  if (!cleanText) return;

  const mascotId = opts.mascotId ?? state.lastMascotId ?? 'be_cua';
  const lang = opts.lang ?? 'vi-VN';
  const caption = (opts.caption ?? cleanText).trim();

  await loadAudioManifest();

  const audioUrl = lookupAudioUrl(cleanText) ?? lookupAudioUrl(caption);

  stopNarration();
  const requestId = activeRequestId;

  setState({
    currentText: caption,
    lastSpokenText: cleanText,
    lastMascotId: mascotId,
    lastLang: lang,
    hasCurrentAudio: Boolean(audioUrl),
    isSpeaking: false,
    isLoading: false,
  });

  // Strict manifest rule: no file mapped -> stay silently on speech caption
  if (!audioUrl || isMuted()) {
    return;
  }
  if (!opts.force && !state.autoVoice) {
    return;
  }

  try {
    const audio = new Audio(audioUrl);
    activeAudio = audio;
    setState({ isLoading: true });

    audio.onplaying = () => {
      if (requestId === activeRequestId) {
        setState({ isLoading: false, isSpeaking: true });
      }
    };
    audio.onended = () => {
      if (requestId === activeRequestId) {
        activeAudio = null;
        setState({ isLoading: false, isSpeaking: false });
      }
    };
    audio.onerror = () => {
      // File missing or unreadable -> remember and stay silent
      missingUrls.add(audioUrl);
      if (requestId === activeRequestId) {
        activeAudio = null;
        setState({ isLoading: false, isSpeaking: false, hasCurrentAudio: false });
      }
    };

    try {
      await audio.play();
    } catch {
      // Browser blocked autoplay before user gesture: wait for first tap
      activeAudio = null;
      setState({ isLoading: false, isSpeaking: false });
      if (!opts.force) {
        pendingUnlockSpeak = () => {
          void narrate({ ...opts, force: false });
        };
      }
    }
  } catch {
    if (requestId === activeRequestId) {
      activeAudio = null;
      setState({ isLoading: false, isSpeaking: false, hasCurrentAudio: false });
    }
  }
}

export function replayLastNarration(mascotId?: MascotId) {
  const textToPlay = state.lastSpokenText || state.currentText;
  if (!textToPlay) return;
  void narrate({
    text: textToPlay,
    caption: state.currentText || textToPlay,
    mascotId: mascotId ?? state.lastMascotId,
    lang: state.lastLang,
    force: true,
  });
}

export function speakGuidePhrase(text: string, lang: 'vi-VN' | 'en-US', mascotId: MascotId) {
  void narrate({
    text,
    lang,
    mascotId,
    force: true,
  });
}
