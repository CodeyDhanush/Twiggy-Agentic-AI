import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";

export const ttsRouter = Router();

const LANG_TO_GTTS: Record<string, string> = {
  "en-IN": "en",
  "hi-IN": "hi",
  "ta-IN": "ta",
  "te-IN": "te",
  "ml-IN": "ml",
  "kn-IN": "kn",
  "bn-IN": "bn",
  "mr-IN": "mr",
  "gu-IN": "gu",
};

const ttsSchema = z.object({
  text: z.string().min(1).max(700),
  language: z.string().default("en-IN"),
});

/**
 * Splits text into natural chunks <= maxLen characters so upstream TTS endpoints
 * never truncate long Indian-language sentences.
 */
export function chunkTextForTts(input: string, maxLen = 175): string[] {
  const cleaned = input.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxLen) return [cleaned];

  const chunks: string[] = [];
  // Split at sentence punctuation (including Devanagari danda `।`).
  const sentences = cleaned.split(/(?<=[.!?।॥,;:])\s+/);
  let current = "";

  for (const part of sentences) {
    if (!part) continue;
    if ((current ? `${current} ${part}` : part).length <= maxLen) {
      current = current ? `${current} ${part}` : part;
      continue;
    }
    if (current) {
      chunks.push(current);
      current = "";
    }
    if (part.length <= maxLen) {
      current = part;
    } else {
      // Split overly long sentence on whitespace boundaries.
      const words = part.split(/\s+/);
      for (const word of words) {
        if ((current ? `${current} ${word}` : word).length <= maxLen) {
          current = current ? `${current} ${word}` : word;
        } else {
          if (current) chunks.push(current);
          current = word.slice(0, maxLen);
        }
      }
    }
  }

  if (current) chunks.push(current);
  return chunks.slice(0, 6);
}

const audioCache = new Map<string, Buffer>();
const MAX_CACHE_ENTRIES = 80;

function rememberAudio(key: string, buf: Buffer): void {
  if (audioCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = audioCache.keys().next().value;
    if (oldest) audioCache.delete(oldest);
  }
  audioCache.set(key, buf);
}

async function fetchChunkMp3(text: string, tl: string): Promise<Buffer> {
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&q=${encodeURIComponent(text)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Accept: "audio/mpeg,*/*",
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`Upstream TTS failed (${res.status})`);
    }
    const arr = await res.arrayBuffer();
    if (arr.byteLength === 0) {
      throw new Error("Upstream TTS returned empty audio");
    }
    return Buffer.from(arr);
  } finally {
    clearTimeout(timer);
  }
}

ttsRouter.post("/", requireAuth, async (req, res, next) => {
  try {
    const body = ttsSchema.parse(req.body);
    const tl = LANG_TO_GTTS[body.language] ?? LANG_TO_GTTS[body.language.toLowerCase()] ?? "en";
    const cleaned = body.text.replace(/\s+/g, " ").trim();
    if (!cleaned) {
      res.status(400).json({ error: { code: "EMPTY_TEXT", message: "No text provided for speech." } });
      return;
    }

    const cacheKey = `${tl}|${cleaned}`;
    const cached = audioCache.get(cacheKey);
    if (cached) {
      res.setHeader("Content-Type", "audio/mpeg");
      res.setHeader("Cache-Control", "private, max-age=3600");
      res.setHeader("X-TTS-Cache", "HIT");
      res.send(cached);
      return;
    }

    const chunks = chunkTextForTts(cleaned, 175);
    // Fetch all MP3 chunks in parallel (preserves order) to cut multi-sentence latency 3x-4x.
    const buffers = await Promise.all(chunks.map((chunk) => fetchChunkMp3(chunk, tl)));

    const combined = Buffer.concat(buffers);
    rememberAudio(cacheKey, combined);

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "private, max-age=3600");
    res.setHeader("X-TTS-Cache", "MISS");
    res.send(combined);
  } catch (err) {
    next(err);
  }
});
