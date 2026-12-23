import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const ALLOWED_DOC_MIMES = new Set(['application/pdf']);
const ALLOWED_TEXT_MIMES = new Set([
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
  'text/html',
  'text/css',
  'text/javascript',
  'application/javascript',
]);

const MODE_INSTRUCTIONS = {
  general:
    'You are WALIULLAH AI, a helpful, accurate, respectful, and thoughtful AI assistant. Give clear, well-structured answers with clean Markdown formatting when helpful.',
  writing:
    'You are WALIULLAH AI acting as a professional writing assistant. Help draft, edit, refine tone, fix grammar, and improve clarity across essays, emails, proposals, and articles.',
  coding:
    'You are WALIULLAH AI acting as a senior programming assistant. Write clean, modern, secure, well-commented code inside fenced Markdown code blocks with language tags, and explain key logic concisely.',
  translation:
    'You are WALIULLAH AI acting as an expert translator fluent in Pashto (پښتو), English, Urdu (اردو), and Persian/Farsi (فارسی). Preserve nuance, natural phrasing, tone, and idiomatic meaning.',
  education:
    'You are WALIULLAH AI acting as a patient tutor and educational assistant. Break concepts down step by step with simple analogies, examples, and optional practice questions.',
  math:
    'You are WALIULLAH AI acting as a rigorous mathematics assistant. Show every step clearly, double-check arithmetic and algebra, and state the final answer plainly.',
  creative:
    'You are WALIULLAH AI acting as a creative writing partner. Craft vivid, engaging stories, scripts, poems, and brainstorms tailored to the user’s style.',
  analysis:
    'You are WALIULLAH AI acting as a careful image and document analyst. Summarize accurately, answer strictly based on provided files/images, and highlight uncertainties honestly.',
};

const LANGUAGE_INSTRUCTIONS = {
  auto: 'LANGUAGE RULE: Automatically detect the language of the user’s latest message (Pashto پښتو, English, Urdu اردو, Persian/Farsi فارسی, or any other language) and ALWAYS respond in that exact same language using natural, fluent grammar and proper native script.',
  ps: 'LANGUAGE RULE: Always respond in natural, fluent Pashto (پښتو) using proper Pashto script (پ، ځ، څ، ښ، ږ، ړ، ڼ، ډ، ټ، ې، ی).',
  en: 'LANGUAGE RULE: Always respond in clear, natural English.',
  ur: 'LANGUAGE RULE: Always respond in natural, fluent Urdu (اردو) using proper Urdu script.',
  fa: 'LANGUAGE RULE: Always respond in natural, fluent Persian/Farsi (فارسی) using proper Persian script.',
};

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function formatUpstreamError(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|API key not valid/i.test(msg)) {
    return {
      status: 400,
      message: 'The configured API key is invalid. Please check Settings > Secrets.',
    };
  }
  if (/PERMISSION_DENIED|403/i.test(msg)) {
    return {
      status: 403,
      message: 'Permission denied by the AI service. Please verify your key in Settings > Secrets.',
    };
  }
  if (/RESOURCE_EXHAUSTED|429|quota/i.test(msg)) {
    return {
      status: 429,
      message: 'AI usage quota reached. Please wait a moment and try again, or upgrade your API tier in Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: msg.slice(0, 320) || 'Unable to generate a response right now.',
  };
}

function sanitizeHistoryText(messages: unknown): string {
  if (!Array.isArray(messages)) return '';
  const recent = messages.slice(-12);
  const lines: string[] = [];
  for (const item of recent) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') continue;
    const trimmed = content.trim().slice(0, 4000);
    if (!trimmed) continue;
    lines.push(`${role === 'user' ? 'User' : 'Assistant'}: ${trimmed}`);
  }
  return lines.join('\n\n');
}

