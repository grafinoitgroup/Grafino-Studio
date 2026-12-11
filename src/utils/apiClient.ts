export type AiWorkbenchMode =
  | 'creative-brief'
  | 'seo-copy'
  | 'workflow-automation'
  | 'technical-spec';

export type AiProviderOption = 'auto' | 'gemini' | 'openrouter';

export interface AiGenerateMeta {
  provider: string;
  model: string;
  mode: string;
}

export interface StreamAiOptions {
  prompt: string;
  mode: AiWorkbenchMode;
  provider?: AiProviderOption;
  signal?: AbortSignal;
  onMeta?: (meta: AiGenerateMeta) => void;
  onDelta?: (delta: string) => void;
}

export interface StreamAiResult {
  text: string;
  provider: string;
  model: string;
}

export async function streamAiGenerate({
  prompt,
  mode,
  provider = 'auto',
  signal,
  onMeta,
  onDelta,
}: StreamAiOptions): Promise<StreamAiResult> {
  const response = await fetch('/api/ai/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream, application/json',
    },
    body: JSON.stringify({
      prompt,
      mode,
      provider,
      stream: true,
    }),
    signal,
  });

  const contentType = response.headers.get('content-type') || '';

  if (!response.ok) {
    let errorMessage = `Request failed with HTTP ${response.status}.`;
    try {
      const payload = await response.json();
      if (typeof payload?.error === 'string' && payload.error.trim()) {
        errorMessage = payload.error;
      }
    } catch {
      // ignore non-JSON error payload
    }
    throw new Error(errorMessage);
  }

  // Fallback if backend returned standard JSON instead of SSE
  if (contentType.includes('application/json')) {
    const payload = await response.json();
    const text = typeof payload?.text === 'string' ? payload.text : '';
    const resolvedProvider = String(payload?.provider || provider);
    const resolvedModel = String(payload?.model || '');
    onMeta?.({ provider: resolvedProvider, model: resolvedModel, mode });
    if (text) onDelta?.(text);
    return { text, provider: resolvedProvider, model: resolvedModel };
  }

  if (!response.body) {
    throw new Error('Server returned an empty response stream.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let fullText = '';
  let resolvedProvider: string = provider;
  let resolvedModel = '';

  const processBlock = (block: string) => {
    if (!block.trim()) return;
    let eventName = 'message';
    const dataLines: string[] = [];

    for (const line of block.split('\n')) {
      if (line.startsWith(':')) continue;
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (dataLines.length === 0) return;
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(dataLines.join('\n')) as Record<string, unknown>;
    } catch {
      return;
    }

    if (eventName === 'meta') {
      resolvedProvider = String(parsed.provider || resolvedProvider);
      resolvedModel = String(parsed.model || resolvedModel);
      onMeta?.({
        provider: resolvedProvider,
        model: resolvedModel,
        mode: String(parsed.mode || mode),
      });
    } else if (eventName === 'delta') {
      const delta = typeof parsed.delta === 'string' ? parsed.delta : '';
      if (delta) {
        fullText += delta;
        onDelta?.(delta);
      }
    } else if (eventName === 'done') {
      resolvedProvider = String(parsed.provider || resolvedProvider);
      resolvedModel = String(parsed.model || resolvedModel);
    } else if (eventName === 'error') {
      const errMsg =
        typeof parsed.error === 'string' && parsed.error.trim()
          ? parsed.error
          : 'AI generation failed on the server.';
      throw new Error(errMsg);
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');

    const blocks = buffer.split('\n\n');
    buffer = blocks.pop() ?? '';
    for (const block of blocks) {
      processBlock(block);
    }
  }

  if (buffer.trim()) {
    processBlock(buffer);
  }

  return {
    text: fullText,
    provider: resolvedProvider,
    model: resolvedModel,
  };
}

export interface StudioSubmissionResponse {
  ok: boolean;
  id: string;
  formType: string;
  subject: string;
  receivedAt: string;
}

export async function submitStudioForm(payload: {
  formType: string;
  subject: string;
  fields: Array<{ label: string; value: string }>;
}): Promise<StudioSubmissionResponse | null> {
  try {
    const response = await fetch('/api/submissions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return null;
    }
    return (await response.json()) as StudioSubmissionResponse;
  } catch {
    return null;
  }
}
