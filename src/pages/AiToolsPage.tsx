import { FormEvent, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Cpu,
  Layers,
  Loader2,
  Send,
  Square,
  Workflow,
  Zap,
} from 'lucide-react';
import { LEADERSHIP_TEAM, RoutePath, STUDIO_INFO } from '../data/studioData';
import {
  AiProviderOption,
  AiWorkbenchMode,
  streamAiGenerate,
} from '../utils/apiClient';
import { MagneticButton } from '../components/MagneticButton';
import { Reveal } from '../components/Reveal';
import { ScrambleText } from '../components/ScrambleText';
import { SpotlightCard } from '../components/SpotlightCard';
import { StudioBentoGrid } from '../components/StudioBentoGrid';
import { ThreeDShowcase } from '../components/ThreeDShowcase';

interface AiToolsPageProps {
  theme: 'dark' | 'light';
  onNavigate: (path: RoutePath) => void;
}

const AI_CAPABILITIES = [
  {
    id: 'ai-ideation',
    index: '01',
    title: 'Rapid Creative Ideation',
    icon: Zap,
    summary:
      'Accelerate brand positioning drafts, campaign concepts, and structured creative briefs in minutes instead of days.',
    detail:
      'Built to assist founders, marketers, and studios in generating structured starting points ready for human art direction.',
  },
  {
    id: 'ai-content',
    index: '02',
    title: 'Content & Copy Intelligence',
    icon: Layers,
    summary:
      'Draft SEO-aligned headlines, product descriptions, and multilingual communication tailored to your audience tone.',
    detail:
      'Pairs naturally with Grafino Studio SEO and Content Writing workflows for cohesive multi-channel publishing.',
  },
  {
    id: 'ai-workflow',
    index: '03',
    title: 'Operational Automation',
    icon: Workflow,
    summary:
      'Streamline repetitive support triage, documentation summaries, and internal team workflows with reliable prompts.',
    detail:
      'Designed for growing businesses in Pakistan and internationally looking for practical productivity gains.',
  },
  {
    id: 'ai-custom',
    index: '04',
    title: 'Custom Studio Integration',
    icon: Cpu,
    summary:
      'Connect Grafino AI Solutions with your custom software, web storefront, or customer desk via our engineering team.',
    detail:
      'Backed directly by Grafino Studio programming leadership for reliable deployment and ongoing refinement.',
  },
];

const WORKBENCH_MODES: Array<{
  id: AiWorkbenchMode;
  label: string;
  placeholder: string;
}> = [
  {
    id: 'creative-brief',
    label: 'Creative Brief',
    placeholder:
      'Describe your brand, audience, and launch objective to generate a creative direction brief...',
  },
  {
    id: 'seo-copy',
    label: 'SEO & Copy',
    placeholder:
      'Enter your product, target keywords, and location to draft high-converting website copy...',
  },
  {
    id: 'workflow-automation',
    label: 'Workflow Automation',
    placeholder:
      'Describe a repetitive business task (lead intake, support triage, reporting) to automate...',
  },
  {
    id: 'technical-spec',
    label: 'Technical Spec',
    placeholder:
      'Describe the web app, storefront, or custom software portal you want to scope...',
  },
];

const STARTER_PROMPTS: Array<{
  label: string;
  mode: AiWorkbenchMode;
  prompt: string;
}> = [
  {
    label: 'Solar Energy Brand Brief',
    mode: 'creative-brief',
    prompt:
      'Create a concise creative brief for a residential solar energy company expanding across Punjab, Pakistan, covering brand positioning, visual tone, and 3 launch deliverables.',
  },
  {
    label: 'E-Commerce SEO Homepage Copy',
    mode: 'seo-copy',
    prompt:
      'Write a hero headline, subheadline, meta description, and 3 feature blurbs for a fast-growing retail marketplace launching same-day delivery.',
  },
  {
    label: 'Client Onboarding Automation',
    mode: 'workflow-automation',
    prompt:
      'Design a 4-step automation workflow that takes a website inquiry, qualifies project scope, creates a consultation slot, and notifies our studio team on WhatsApp.',
  },
];