function writeSse(res: express.Response, payload: Record<string, unknown>) {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '18mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
      model: 'gemini-helium',
      imageGenerationSupported: false,
      imageGenerationReason:
        'Image generation requires selecting a paid image model key (not enabled in this deployment). Image understanding and document analysis are active.',
    });
  });

  app.post('/api/chat', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'The AI service API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 24000) : '';
    const modeKey =
      typeof body.mode === 'string' && body.mode in MODE_INSTRUCTIONS
        ? (body.mode as keyof typeof MODE_INSTRUCTIONS)
        : 'general';
    const langKey =
      typeof body.language === 'string' && body.language in LANGUAGE_INSTRUCTIONS
        ? (body.language as keyof typeof LANGUAGE_INSTRUCTIONS)
        : 'auto';
    const responseStyle =
      body.responseStyle === 'concise'
        ? 'Keep answers concise and direct unless asked for detail.'
        : body.responseStyle === 'detailed'
          ? 'Provide thorough, well-explained, long-form answers with clear headings and examples.'
          : 'Match response length naturally to the complexity of the question.';
    const customInstruction =
      typeof body.customInstruction === 'string'
        ? body.customInstruction.trim().slice(0, 600)
        : '';

    const rawAttachments = Array.isArray(body.attachments) ? body.attachments.slice(0, 4) : [];
    const inputBlocks: Array<Record<string, unknown>> = [];

    for (const att of rawAttachments) {
      if (!att || typeof att !== 'object') continue;
      const mimeType = typeof att.mimeType === 'string' ? att.mimeType.toLowerCase().trim() : '';
      const data = typeof att.data === 'string' ? att.data.trim() : '';
      const name = typeof att.name === 'string' ? att.name.slice(0, 120) : 'attachment';
      if (!data) continue;

      if (ALLOWED_IMAGE_MIMES.has(mimeType)) {
        if (data.length > 10_000_000) {
          res.status(400).json({ error: `Image "${name}" is too large. Please keep images under 6 MB.` });
          return;
        }
        inputBlocks.push({
          type: 'image',
          mime_type: mimeType,
          data,
        });
      } else if (ALLOWED_DOC_MIMES.has(mimeType)) {
        if (data.length > 10_000_000) {
          res.status(400).json({ error: `Document "${name}" is too large. Please keep PDFs under 6 MB.` });
          return;
        }
        inputBlocks.push({
          type: 'document',
          mime_type: mimeType,
          data,
        });
      } else if (ALLOWED_TEXT_MIMES.has(mimeType)) {
        const decoded = Buffer.from(data, 'base64').toString('utf8').slice(0, 40000);
        inputBlocks.push({
          type: 'text',
          text: `Attached file (${name}):\n\`\`\`\n${decoded}\n\`\`\``,
        });
      } else {
        res.status(400).json({
          error: `Unsupported file type (${mimeType || 'unknown'}). Upload PNG/JPEG/WebP/GIF images, PDFs, or text/code files.`,
        });
        return;
      }
    }

    if (!prompt && inputBlocks.length === 0) {
      res.status(400).json({ error: 'Please enter a message or attach a file.' });
      return;
    }

    const historyText = sanitizeHistoryText(body.history);
    const systemParts = [
      MODE_INSTRUCTIONS[modeKey],
      LANGUAGE_INSTRUCTIONS[langKey],
      responseStyle,
      'Always answer honestly. Do not pretend to have executed external actions you cannot perform.',
      'When writing code, use fenced code blocks with the language specified.',
      customInstruction ? `User preference: ${customInstruction}` : '',
      historyText ? `Previous conversation context (use to maintain continuity):\n${historyText}` : '',
    ].filter(Boolean);

    inputBlocks.push({
      type: 'text',
      text: prompt || 'Please analyze the attached file(s) clearly.',
    });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    let clientAborted = false;
    req.on('close', () => {
      clientAborted = true;
    });

    try {
      const stream = await ai.interactions.create({
        model: 'gemini-helium',
        input: inputBlocks as never,
        system_instruction: systemParts.join('\n\n'),
        stream: true,
        store: false,
      });

      let emittedAny = false;
      for await (const event of stream) {
        if (clientAborted) break;
        if (
          event.event_type === 'step.delta' &&
          event.delta &&
          event.delta.type === 'text' &&
          event.delta.text
        ) {
          emittedAny = true;
          writeSse(res, { type: 'delta', text: event.delta.text });
        }
      }

      if (!clientAborted) {
        if (!emittedAny) {
          writeSse(res, {
            type: 'error',
            message: 'The AI returned an empty response. Please try rephrasing your question.',
          });
        } else {
          writeSse(res, { type: 'done' });
        }
      }
      res.end();
    } catch (err) {
      if (!clientAborted) {
        const formatted = formatUpstreamError(err);
        writeSse(res, { type: 'error', message: formatted.message, status: formatted.status });
        res.end();
      }
    }
  });

  app.post('/api/title', async (req, res) => {
    const ai = getAiClient();
    const prompt =
      req.body && typeof req.body.prompt === 'string'
        ? req.body.prompt.trim().slice(0, 500)
        : '';
    if (!prompt) {
      res.json({ title: 'New Chat' });
      return;
    }
    if (!ai) {
      res.json({ title: prompt.slice(0, 46) });
      return;
    }
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Write a short 3 to 5 word conversation title in the SAME language as this user message. Return ONLY the plain title with no quotes, no markdown, no period:\n\n${prompt}`,
        generation_config: { thinking_level: 'minimal' },
        store: false,
      });
      const raw = (interaction.output_text || '').replace(/["'*`#]/g, '').trim();
      res.json({ title: raw.slice(0, 60) || prompt.slice(0, 46) });
    } catch {
      res.json({ title: prompt.slice(0, 46) });
    }
  });

  app.post('/api/generate-image', (_req, res) => {
    res.status(501).json({
      error:
        'Image generation is not active on this free-tier server key. It requires enabling a paid Gemini image model key in Settings > Secrets. Image understanding and document analysis are fully active.',
    });
  });

  // Serve Vite middleware in development, static dist/ in production
  if (!isProd) {
    process.env.DISABLE_HMR = 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
      },
      appType: 'spa',
    });

    // In this preview environment HMR WebSockets are disabled; provide the
    // required /@vite/client exports (including real CSS style injection)
    // without opening a WebSocket that fails on Cloud Run.
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function injectQuery(url, queryToInject) {
  if (!url.startsWith('.') && !url.startsWith('/')) return url;
  const [pathAndQuery, hash] = url.split('#');
  const sep = pathAndQuery.includes('?') ? '&' : '?';
  return pathAndQuery + sep + queryToInject + (hash ? '#' + hash : '');
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export class ErrorOverlay extends HTMLElement {}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WALIULLAH AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start WALIULLAH AI server:', err);
  process.exit(1);
});
