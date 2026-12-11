import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Instagram, Linkedin, Twitter } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  HOME_CAPABILITIES,
  HOME_FAQS,
  LEADERSHIP_TEAM,
  PHILOSOPHY_STATEMENT,
  RoutePath,
  STUDIO_INFO,
  StudioMetric,
  VERIFIED_METRICS,
} from '../data/studioData';
import { SubmissionSummary, formatStudioClock } from '../utils/studioLogic';
import { AgileFrameworkSection } from '../components/AgileFrameworkSection';
import { BlurWordReveal } from '../components/BlurWordReveal';
import { ClientReviewsMarquee } from '../components/ClientReviewsMarquee';
import { ClientsMarquee } from '../components/ClientsMarquee';
import { ContactInquiryForm } from '../components/ContactInquiryForm';
import { EditorialImage } from '../components/EditorialImage';
import { FaqAccordion } from '../components/FaqAccordion';
import { GlobalTrustGlobe } from '../components/GlobalTrustGlobe';
import { HorizontalTrack } from '../components/HorizontalTrack';
import { IndustriesShowcase } from '../components/IndustriesShowcase';
import { MagneticButton } from '../components/MagneticButton';
import { PreFooterCtaBanner } from '../components/PreFooterCtaBanner';
import { Reveal } from '../components/Reveal';
import { ScrambleText } from '../components/ScrambleText';
import { ServicesStaircase } from '../components/ServicesStaircase';
import { SpotlightCard } from '../components/SpotlightCard';
import { StickyStackDeck } from '../components/StickyStackDeck';
import { TechStackMarquee } from '../components/TechStackMarquee';

interface HomePageProps {
  theme: 'dark' | 'light';
  ready: boolean;
  onNavigate: (path: RoutePath) => void;
  onSubmitted: (summary: SubmissionSummary) => void;
  onSocialPlaceholderClick: (network: string) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const HERO_PARTICLES = [
  { top: '14%', left: '8%', size: 'h-1.5 w-1.5', color: 'bg-[#EE7104]', delay: '0s', duration: '6.8s' },
  { top: '22%', left: '16%', size: 'h-1 w-1', color: 'bg-[#30B7F5]', delay: '1.1s', duration: '7.4s' },
  { top: '18%', left: '36%', size: 'h-1 w-1', color: 'bg-[#EE7104]/70', delay: '2.4s', duration: '6.2s' },
  { top: '15%', left: '66%', size: 'h-1.5 w-1.5', color: 'bg-[#EB448B]/80', delay: '0.8s', duration: '7.9s' },
  { top: '26%', left: '82%', size: 'h-1 w-1', color: 'bg-[#30B7F5]', delay: '1.8s', duration: '6.6s' },
  { top: '34%', left: '91%', size: 'h-1.5 w-1.5', color: 'bg-[#EE7104]', delay: '3.2s', duration: '7.2s' },
  { top: '44%', left: '11%', size: 'h-1 w-1', color: 'bg-[#EB448B]/75', delay: '2.7s', duration: '8.1s' },
  { top: '48%', left: '88%', size: 'h-1 w-1', color: 'bg-[#EE7104]/80', delay: '0.5s', duration: '6.4s' },
  { top: '62%', left: '19%', size: 'h-1.5 w-1.5', color: 'bg-[#EE7104]/85', delay: '3.6s', duration: '7.6s' },
  { top: '68%', left: '31%', size: 'h-1 w-1', color: 'bg-[#30B7F5]/80', delay: '1.4s', duration: '6.9s' },
  { top: '64%', left: '72%', size: 'h-1 w-1', color: 'bg-[#EB448B]', delay: '2.9s', duration: '7.1s' },
  { top: '74%', left: '84%', size: 'h-1.5 w-1.5', color: 'bg-[#EE7104]', delay: '2.1s', duration: '6.5s' },
  { top: '78%', left: '10%', size: 'h-1 w-1', color: 'bg-[#30B7F5]/75', delay: '4.1s', duration: '7.7s' },
  { top: '81%', left: '54%', size: 'h-1 w-1', color: 'bg-[#EE7104]/70', delay: '1.9s', duration: '6.3s' },
] as const;

function AnimatedMetricCard({ metric, index }: { metric: StudioMetric; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState(metric.displayValue);
  const animatedOnceRef = useRef(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(metric.displayValue);
      return;
    }

    const node = cardRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !animatedOnceRef.current) {
          animatedOnceRef.current = true;
          const duration = 900;
          const start = performance.now();
          const target = metric.numericValue;

          const tick = (now: number) => {
            const t = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            const current = Math.round(target * eased);
            const formatted =
              target >= 1000 ? current.toLocaleString('en-US') : String(current);
            setDisplay(`${formatted}${metric.suffix}`);
            if (t < 1) {
              requestAnimationFrame(tick);
            } else {
              setDisplay(metric.displayValue);
            }
          };

          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [metric]);

  const tintClasses = ['tint-orange-top', 'tint-cyan-top', 'tint-magenta-top'];

  return (
    <Reveal delay={index * 0.06} className="h-full">
      <SpotlightCard className="h-full">
        <div
          ref={cardRef}
          data-cursor="expand"
          className={`h-full rounded-[15px] border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] p-6 sm:p-7 ${
            tintClasses[index % 3]
          } transition-all duration-300 hover:border-[#EE7104]/60 hover:-translate-y-0.5`}
        >
          <div className="flex items-center justify-between font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF]">
            <span className="text-[#D46200] dark:text-[#EE7104] tabular-nums">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span>VERIFIED MILESTONE</span>
          </div>
          <p className="mt-5 font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white tabular-nums">
            {display}
          </p>
          <h3 className="mt-2 font-display text-lg font-bold text-[#0A0A0A] dark:text-white">
            {metric.label}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#9CA3AF]">
            {metric.detail}
          </p>
        </div>
      </SpotlightCard>
    </Reveal>
  );
}

type HomeCapabilityItem = (typeof HOME_CAPABILITIES)[number];

function MobileCapabilityCard({
  cap,
  prefersReduced,
  onNavigate,
}: {
  cap: HomeCapabilityItem;
  prefersReduced: boolean | null;
  onNavigate: (path: RoutePath) => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start 90%', 'end 15%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 24,
    mass: 0.25,
  });

