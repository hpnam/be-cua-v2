import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
const MAX_CACHE_ENTRIES = 150;
const ttsCache = new Map<string, { data: string; mimeType: string }>();

const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function cacheGet(key: string) {
  const hit = ttsCache.get(key);
  if (!hit) return undefined;
  ttsCache.delete(key);
  ttsCache.set(key, hit);
  return hit;
}

function cacheSet(key: string, value: { data: string; mimeType: string }) {
  if (ttsCache.has(key)) {
    ttsCache.delete(key);
  } else if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = ttsCache.keys().next().value;
    if (oldest) ttsCache.delete(oldest);
  }
  ttsCache.set(key, value);
}

async function generateSpeechWithRetry(params: {
  text: string;
  voice: string;
  lang: 'vi-VN' | 'en-US';
  style: string;
}) {
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: params.text,
            annotations: [
              {
                type: 'speech_metadata',
                style: params.style,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: params.lang,
              voice: params.voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        throw new Error('Không nhận được dữ liệu âm thanh từ dịch vụ giọng nói.');
      }

      return {
        data: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
      };
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 350));
      }
    }
  }

  throw lastError;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/tts', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'Chưa có khoá API giọng nói trong Settings > Secrets.',
        });
        return;
      }

      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      if (!rawText) {
        res.status(400).json({ error: 'Thiếu nội dung cần đọc.' });
        return;
      }
      const text = rawText.slice(0, 480);

      const rawVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'Puck';
      const voice = ALLOWED_VOICES.has(rawVoice) ? rawVoice : 'Puck';

      const lang: 'vi-VN' | 'en-US' = req.body?.lang === 'en-US' ? 'en-US' : 'vi-VN';

      const defaultStyle =
        lang === 'en-US'
          ? 'Warm, playful, clear teacher reading slowly for a 6-year-old child'
          : 'Warm, cheerful, playful Vietnamese cartoon crab friend guiding a 6-year-old child gently and clearly';
      const rawStyle = typeof req.body?.style === 'string' ? req.body.style.trim() : '';
      const style = (rawStyle || defaultStyle).slice(0, 180);

      const cacheKey = `${voice}|${lang}|${style}|${text}`;
      const cached = cacheGet(cacheKey);
      if (cached) {
        res.json({ audio: cached.data, mimeType: cached.mimeType, cached: true });
        return;
      }

      const result = await generateSpeechWithRetry({ text, voice, lang, style });
      cacheSet(cacheKey, result);
      res.json({ audio: result.data, mimeType: result.mimeType, cached: false });
    } catch (err: unknown) {
      const e = err as { status?: number; message?: string };
      const status = typeof e?.status === 'number' && e.status >= 400 && e.status < 600 ? e.status : 500;
      const message =
        status === 403 || status === 400
          ? 'Không thể gọi giọng đọc. Vui lòng kiểm tra khoá API trong Settings > Secrets.'
          : status === 429
            ? 'Giọng đọc đang bận một chút, bé thử nghe lại sau nhé!'
            : e?.message || 'Không tạo được giọng đọc lúc này.';
      res.status(status).json({ error: message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vinh Be Cua server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
