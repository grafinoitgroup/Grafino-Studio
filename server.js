import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  ALLOWED_AI_MODES,
  formatSseEvent,
  resolveAiProvider,
  validateAiGeneratePayload,
  validateSubmissionPayload,
} from './server/apiUtils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');
const distIndexPath = path.join(distDir, 'index.html');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const IS_DEV = process.env.NODE_ENV === 'development';

// Keep every upstream AI call well beneath Hostinger's 120s HTTP timeout
const AI_REQUEST_TIMEOUT_MS = 95_000;
const DEFAULT_GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
const DEFAULT_OPENROUTER_MODEL =
  process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-001';

// Bounded in-memory rate limiter for /api/ai/generate (per IP, 30 req / 60s)
const AI_RATE_WINDOW_MS = 60_000;
const AI_RATE_MAX = 30;
const aiRateBuckets = new Map();

// Bounded in-memory submission log (latest 200 studio inquiries)
const MAX_SUBMISSION_LOG = 200;
const submissionLog = [];

function checkAiRateLimit(ipKey) {
  const now = Date.now();
  const timestamps = aiRateBuckets.get(ipKey) || [];
  const recent = timestamps.filter((ts) => now - ts < AI_RATE_WINDOW_MS);
  if (recent.length >= AI_RATE_MAX) {
    aiRateBuckets.set(ipKey, recent);
    return false;
  }
  recent.push(now);
  aiRateBuckets.set(ipKey, recent);
  if (aiRateBuckets.size > 2000) {
    const oldestKey = aiRateBuckets.keys().next().value;
    if (oldestKey) aiRateBuckets.delete(oldestKey);
  }
  return true;
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getOpenRouterApiKey() {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_OPENROUTER_API_KEY') {
    return null;
  }
  return apiKey;
}

function buildCorsOptions() {
  const configuredOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  if (configuredOrigins.length === 0) {
    // Same-origin requests work automatically; reflect origin only for explicit dev/preview needs without credentials
    return {
      origin: true,
      credentials: false,
      methods: ['GET', 'POST', 'OPTIONS'],
    };
  }

  return {
    origin(origin, callback) {
      if (!origin || configuredOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Origin not allowed by CORS policy'));
      }
    },
    credentials: false,
    methods: ['GET', 'POST', 'OPTIONS'],
  };
}

async function generateWithGemini({ prompt, systemInstruction, stream, onDelta, signal }) {
  const ai = getGeminiClient();
  if (!ai) {
    const err = new Error('GEMINI_API_KEY is not configured on the server.');
    err.status = 503;
    throw err;
  }

  const model = DEFAULT_GEMINI_MODEL;

  if (!stream) {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
      },
    });
    return { text: response.text ?? '', model, provider: 'gemini' };
  }

  const streamResponse = await ai.models.generateContentStream({
    model,
    contents: prompt,
    config: {
      systemInstruction,
    },
  });

  let fullText = '';
  for await (const chunk of streamResponse) {
    if (signal?.aborted) {
      break;
    }
    const delta = chunk.text ?? '';
    if (delta) {
      fullText += delta;
      onDelta(delta);
    }
  }

  return { text: fullText, model, provider: 'gemini' };
}

async function generateWithOpenRouter({ prompt, systemInstruction, stream, onDelta, signal }) {
  const apiKey = getOpenRouterApiKey();
  if (!apiKey) {
    const err = new Error('OPENROUTER_API_KEY is not configured on the server.');
    err.status = 503;
    throw err;
  }

  const model = DEFAULT_OPENROUTER_MODEL;
  const referer = process.env.APP_URL || 'https://grafino.dpnds.org';

  const upstreamRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': referer,
      'X-Title': 'Grafino Studio',
    },
    body: JSON.stringify({
      model,
      stream: Boolean(stream),
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: prompt },
      ],
    }),
    signal,
  });

  if (!upstreamRes.ok) {
    let upstreamMessage = `OpenRouter returned HTTP ${upstreamRes.status}`;
    try {
      const errBody = await upstreamRes.json();
      if (errBody?.error?.message) {
        upstreamMessage = errBody.error.message;
      }
    } catch {
      // ignore non-JSON error body
    }
    const err = new Error(upstreamMessage);
    err.status = upstreamRes.status >= 400 && upstreamRes.status < 600 ? upstreamRes.status : 502;
    throw err;
  }

  if (!stream) {
    const payload = await upstreamRes.json();
    const text = payload?.choices?.[0]?.message?.content ?? '';
    return { text, model, provider: 'openrouter' };
  }

  if (!upstreamRes.body) {
    const err = new Error('OpenRouter returned an empty stream.');
    err.status = 502;
    throw err;
  }

  const reader = upstreamRes.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let fullText = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done || signal?.aborted) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) continue;
      const dataStr = line.slice(5).trim();
      if (!dataStr || dataStr === '[DONE]') continue;
      try {
        const parsed = JSON.parse(dataStr);
        const delta = parsed?.choices?.[0]?.delta?.content ?? '';
        if (delta) {
          fullText += delta;
          onDelta(delta);
        }
      } catch {
        // skip partial or comment frames
      }
    }
  }

  return { text: fullText, model, provider: 'openrouter' };
}

