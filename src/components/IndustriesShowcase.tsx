import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  INDUSTRIES_LIST,
  IndustrySector,
  RoutePath,
} from '../data/studioData';
import { EditorialImage } from './EditorialImage';
import { Reveal } from './Reveal';

interface IndustriesShowcaseProps {
  onNavigate: (path: RoutePath) => void;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

function IndustryVisualCard({
  sector,
  prefersReduced,
  compact = false,
}: {
  sector: IndustrySector;
  prefersReduced: boolean | null;
  compact?: boolean;
}) {
  const accentHex =
    sector.accent === 'cyan'
      ? '#30B7F5'
      : sector.accent === 'magenta'
        ? '#EB448B'
        : '#EE7104';

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-[#E5E7EB] dark:border-[#262626] bg-[#111111] shadow-[0_20px_54px_rgba(0,0,0,0.12)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.6)] ${
        compact ? 'aspect-[16/10]' : 'aspect-[4/5]'
      }`}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={sector.id}
          data-testid="industry-visual-card"
          data-active-industry={sector.id}
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
          transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
          className="relative h-full w-full"
        >
          <EditorialImage
            src={sector.image}
            alt={sector.imageAlt}
            className="h-full w-full object-cover grayscale contrast-115 scale-[1.03]"
          />

          {/* Editorial dark vignette for crisp HUD legibility */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/30"
          />

          {/* Subtle architectural HUD overlay lines */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute rounded-xl border border-white/10 ${
              compact ? 'inset-3' : 'inset-4'
            }`}
          />

          {/* Top HUD header */}
          <div
            className={`absolute flex items-center justify-between font-mono-tech text-[10px] text-white/90 ${
              compact ? 'top-4 left-4 right-4' : 'top-6 left-6 right-6'
            }`}
          >
            <span style={{ color: accentHex }}>
              SECTOR {sector.index} / 12
            </span>
            <span className="rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[9px]">
              GRAFINO STUDIO
            </span>
          </div>

