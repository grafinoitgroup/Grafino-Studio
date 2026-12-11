import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Code2, Film, Palette, TrendingUp } from 'lucide-react';
import {
  MotionValue,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  RoutePath,
  STAIRCASE_SERVICES,
  StaircaseServiceItem,
} from '../data/studioData';
import { Reveal } from './Reveal';

interface ServicesStaircaseProps {
  onNavigate: (path: RoutePath) => void;
}

function ServiceIcon({ iconKey }: { iconKey: StaircaseServiceItem['iconKey'] }) {
  const iconProps = {
    className: 'h-6 w-6 text-[#0A0A0A] dark:text-white stroke-[1.6]',
    'aria-hidden': true as const,
  };

  let icon = <Palette {...iconProps} />;
  if (iconKey === 'code') icon = <Code2 {...iconProps} />;
  else if (iconKey === 'trending') icon = <TrendingUp {...iconProps} />;
  else if (iconKey === 'film') icon = <Film {...iconProps} />;

  return (
    <div className="relative inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#161618] transition-colors duration-300 group-hover:border-[#EE7104]/70">
      {icon}
      <span
        aria-hidden="true"
        className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#EE7104] ring-2 ring-[#FFFFFF] dark:ring-[#0D0D0E]"
      />
    </div>
  );
}

interface DesktopStairCardProps {
  service: StaircaseServiceItem;
  index: number;
  progress: MotionValue<number>;
  prefersReduced: boolean | null;
  onNavigate: (path: RoutePath) => void;
}