function normalizeUpstreamError(err) {
  if (err?.name === 'AbortError') {
    return {
      status: 504,
      message: 'The AI request timed out before completion. Please try a shorter prompt.',
    };
  }

  const rawStatus = Number(err?.status || err?.statusCode || 0);
  const rawMessage = typeof err?.message === 'string' ? err.message : '';

  if (rawStatus === 400 || /API_KEY_INVALID/i.test(rawMessage)) {
    return {
      status: 400,
      message:
        'The configured AI API key appears invalid. Verify GEMINI_API_KEY or OPENROUTER_API_KEY in your environment variables.',
    };
  }
  if (rawStatus === 403 || /PERMISSION_DENIED/i.test(rawMessage)) {
    return {
      status: 403,
      message:
        'The AI provider rejected access. Verify your API key permissions in Settings > Secrets or Hostinger environment variables.',
    };
  }
  if (rawStatus === 429 || /RESOURCE_EXHAUSTED/i.test(rawMessage)) {
    return {
      status: 429,
      message:
        'AI provider rate limit reached. Wait a moment and retry, or check your API quota.',
    };
  }
  if (rawStatus === 503) {
    return {
      status: 503,
      message: rawMessage || 'AI service is not configured on the server.',
    };
  }

  return {
    status: rawStatus >= 400 && rawStatus < 600 ? rawStatus : 502,
    message: rawMessage || 'Unable to generate AI response right now. Please try again.',
  };
}