          {/* Bottom HUD sector telemetry */}
          <div
            className={`absolute text-white ${
              compact ? 'bottom-4 left-4 right-4' : 'bottom-6 left-6 right-6'
            }`}
          >
            <p className="font-mono-tech text-[9px] text-white/70">
              {sector.metricLabel}
            </p>
            <p
              className={`mt-1 font-display font-extrabold tracking-tight ${
                compact ? 'text-xl sm:text-2xl' : 'text-2xl'
              }`}
            >
              {sector.name}
            </p>
            <div className="mt-2.5 sm:mt-3 flex items-center justify-between border-t border-white/15 pt-2.5 sm:pt-3">
              <span className="font-mono-tech text-[10px]" style={{ color: accentHex }}>
                {sector.metricValue}
              </span>
              <span className="font-mono-tech text-[9px] text-white/75">
                FREE DEMO READY
              </span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function IndustryDetailCard({
  sector,
  prefersReduced,
  onNavigate,
}: {
  sector: IndustrySector;
  prefersReduced: boolean | null;
  onNavigate: (path: RoutePath) => void;
}) {
  return (
    <div className="rounded-2xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] p-5 sm:p-8">
      <AnimatePresence mode="wait">
        <motion.div
          key={sector.id}
          data-testid="industry-detail-panel"
          data-active-industry={sector.id}
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
          transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
        >
          <p className="font-mono-tech text-[10px] text-[#D46200] dark:text-[#EE7104]">
            {sector.index} · {sector.name.toUpperCase()}
          </p>

          <h3 className="mt-3 sm:mt-4 font-display text-xl sm:text-3xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-snug">
            {sector.headline}
          </h3>

          <p className="mt-3 sm:mt-4 text-sm sm:text-base leading-relaxed text-[#52525B] dark:text-[#9CA3AF]">
            {sector.description}
          </p>

          <ul className="mt-5 sm:mt-6 space-y-2.5 border-t border-[#E5E7EB] dark:border-[#262626] pt-4 sm:pt-5">
            {sector.capabilities.map((cap) => (
              <li
                key={cap}
                className="flex items-center gap-2.5 text-xs sm:text-sm text-[#0A0A0A] dark:text-[#E5E7EB]"
              >
                <Check className="h-3.5 w-3.5 text-[#EE7104] shrink-0" />
                <span>{cap}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 sm:mt-8">
            <button
              type="button"
              data-cursor="expand"
              onClick={() => onNavigate('/services')}
              className="inline-flex w-full sm:w-auto min-h-[46px] items-center justify-center gap-2.5 rounded-full border border-[#E5E7EB] dark:border-[#2A2A2E] bg-transparent px-6 py-2.5 font-mono-tech text-xs font-semibold text-[#0A0A0A] dark:text-white hover:border-[#EE7104] hover:bg-[#EE7104] hover:text-white transition-all duration-200 cursor-pointer"
            >
              <span>Learn More</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function IndustriesShowcase({ onNavigate }: IndustriesShowcaseProps) {
  const [activeId, setActiveId] = useState<string>(INDUSTRIES_LIST[0].id);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const clickLockUntilRef = useRef<number>(0);
  const prefersReduced = useReducedMotion();

  const activeSector =
    INDUSTRIES_LIST.find((s) => s.id === activeId) ?? INDUSTRIES_LIST[0];

  // Scroll-driven centered viewport band detection (Desktop >=1024px ONLY)
  // Disabled on mobile & tablet (<1024px) so scrolling never overrides tapped pills/items.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.innerWidth < 1024) return;
        // Ignore observer flickers briefly right after a user clicks a specific industry
        if (Date.now() < clickLockUntilRef.current) return;

        // Pick the intersecting entry closest to viewport center
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length === 0) return;

        const viewportMid = window.innerHeight / 2;
        visible.sort((a, b) => {
          const distA = Math.abs(
            a.boundingClientRect.top +
              a.boundingClientRect.height / 2 -
              viewportMid
          );
          const distB = Math.abs(
            b.boundingClientRect.top +
              b.boundingClientRect.height / 2 -
              viewportMid
          );
          return distA - distB;
        });

        const id = visible[0].target.getAttribute('data-industry-id');
        if (id) {
          setActiveId(id);
        }
      },
      {
        rootMargin: '-42% 0px -42% 0px',
        threshold: 0,
      }
    );

    const nodes = Object.values(itemRefs.current).filter(
      (el): el is HTMLButtonElement => el !== null
    );
    nodes.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const handleSelectIndustry = (id: string) => {
    clickLockUntilRef.current = Date.now() + 700;
    setActiveId(id);
  };

  return (
    <section
      data-testid="industries-showcase-section"
      aria-label="Industries We Serve"
      className="relative border-t border-[#E5E7EB] dark:border-[#262626] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Centered Header */}
        <Reveal className="flex flex-col items-center text-center mb-10 sm:mb-14 lg:mb-20">
          <div className="inline-flex items-center gap-3 mb-4">
            <span
              aria-hidden="true"
              className="h-[2px] w-7 rounded-full bg-[#EE7104]"
            />
            <span className="font-mono-tech text-[11px] font-semibold text-[#D46200] dark:text-[#EE7104]">
              INDUSTRIES WE SERVE
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-[1.04] max-w-3xl text-balance">
            Delivering Solutions Across Every{' '}
            <span className="font-editorial font-normal text-[#EE7104]">
              Major
            </span>{' '}
            Sector
          </h2>
        </Reveal>

        {/* Mobile (<768px): Horizontal Swipeable Pill Bar + Compact Visual + Detail Card */}
        <div className="md:hidden space-y-5">
          <div
            data-testid="industries-mobile-pills"
            role="tablist"
            aria-label="Select industry sector"
            className="flex gap-2 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2 -mx-4 px-4 scroll-pl-4"
          >
            {INDUSTRIES_LIST.map((sector) => {
              const isActive = sector.id === activeSector.id;
              return (
                <button
                  key={sector.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-industry-pill={sector.id}
                  onClick={() => handleSelectIndustry(sector.id)}
                  className={`snap-start shrink-0 inline-flex min-h-[42px] items-center gap-2 rounded-full border px-4 py-2 font-mono-tech text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#EE7104] bg-[#EE7104] text-white'
                      : 'border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] text-[#52525B] dark:text-[#D4D4D8] hover:border-[#EE7104]'
                  }`}
                >
                  <span className="tabular-nums opacity-75">{sector.index}</span>
                  <span>{sector.name}</span>
                </button>
              );
            })}
          </div>

          <IndustryVisualCard
            sector={activeSector}
            prefersReduced={prefersReduced}
            compact
          />

          <IndustryDetailCard
            sector={activeSector}
            prefersReduced={prefersReduced}
            onNavigate={onNavigate}
          />
        </div>

        {/* Tablet (768px–1023px): Clean 2-Column Split */}
        <div className="hidden md:grid lg:hidden md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-5 flex flex-col divide-y divide-[#E5E7EB] dark:divide-[#1F1F24] border-y border-[#E5E7EB] dark:border-[#1F1F24]">
            {INDUSTRIES_LIST.map((sector) => {
              const isActive = sector.id === activeSector.id;
              return (
                <button
                  key={sector.id}
                  type="button"
                  data-active={isActive ? 'true' : 'false'}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => handleSelectIndustry(sector.id)}
                  className={`group flex w-full min-h-[48px] items-center justify-between gap-3 py-3 px-2 text-left transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'text-[#0A0A0A] dark:text-white'
                      : 'text-[#71717A] dark:text-[#52525B]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`h-[2px] rounded-full transition-all duration-300 ${
                        isActive
                          ? 'w-5 bg-[#EE7104]'
                          : 'w-2 bg-[#D4D4D8] dark:bg-[#27272A]'
                      }`}
                    />
                    <span
                      className={`font-display text-base tracking-tight truncate transition-all duration-200 ${
                        isActive ? 'font-extrabold' : 'font-semibold'
                      }`}
                    >
                      {sector.name}
                    </span>
                  </div>
                  <span
                    className={`font-mono-tech text-[10px] shrink-0 tabular-nums transition-colors duration-200 ${
                      isActive
                        ? 'text-[#EE7104]'
                        : 'text-[#A1A1AA] dark:text-[#3F3F46]'
                    }`}
                  >
                    {sector.index}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="md:col-span-7 md:sticky md:top-24 space-y-5">
            <IndustryVisualCard
              sector={activeSector}
              prefersReduced={prefersReduced}
              compact
            />
            <IndustryDetailCard
              sector={activeSector}
              prefersReduced={prefersReduced}
              onNavigate={onNavigate}
            />
          </div>
        </div>

        {/* Desktop (>=1024px): Exact 3-Column Sticky Layout (Unchanged) */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-10 items-start">
          {/* Left Column (4 cols, sticky): Visual Preview Card */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <IndustryVisualCard
              sector={activeSector}
              prefersReduced={prefersReduced}
            />
          </div>

          {/* Center Column (4 cols): Scrollable List of 12 Industries (Scroll or Click ONLY - No Hover Switch) */}
          <div
            data-testid="industries-list"
            className="lg:col-span-4 flex flex-col divide-y divide-[#E5E7EB] dark:divide-[#1F1F24] border-y border-[#E5E7EB] dark:border-[#1F1F24]"
          >
            {INDUSTRIES_LIST.map((sector) => {
              const isActive = sector.id === activeSector.id;
              return (
                <button
                  key={sector.id}
                  ref={(el) => {
                    itemRefs.current[sector.id] = el;
                  }}
                  type="button"
                  data-industry-id={sector.id}
                  data-active={isActive ? 'true' : 'false'}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => handleSelectIndustry(sector.id)}
                  className={`group flex w-full items-center justify-between gap-4 py-6 px-2 text-left transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? 'text-[#0A0A0A] dark:text-white'
                      : 'text-[#71717A] dark:text-[#52525B]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`h-[2px] rounded-full transition-all duration-300 ${
                        isActive
                          ? 'w-6 bg-[#EE7104]'
                          : 'w-2 bg-[#D4D4D8] dark:bg-[#27272A]'
                      }`}
                    />
                    <span
                      className={`font-display text-2xl tracking-tight truncate transition-all duration-200 ${
                        isActive ? 'font-extrabold' : 'font-semibold'
                      }`}
                    >
                      {sector.name}
                    </span>
                  </div>
                  <span
                    className={`font-mono-tech text-[10px] shrink-0 tabular-nums transition-colors duration-200 ${
                      isActive
                        ? 'text-[#EE7104]'
                        : 'text-[#A1A1AA] dark:text-[#3F3F46]'
                    }`}
                  >
                    {sector.index}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Column (4 cols, sticky): Active Industry Description + Learn More Pill CTA */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <IndustryDetailCard
              sector={activeSector}
              prefersReduced={prefersReduced}
              onNavigate={onNavigate}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
