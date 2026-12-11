import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, MousePointer2 } from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { AGILE_STEPS, RoutePath } from '../data/studioData';
import { Reveal } from './Reveal';

interface AgileFrameworkSectionProps {
  onNavigate: (path: RoutePath) => void;
}

function MacBookDashboardMockup() {
  return (
    <div
      data-testid="agile-macbook-mockup"
      className="relative mx-auto w-full max-w-[600px] select-none"
    >
      {/* Subtle ambient orange + cyan backlight behind screen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-3xl opacity-55 dark:opacity-70"
        style={{
          background:
            'radial-gradient(60% 60% at 50% 45%, rgba(238, 113, 4, 0.18) 0%, rgba(48, 183, 245, 0.08) 45%, transparent 75%)',
        }}
      />

      {/* MacBook Lid / Display Bezel */}
      <div className="relative rounded-t-[20px] rounded-b-[6px] border-[2px] border-[#D4D4D8] dark:border-[#323238] bg-[#0B0B0D] p-2.5 sm:p-3 shadow-[0_24px_64px_rgba(0,0,0,0.22)] dark:shadow-[0_28px_72px_rgba(0,0,0,0.7)]">
        {/* Top Camera Notch */}
        <div
          aria-hidden="true"
          className="mx-auto mb-2 flex h-2.5 w-20 items-center justify-center rounded-b-md bg-[#18181B]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#27272A] ring-1 ring-[#3F3F46]" />
        </div>

        {/* Live Animated Studio Project Dashboard Viewport */}
        <div className="relative overflow-hidden rounded-[10px] border border-[#222226] bg-[#08080A] p-2.5 sm:p-4 text-white">
          {/* Top Window Bar */}
          <div className="flex items-center justify-between gap-2 border-b border-[#1E1E22] pb-2 sm:pb-2.5">
            <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
              <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0 rounded-full bg-[#EB448B]/80" />
              <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0 rounded-full bg-[#EE7104]/85" />
              <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0 rounded-full bg-[#30B7F5]/80" />
              <span className="ml-1 sm:ml-2 truncate font-mono-tech text-[7px] sm:text-[9px] text-[#9CA3AF]">
                GRAFINO SPRINT OS · LIVE DELIVERY
              </span>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 sm:gap-1.5 font-mono-tech text-[7px] sm:text-[9px] text-[#EE7104]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#EE7104] bento-pulse-dot" />
              SPRINT 04
            </span>
          </div>

          {/* KPI Metric Strip */}
          <div className="mt-2.5 sm:mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
            <div className="rounded-lg border border-[#1E1E22] bg-[#101014] p-1.5 sm:p-2.5">
              <p className="font-mono-tech text-[7px] sm:text-[8px] text-[#71717A] truncate">VELOCITY</p>
              <p className="mt-1 font-display text-xs sm:text-base font-extrabold text-white tabular-nums">
                +60%
              </p>
              <div className="mt-1.5 h-1 w-full rounded-full bg-[#1E1E24] overflow-hidden">
                <div className="h-full w-4/5 rounded-full bg-[#EE7104] macbook-bar-pulse" />
              </div>
            </div>
            <div className="rounded-lg border border-[#1E1E22] bg-[#101014] p-1.5 sm:p-2.5">
              <p className="font-mono-tech text-[7px] sm:text-[8px] text-[#71717A] truncate">SATISFACTION</p>
              <p className="mt-1 font-display text-xs sm:text-base font-extrabold text-white tabular-nums">
                +45%
              </p>
              <div className="mt-1.5 h-1 w-full rounded-full bg-[#1E1E24] overflow-hidden">
                <div
                  className="h-full w-3/4 rounded-full bg-[#30B7F5] macbook-bar-pulse"
                  style={{ animationDelay: '0.9s' }}
                />
              </div>
            </div>
            <div className="rounded-lg border border-[#1E1E22] bg-[#101014] p-1.5 sm:p-2.5">
              <p className="font-mono-tech text-[7px] sm:text-[8px] text-[#71717A] truncate">RETENTION</p>
              <p className="mt-1 font-display text-xs sm:text-base font-extrabold text-white tabular-nums">
                85%
              </p>
              <div className="mt-1.5 h-1 w-full rounded-full bg-[#1E1E24] overflow-hidden">
                <div
                  className="h-full w-[88%] rounded-full bg-[#EB448B] macbook-bar-pulse"
                  style={{ animationDelay: '1.6s' }}
                />
              </div>
            </div>
          </div>

          {/* 3-Column Kanban Delivery Board */}
          <div className="mt-2.5 sm:mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
            <div className="rounded-lg border border-[#1E1E22] bg-[#0D0D10] p-1.5 sm:p-2">
              <p className="font-mono-tech text-[7px] sm:text-[8px] text-[#9CA3AF] mb-1.5 sm:mb-2 truncate">
                DISCOVER
              </p>
              <div className="space-y-1.5">
                <div className="rounded border border-[#222228] bg-[#141418] p-1.5">
                  <div className="h-1.5 w-3/4 rounded bg-white/75" />
                  <div className="mt-1.5 h-1 w-1/2 rounded bg-[#EE7104]/70" />
                </div>
                <div className="rounded border border-[#222228] bg-[#141418] p-1.5">
                  <div className="h-1.5 w-2/3 rounded bg-white/50" />
                  <div className="mt-1.5 h-1 w-2/5 rounded bg-[#30B7F5]/60" />
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[#EE7104]/35 bg-[#120E0B] p-1.5 sm:p-2">
              <p className="font-mono-tech text-[7px] sm:text-[8px] text-[#EE7104] mb-1.5 sm:mb-2 truncate">
                IN BUILD
              </p>
              <div className="space-y-1.5">
                <div className="rounded border border-[#EE7104]/40 bg-[#181310] p-1.5">
                  <div className="flex items-center justify-between">
                    <span className="h-1.5 w-2/3 rounded bg-white/90" />
                    <span className="h-1.5 w-1.5 rounded-full bg-[#EE7104]" />
                  </div>
                  <div className="mt-2 h-1 w-full rounded bg-[#27272A] overflow-hidden">
                    <div
                      className="h-full w-4/5 rounded bg-[#EE7104] macbook-bar-pulse"
                      style={{ animationDelay: '0.4s' }}
                    />
                  </div>
                </div>
                <div className="rounded border border-[#24242A] bg-[#141418] p-1.5">
                  <div className="h-1.5 w-4/5 rounded bg-white/65" />
                  <div className="mt-1.5 h-1 w-3/5 rounded bg-[#EB448B]/75" />
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-[#1E1E22] bg-[#0D0D10] p-1.5 sm:p-2">
              <p className="font-mono-tech text-[7px] sm:text-[8px] text-[#30B7F5] mb-1.5 sm:mb-2 truncate">
                SHIPPED
              </p>
              <div className="space-y-1.5">
                <div className="rounded border border-[#222228] bg-[#141418] p-1.5 flex items-center justify-between">
                  <div className="h-1.5 w-2/3 rounded bg-white/75" />
                  <CheckCircle2 className="h-2.5 w-2.5 text-[#30B7F5]" />
                </div>
                <div className="rounded border border-[#222228] bg-[#141418] p-1.5 flex items-center justify-between">
                  <div className="h-1.5 w-1/2 rounded bg-white/60" />
                  <CheckCircle2 className="h-2.5 w-2.5 text-[#EE7104]" />
                </div>
              </div>
            </div>
          </div>

          {/* Automated Moving Studio Cursor Loop (percentage-based keyframes stay inside screen) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[16%] left-[10%] z-20 macbook-cursor-loop"
          >
            <div className="relative">
              <MousePointer2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 fill-[#EE7104] text-white drop-shadow-[0_2px_8px_rgba(238,113,4,0.85)]" />
              <span className="ml-2.5 sm:ml-3 -mt-1 inline-block rounded bg-[#EE7104] px-1 sm:px-1.5 py-0.5 font-mono-tech text-[6.5px] sm:text-[7px] font-bold text-white shadow-sm">
                GRAFINO
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* MacBook Pro Machined Aluminum Base & Hinge Lip */}
      <div className="relative mx-auto h-3.5 w-full sm:w-[104%] sm:-ml-[2%] rounded-b-[14px] border-x border-b border-[#D4D4D8] dark:border-[#3A3A40] bg-gradient-to-b from-[#E4E4E7] via-[#D4D4D8] to-[#A1A1AA] dark:from-[#2C2C32] dark:via-[#1E1E22] dark:to-[#121215]">
        <div
          aria-hidden="true"
          className="mx-auto h-1.5 w-20 sm:w-24 rounded-b-md bg-[#A1A1AA] dark:bg-[#0D0D0F]"
        />
      </div>
    </div>
  );
}

export function AgileFrameworkSection({
  onNavigate,
}: AgileFrameworkSectionProps) {
  const timelineRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [isCompact, setIsCompact] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 1023px)').matches
      : false
  );
  const [progressValue, setProgressValue] = useState(prefersReduced ? 1 : 0);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const update = () => setIsCompact(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Desktop (>=1024px) SVG sweeping curve scroll window
  const { scrollYProgress: desktopScrollProgress } = useScroll({
    target: timelineRef,
    offset: ['start 92%', 'end 68%'],
  });

  // Mobile & Tablet (<1024px) centered viewport vertical timeline scroll window
  const { scrollYProgress: compactScrollProgress } = useScroll({
    target: timelineRef,
    offset: ['start 85%', 'end 55%'],
  });

  const smoothDesktopPath = useSpring(desktopScrollProgress, {
    stiffness: 155,
    damping: 26,
    mass: 0.2,
  });

  const smoothCompactPath = useSpring(compactScrollProgress, {
    stiffness: 145,
    damping: 24,
    mass: 0.22,
  });

  useEffect(() => {
    if (prefersReduced) {
      setProgressValue(1);
      return;
    }
    const activeProgress = isCompact ? compactScrollProgress : desktopScrollProgress;
    setProgressValue(activeProgress.get());
    const unsubscribe = activeProgress.on('change', (v) => {
      setProgressValue(v);
    });
    return () => unsubscribe();
  }, [isCompact, compactScrollProgress, desktopScrollProgress, prefersReduced]);

  return (
    <section
      data-testid="agile-framework-section"
      aria-label="Our Agile Delivery Framework"
      className="relative border-t border-[#E5E7EB] dark:border-[#262626] py-20 sm:py-28 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Top 2-Column Split: Editorial Intro Left + MacBook Live Dashboard Mockup Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <Reveal className="lg:col-span-6">
            <div className="inline-flex items-center gap-3 mb-4">
              <span
                aria-hidden="true"
                className="h-[2px] w-7 rounded-full bg-[#EE7104]"
              />
              <span className="font-mono-tech text-[11px] font-semibold text-[#D46200] dark:text-[#EE7104]">
                TRANSFORMING YOUR VISION INTO SCALABLE TECHNOLOGY
              </span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-[1.04] text-balance">
              Our Agile{' '}
              <span className="font-editorial font-normal text-[#EE7104]">
                Delivery
              </span>{' '}
              Framework
            </h2>

            <p className="mt-5 text-base leading-relaxed text-[#52525B] dark:text-[#9CA3AF] max-w-xl">
              From design to delivery, we combine transparent sprint checkpoints, direct specialist access, and Free Demo validation so every brand identity, website, or custom software platform launches on schedule without surprises.
            </p>

            <div className="mt-8">
              <button
                type="button"
                data-cursor="expand"
                onClick={() => onNavigate('/contact')}
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] px-7 py-3 font-mono-tech text-xs font-semibold text-[#0A0A0A] dark:text-white hover:border-[#EE7104] hover:bg-[#EE7104] hover:text-white hover:shadow-[0_0_24px_rgba(238,113,4,0.4)] transition-all duration-200 cursor-pointer"
              >
                <span>Start your project</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6">
            <MacBookDashboardMockup />
          </Reveal>
        </div>

        {/* Bottom 3-Step Descending Diagonal Timeline with Scroll-Drawn Sweeping #EE7104 SVG Curve */}
        <div
          ref={timelineRef}
          data-testid="agile-timeline"
          className="relative mt-20 sm:mt-24 pt-6"
        >
          {/* Desktop Sweeping Curved SVG Connector Path */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 260"
            fill="none"
            preserveAspectRatio="none"
            className="hidden lg:block pointer-events-none absolute top-4 left-0 right-0 w-full h-[240px] z-0"
          >
            <defs>
              <filter
                id="agileOrangeGlow"
                x="-10%"
                y="-30%"
                width="120%"
                height="160%"
              >
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Subtle muted guide track */}
            <path
              d="M 48 36 C 240 36, 300 104, 480 112 C 660 120, 740 190, 960 198 C 1060 202, 1130 202, 1170 202"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="6 8"
              className="text-[#E5E7EB] dark:text-[#262626]"
            />

            {/* Scroll-drawn luminous #EE7104 path */}
            <motion.path
              d="M 48 36 C 240 36, 300 104, 480 112 C 660 120, 740 190, 960 198 C 1060 202, 1130 202, 1170 202"
              stroke="#EE7104"
              strokeWidth="3"
              strokeLinecap="round"
              filter="url(#agileOrangeGlow)"
              style={prefersReduced ? undefined : { pathLength: smoothDesktopPath }}
            />
          </svg>

          {/* Mobile & Tablet (<1024px) Vertical Left-Rail #EE7104 Progress Connector */}
          <div
            aria-hidden="true"
            className="lg:hidden pointer-events-none absolute left-[9px] top-10 bottom-10 w-[2px] rounded-full bg-[#E5E7EB] dark:bg-[#262626] overflow-hidden"
          >
            <motion.div
              className="h-full w-full origin-top rounded-full bg-[#EE7104] shadow-[0_0_12px_rgba(238,113,4,0.75)]"
              style={
                prefersReduced
                  ? { scaleY: 1 }
                  : { scaleY: smoothCompactPath, willChange: 'transform' }
              }
            />
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10 items-start pl-7 sm:pl-9 lg:pl-0">
            {AGILE_STEPS.map((step) => {
              const isActive = prefersReduced || progressValue >= step.threshold;
              const useCompactMotion = isCompact && !prefersReduced;

              return (
                <motion.div
                  key={step.number}
                  data-testid={`agile-step-${step.number}`}
                  data-illuminated={isActive ? 'true' : 'false'}
                  animate={
                    useCompactMotion
                      ? isActive
                        ? { opacity: 1, x: 0, y: 0, scale: 1 }
                        : { opacity: 0.3, x: 20, y: 24, scale: 0.96 }
                      : { opacity: 1, x: 0, y: 0, scale: 1 }
                  }
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  style={useCompactMotion ? { willChange: 'transform, opacity' } : undefined}
                  className={`relative ${step.offsetClass} rounded-2xl border p-5 sm:p-7 transition-colors duration-500 ${
                    isActive
                      ? 'border-[#EE7104]/55 bg-[#FFFFFF] dark:bg-[#111111] shadow-[0_14px_40px_rgba(238,113,4,0.12)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.55)]'
                      : 'border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF]/70 dark:bg-[#0D0D0F]/70'
                  }`}
                >
                  {/* Mobile/Tablet Left-Rail Connector Node with Active Pulse */}
                  <span
                    aria-hidden="true"
                    className={`lg:hidden absolute -left-[24px] sm:-left-[32px] top-8 flex h-3 w-3 items-center justify-center rounded-full border-2 transition-colors duration-300 ${
                      isActive
                        ? 'border-[#EE7104] bg-[#EE7104] shadow-[0_0_14px_rgba(238,113,4,0.85)]'
                        : 'border-[#3F3F46] bg-[#050505]'
                    }`}
                  >
                    {isActive && !prefersReduced && (
                      <span className="absolute -inset-1.5 rounded-full bg-[#EE7104]/45 animate-ping" />
                    )}
                  </span>
                  {/* Rounded-Square Numbered Badge Illuminating on Scroll Threshold */}
                  <div className="flex items-center justify-between gap-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl border font-display text-xl font-extrabold tabular-nums transition-all duration-500 ${
                        isActive
                          ? 'border-[#EE7104] bg-[#FFFFFF] text-[#EE7104] shadow-[0_0_26px_rgba(238,113,4,0.58)] scale-105'
                          : 'border-[#D4D4D8] dark:border-[#2A2A2E] bg-[#F4F4F5] dark:bg-[#18181B] text-[#71717A] dark:text-[#71717A] scale-100'
                      }`}
                    >
                      {step.number}
                    </div>
                    <span className="font-mono-tech text-[10px] text-[#71717A] dark:text-[#9CA3AF]">
                      PHASE 0{step.number}
                    </span>
                  </div>

                  {/* Step Title & Description */}
                  <div
                    className="mt-6 transition-all duration-500"
                    style={{
                      opacity: isActive ? 1 : 0.45,
                      transform: isActive ? 'translateY(0)' : 'translateY(6px)',
                    }}
                  >
                    <h3 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#52525B] dark:text-[#9CA3AF]">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
