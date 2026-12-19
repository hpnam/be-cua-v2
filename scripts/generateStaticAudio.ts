import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { GoogleGenAI } from '@google/genai';

const execFileAsync = promisify(execFile);

interface ManifestEntry {
  id: string;
  category?: string;
  lang?: 'vi-VN' | 'en-US';
  text: string;
  file: string;
}

interface ManifestFile {
  version?: string;
  audioBasePath?: string;
  note?: string;
  entries: ManifestEntry[];
}

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, 'public', 'audioManifestMeta.json');
const AUDIO_ROOT = path.join(ROOT, 'public', 'audio');
const TMP_DIR = path.join('/tmp', 'vinh-be-cua-tts');

const MODEL = 'gemini-3.8-flash-lite-tts';
const DEFAULT_CONCURRENCY = Number(process.env.TTS_CONCURRENCY) || 8;
const MAX_LIMIT = Number(process.env.TTS_LIMIT) || 0;
const FILTER_CATEGORIES = process.env.TTS_CATEGORIES
  ? new Set(process.env.TTS_CATEGORIES.split(',').map((s) => s.trim()).filter(Boolean))
  : null;
const PRIORITY_ORDER = [
  'greeting',
  'feedback',
  'cheer',
  'roadmap',
  'victory',
  'speak_sample',
  'question',
  'hint',
];

function sanitizeSegment(raw: string, fallback: string): string {
  const clean = raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
  return clean || fallback;
}

function getVoiceConfig(entry: ManifestEntry): {
  lang: 'vi-VN' | 'en-US';
  voice: string;
  style: string;
} {
  if (entry.lang === 'en-US') {
    return {
      lang: 'en-US',
      voice: 'Kore',
      style:
        'Warm, friendly, crystal-clear English teacher pronouncing slowly and cheerfully for a 6-year-old Vietnamese child',
    };
  }
  const cat = entry.category || 'general';
  if (cat === 'cheer' || cat === 'victory') {
    return {
      lang: 'vi-VN',
      voice: 'Puck',
      style:
        'Joyful, enthusiastic, warm Vietnamese cartoon crab friend celebrating and praising a 6-year-old child clearly',
    };
  }
  if (cat === 'hint' || cat === 'feedback') {
    return {
      lang: 'vi-VN',
      voice: 'Puck',
      style:
        'Gentle, encouraging, patient Vietnamese cartoon crab friend giving a helpful hint slowly to a 6-year-old child',
    };
  }
  return {
    lang: 'vi-VN',
    voice: 'Puck',
    style:
      'Warm, cheerful, playful, clear Vietnamese cartoon crab friend guiding a 6-year-old child gently and clearly',
  };
}

function cleanTextForSpeech(raw: string): string {
  // Fix awkward double punctuation like "?." or ":." so TTS reads naturally
  return raw
    .trim()
    .replace(/\?\./g, '?')
    .replace(/!\./g, '!')
    .replace(/:\./g, '.')
    .replace(/\s+/g, ' ');
}

function isFileValid(absPath: string): boolean {
  try {
    return fs.statSync(absPath).size > 200;
  } catch {
    return false;
  }
}

