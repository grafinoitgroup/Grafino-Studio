import { useState } from 'react';
import { ArrowUpRight, Terminal, TrendingUp } from 'lucide-react';
import { RoutePath, STUDIO_INFO } from '../data/studioData';
import { Reveal } from './Reveal';
import { ScrambleText } from './ScrambleText';
import { SpotlightCard } from './SpotlightCard';

interface StudioBentoGridProps {
  onNavigate: (path: RoutePath) => void;
  variant?: 'ai' | 'services';
}

const PROMPT_PRESETS = [
  {
    id: 'brand',
    label: 'BRAND BRIEF',
    prompt: 'Structure a visual identity system & launch kit for a retail brand',
    output: 'Palette architecture, typography scale, print specs & web mockup queued.',
  },
  {
    id: 'seo',
    label: 'SEO AUDIT',
    prompt: 'Map technical SEO improvements to elevate core speed & search rank',
    output: 'Semantic markup, CWV optimization & keyword architecture synchronized.',
  },
  {
    id: 'software',
    label: 'WORKFLOW SPEC',
    prompt: 'Blueprint a custom client portal integrated with Grafino AI triage',
    output: 'Modular API endpoints, role views & automated ticket routing ready.',
  },
] as const;

const BRAND_SWATCHES = [
  {
    hex: '#EE7104',
    name: 'Grafino Orange',
    role: 'Primary CTA & Architectural Accent',
  },
  {
    hex: '#EB448B',
    name: 'Studio Magenta',
    role: 'Creative Identity & Sonic Energy',
  },
  {
    hex: '#30B7F5',
    name: 'Signal Cyan',
    role: 'Engineering Systems & SEO Precision',
  },
] as const;

const DEPLOY_LINES = [
  { step: '01', label: 'DESIGN TOKENS & BRAND SYSTEM', status: 'VERIFIED' },
  { step: '02', label: 'RESPONSIVE WEB + SEO BUILD', status: '+60% PERF' },
  { step: '03', label: 'GRAFINO AI WORKFLOW ENDPOINT', status: 'LIVE' },
] as const;

/**
 * Asymmetric editorial Bento grid with 4 live CSS/SVG micro-previews:
 * 1) Pulsing AI prompt/response typing bar (grafinoai.qzz.io)
 * 2) Live animated SEO growth sparkline SVG
 * 3) Interactive brand color-swatch strip (#EE7104, #EB448B, #30B7F5)
 * 4) Animated code-deploy terminal line indicator
 */
