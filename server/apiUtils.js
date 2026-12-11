export const ALLOWED_AI_MODES = {
  'creative-brief': {
    label: 'Creative Brief',
    systemInstruction:
      'You are Grafino AI, the studio creative strategist at Grafino Studio (Haroonabad, Pakistan). Produce concise, actionable brand strategy, positioning, and creative direction briefs in clean plain text with crisp headings and bullet points. Keep responses under 450 words so they stream rapidly.',
  },
  'seo-copy': {
    label: 'SEO & Copy',
    systemInstruction:
      'You are Grafino AI, the SEO and conversion copywriter at Grafino Studio. Produce high-converting website copy, headlines, meta tags, and search-aligned outlines with zero fluff. Keep responses under 450 words.',
  },
  'workflow-automation': {
    label: 'Workflow Automation',
    systemInstruction:
      'You are Grafino AI, the operations automation architect at Grafino Studio. Design practical, step-by-step AI and software workflow blueprints for businesses, covering triggers, tools, handoffs, and KPIs. Keep responses under 450 words.',
  },
  'technical-spec': {
    label: 'Technical Spec',
    systemInstruction:
      'You are Grafino AI, the full-stack software architect at Grafino Studio. Outline clean web/SaaS architecture specs, API endpoints, data models, and launch milestones concisely in under 450 words.',
  },
};

export const ALLOWED_AI_PROVIDERS = ['auto', 'gemini', 'openrouter'];

export const MAX_PROMPT_LENGTH = 4000;
export const MIN_PROMPT_LENGTH = 3;

export function validateAiGeneratePayload(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  const rawPrompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (rawPrompt.length < MIN_PROMPT_LENGTH) {
    return {
      valid: false,
      error: `Prompt must be at least ${MIN_PROMPT_LENGTH} characters long.`,
    };
  }
  if (rawPrompt.length > MAX_PROMPT_LENGTH) {
    return {
      valid: false,
      error: `Prompt must not exceed ${MAX_PROMPT_LENGTH} characters.`,
    };
  }

  const requestedMode =
    typeof body.mode === 'string' && body.mode.trim()
      ? body.mode.trim()
      : 'creative-brief';
  if (!Object.prototype.hasOwnProperty.call(ALLOWED_AI_MODES, requestedMode)) {
    return {
      valid: false,
      error: `Unsupported mode "${requestedMode}". Allowed modes: ${Object.keys(ALLOWED_AI_MODES).join(', ')}.`,
    };
  }

  const requestedProvider =
    typeof body.provider === 'string' && body.provider.trim()
      ? body.provider.trim().toLowerCase()
      : 'auto';
  if (!ALLOWED_AI_PROVIDERS.includes(requestedProvider)) {
    return {
      valid: false,
      error: `Unsupported provider "${requestedProvider}". Allowed providers: ${ALLOWED_AI_PROVIDERS.join(', ')}.`,
    };
  }

  const stream = body.stream !== false;

  return {
    valid: true,
    data: {
      prompt: rawPrompt,
      mode: requestedMode,
      provider: requestedProvider,
      stream,
    },
  };
}

export function resolveAiProvider({
  requestedProvider = 'auto',
  hasGeminiKey = false,
  hasOpenRouterKey = false,
}) {
  if (requestedProvider === 'gemini') {
    if (!hasGeminiKey) {
      return {
        ok: false,
        status: 503,
        error:
          'GEMINI_API_KEY is not configured on the server. Add it in your hosting environment variables (or AI Studio Settings > Secrets).',
      };
    }
    return { ok: true, provider: 'gemini' };
  }

  if (requestedProvider === 'openrouter') {
    if (!hasOpenRouterKey) {
      return {
        ok: false,
        status: 503,
        error:
          'OPENROUTER_API_KEY is not configured on the server. Add it in your hosting environment variables.',
      };
    }
    return { ok: true, provider: 'openrouter' };
  }

  // auto mode: prefer Gemini, fall back to OpenRouter
  if (hasGeminiKey) {
    return { ok: true, provider: 'gemini' };
  }
  if (hasOpenRouterKey) {
    return { ok: true, provider: 'openrouter' };
  }

  return {
    ok: false,
    status: 503,
    error:
      'No AI provider API key is configured on the server. Set GEMINI_API_KEY or OPENROUTER_API_KEY in your server environment variables.',
  };
}

export function sanitizeSingleLine(value, maxLength = 300) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLength);
}

export function validateSubmissionPayload(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Submission payload must be a JSON object.' };
  }

  const formType = sanitizeSingleLine(body.formType, 80);
  const subject = sanitizeSingleLine(body.subject, 180);
  if (!formType) {
    return { valid: false, error: 'formType is required.' };
  }
  if (!subject) {
    return { valid: false, error: 'subject is required.' };
  }

  const rawFields = Array.isArray(body.fields) ? body.fields : [];
  if (rawFields.length === 0 || rawFields.length > 25) {
    return {
      valid: false,
      error: 'fields must contain between 1 and 25 entries.',
    };
  }

  const fields = [];
  for (const entry of rawFields) {
    if (!entry || typeof entry !== 'object') continue;
    const label = sanitizeSingleLine(entry.label, 80);
    const value =
      typeof entry.value === 'string'
        ? entry.value.trim().slice(0, 2000)
        : '';
    if (label && value) {
      fields.push({ label, value });
    }
  }

  if (fields.length === 0) {
    return { valid: false, error: 'At least one non-empty field is required.' };
  }

  const id = `GS-${Date.now().toString(36).slice(-5).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 5)
    .toUpperCase()}`;

  return {
    valid: true,
    data: {
      id,
      formType,
      subject,
      fields,
      receivedAt: new Date().toISOString(),
    },
  };
}

export function formatSseEvent(eventName, payload) {
  return `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`;
}

export function parseSseBuffer(buffer) {
  const events = [];
  const normalized = buffer.replace(/\r\n/g, '\n');
  const blocks = normalized.split('\n\n');
  const remainder = blocks.pop() ?? '';

  for (const block of blocks) {
    if (!block.trim()) continue;
    let eventName = 'message';
    const dataLines = [];
    for (const line of block.split('\n')) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }
    if (dataLines.length > 0) {
      const rawData = dataLines.join('\n');
      try {
        events.push({ event: eventName, data: JSON.parse(rawData) });
      } catch {
        events.push({ event: eventName, data: rawData });
      }
    }
  }

  return { events, remainder };
}