  // Scrub scale, opacity, grayscale->color focus, orange border highlight, and subtle image parallax
  const cardScale = useTransform(smoothProgress, [0, 0.44, 0.6, 1], [0.94, 1, 1, 0.96]);
  const cardOpacity = useTransform(smoothProgress, [0, 0.44, 0.6, 1], [0.55, 1, 1, 0.72]);
  const imageFilter = useTransform(
    smoothProgress,
    [0, 0.44, 0.6, 1],
    ['grayscale(100%)', 'grayscale(0%)', 'grayscale(0%)', 'grayscale(55%)']
  );
  const imageY = useTransform(smoothProgress, [0, 1], [-14, 14]);
  const borderHighlightOpacity = useTransform(smoothProgress, [0, 0.44, 0.6, 1], [0, 1, 1, 0.15]);

  return (
    <div ref={cardRef} className="w-full">
      <motion.button
        type="button"
        data-testid={`mobile-capability-card-${cap.id}`}
        onClick={() => onNavigate(cap.targetPath)}
        style={
          prefersReduced
            ? undefined
            : {
                scale: cardScale,
                opacity: cardOpacity,
                willChange: 'transform, opacity',
              }
        }
        className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] dark:border-[#262626] bg-[#111111] text-left cursor-pointer aspect-[4/3]"
      >
        {/* Scroll-scrubbed #EE7104 active focus border highlight */}
        <motion.span
          aria-hidden="true"
          style={
            prefersReduced
              ? { opacity: 0.45 }
              : { opacity: borderHighlightOpacity, willChange: 'opacity' }
          }
          className="pointer-events-none absolute inset-0 z-20 rounded-2xl border-[1.5px] border-[#EE7104] shadow-[inset_0_0_24px_rgba(238,113,4,0.22)]"
        />

        <div className="relative h-full w-full overflow-hidden">
          <motion.div
            className="h-full w-full scale-[1.12]"
            style={
              prefersReduced
                ? undefined
                : {
                    y: imageY,
                    filter: imageFilter,
                    willChange: 'transform, filter',
                  }
            }
          >
            <EditorialImage
              src={cap.image}
              alt={cap.imageAlt}
              className="h-full w-full object-cover contrast-115"
            />
          </motion.div>

          {/* Balanced Top & Bottom Vignette for guaranteed contrast */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-black/55"
          />

          <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-2 font-mono-tech text-[10px] text-white/90">
            <span className="text-[#EE7104] shrink-0">{cap.index}</span>
            <span className="truncate">{cap.category}</span>
          </div>

          <div className="absolute bottom-0 left-0 right-0 z-10 p-5 sm:p-6 text-white">
            <div className="flex items-end justify-between gap-3">
              <h3 className="font-display text-xl font-bold tracking-tight leading-snug">
                {cap.title}
              </h3>
              <ArrowUpRight className="h-5 w-5 shrink-0 text-[#EE7104]" />
            </div>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#D4D4D8]">
              {cap.description}
            </p>
          </div>
        </div>
      </motion.button>
    </div>
  );
}

export function HomePage({
  theme,
  ready,
  onNavigate,
  onSubmitted,
  onSocialPlaceholderClick,
}: HomePageProps) {
  const [clock, setClock] = useState(() => formatStudioClock());
  const [hoveredCap, setHoveredCap] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );
  const heroRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const id = window.setInterval(() => setClock(formatStudioClock()), 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Desktop hero scroll-scrubbed centerpiece scale/fade + distinct parallax layers
  const centerpieceScale = useTransform(heroProgress, [0, 0.85], [1, 0.94]);
  const centerpieceOpacity = useTransform(heroProgress, [0, 0.78], [1, 0]);
  const gridY = useTransform(heroProgress, [0, 1], [0, 72]);
  const gridOpacity = useTransform(heroProgress, [0, 0.9], [1, 0.12]);
  const glowY = useTransform(heroProgress, [0, 1], [0, 128]);
  const glowOpacity = useTransform(heroProgress, [0, 0.82], [1, 0]);
  const marksY = useTransform(heroProgress, [0, 1], [0, -34]);
  const marksOpacity = useTransform(heroProgress, [0, 0.75], [1, 0]);

  // Mobile & Tablet (<1024px) calibrated scroll-driven Hero parallax & smooth dissolve
  const mobileBgY = useTransform(heroProgress, [0, 1], [0, 60]);
  const mobileGridOpacity = useTransform(heroProgress, [0, 0.9], [1, 0.18]);
  const mobileGlowY = useTransform(heroProgress, [0, 1], [0, 95]);
  const mobileGlowOpacity = useTransform(heroProgress, [0, 0.85], [1, 0.1]);
  const mobileCenterY = useTransform(heroProgress, [0, 0.9], [0, 40]);
  const mobileCenterScale = useTransform(heroProgress, [0, 0.88], [1, 0.92]);
  const mobileCenterOpacity = useTransform(heroProgress, [0, 0.88], [1, 0.15]);

  const enableDesktopHeroFx = !prefersReduced && isDesktop;
  const enableMobileHeroFx = !prefersReduced && !isDesktop;

  return (
    <div>
      {/* 1. STICKY PINNED FULL-VIEWPORT HERO WITH MASKED REVEAL & PARALLAX */}
      <section ref={heroRef} className="relative h-auto min-h-[100dvh] lg:h-[135vh]">
        <div className="relative flex min-h-[100dvh] lg:sticky lg:top-0 lg:h-[100dvh] flex-col justify-between overflow-hidden pt-20 pb-5 sm:pt-24 sm:pb-8">
          {/* Full-Bleed Hero Background Video (bleeds 64px top on mobile/tablet so y:0->60 never shows a gap) */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 lg:top-0 inset-x-0 bottom-0 z-0 overflow-hidden"
            style={enableMobileHeroFx ? { y: mobileBgY, willChange: 'transform' } : undefined}
          >
            <video
              data-testid="hero-bg-video"
              src="https://d1c7n5ggxboieb.cloudfront.net/sections/1785147671001-final-8mb.mp4"
              autoPlay={!prefersReduced}
              loop
              muted
              playsInline
              preload="auto"
              className="h-full w-full object-cover opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/70 via-[#050505]/45 to-[#050505]/90" />
          </motion.div>

          {/* Parallax Architectural Crosshair Grid */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] architectural-grid opacity-50"
            style={
              enableDesktopHeroFx
                ? { y: gridY, opacity: gridOpacity, willChange: 'transform, opacity' }
                : enableMobileHeroFx
                  ? { y: mobileBgY, opacity: mobileGridOpacity, willChange: 'transform, opacity' }
                  : undefined
            }
          />

          {/* Parallax Central Ambient Radial Orange Glow */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1] hero-radial-glow opacity-70"
            style={
              enableDesktopHeroFx
                ? { y: glowY, opacity: glowOpacity, willChange: 'transform, opacity' }
                : enableMobileHeroFx
                  ? { y: mobileGlowY, opacity: mobileGlowOpacity, willChange: 'transform, opacity' }
                  : undefined
            }
          />

          {/* 14 Subtle Floating Ambient Particles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
            {HERO_PARTICLES.map((p, idx) => (
              <span
                key={idx}
                className={`animate-ambient-particle absolute rounded-full ${p.size} ${p.color}`}
                style={{
                  top: p.top,
                  left: p.left,
                  animationDelay: p.delay,
                  animationDuration: p.duration,
                }}
              />
            ))}
          </div>

          {/* Top #EE7104 Crosshair Corner Registration Marks */}
          <motion.div
            className="pointer-events-none relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10"
            style={
              enableDesktopHeroFx
                ? { y: marksY, opacity: marksOpacity }
                : enableMobileHeroFx
                  ? { opacity: mobileCenterOpacity }
                  : undefined
            }
          >
            <span
              aria-hidden="true"
              className="absolute left-4 sm:left-6 lg:left-10 top-0 font-mono-tech text-sm text-[#EE7104]"
            >
              +
            </span>
            <span
              aria-hidden="true"
              className="absolute right-4 sm:right-6 lg:right-10 top-0 font-mono-tech text-sm text-[#EE7104]"
            >
              +
            </span>
          </motion.div>

          {/* Center Hero Editorial Stack (Desktop pinned scale/fade + Mobile/Tablet scroll parallax dissolve) */}
          <motion.div
            data-testid="hero-centerpiece"
            className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center px-4 sm:px-6 lg:px-10 py-6 text-center"
            style={
              enableDesktopHeroFx
                ? {
                    scale: centerpieceScale,
                    opacity: centerpieceOpacity,
                    willChange: 'transform, opacity',
                  }
                : enableMobileHeroFx
                  ? {
                      y: mobileCenterY,
                      scale: mobileCenterScale,
                      opacity: mobileCenterOpacity,
                      willChange: 'transform, opacity',
                    }
                  : undefined
            }
          >
            {/* Oversized GRAFINO Display Wordmark (Masked Upward Reveal) */}
            <div className="overflow-hidden py-1">
              <motion.h1
                initial={prefersReduced ? false : { y: '110%' }}
                animate={ready ? { y: '0%' } : { y: '110%' }}
                transition={{ duration: 0.65, delay: 0.04, ease: EASE_OUT_EXPO }}
                className="font-display font-extrabold uppercase tracking-[-0.04em] leading-[0.88] text-[#0A0A0A] dark:text-white select-none"
                style={{ fontSize: 'clamp(2.65rem, 13vw, 11.2rem)' }}
              >
                GRAFINO
              </motion.h1>
            </div>

            {/* Hairline-flanked italic orange subhead (Masked Upward Reveal) */}
            <div className="mt-4 flex w-full max-w-2xl items-center justify-center gap-4 sm:gap-6">
              <motion.span
                initial={prefersReduced ? false : { scaleX: 0 }}
                animate={ready ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT_EXPO }}
                className="h-px flex-1 origin-right bg-[#E5E7EB] dark:bg-[#262626]"
                aria-hidden="true"
              />
              <span className="overflow-hidden inline-flex shrink-0 py-0.5">
                <motion.span
                  initial={prefersReduced ? false : { y: '110%' }}
                  animate={ready ? { y: '0%' } : { y: '110%' }}
                  transition={{ duration: 0.62, delay: 0.12, ease: EASE_OUT_EXPO }}
                  className="font-editorial text-2xl sm:text-4xl text-[#EE7104]"
                >
                  creative studio
                </motion.span>
              </span>
              <motion.span
                initial={prefersReduced ? false : { scaleX: 0 }}
                animate={ready ? { scaleX: 1 } : { scaleX: 0 }}
                transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT_EXPO }}
                className="h-px flex-1 origin-left bg-[#E5E7EB] dark:bg-[#262626]"
                aria-hidden="true"
              />
            </div>