export async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(cors(buildCorsOptions()));
  app.use(express.json({ limit: '64kb' }));

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // 1. Health Check Endpoint
  app.get('/api/health', (_req, res) => {
    const hasGemini = Boolean(getGeminiClient());
    const hasOpenRouter = Boolean(getOpenRouterApiKey());

    res.status(200).json({
      status: 'ok',
      service: 'grafino-studio',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      environment: IS_DEV ? 'development' : 'production',
      providers: {
        gemini: hasGemini,
        openrouter: hasOpenRouter,
      },
      models: {
        gemini: DEFAULT_GEMINI_MODEL,
        openrouter: DEFAULT_OPENROUTER_MODEL,
      },
    });
  });

  // 2. Server-Side AI Generation Endpoint (SSE Streaming + JSON fallback, <120s Hostinger-safe)
  app.post('/api/ai/generate', async (req, res) => {
    const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';
    if (!checkAiRateLimit(clientIp)) {
      return res.status(429).json({
        error: 'Too many AI generation requests. Please wait a minute and try again.',
      });
    }

    const validation = validateAiGeneratePayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const { prompt, mode, provider: requestedProvider, stream } = validation.data;
    const resolution = resolveAiProvider({
      requestedProvider,
      hasGeminiKey: Boolean(getGeminiClient()),
      hasOpenRouterKey: Boolean(getOpenRouterApiKey()),
    });

    if (!resolution.ok) {
      return res.status(resolution.status).json({ error: resolution.error });
    }

    const activeProvider = resolution.provider;
    const modeConfig = ALLOWED_AI_MODES[mode];
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), AI_REQUEST_TIMEOUT_MS);

    req.on('close', () => {
      if (!res.writableEnded) {
        controller.abort();
      }
    });

    if (!stream) {
      try {
        const result =
          activeProvider === 'gemini'
            ? await generateWithGemini({
                prompt,
                systemInstruction: modeConfig.systemInstruction,
                stream: false,
                onDelta: () => {},
                signal: controller.signal,
              })
            : await generateWithOpenRouter({
                prompt,
                systemInstruction: modeConfig.systemInstruction,
                stream: false,
                onDelta: () => {},
                signal: controller.signal,
              });

        clearTimeout(timeoutId);
        return res.status(200).json({
          ok: true,
          provider: result.provider,
          model: result.model,
          mode,
          text: result.text,
        });
      } catch (err) {
        clearTimeout(timeoutId);
        const normalized = normalizeUpstreamError(err);
        return res.status(normalized.status).json({ error: normalized.message });
      }
    }

    // SSE Streaming path: sends headers immediately so reverse proxies (Hostinger/LiteSpeed/Nginx) stay alive
    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const activeModel =
      activeProvider === 'gemini' ? DEFAULT_GEMINI_MODEL : DEFAULT_OPENROUTER_MODEL;

    res.write(
      formatSseEvent('meta', {
        provider: activeProvider,
        model: activeModel,
        mode,
      })
    );

    const heartbeat = setInterval(() => {
      if (!res.writableEnded) {
        res.write(': keepalive\n\n');
      }
    }, 15_000);

    try {
      const result =
        activeProvider === 'gemini'
          ? await generateWithGemini({
              prompt,
              systemInstruction: modeConfig.systemInstruction,
              stream: true,
              onDelta(delta) {
                if (!res.writableEnded) {
                  res.write(formatSseEvent('delta', { delta }));
                }
              },
              signal: controller.signal,
            })
          : await generateWithOpenRouter({
              prompt,
              systemInstruction: modeConfig.systemInstruction,
              stream: true,
              onDelta(delta) {
                if (!res.writableEnded) {
                  res.write(formatSseEvent('delta', { delta }));
                }
              },
              signal: controller.signal,
            });

      clearTimeout(timeoutId);
      clearInterval(heartbeat);

      if (!res.writableEnded) {
        res.write(
          formatSseEvent('done', {
            provider: result.provider,
            model: result.model,
            mode,
            totalCharacters: result.text.length,
          })
        );
        res.end();
      }
    } catch (err) {
      clearTimeout(timeoutId);
      clearInterval(heartbeat);
      const normalized = normalizeUpstreamError(err);
      if (!res.writableEnded) {
        res.write(
          formatSseEvent('error', {
            status: normalized.status,
            error: normalized.message,
          })
        );
        res.end();
      }
    }
  });

  // 3. Studio Forms Submission Intake Endpoint
  app.post('/api/submissions', (req, res) => {
    const validation = validateSubmissionPayload(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const record = validation.data;
    submissionLog.unshift(record);
    if (submissionLog.length > MAX_SUBMISSION_LOG) {
      submissionLog.length = MAX_SUBMISSION_LOG;
    }

    return res.status(201).json({
      ok: true,
      id: record.id,
      formType: record.formType,
      subject: record.subject,
      receivedAt: record.receivedAt,
    });
  });

  // Explicit 404 JSON for unmatched /api/* endpoints
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // 4. Frontend Serving: Vite dev middleware in development, compiled dist/ in production (Hostinger)
  if (IS_DEV) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    if (fs.existsSync(distDir)) {
      app.use(
        express.static(distDir, {
          index: 'index.html',
          maxAge: '7d',
          setHeaders(res, filePath) {
            if (filePath.endsWith('.html')) {
              res.setHeader('Cache-Control', 'no-cache');
            }
          },
        })
      );
    }

    // Wildcard SPA fallback for all non-API GET routes (Express 5 safe regex)
    app.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => {
      if (fs.existsSync(distIndexPath)) {
        return res.sendFile(distIndexPath);
      }
      return res.status(503).send(
        'Frontend build not found. Run "npm run build" before starting the server.'
      );
    });
  }

  // Centralized error handler (never leaks stack traces in production)
  app.use((err, _req, res, _next) => {
    const status = Number(err?.status || err?.statusCode || 500);
    const message =
      status >= 400 && status < 500 && err?.message
        ? err.message
        : 'Internal server error.';
    if (!res.headersSent) {
      res.status(status).json({ error: message });
    }
  });

  return app;
}

// Start HTTP server when executed directly (node server.js)
const isEntryPoint =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isEntryPoint) {
  const app = await createApp();
  const server = app.listen(PORT, HOST, () => {
    console.log(
      `Grafino Studio server listening on http://${HOST}:${PORT} (${
        IS_DEV ? 'development' : 'production'
      })`
    );
  });

  // Stay below Hostinger's 120s gateway timeout while giving SSE plenty of headroom
  server.requestTimeout = 115_000;
  server.headersTimeout = 60_000;
}