function DesktopStairCard({
  service,
  index,
  progress,
  prefersReduced,
  onNavigate,
}: DesktopStairCardProps) {
  // Descending diagonal staircase offsets at scroll 0: Card 1 = 0, Card 2 = 64px, Card 3 = 128px, Card 4 = 192px
  const initialY = index * 64;
  const startOpacity = 0.28 - index * 0.02;

  // Sequential scroll windows so each card glides flush to y=0 and brightens to opacity=1 in sequence
  const windowStart = Math.max(0, index * 0.19 - 0.02);
  const windowEnd = Math.min(0.95, windowStart + 0.34);

  const y = useTransform(progress, [windowStart, windowEnd], [initialY, 0]);
  const opacity = useTransform(
    progress,
    [windowStart, windowEnd],
    [startOpacity, 1]
  );

  return (
    <motion.button
      type="button"
      data-cursor="expand"
      data-testid={`staircase-card-${index + 1}`}
      onClick={() => onNavigate(service.targetPath)}
      style={prefersReduced ? undefined : { y, opacity }}
      className="group relative flex min-h-[380px] flex-col justify-between border border-[#E5E7EB] dark:border-[#262626] first:rounded-l-2xl last:rounded-r-2xl [&:not(:first-child)]:-ml-px bg-[#FFFFFF] dark:bg-[#0B0B0D] p-7 xl:p-8 text-left transition-colors duration-300 hover:z-10 hover:border-[#EE7104]/70 hover:bg-[#FAFAFA] dark:hover:bg-[#111114] cursor-pointer focus-visible:z-10 overflow-hidden"
    >
      {/* Top accent line reveal on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] origin-left scale-x-0 bg-[#EE7104] transition-transform duration-300 ease-out group-hover:scale-x-100"
      />

      <div>
        <div className="flex items-start justify-between gap-3">
          <ServiceIcon iconKey={service.iconKey} />
          <span className="font-mono-tech text-[10px] text-[#71717A] dark:text-[#71717A] tabular-nums">
            {service.index}
          </span>
        </div>

        <h3 className="mt-8 font-display text-2xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-snug group-hover:text-[#EE7104] transition-colors duration-200">
          {service.title}
        </h3>

        <p className="mt-3.5 text-sm leading-relaxed text-[#52525B] dark:text-[#9CA3AF]">
          {service.description}
        </p>
      </div>

      <div className="mt-8 pt-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#2A2A2E] px-4 py-2 font-mono-tech text-[11px] font-semibold text-[#0A0A0A] dark:text-white transition-all duration-200 group-hover:border-[#EE7104] group-hover:bg-[#EE7104] group-hover:text-white">
          <span>View</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </div>
    </motion.button>
  );
}

interface MobileTabletStairCardProps {
  service: StaircaseServiceItem;
  index: number;
  isTablet: boolean;
  prefersReduced: boolean | null;
  onNavigate: (path: RoutePath) => void;
}

function MobileTabletStairCard({
  service,
  index,
  isTablet,
  prefersReduced,
  onNavigate,
}: MobileTabletStairCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start 94%', 'start 42%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 135,
    damping: 25,
    mass: 0.25,
  });

  // Tablet 2x2 diagonal stagger (even col: 40px, odd col: 92px); Mobile: 52px vertical glide
  const startY = isTablet ? (index % 2 === 0 ? 40 : 92) : 52;
  const startScale = isTablet ? 0.95 : 0.93;

  const y = useTransform(smoothProgress, [0, 1], [startY, 0]);
  const scale = useTransform(smoothProgress, [0, 1], [startScale, 1]);
  const opacity = useTransform(smoothProgress, [0, 1], [0.2, 1]);
  const accentScaleX = useTransform(smoothProgress, [0.05, 0.95], [0, 1]);

  return (
    <div ref={cardRef} className="h-full">
      <motion.button
        type="button"
        data-testid={`mobile-staircase-card-${index + 1}`}
        onClick={() => onNavigate(service.targetPath)}
        style={
          prefersReduced
            ? undefined
            : {
                y,
                scale,
                opacity,
                willChange: 'transform, opacity',
              }
        }
        className="group relative flex h-full min-h-[300px] sm:min-h-[330px] w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#0B0B0D] p-6 sm:p-7 text-left transition-colors duration-300 hover:border-[#EE7104]/70 hover:bg-[#FAFAFA] dark:hover:bg-[#111114] cursor-pointer"
      >
        {/* Scroll-scrubbed 2px #EE7104 top accent bar */}
        <motion.span
          aria-hidden="true"
          style={
            prefersReduced
              ? { scaleX: 1 }
              : { scaleX: accentScaleX, willChange: 'transform' }
          }
          className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] origin-left bg-[#EE7104] shadow-[0_0_10px_rgba(238,113,4,0.65)]"
        />

        <div>
          <div className="flex items-start justify-between gap-3">
            <ServiceIcon iconKey={service.iconKey} />
            <span className="font-mono-tech text-[10px] text-[#71717A] tabular-nums">
              {service.index}
            </span>
          </div>
          <h3 className="mt-6 font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white group-hover:text-[#EE7104] transition-colors">
            {service.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#52525B] dark:text-[#9CA3AF]">
            {service.description}
          </p>
        </div>

        <div className="mt-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] dark:border-[#2A2A2E] px-4 py-2 font-mono-tech text-[11px] font-semibold text-[#0A0A0A] dark:text-white group-hover:border-[#EE7104] group-hover:bg-[#EE7104] group-hover:text-white transition-all">
            <span>View</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </motion.button>
    </div>
  );
}

export function ServicesStaircase({ onNavigate }: ServicesStaircaseProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [isTablet, setIsTablet] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 640px) and (max-width: 1023px)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px) and (max-width: 1023px)');
    const update = () => setIsTablet(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.25,
  });

  const ctaOpacity = useTransform(smoothProgress, [0.58, 0.9], [0, 1]);
  const ctaY = useTransform(smoothProgress, [0.58, 0.9], [16, 0]);

  return (
    <section
      data-testid="services-staircase-section"
      aria-label="Our Services"
      className="relative border-t border-[#E5E7EB] dark:border-[#262626]"
    >
      {/* Desktop (>=1024px) Scroll-Pinned Staggered Staircase Reveal */}
      <div
        ref={outerRef}
        className="hidden lg:block relative lg:h-[210vh]"
      >
        <div className="lg:sticky lg:top-0 lg:h-screen flex flex-col justify-center">
          <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10">
            {/* Centered Header */}
            <div className="flex flex-col items-center text-center mb-10">
              <div className="inline-flex items-center gap-3 mb-3.5">
                <span
                  aria-hidden="true"
                  className="h-[2px] w-7 rounded-full bg-[#EE7104]"
                />
                <span className="font-mono-tech text-[11px] font-semibold text-[#D46200] dark:text-[#EE7104]">
                  OUR SERVICES
                </span>
              </div>
              <h2 className="font-display text-4xl xl:text-5xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-[1.04] max-w-3xl text-balance">
                End to End Creative &amp;{' '}
                <span className="font-editorial font-normal text-[#EE7104]">
                  Digital
                </span>{' '}
                Solutions
              </h2>
            </div>

            {/* 4-Column Tall Vertical Bordered Card Grid */}
            <div className="grid grid-cols-4 overflow-visible bg-transparent">
              {STAIRCASE_SERVICES.map((service, idx) => (
                <DesktopStairCard
                  key={service.id}
                  service={service}
                  index={idx}
                  progress={smoothProgress}
                  prefersReduced={prefersReduced}
                  onNavigate={onNavigate}
                />
              ))}
            </div>

            {/* Centered Pill CTA (rises into place once cards align flush, avoiding staircase overlap) */}
            <motion.div
              style={prefersReduced ? undefined : { opacity: ctaOpacity, y: ctaY }}
              className="relative z-20 mt-10 flex justify-center"
            >
              <button
                type="button"
                data-cursor="expand"
                onClick={() => onNavigate('/services')}
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] px-7 py-3 font-mono-tech text-xs font-semibold text-[#0A0A0A] dark:text-white hover:border-[#EE7104] hover:bg-[#EE7104] hover:text-white hover:shadow-[0_0_26px_rgba(238,113,4,0.38)] transition-all duration-200 cursor-pointer"
              >
                <span>View All Services</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet (<1024px) Continuous Scroll-Scrubbed Staircase Grid */}
      <div className="lg:hidden py-20 px-4 sm:px-6 overflow-x-clip">
        <div className="mx-auto max-w-[1440px]">
          <Reveal className="flex flex-col items-center text-center mb-10">
            <div className="inline-flex items-center gap-3 mb-3.5">
              <span
                aria-hidden="true"
                className="h-[2px] w-7 rounded-full bg-[#EE7104]"
              />
              <span className="font-mono-tech text-[11px] font-semibold text-[#D46200] dark:text-[#EE7104]">
                OUR SERVICES
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-[1.06] text-balance">
              End to End Creative &amp;{' '}
              <span className="font-editorial font-normal text-[#EE7104]">
                Digital
              </span>{' '}
              Solutions
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 overflow-visible">
            {STAIRCASE_SERVICES.map((service, idx) => (
              <MobileTabletStairCard
                key={service.id}
                service={service}
                index={idx}
                isTablet={isTablet}
                prefersReduced={prefersReduced}
                onNavigate={onNavigate}
              />
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] px-7 py-3 font-mono-tech text-xs font-semibold text-[#0A0A0A] dark:text-white hover:border-[#EE7104] hover:bg-[#EE7104] hover:text-white transition-all cursor-pointer"
            >
              <span>View All Services</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