            {/* Verified Headline + Tagline */}
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: 0.5, delay: 0.2, ease: EASE_OUT_EXPO }}
              className="mt-6 sm:mt-7 max-w-2xl font-display text-lg sm:text-2xl font-semibold tracking-tight text-[#0A0A0A] dark:text-white text-balance"
            >
              {STUDIO_INFO.heroStatement}
            </motion.p>
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.5, delay: 0.26, ease: EASE_OUT_EXPO }}
              className="mt-2.5 max-w-xl text-sm sm:text-base text-[#52525B] dark:text-[#9CA3AF]"
            >
              {STUDIO_INFO.tagline}
            </motion.p>

            {/* Dual Magnetic Pill CTAs with Dual-Arrow Swap */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.5, delay: 0.32, ease: EASE_OUT_EXPO }}
              className="mt-7 sm:mt-9 flex w-full sm:w-auto flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-3.5"
            >
              <MagneticButton
                type="button"
                onClick={() => onNavigate('/contact')}
                showDualArrow
                className="inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#EE7104] px-7 py-3 font-mono-tech text-xs font-semibold text-white hover:bg-[#d86502] hover:shadow-[0_0_26px_rgba(238,113,4,0.45)] transition-colors duration-200 cursor-pointer"
              >
                START A PROJECT
              </MagneticButton>

              <MagneticButton
                href="#selected-works"
                showDualArrow
                className="inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] px-7 py-3 font-mono-tech text-xs font-semibold text-[#0A0A0A] dark:text-white hover:border-[#EE7104] hover:text-[#EE7104] transition-colors duration-200"
              >
                VIEW WORKS
              </MagneticButton>
            </motion.div>
          </motion.div>

          {/* 3-Part Hero Bottom Bar */}
          <motion.div
            className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10"
            style={enableDesktopHeroFx ? { opacity: marksOpacity } : undefined}
          >
            <div className="relative flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4 border-t border-[#E5E7EB] dark:border-[#262626] pt-4 sm:pt-5">
              <motion.span
                aria-hidden="true"
                style={enableDesktopHeroFx ? { y: marksY } : undefined}
                className="hidden sm:block absolute -top-2.5 left-0 font-mono-tech text-xs text-[#EE7104]"
              >
                +
              </motion.span>
              <motion.span
                aria-hidden="true"
                style={enableDesktopHeroFx ? { y: marksY } : undefined}
                className="hidden sm:block absolute -top-2.5 right-0 font-mono-tech text-xs text-[#EE7104]"
              >
                +
              </motion.span>

              {/* Live Studio Clock */}
              <div className="font-mono-tech text-[11px] text-[#52525B] dark:text-[#9CA3AF] tabular-nums">
                {clock}
              </div>

              {/* Scroll To Explore */}
              <a
                href="#milestones"
                className="inline-flex min-h-[36px] items-center gap-2 font-mono-tech text-[11px] text-[#0A0A0A] dark:text-white hover:text-[#EE7104] transition-colors"
              >
                <span>SCROLL TO EXPLORE</span>
                <ArrowDown className="h-3.5 w-3.5 text-[#EE7104]" />
              </a>

              {/* Minimal Social Outlines */}
              <div className="flex items-center gap-3">
                <a
                  href={STUDIO_INFO.socials.instagram}
                  aria-label="Grafino Studio Instagram"
                  onClick={(e) => {
                    if (STUDIO_INFO.socials.instagram === '#') {
                      e.preventDefault();
                      onSocialPlaceholderClick('Instagram');
                    }
                  }}
                  className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-[#E5E7EB] dark:border-[#262626] text-[#52525B] dark:text-[#9CA3AF] hover:border-[#EE7104] hover:text-[#EE7104] transition-colors"
                >
                  <Instagram className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                </a>
                <a
                  href={STUDIO_INFO.socials.linkedin}
                  aria-label="Grafino Studio LinkedIn"
                  onClick={(e) => {
                    if (STUDIO_INFO.socials.linkedin === '#') {
                      e.preventDefault();
                      onSocialPlaceholderClick('LinkedIn');
                    }
                  }}
                  className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-[#E5E7EB] dark:border-[#262626] text-[#52525B] dark:text-[#9CA3AF] hover:border-[#EE7104] hover:text-[#EE7104] transition-colors"
                >
                  <Linkedin className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                </a>
                <a
                  href={STUDIO_INFO.socials.twitter}
                  aria-label="Grafino Studio Twitter"
                  onClick={(e) => {
                    if (STUDIO_INFO.socials.twitter === '#') {
                      e.preventDefault();
                      onSocialPlaceholderClick('Twitter / X');
                    }
                  }}
                  className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-full border border-[#E5E7EB] dark:border-[#262626] text-[#52525B] dark:text-[#9CA3AF] hover:border-[#EE7104] hover:text-[#EE7104] transition-colors"
                >
                  <Twitter className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* OUR CLIENTS: Opposite-Direction Dual-Row Continuous Marquee */}
      <ClientsMarquee />

      {/* OUR SERVICES: Scroll-Pinned Staggered Staircase Reveal */}
      <ServicesStaircase onNavigate={onNavigate} />

      {/* 2. STICKY MILESTONE METRICS (6 VERIFIED STATS) */}
      <section
        id="milestones"
        className="scroll-mt-16 border-t border-[#E5E7EB] dark:border-[#262626] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Sticky Left Editorial Column */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <Reveal>
                <p className="font-mono-tech text-[11px] text-[#D46200] dark:text-[#EE7104] mb-4">
                  <ScrambleText text="VERIFIED TRACK RECORD" trigger="inView" />
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-[1.02] text-balance">
                  Measured outcomes built on{' '}
                  <span className="font-editorial font-normal text-[#EE7104]">precision.</span>
                </h2>
                <p className="mt-5 text-base leading-relaxed text-[#52525B] dark:text-[#9CA3AF] max-w-md">
                  Every brand identity, website, software system, and growth campaign is engineered for lasting performance and repeat client trust.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('/services')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] px-5 py-2.5 font-mono-tech text-[11px] font-semibold text-[#0A0A0A] dark:text-white hover:border-[#EE7104] hover:text-[#EE7104] hover:scale-[1.03] transition-all duration-200 cursor-pointer"
                  >
                    <span>EXPLORE ALL 9 SERVICES</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </Reveal>
            </div>

            {/* Right Sequential Metric Grid */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {VERIFIED_METRICS.map((metric, idx) => (
                <AnimatedMetricCard key={metric.id} metric={metric} index={idx} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TRUSTED BY GLOBAL BRANDS: 3D Wireframe Geodesic Globe + 8 Floating Glass Trust Badges */}
      <GlobalTrustGlobe theme={theme} onNavigate={onNavigate} />

      {/* 4. HORIZONTAL SCROLL-LINKED SHOWCASE (PROJECT INDEX) */}
      <HorizontalTrack onNavigate={onNavigate} />

      {/* POWERED BY MODERN TECHNOLOGIES: 3-Row Alternating Tech Stack Marquee */}
      <TechStackMarquee />

      {/* TRANSFORMING YOUR VISION INTO SCALABLE TECHNOLOGY: Agile Framework + MacBook + SVG Curve */}
      <AgileFrameworkSection onNavigate={onNavigate} />

      {/* 5. INTERACTIVE FLEX-ACCORDION CAPABILITIES ROW */}
      <section className="border-t border-[#E5E7EB] dark:border-[#262626] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-14">
              <div>
                <p className="font-mono-tech text-[11px] text-[#D46200] dark:text-[#EE7104] mb-3">
                  <ScrambleText text="CAPABILITIES" trigger="inView" />
                </p>
                <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-[0.98]">
                  WHAT WE{' '}
                  <span className="font-editorial font-normal text-[#EE7104]">excel</span> AT
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="inline-flex min-h-[44px] items-center gap-2 self-start sm:self-auto rounded-full border border-[#E5E7EB] dark:border-[#262626] px-5 py-2.5 font-mono-tech text-[11px] text-[#0A0A0A] dark:text-white hover:border-[#EE7104] hover:text-[#EE7104] hover:scale-[1.03] transition-all duration-200 cursor-pointer"
              >
                <span>ALL SERVICES + FREE DEMO</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </Reveal>

          {/* Mobile & Tablet (<1024px): Scroll-Linked Color, Scale & Image Parallax Capability Cards */}
          <div
            data-testid="capabilities-mobile-grid"
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 lg:hidden"
          >
            {HOME_CAPABILITIES.map((cap) => (
              <MobileCapabilityCard
                key={cap.id}
                cap={cap}
                prefersReduced={prefersReduced}
                onNavigate={onNavigate}
              />
            ))}
          </div>

          {/* Desktop (>=1024px): Interactive Flex-Accordion Capabilities Row */}
          <div
            data-testid="capabilities-accordion"
            className="hidden lg:flex lg:flex-row lg:gap-4 lg:h-[520px]"
            onMouseLeave={() => setHoveredCap(null)}
          >
            {HOME_CAPABILITIES.map((cap) => {
              const isExpanded = hoveredCap === cap.id;
              return (
                <button
                  key={cap.id}
                  type="button"
                  data-cursor="expand"
                  data-expanded={isExpanded ? 'true' : 'false'}
                  onMouseEnter={() => setHoveredCap(cap.id)}
                  onFocus={() => setHoveredCap(cap.id)}
                  onBlur={() => setHoveredCap(null)}
                  onClick={() => onNavigate(cap.targetPath)}
                  className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-[#111111] text-left cursor-pointer lg:h-full lg:min-w-0 lg:transition-[flex-grow,border-color] lg:duration-500 lg:ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    isExpanded
                      ? 'border-[#EE7104] lg:flex-[2.2]'
                      : 'border-[#E5E7EB] dark:border-[#262626] hover:border-[#EE7104] lg:flex-1'
                  }`}
                >
                  <div className="relative h-full w-full overflow-hidden">
                    <EditorialImage
                      src={cap.image}
                      alt={cap.imageAlt}
                      className={`h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isExpanded
                          ? 'scale-[1.12] grayscale-0 contrast-125'
                          : 'scale-[1.06] lg:grayscale lg:contrast-110 group-hover:scale-[1.12] group-hover:grayscale-0 group-hover:contrast-125'
                      }`}
                    />
                    {/* Balanced Top & Bottom Vignette for guaranteed contrast */}
                    <div
                      aria-hidden="true"
                      className={`absolute inset-0 bg-gradient-to-t transition-opacity duration-500 ${
                        isExpanded
                          ? 'from-black/95 via-black/35 to-black/45'
                          : 'from-black/95 via-black/45 to-black/60'
                      }`}
                    />
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 font-mono-tech text-[10px] text-white/90">
                      <span className="text-[#EE7104] shrink-0">{cap.index}</span>
                      <span className="truncate">{cap.category}</span>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 text-white">
                      <div className="flex items-end justify-between gap-3">
                        <h3 className="font-display text-xl lg:text-2xl font-bold tracking-tight leading-snug">
                          {cap.title}
                        </h3>
                        <ArrowUpRight
                          className={`h-5 w-5 shrink-0 text-[#EE7104] transition-all duration-300 ${
                            isExpanded
                              ? 'translate-x-0.5 -translate-y-0.5 opacity-100'
                              : 'opacity-70 group-hover:opacity-100'
                          }`}
                        />
                      </div>
                      <p
                        className={`mt-2 text-xs sm:text-sm leading-relaxed text-[#D4D4D8] overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isExpanded
                            ? 'lg:max-h-32 lg:opacity-100 lg:translate-y-0'
                            : 'lg:max-h-0 lg:opacity-0 lg:translate-y-2'
                        }`}
                      >
                        {cap.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* INDUSTRIES WE SERVE: 3-Column Sticky 12-Industry Showcase (Scroll & Click Only) */}
      <IndustriesShowcase onNavigate={onNavigate} />

      {/* 6. SCROLL BLUR-TO-SHARP PHILOSOPHY REVEAL */}
      <section className="border-t border-[#E5E7EB] dark:border-[#262626] py-24 sm:py-32">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <Reveal>
                <p className="font-mono-tech text-[11px] text-[#D46200] dark:text-[#EE7104]">
                  <ScrambleText text="STUDIO PHILOSOPHY" trigger="inView" />
                </p>
                <p className="mt-4 text-sm leading-relaxed text-[#52525B] dark:text-[#9CA3AF]">
                  {STUDIO_INFO.tagline}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('/about-us')}
                  className="mt-6 inline-flex items-center gap-2 font-mono-tech text-[11px] text-[#0A0A0A] dark:text-white hover:text-[#EE7104] transition-colors cursor-pointer"
                >
                  <span>READ OUR STORY</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#EE7104]" />
                </button>
              </Reveal>
            </div>

            <div className="lg:col-span-8">
              <BlurWordReveal
                text={PHILOSOPHY_STATEMENT}
                accentWords={['digital', 'confidence.']}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7. STICKY STACKING DECK: LEADERSHIP PERSPECTIVES & COLLABORATION NOTE */}
      <section className="border-t border-[#E5E7EB] dark:border-[#262626] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-4 lg:sticky lg:top-28">
              <Reveal>
                <p className="font-mono-tech text-[11px] text-[#D46200] dark:text-[#EE7104] mb-4">
                  <ScrambleText text="LEADERSHIP PERSPECTIVES" trigger="inView" />
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-[1.02]">
                  Voices behind every{' '}
                  <span className="font-editorial font-normal text-[#EE7104]">delivery.</span>
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#52525B] dark:text-[#9CA3AF]">
                  Every discipline at Grafino Studio is led directly by dedicated founders and managers accountable for creative and engineering standards.
                </p>
              </Reveal>
            </div>

            <div className="lg:col-span-8">
              <StickyStackDeck
                testId="home-leadership-deck"
                items={LEADERSHIP_TEAM.map((leader, idx) => {
                  const tints = ['tint-orange-top', 'tint-magenta-top', 'tint-cyan-top'];
                  return {
                    id: leader.id,
                    content: (
                      <SpotlightCard>
                        <article
                          data-cursor="expand"
                          className={`rounded-[15px] border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] p-7 sm:p-10 shadow-[0_18px_48px_rgba(0,0,0,0.08)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.55)] ${tints[idx % 3]}`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3 font-mono-tech text-[10px]">
                            <span className="text-[#D46200] dark:text-[#EE7104] tabular-nums">
                              0{idx + 1} / 0{LEADERSHIP_TEAM.length} · {leader.organization.toUpperCase()}
                            </span>
                            <span className="text-[#52525B] dark:text-[#9CA3AF]">
                              {leader.role.toUpperCase()}
                            </span>
                          </div>

                          <blockquote className="mt-6 font-display text-2xl sm:text-3xl font-semibold leading-snug tracking-tight text-[#0A0A0A] dark:text-white">
                            &ldquo;{leader.quote}&rdquo;
                          </blockquote>

                          <div className="mt-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-t border-[#E5E7EB] dark:border-[#262626] pt-5">
                            <div>
                              <p className="font-display text-lg font-bold text-[#0A0A0A] dark:text-white">
                                {leader.name}
                              </p>
                              <p className="text-xs text-[#52525B] dark:text-[#9CA3AF]">
                                {leader.role}, {leader.organization}
                              </p>
                            </div>
                            <span className="font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF]">
                              {leader.focusArea}
                            </span>
                          </div>
                        </article>
                      </SpotlightCard>
                    ),
                  };
                })}
              />
            </div>
          </div>

          {/* Clean Partners & Collaboration Strip (No Fabricated Partner Logos) */}
          <Reveal delay={0.08}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 rounded-2xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] p-6 sm:p-8">
              <div>
                <p className="font-mono-tech text-[10px] text-[#D46200] dark:text-[#EE7104]">
                  CLIENT PARTNERSHIPS
                </p>
                <h3 className="mt-2 font-display text-xl sm:text-2xl font-bold text-[#0A0A0A] dark:text-white">
                  Trusted by 2,000 clients across retail, services, media, and technology
                </h3>
                <p className="mt-1.5 text-sm text-[#52525B] dark:text-[#9CA3AF]">
                  With an 85% repeat business rate, our partnerships grow alongside your business milestones.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('/pricing')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#262626] px-5 py-2.5 font-mono-tech text-[11px] font-semibold text-[#0A0A0A] dark:text-white hover:border-[#EE7104] hover:scale-[1.03] transition-all duration-200 cursor-pointer"
                >
                  <span>COMPARE PACKAGES</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/appointments')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#EE7104] px-5 py-2.5 font-mono-tech text-[11px] font-semibold text-white hover:bg-[#d86502] hover:scale-[1.03] hover:shadow-[0_0_24px_rgba(238,113,4,0.45)] transition-all duration-200 cursor-pointer"
                >
                  <span>BOOK CONSULTATION</span>
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CLIENTS REVIEWS: Hover-to-Pause Horizontal Testimonial Marquee */}
      <ClientReviewsMarquee />

      {/* 8. HOVER / CLICK FAQ ACCORDION */}
      <section className="border-t border-[#E5E7EB] dark:border-[#262626] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <Reveal>
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-12">
              <div>
                <p className="font-mono-tech text-[11px] text-[#D46200] dark:text-[#EE7104] mb-3">
                  <ScrambleText text="FREQUENTLY ASKED" trigger="inView" />
                </p>
                <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-[0.98]">
                  ANSWERS &amp;{' '}
                  <span className="font-editorial font-normal text-[#EE7104]">INSIGHTS</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/help-desk')}
                className="inline-flex items-center gap-2 font-mono-tech text-[11px] text-[#52525B] dark:text-[#9CA3AF] hover:text-[#EE7104] transition-colors cursor-pointer"
              >
                <span>VISIT HELP DESK</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#EE7104]" />
              </button>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <FaqAccordion items={HOME_FAQS} allowHoverDesktop />
          </Reveal>
        </div>
      </section>

      {/* 9. MARQUEE-TOPPED CONTACT CARD */}
      <section className="border-t border-[#E5E7EB] dark:border-[#262626] py-20 sm:py-28">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <Reveal>
            <ContactInquiryForm
              onSubmitted={onSubmitted}
              onSocialPlaceholderClick={onSocialPlaceholderClick}
            />
          </Reveal>
        </div>
      </section>

      {/* 10. LET'S BUILD SOMETHING GREAT TOGETHER: Pre-Footer CTA Banner */}
      <PreFooterCtaBanner onNavigate={onNavigate} />
    </div>
  );
}
