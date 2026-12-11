import { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [data-cursor="expand"]';

/**
 * Desktop-only smooth-lagging mix-blend-mode: difference cursor.
 * Scales smoothly to 3.2x when hovering interactive links, buttons, or [data-cursor="expand"] surfaces.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };

    evaluate();
    finePointer.addEventListener('change', evaluate);
    reducedMotion.addEventListener('change', evaluate);

    return () => {
      finePointer.removeEventListener('change', evaluate);
      reducedMotion.removeEventListener('change', evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;
    let visible = false;
    let expanded = false;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let currentScale = 1;

    const handlePointerMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        currentX = targetX;
        currentY = targetY;
        visible = true;
      }
      const target = event.target as HTMLElement | null;
      expanded = Boolean(target && target.closest(INTERACTIVE_SELECTOR));
    };

    const handlePointerLeave = () => {
      visible = false;
    };

    const handlePointerEnter = () => {
      visible = true;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      const targetScale = expanded ? 3.2 : 1;
      currentScale += (targetScale - currentScale) * 0.18;

      const el = dotRef.current;
      if (el) {
        el.style.opacity = visible ? '1' : '0';
        el.style.transform = `translate3d(${currentX - 8}px, ${currentY - 8}px, 0) scale(${currentScale.toFixed(3)})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', handlePointerLeave);
    document.documentElement.addEventListener('pointerenter', handlePointerEnter);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
      document.documentElement.removeEventListener('pointerenter', handlePointerEnter);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      data-testid="custom-blend-cursor"
      style={{
        mixBlendMode: 'difference',
        opacity: 0,
        willChange: 'transform, opacity',
      }}
      className="pointer-events-none fixed top-0 left-0 z-[95] h-4 w-4 rounded-full bg-white transition-opacity duration-200"
    />
  );
}