export function AiToolsPage({ theme, onNavigate }: AiToolsPageProps) {
  const [selectedId, setSelectedId] = useState(AI_CAPABILITIES[0].id);
  const [mode, setMode] = useState<AiWorkbenchMode>('creative-brief');
  const [provider, setProvider] = useState<AiProviderOption>('auto');
  const [prompt, setPrompt] = useState('');
  const [output, setOutput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeMeta, setActiveMeta] = useState<{
    provider: string;
    model: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const ceo = LEADERSHIP_TEAM[0];

  const activeModeObj =
    WORKBENCH_MODES.find((m) => m.id === mode) ?? WORKBENCH_MODES[0];

  const handleStop = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsGenerating(false);
  };

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (trimmed.length < 3) {
      setErrorMessage('Please enter at least 3 characters describing what you want to generate.');
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setErrorMessage(null);
    setOutput('');
    setActiveMeta(null);
    setIsGenerating(true);

    try {
      const result = await streamAiGenerate({
        prompt: trimmed,
        mode,
        provider,
        signal: controller.signal,
        onMeta: (meta) => {
          setActiveMeta({ provider: meta.provider, model: meta.model });
        },
        onDelta: (delta) => {
          setOutput((prev) => prev + delta);
        },
      });
      setActiveMeta({ provider: result.provider, model: result.model });
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to reach Grafino AI backend right now. Please try again.'
        );
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsGenerating(false);
    }
  };

  const handleCopyOutput = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="pt-24 pb-16 sm:pt-28 sm:pb-24 lg:pt-36 lg:pb-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <Reveal className="lg:col-span-7">
            <p className="font-mono-tech text-[11px] text-[#D46200] dark:text-[#EE7104] mb-4">
              <ScrambleText text="PAKISTAN'S 1ST AI · GRAFINO AI SOLUTIONS" trigger="inView" />
            </p>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-[0.98] text-balance">
              Practical intelligence built for{' '}
              <span className="font-editorial font-normal text-[#EE7104]">creators.</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#52525B] dark:text-[#9CA3AF] max-w-2xl">
              Grafino AI Solutions brings accessible, studio-grade AI workflows directly to founders, marketers, and developers. Test our live AI workbench below or launch the full platform.
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <MagneticButton
                href={STUDIO_INFO.aiPlatformUrl}
                target="_blank"
                rel="noopener noreferrer"
                showDualArrow
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#EE7104] px-7 py-3 font-mono-tech text-xs font-semibold text-white hover:bg-[#d86502] hover:shadow-[0_0_26px_rgba(238,113,4,0.45)] transition-colors duration-200"
              >
                {STUDIO_INFO.aiPlatformCta.toUpperCase()}
              </MagneticButton>
              <button
                type="button"
                onClick={() => onNavigate('/appointments')}
                className="inline-flex min-h-[48px] items-center rounded-full border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] px-7 py-3 font-mono-tech text-xs font-semibold text-[#0A0A0A] dark:text-white hover:border-[#EE7104] hover:scale-[1.03] transition-all duration-200 cursor-pointer"
              >
                BOOK AI CONSULTATION
              </button>
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-5">
            <div
              data-cursor="expand"
              className="h-[340px] sm:h-[400px] rounded-2xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#0D0D0E] overflow-hidden architectural-grid"
            >
              <ThreeDShowcase theme={theme} className="h-full w-full" />
            </div>
          </Reveal>
        </div>

        {/* Live Grafino AI Workbench (Powered by POST /api/ai/generate SSE Stream) */}
        <Reveal>
          <section
            id="ai-workbench"
            aria-label="Grafino AI Live Workbench"
            className="mt-12 sm:mt-16 rounded-2xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] p-5 sm:p-8 lg:p-10 tint-orange-top"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E5E7EB] dark:border-[#262626] pb-6">
              <div>
                <p className="font-mono-tech text-[11px] text-[#D46200] dark:text-[#EE7104] mb-2">
                  LIVE WORKBENCH · SERVER STREAMING API
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white">
                  Generate studio briefs, copy &amp;{' '}
                  <span className="font-editorial font-normal text-[#EE7104]">specs.</span>
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
                <label
                  htmlFor="ai-provider-select"
                  className="font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF] shrink-0"
                >
                  ENGINE
                </label>
                <select
                  id="ai-provider-select"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value as AiProviderOption)}
                  disabled={isGenerating}
                  className="min-h-[42px] w-full sm:w-auto max-w-full min-w-0 rounded-full border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#161616] px-4 py-1.5 font-mono-tech text-base sm:text-[11px] tracking-[0.03em] sm:tracking-[0.14em] text-[#0A0A0A] dark:text-white focus:border-[#EE7104] focus:outline-none cursor-pointer"
                >
                  <option value="auto">Auto (Gemini / OpenRouter)</option>
                  <option value="gemini">Google Gemini</option>
                  <option value="openrouter">OpenRouter</option>
                </select>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              {/* Left Input Form */}
              <form onSubmit={handleGenerate} className="lg:col-span-6 flex flex-col gap-5">
                <div>
                  <p className="font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF] mb-2.5">
                    WORKFLOW MODE
                  </p>
                  <div className="flex flex-wrap gap-2" role="tablist" aria-label="AI Workflow Mode">
                    {WORKBENCH_MODES.map((m) => {
                      const active = m.id === mode;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          disabled={isGenerating}
                          onClick={() => setMode(m.id)}
                          className={`min-h-[38px] rounded-full px-4 py-1.5 font-mono-tech text-[11px] transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#EE7104] text-white font-semibold'
                              : 'border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#161616] text-[#52525B] dark:text-[#9CA3AF] hover:border-[#EE7104] hover:text-white'
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="ai-workbench-prompt"
                    className="block font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF] mb-2"
                  >
                    PROJECT PROMPT
                  </label>
                  <textarea
                    id="ai-workbench-prompt"
                    rows={5}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={activeModeObj.placeholder}
                    maxLength={4000}
                    className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#161616] px-4 py-3 text-base sm:text-sm text-[#0A0A0A] dark:text-white placeholder:text-[#71717A] focus:border-[#EE7104] focus:outline-none resize-y"
                  />
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {STARTER_PROMPTS.map((starter) => (
                        <button
                          key={starter.label}
                          type="button"
                          disabled={isGenerating}
                          onClick={() => {
                            setMode(starter.mode);
                            setPrompt(starter.prompt);
                            setErrorMessage(null);
                          }}
                          className="rounded-full border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#161616] px-3 py-1 text-[11px] text-[#52525B] dark:text-[#9CA3AF] hover:border-[#EE7104] hover:text-white transition-colors cursor-pointer"
                        >
                          {starter.label}
                        </button>
                      ))}
                    </div>
                    <span className="font-mono-tech text-[10px] text-[#71717A] tabular-nums">
                      {prompt.length}/4000
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#EE7104] px-6 py-3 font-mono-tech text-xs font-semibold text-white hover:bg-[#d86502] hover:shadow-[0_0_24px_rgba(238,113,4,0.45)] disabled:opacity-60 transition-all duration-200 cursor-pointer"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>STREAMING RESPONSE...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5" />
                        <span>GENERATE WITH GRAFINO AI</span>
                      </>
                    )}
                  </button>

                  {isGenerating && (
                    <button
                      type="button"
                      onClick={handleStop}
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#262626] bg-[#161616] px-5 py-3 font-mono-tech text-xs font-semibold text-white hover:border-[#EE7104] transition-colors cursor-pointer"
                    >
                      <Square className="h-3.5 w-3.5 fill-current text-[#EE7104]" />
                      <span>STOP</span>
                    </button>
                  )}
                </div>
              </form>

              {/* Right Streaming Output Panel */}
              <div className="lg:col-span-6 flex flex-col rounded-xl border border-[#E5E7EB] dark:border-[#262626] bg-[#0B0B0C] p-5 min-h-[300px]">
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2 font-mono-tech text-[10px] text-[#9CA3AF]">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isGenerating
                          ? 'bg-[#EE7104] animate-pulse'
                          : output
                            ? 'bg-emerald-400'
                            : 'bg-[#52525B]'
                      }`}
                    />
                    <span>
                      {activeMeta
                        ? `${activeMeta.provider.toUpperCase()} · ${activeMeta.model}`
                        : 'GRAFINO AI OUTPUT'}
                    </span>
                  </div>

                  {output && (
                    <button
                      type="button"
                      onClick={handleCopyOutput}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 font-mono-tech text-[10px] text-white/85 hover:border-[#EE7104] hover:text-white transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3 text-[#EE7104]" />
                          <span>COPIED</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>COPY</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-xs text-red-200"
                  >
                    <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">{errorMessage}</p>
                  </div>
                )}

                <div
                  data-testid="ai-workbench-output"
                  className="mt-4 flex-1 overflow-y-auto max-h-[380px] text-sm leading-relaxed text-[#E4E4E7] whitespace-pre-wrap"
                >
                  {output ? (
                    output
                  ) : !errorMessage ? (
                    <p className="text-[#71717A] text-xs leading-relaxed">
                      Choose a workflow mode, click a starter prompt or type your brief, and press{' '}
                      <span className="text-white font-semibold">GENERATE WITH GRAFINO AI</span>. Responses stream live over Server-Sent Events from your backend server.
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        {/* CEO Vision Statement */}
        <Reveal>
          <section className="mt-16 rounded-2xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] p-7 sm:p-10 tint-orange-top">
            <p className="font-mono-tech text-[11px] text-[#D46200] dark:text-[#EE7104]">
              FOUNDER&apos;S VISION
            </p>
            <blockquote className="mt-4 font-display text-2xl sm:text-3xl font-semibold leading-snug text-[#0A0A0A] dark:text-white max-w-4xl">
              &ldquo;{ceo.quote}&rdquo;
            </blockquote>
            <p className="mt-5 text-sm font-medium text-[#0A0A0A] dark:text-white">
              {ceo.name}{' '}
              <span className="text-[#52525B] dark:text-[#9CA3AF] font-normal">
                · {ceo.role}, {ceo.organization}
              </span>
            </p>
          </section>
        </Reveal>

        {/* Interactive Bento Grid with Live Micro-Previews */}
        <StudioBentoGrid onNavigate={onNavigate} variant="ai" />

        {/* Interactive Capability Cards */}
        <section className="mt-16">
          <p className="font-mono-tech text-[11px] text-[#D46200] dark:text-[#EE7104] mb-3">
            <ScrambleText text="PLATFORM CAPABILITIES" trigger="inView" />
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0A0A0A] dark:text-white mb-8">
            Inspect how Grafino AI accelerates delivery
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {AI_CAPABILITIES.map((cap, idx) => {
              const Icon = cap.icon;
              const active = selectedId === cap.id;
              return (
                <Reveal key={cap.id} delay={idx * 0.06} className="h-full">
                  <SpotlightCard className="h-full">
                    <button
                      type="button"
                      data-cursor="expand"
                      onClick={() => setSelectedId(cap.id)}
                      aria-pressed={active}
                      className={`flex h-full w-full flex-col justify-between rounded-[15px] border p-6 text-left transition-all duration-300 hover:-translate-y-0.5 cursor-pointer ${
                        active
                          ? 'border-[#EE7104] bg-[#FFFFFF] dark:bg-[#141414] tint-orange-top'
                          : 'border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] hover:border-[#EE7104]/60'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between font-mono-tech text-[10px]">
                          <span className="text-[#D46200] dark:text-[#EE7104]">{cap.index}</span>
                          <Icon className="h-4 w-4 text-[#EE7104]" />
                        </div>
                        <h3 className="mt-5 font-display text-xl font-bold text-[#0A0A0A] dark:text-white">
                          {cap.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#52525B] dark:text-[#9CA3AF]">
                          {cap.summary}
                        </p>
                      </div>
                      <p className="mt-5 border-t border-[#E5E7EB] dark:border-[#262626] pt-4 text-xs text-[#0A0A0A] dark:text-[#D4D4D8]">
                        {cap.detail}
                      </p>
                    </button>
                  </SpotlightCard>
                </Reveal>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
