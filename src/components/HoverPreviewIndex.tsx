import { MouseEvent, useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { EditorialImage } from './EditorialImage';

export interface HoverPreviewItem {
  id: string;
  index: string;
  category: string;
  title: string;
  meta: string;
  summary: string;
  previewImage: string;
  previewAlt: string;
  accent?: 'orange' | 'magenta' | 'cyan';
  actionLabel: string;
  onAction: () => void;
  selected?: boolean;
}

interface HoverPreviewIndexProps {
  items: HoverPreviewItem[];
  testId?: string;
}

const ACCENT_DOT: Record<NonNullable<HoverPreviewItem['accent']>, string> = {
  orange: 'bg-[#EE7104]',
  magenta: 'bg-[#EB448B]',
  cyan: 'bg-[#30B7F5]',
};

/**
 * Hairline-divided editorial index list where desktop hover smoothly reveals and glides
 * a tilted (-2deg) rounded preview thumbnail beside the cursor via spring physics.
 * Automatically disables floating preview on touch devices and prefers-reduced-motion.
 */
export function HoverPreviewIndex({
  items,
  testId = 'hover-preview-index',
}: HoverPreviewIndexProps) {
  const prefersReduced = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
  const [activeItem, setActiveItem] = useState<HoverPreviewItem | null>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 260, damping: 24, mass: 0.45 });
  const springY = useSpring(rawY, { stiffness: 260, damping: 24, mass: 0.45 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const previewEnabled = canHover && !prefersReduced;

  const updatePointer = (e: MouseEvent<HTMLElement>) => {
    if (!previewEnabled) return;
    const cardW = 280;
    const cardH = 220;
    const margin = 24;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let nextX = e.clientX + 28;
    if (nextX + cardW + margin > vw) {
      nextX = Math.max(margin, e.clientX - cardW - 28);
    }

    let nextY = e.clientY - cardH * 0.48;
    nextY = Math.max(margin + 64, Math.min(vh - cardH - margin, nextY));

    rawX.set(nextX);
    rawY.set(nextY);
  };

  return (
    <div
      data-testid={testId}
      onMouseMove={updatePointer}
      onMouseLeave={() => setActiveItem(null)}
      className="relative border-t border-[#E5E7EB] dark:border-[#262626]"
    >
      {items.map((item) => {
        const isHovered = activeItem?.id === item.id;
        return (
          <button
            key={item.id}
            type="button"
            data-cursor="expand"
            data-preview-active={isHovered ? 'true' : 'false'}
            onMouseEnter={(e) => {
              if (previewEnabled) {
                updatePointer(e);
                setActiveItem(item);
              }
            }}
            onFocus={() => {
              if (previewEnabled) setActiveItem(item);
            }}
            onBlur={() => setActiveItem(null)}
            onClick={item.onAction}
            className={`group flex w-full flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E7EB] dark:border-[#262626] px-3 sm:px-5 py-5 text-left transition-colors duration-200 cursor-pointer ${
              item.selected
                ? 'bg-[#EE7104]/[0.06] dark:bg-[#EE7104]/[0.09]'
                : 'hover:bg-[#F4F4F5]/75 dark:hover:bg-white/[0.04]'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6 min-w-0">
              <span className="font-mono-tech text-[11px] tabular-nums text-[#D46200] dark:text-[#EE7104] shrink-0">
                {item.index} · {item.category}
              </span>
              <div className="min-w-0">
                <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#0A0A0A] dark:text-white group-hover:text-[#EE7104] transition-colors">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#52525B] dark:text-[#9CA3AF] line-clamp-1">
                  {item.summary}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
              <span className="font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF]">
                {item.meta}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-semibold text-[#0A0A0A] dark:text-white group-hover:text-[#EE7104] transition-colors">
                <span>{item.actionLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#EE7104] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </button>
        );
      })}

      {/* Desktop-Only Floating Tilted Preview Thumbnail */}
      <AnimatePresence>
        {previewEnabled && activeItem && (
          <motion.div
            key="floating-hover-preview"
            data-testid="floating-hover-preview"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, rotate: -2 }}
            exit={{ opacity: 0, scale: 0.92, rotate: -4 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{
              x: springX,
              y: springY,
              willChange: 'transform, opacity',
            }}
            className="pointer-events-none fixed top-0 left-0 z-[75] hidden lg:block w-[276px] overflow-hidden rounded-2xl border border-[#EE7104]/55 bg-[#111111] shadow-[0_24px_56px_rgba(0,0,0,0.45)]"
          >
            <div className="relative h-[148px] w-full overflow-hidden bg-[#0A0A0A]">
              <EditorialImage
                src={activeItem.previewImage}
                alt={activeItem.previewAlt}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
              <div className="absolute top-3 left-3 flex items-center gap-2 font-mono-tech text-[9px] text-white/90">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    ACCENT_DOT[activeItem.accent ?? 'orange']
                  }`}
                />
                <span>
                  {activeItem.index} · {activeItem.category}
                </span>
              </div>
            </div>
            <div className="p-3.5 text-white">
              <p className="font-display text-sm font-bold leading-snug">{activeItem.title}</p>
              <p className="mt-1 font-mono-tech text-[9px] text-[#9CA3AF]">{activeItem.meta}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
