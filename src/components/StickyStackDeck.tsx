import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  motion,
  MotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

export interface StickyStackItem {
  id: string;
  content: ReactNode;
}

interface StickyStackDeckProps {
  items: StickyStackItem[];
  className?: string;
  testId?: string;
}

type ViewportMode = 'mobile' | 'tablet' | 'desktop';

interface StackCardProps {
  item: StickyStackItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
  prefersReduced: boolean | null;
  viewportMode: ViewportMode;
}

function MobileScrollDepthCard({
  item,
  index,
  prefersReduced,
}: {
  item: StickyStackItem;
  index: number;
  prefersReduced: boolean | null;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start 94%', 'start 40%'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 135,
    damping: 24,
    mass: 0.25,
  });

  const y = useTransform(smoothProgress, [0, 1], [56, 0]);
  const scale = useTransform(smoothProgress, [0, 1], [0.92, 1]);
  const rotateX = useTransform(smoothProgress, [0, 1], [4, 0]);
  const opacity = useTransform(smoothProgress, [0, 1], [0.25, 1]);

  return (
    <div ref={cardRef} data-stack-card={index} className="relative">
      <motion.div
        style={
          prefersReduced
            ? undefined
            : {
                y,
                scale,
                rotateX,
                opacity,
                transformPerspective: 900,
                transformOrigin: 'top center',
                willChange: 'transform, opacity',
              }
        }
        className="relative overflow-hidden rounded-2xl"
      >
        {item.content}
      </motion.div>
    </div>
  );
}

function StackCard({
  item,
  index,
  total,
  progress,
  prefersReduced,
  viewportMode,
}: StackCardProps) {
  const isLast = index === total - 1;
  const start = index / Math.max(total, 1);
  const end = Math.min((index + 1) / Math.max(total, 1), 1);

  const scale = useTransform(progress, [start, end], isLast ? [1, 1] : [1, 0.93]);
  // Use a subtle dimming scrim instead of card-level opacity so stacked cards stay 100% opaque
  // and text from cards underneath never bleeds through.
  const scrimOpacity = useTransform(progress, [start, end], isLast ? [0, 0] : [0, 0.34]);

  const isMobile = viewportMode === 'mobile';
  const topOffset = viewportMode === 'tablet' ? 84 + index * 10 : 112 + index * 14;
  const useStickyEffects = !isMobile && !prefersReduced;

  if (isMobile) {
    return (
      <MobileScrollDepthCard
        item={item}
        index={index}
        prefersReduced={prefersReduced}
      />
    );
  }

  return (
    <div
      className="sticky"
      style={{
        top: `${topOffset}px`,
        zIndex: index + 1,
      }}
      data-stack-card={index}
    >
      <motion.div
        className="relative overflow-hidden rounded-2xl"
        style={
          useStickyEffects
            ? {
                scale,
                transformOrigin: 'top center',
                willChange: 'transform',
              }
            : undefined
        }
      >
        {item.content}
        {useStickyEffects && !isLast && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: scrimOpacity }}
            className="pointer-events-none absolute inset-0 z-20 rounded-2xl bg-[#FAFAFA] dark:bg-[#050505]"
          />
        )}
      </motion.div>
    </div>
  );
}

/**
 * Sticky Stacking Deck Cards:
 * - Mobile (<768px): per-card scroll-scrubbed 3D depth reveal (y: 56->0, scale: 0.92->1, rotateX: 4deg->0, opacity: 0.25->1)
 * - Tablet (768px–1023px): sticky stack with compact topOffset (84 + index * 10)
 * - Desktop (>=1024px): full sticky stack at topOffset (112 + index * 14) with scale (1 -> 0.93) and scrim
 */
export function StickyStackDeck({
  items,
  className = '',
  testId = 'sticky-stack-deck',
}: StickyStackDeckProps) {
  const deckRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const [viewportMode, setViewportMode] = useState<ViewportMode>(() => {
    if (typeof window === 'undefined') return 'desktop';
    if (window.innerWidth >= 1024) return 'desktop';
    if (window.innerWidth >= 768) return 'tablet';
    return 'mobile';
  });

  useEffect(() => {
    const update = () => {
      if (window.innerWidth >= 1024) {
        setViewportMode('desktop');
      } else if (window.innerWidth >= 768) {
        setViewportMode('tablet');
      } else {
        setViewportMode('mobile');
      }
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: deckRef,
    offset: ['start start', 'end end'],
  });

  return (
    <div
      ref={deckRef}
      data-testid={testId}
      className={`relative space-y-5 sm:space-y-6 md:space-y-8 ${className}`}
    >
      {items.map((item, idx) => (
        <StackCard
          key={item.id}
          item={item}
          index={idx}
          total={items.length}
          progress={scrollYProgress}
          prefersReduced={prefersReduced}
          viewportMode={viewportMode}
        />
      ))}
    </div>
  );
}