export function StudioBentoGrid({ onNavigate, variant = 'ai' }: StudioBentoGridProps) {
  const [activePromptIdx, setActivePromptIdx] = useState(0);
  const [activeSwatchIdx, setActiveSwatchIdx] = useState(0);

  const activePrompt = PROMPT_PRESETS[activePromptIdx];
  const activeSwatch = BRAND_SWATCHES[activeSwatchIdx];

  return (
    <section
      data-testid="studio-bento-grid"
      aria-label="Live Studio Systems & Micro-Previews"
      className="mt-16"
    >
      <Reveal>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <p className="font-mono-tech text-[11px] text-[#D46200] dark:text-[#EE7104] mb-3">
              <ScrambleText
                text={
                  variant === 'ai'
                    ? 'LIVE STUDIO ENGINE / GRAFINO AI'
                    : 'STUDIO SYSTEMS / LIVE MICRO-PREVIEWS'
                }
                trigger="inView"
              />
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-[1.02]">
              Design, engineering &amp; AI in{' '}
              <span className="font-editorial font-normal text-[#EE7104]">motion.</span>
            </h2>
          </div>

          <a
            href={STUDIO_INFO.aiPlatformUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-[#52525B] dark:text-[#9CA3AF] hover:text-[#EE7104] transition-colors"
          >
            <span>GRAFINOAI.QZZ.IO</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#EE7104]" />
          </a>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 1. Pulsing AI Prompt/Response Typing Bar */}
        <Reveal className="lg:col-span-7">
          <SpotlightCard className="h-full">
            <div
              data-cursor="expand"
              className="flex h-full flex-col justify-between rounded-[15px] border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] p-5 sm:p-7 tint-orange-top"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px]">
                  <span className="inline-flex items-center gap-2 text-[#D46200] dark:text-[#EE7104]">
                    <span className="h-2 w-2 rounded-full bg-[#EE7104] bento-pulse-dot" />
                    <span>01 · GRAFINO AI LIVE PROMPT BAR</span>
                  </span>
                  <span className="text-[#52525B] dark:text-[#9CA3AF]">GRAFINOAI.QZZ.IO</span>
                </div>

                <h3 className="mt-4 font-display text-xl sm:text-2xl font-bold text-[#0A0A0A] dark:text-white">
                  Instant Creative &amp; Technical Prompt Synthesis
                </h3>

                {/* Interactive preset switcher */}
                <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="AI Prompt Preview Modes">
                  {PROMPT_PRESETS.map((preset, idx) => (
                    <button
                      key={preset.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === activePromptIdx}
                      onClick={() => setActivePromptIdx(idx)}
                      className={`rounded-full px-3 py-1 font-mono-tech text-[10px] transition-colors cursor-pointer ${
                        idx === activePromptIdx
                          ? 'bg-[#EE7104] text-white'
                          : 'border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#161616] text-[#52525B] dark:text-[#9CA3AF] hover:border-[#EE7104]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Live typing prompt/response container */}
                <div className="mt-5 rounded-xl border border-[#E5E7EB] dark:border-[#262626] bg-[#0B0B0C] p-4 text-left text-white">
                  <div className="flex items-center justify-between gap-2 font-mono-tech text-[9px] text-[#9CA3AF] pb-2.5 border-b border-white/10">
                    <span>PROMPT INPUT</span>
                    <span className="text-[#EE7104]">ACTIVE STREAM</span>
                  </div>
                  <p className="mt-3 font-mono text-xs text-white/95 leading-relaxed">
                    <span className="text-[#EE7104] mr-2">&gt;</span>
                    <span>{activePrompt.prompt}</span>
                    <span
                      aria-hidden="true"
                      className="bento-cursor-blink ml-1 inline-block h-3.5 w-1.5 align-middle bg-[#EE7104]"
                    />
                  </p>
                  <div className="mt-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5">
                    <p className="font-mono-tech text-[9px] text-[#30B7F5]">RESPONSE PIPELINE</p>
                    <p className="mt-1 text-xs text-[#D4D4D8]">{activePrompt.output}</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#E5E7EB] dark:border-[#262626] pt-4">
                <span className="font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF]">
                  PAKISTAN&apos;S 1ST AI PLATFORM
                </span>
                <a
                  href={STUDIO_INFO.aiPlatformUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-semibold text-[#D46200] dark:text-[#EE7104] hover:underline"
                >
                  <span>LAUNCH PLATFORM</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </SpotlightCard>
        </Reveal>

        {/* 2. Live Animated SEO Growth Sparkline SVG */}
        <Reveal delay={0.07} className="lg:col-span-5">
          <SpotlightCard className="h-full">
            <div
              data-cursor="expand"
              className="flex h-full flex-col justify-between rounded-[15px] border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] p-5 sm:p-7 tint-cyan-top"
            >
              <div>
                <div className="flex items-center justify-between font-mono-tech text-[10px]">
                  <span className="text-[#D46200] dark:text-[#EE7104]">02 · SEO VELOCITY</span>
                  <TrendingUp className="h-4 w-4 text-[#30B7F5]" />
                </div>

                <div className="mt-4 flex items-baseline gap-3">
                  <span className="font-display text-4xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white tabular-nums">
                    +60%
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF]">
                    WEB PERFORMANCE LIFT
                  </span>
                </div>

                {/* Live Animated Sparkline SVG */}
                <div className="mt-5 rounded-xl border border-[#E5E7EB] dark:border-[#262626] bg-[#0B0B0C] p-4">
                  <svg
                    viewBox="0 0 280 96"
                    className="h-24 w-full overflow-visible"
                    role="img"
                    aria-label="Animated SEO and website performance growth curve showing plus 60 percent improvement"
                  >
                    <defs>
                      <linearGradient id="seoSparkGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#EE7104" stopOpacity="0.32" />
                        <stop offset="100%" stopColor="#EE7104" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <line x1="0" y1="24" x2="280" y2="24" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />
                    <line x1="0" y1="56" x2="280" y2="56" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />
                    <path
                      d="M 6 82 C 44 78, 66 64, 98 58 C 132 51, 154 62, 188 38 C 216 18, 246 24, 272 10 L 272 90 L 6 90 Z"
                      fill="url(#seoSparkGrad)"
                    />
                    <path
                      d="M 6 82 C 44 78, 66 64, 98 58 C 132 51, 154 62, 188 38 C 216 18, 246 24, 272 10"
                      fill="none"
                      stroke="#EE7104"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      className="bento-sparkline-path"
                    />
                    <circle cx="272" cy="10" r="4.5" fill="#EE7104" className="bento-pulse-dot" />
                    <circle cx="272" cy="10" r="9" fill="rgba(238,113,4,0.22)" />
                  </svg>
                  <div className="mt-2 flex items-center justify-between font-mono-tech text-[9px] text-[#9CA3AF]">
                    <span>AUDIT</span>
                    <span>ARCHITECTURE</span>
                    <span className="text-[#EE7104]">RANKED</span>
                  </div>
                </div>
              </div>

              <p className="mt-5 text-xs leading-relaxed text-[#52525B] dark:text-[#9CA3AF]">
                Structured technical SEO, fast rendering budgets, and search visibility across 500 launched websites.
              </p>
            </div>
          </SpotlightCard>
        </Reveal>

        {/* 3. Interactive Brand Color-Swatch Strip */}
        <Reveal delay={0.1} className="lg:col-span-5">
          <SpotlightCard className="h-full">
            <div
              data-cursor="expand"
              className="flex h-full flex-col justify-between rounded-[15px] border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] p-5 sm:p-7 tint-magenta-top"
            >
              <div>
                <div className="flex items-center justify-between font-mono-tech text-[10px]">
                  <span className="text-[#D46200] dark:text-[#EE7104]">03 · BRAND SYSTEMS</span>
                  <span className="text-[#52525B] dark:text-[#9CA3AF] tabular-nums">
                    {activeSwatch.hex}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-xl font-bold text-[#0A0A0A] dark:text-white">
                  Interactive Palette Discipline
                </h3>

                {/* Swatch Strip */}
                <div
                  className="mt-5 grid grid-cols-3 gap-2.5"
                  role="radiogroup"
                  aria-label="Inspect Grafino Studio signature color tokens"
                >
                  {BRAND_SWATCHES.map((swatch, idx) => {
                    const selected = idx === activeSwatchIdx;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onMouseEnter={() => setActiveSwatchIdx(idx)}
                        onClick={() => setActiveSwatchIdx(idx)}
                        className={`group flex flex-col justify-between rounded-xl border p-3 text-left transition-all duration-200 cursor-pointer ${
                          selected
                            ? 'border-[#0A0A0A] dark:border-white scale-[1.02]'
                            : 'border-[#E5E7EB] dark:border-[#262626] opacity-80 hover:opacity-100'
                        }`}
                      >
                        <span
                          className="block h-10 w-full rounded-lg"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <span className="mt-2.5 font-mono-tech text-[9px] text-[#0A0A0A] dark:text-white tabular-nums">
                          {swatch.hex}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Live specimen bar reacting to selected swatch */}
                <div className="mt-4 rounded-xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#161616] p-3.5">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-3 w-3 rounded-full shrink-0 transition-colors duration-300"
                      style={{ backgroundColor: activeSwatch.hex }}
                    />
                    <span className="font-display text-sm font-bold text-[#0A0A0A] dark:text-white">
                      {activeSwatch.name}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#52525B] dark:text-[#9CA3AF]">
                    {activeSwatch.role}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="mt-5 inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-semibold text-[#0A0A0A] dark:text-white hover:text-[#EE7104] transition-colors cursor-pointer"
              >
                <span>REQUEST IDENTITY DEMO</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#EE7104]" />
              </button>
            </div>
          </SpotlightCard>
        </Reveal>

        {/* 4. Animated Code-Deploy Terminal Line Indicator */}
        <Reveal delay={0.14} className="lg:col-span-7">
          <SpotlightCard className="h-full">
            <div
              data-cursor="expand"
              className="flex h-full flex-col justify-between rounded-[15px] border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] p-5 sm:p-7 tint-orange-top"
            >
              <div>
                <div className="flex items-center justify-between font-mono-tech text-[10px]">
                  <span className="text-[#D46200] dark:text-[#EE7104]">
                    04 · PRODUCTION DEPLOY PIPELINE
                  </span>
                  <Terminal className="h-4 w-4 text-[#EE7104]" />
                </div>

                <h3 className="mt-4 font-display text-xl sm:text-2xl font-bold text-[#0A0A0A] dark:text-white">
                  From Design System to Shipped Software
                </h3>

                {/* Terminal Box */}
                <div className="mt-5 rounded-xl border border-[#E5E7EB] dark:border-[#262626] bg-[#0B0B0C] p-4 font-mono text-xs text-white">
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#EE7104]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#EB448B]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#30B7F5]" />
                    </div>
                    <span className="font-mono-tech text-[9px] text-[#9CA3AF]">
                      GRAFINO BUILD ENGINE
                    </span>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {DEPLOY_LINES.map((line) => (
                      <div
                        key={line.step}
                        className="flex items-center justify-between gap-3 text-[11px]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-[#EE7104] shrink-0">{line.step}</span>
                          <span className="truncate text-white/90">{line.label}</span>
                        </div>
                        <span className="font-mono-tech text-[9px] text-[#30B7F5] shrink-0">
                          {line.status}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Animated scanning deploy progress line */}
                  <div className="mt-4 pt-3 border-t border-white/10">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[9px] text-[#9CA3AF] mb-1.5">
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <span className="text-[#EE7104]">$</span>
                        <span className="truncate">deploy --studio=grafino --verified</span>
                        <span
                          aria-hidden="true"
                          className="bento-cursor-blink inline-block h-3 w-1.5 shrink-0 bg-[#EE7104]"
                        />
                      </span>
                      <span className="text-white tabular-nums shrink-0">1,200 SHIPPED</span>
                    </div>
                    <div className="relative h-1 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="bento-terminal-scan absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-[#EE7104] to-transparent" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#E5E7EB] dark:border-[#262626] pt-4">
                <span className="font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF]">
                  85% REPEAT CLIENT RETENTION
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('/appointments')}
                  className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-semibold text-[#D46200] dark:text-[#EE7104] hover:underline cursor-pointer"
                >
                  <span>SCHEDULE TECHNICAL CALL</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </SpotlightCard>
        </Reveal>
      </div>
    </section>
  );
}