function writeManifestAtomic(manifest: ManifestFile) {
  const tmpPath = `${MANIFEST_PATH}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, MANIFEST_PATH);
}

async function convertWavToMp3(wavBuffer: Buffer, outMp3Path: string, tag: string) {
  const wavPath = path.join(TMP_DIR, `${tag}.wav`);
  fs.writeFileSync(wavPath, wavBuffer);
  try {
    await execFileAsync('ffmpeg', [
      '-y',
      '-loglevel',
      'error',
      '-i',
      wavPath,
      '-codec:a',
      'libmp3lame',
      '-b:a',
      '48k',
      '-ac',
      '1',
      '-ar',
      '24000',
      outMp3Path,
    ]);
  } finally {
    try {
      fs.unlinkSync(wavPath);
    } catch {
      // ignore cleanup errors
    }
  }
}

async function synthesizeEntry(
  audioAi: GoogleGenAI,
  entry: ManifestEntry,
  outMp3Path: string,
  tag: string
): Promise<number> {
  const { lang, voice, style } = getVoiceConfig(entry);
  const speechText = cleanTextForSpeech(entry.text);
  const maxAttempts = 5;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await audioAi.interactions.create({
        model: MODEL,
        input: [
          {
            type: 'text',
            text: speechText,
            annotations: [
              {
                type: 'speech_metadata',
                style,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: lang,
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        throw new Error(`No audio returned for ${entry.id}`);
      }
      const wavBuffer = Buffer.from(audio.data, 'base64');
      fs.mkdirSync(path.dirname(outMp3Path), { recursive: true });
      await convertWavToMp3(wavBuffer, outMp3Path, tag);
      return fs.statSync(outMp3Path).size;
    } catch (err: unknown) {
      lastError = err;
      const e = err as { status?: number; message?: string };
      const status = typeof e?.status === 'number' ? e.status : 0;
      const msg = String(e?.message || '');
      const isDailyQuota = status === 429 && /per\s*day|PerDay|daily/i.test(msg);
      if (isDailyQuota) {
        const quotaErr = new Error(msg) as Error & { isDailyQuota?: boolean };
        quotaErr.isDailyQuota = true;
        throw quotaErr;
      }

      const isRetryable =
        status === 429 ||
        status >= 500 ||
        status === 0 ||
        /fetch failed|timeout|ETIMEDOUT|ECONNRESET|rate/i.test(msg);

      if (!isRetryable || attempt === maxAttempts) {
        throw err;
      }

      const baseDelay = status === 429 ? 2500 : 800;
      const jitter = Math.floor(Math.random() * 500);
      const delayMs = Math.min(18000, baseDelay * Math.pow(1.8, attempt - 1) + jitter);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }

  throw lastError;
}

async function main() {
  if (!process.env.GEMINI_API_KEY) {
    console.error('Missing GEMINI_API_KEY in environment.');
    process.exit(1);
  }

  const audioAi = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  fs.mkdirSync(TMP_DIR, { recursive: true });
  fs.mkdirSync(AUDIO_ROOT, { recursive: true });

  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')) as ManifestFile;
  const totalEntries = manifest.entries.length;

  let skippedExisting = 0;
  const pending: Array<{ entry: ManifestEntry; relFile: string; absFile: string; idx: number }> = [];

  for (let i = 0; i < manifest.entries.length; i++) {
    const entry = manifest.entries[i];
    const cat = sanitizeSegment(entry.category || 'general', 'general');
    const safeId = sanitizeSegment(entry.id || `clip_${i}`, `clip_${i}`);
    const relFile = `${cat}/${safeId}.mp3`;
    const absFile = path.join(AUDIO_ROOT, relFile);

    if (FILTER_CATEGORIES && !FILTER_CATEGORIES.has(entry.category || '')) {
      continue;
    }

    if (isFileValid(absFile)) {
      if (entry.file !== relFile) {
        entry.file = relFile;
      }
      skippedExisting++;
      continue;
    }

    pending.push({ entry, relFile, absFile, idx: i });
  }

  pending.sort((a, b) => {
    const pa = PRIORITY_ORDER.indexOf(a.entry.category || '');
    const pb = PRIORITY_ORDER.indexOf(b.entry.category || '');
    const ra = pa === -1 ? 99 : pa;
    const rb = pb === -1 ? 99 : pb;
    if (ra !== rb) return ra - rb;
    return a.idx - b.idx;
  });

  const queue = MAX_LIMIT > 0 ? pending.slice(0, MAX_LIMIT) : pending;

  console.log(
    `[TTS] Total=${totalEntries} | Already exists=${skippedExisting} | To generate=${queue.length} | Concurrency=${DEFAULT_CONCURRENCY}`
  );

  if (queue.length === 0) {
    writeManifestAtomic(manifest);
    console.log('[TTS] Everything is already generated and mapped.');
    return;
  }

  let cursor = 0;
  let completed = 0;
  let failed = 0;
  let totalBytes = 0;
  let sinceFlush = 0;
  let dailyQuotaHit = false;
  const failedItems: Array<{ id: string; error: string }> = [];
  const startTime = Date.now();

  let flushLock = false;
  const flushIfNeeded = (force = false) => {
    if (flushLock) return;
    if (!force && sinceFlush < 15) return;
    flushLock = true;
    try {
      writeManifestAtomic(manifest);
      sinceFlush = 0;
    } finally {
      flushLock = false;
    }
  };

  const worker = async (workerId: number) => {
    while (!dailyQuotaHit) {
      const nextIndex = cursor++;
      if (nextIndex >= queue.length) break;
      const item = queue[nextIndex];
      const tag = `w${workerId}_${nextIndex}_${Date.now()}`;
      try {
        const bytes = await synthesizeEntry(audioAi, item.entry, item.absFile, tag);
        item.entry.file = item.relFile;
        completed++;
        totalBytes += bytes;
        sinceFlush++;
        flushIfNeeded(false);

        if (completed % 25 === 0 || completed === queue.length) {
          const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(1);
          const rate = (completed / Math.max(1, (Date.now() - startTime) / 1000)).toFixed(2);
          console.log(
            `[TTS] Progress: ${completed}/${queue.length} done | ${failed} failed | ${(totalBytes / 1024 / 1024).toFixed(2)} MB | ${elapsedSec}s (${rate}/s)`
          );
        }
      } catch (err: unknown) {
        const e = err as { isDailyQuota?: boolean; message?: string };
        const msg = e?.message || String(err);
        failed++;
        failedItems.push({ id: item.entry.id, error: msg.slice(0, 160) });
        if (e?.isDailyQuota) {
          dailyQuotaHit = true;
          console.error(`[TTS] Daily quota reached at ${item.entry.id}. Stopping cleanly and saving progress.`);
          break;
        }
        console.error(`[TTS] FAIL ${item.entry.id}: ${msg.slice(0, 160)}`);
      }
    }
  };

  const workerCount = Math.min(DEFAULT_CONCURRENCY, queue.length);
  await Promise.all(Array.from({ length: workerCount }, (_, i) => worker(i + 1)));

  flushIfNeeded(true);

  const mappedCount = manifest.entries.filter((e) => Boolean(e.file)).length;
  const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(
    `[TTS] ${dailyQuotaHit ? 'PAUSED (DAILY QUOTA)' : 'DONE'} in ${elapsedSec}s | Generated=${completed} | Failed=${failed} | Total mapped=${mappedCount}/${totalEntries} | Batch size=${(totalBytes / 1024 / 1024).toFixed(2)} MB`
  );
  if (failedItems.length > 0) {
    console.log('[TTS] Failed IDs:', failedItems.slice(0, 20));
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('[TTS] Fatal error:', err);
  process.exit(1);
});
