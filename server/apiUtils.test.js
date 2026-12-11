import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatSseEvent,
  parseSseBuffer,
  resolveAiProvider,
  validateAiGeneratePayload,
  validateSubmissionPayload,
} from './apiUtils.js';

test('validateAiGeneratePayload accepts valid prompt and defaults mode/provider', () => {
  const result = validateAiGeneratePayload({
    prompt: 'Draft a launch campaign brief for a solar energy company.',
  });
  assert.equal(result.valid, true);
  assert.equal(result.data.mode, 'creative-brief');
  assert.equal(result.data.provider, 'auto');
  assert.equal(result.data.stream, true);
});

test('validateAiGeneratePayload rejects empty, oversized, or invalid mode/provider payloads', () => {
  assert.equal(validateAiGeneratePayload({ prompt: 'hi' }).valid, false);
  assert.equal(validateAiGeneratePayload({ prompt: 'a'.repeat(4001) }).valid, false);
  assert.equal(
    validateAiGeneratePayload({ prompt: 'Valid prompt', mode: 'unknown-mode' }).valid,
    false
  );
  assert.equal(
    validateAiGeneratePayload({ prompt: 'Valid prompt', provider: 'invalid' }).valid,
    false
  );
});

test('resolveAiProvider respects explicit requests and auto fallback without fabricating keys', () => {
  assert.deepEqual(
    resolveAiProvider({ requestedProvider: 'auto', hasGeminiKey: true, hasOpenRouterKey: true }),
    { ok: true, provider: 'gemini' }
  );
  assert.deepEqual(
    resolveAiProvider({ requestedProvider: 'auto', hasGeminiKey: false, hasOpenRouterKey: true }),
    { ok: true, provider: 'openrouter' }
  );
  const missing = resolveAiProvider({
    requestedProvider: 'auto',
    hasGeminiKey: false,
    hasOpenRouterKey: false,
  });
  assert.equal(missing.ok, false);
  assert.equal(missing.status, 503);

  const openRouterOnly = resolveAiProvider({
    requestedProvider: 'gemini',
    hasGeminiKey: false,
    hasOpenRouterKey: true,
  });
  assert.equal(openRouterOnly.ok, false);
  assert.equal(openRouterOnly.status, 503);
});

test('validateSubmissionPayload validates fields and sanitizes single-line headers', () => {
  const valid = validateSubmissionPayload({
    formType: 'Contact Inquiry\r\nInjected',
    subject: 'Website Redesign\tQuote',
    fields: [
      { label: 'Name', value: 'Ali Khan' },
      { label: 'Email', value: 'ali@example.com' },
    ],
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.data.formType, 'Contact Inquiry Injected');
  assert.equal(valid.data.subject, 'Website Redesign Quote');
  assert.match(valid.data.id, /^GS-/);

  assert.equal(validateSubmissionPayload({ formType: '', subject: 'Test', fields: [] }).valid, false);
});

test('SSE event formatter and buffer parser round-trip cleanly across partial chunks', () => {
  const raw =
    formatSseEvent('meta', { provider: 'gemini', model: 'gemini-4-hydrogen' }) +
    formatSseEvent('delta', { delta: 'Hello ' }) +
    'event: delta\ndata: {"delta":"world"';

  const firstPass = parseSseBuffer(raw);
  assert.equal(firstPass.events.length, 2);
  assert.equal(firstPass.events[0].event, 'meta');
  assert.equal(firstPass.events[1].data.delta, 'Hello ');
  assert.ok(firstPass.remainder.includes('world'));

  const secondPass = parseSseBuffer(firstPass.remainder + '}\n\n');
  assert.equal(secondPass.events.length, 1);
  assert.equal(secondPass.events[0].data.delta, 'world');
  assert.equal(secondPass.remainder, '');
});
