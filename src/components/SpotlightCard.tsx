import { MouseEvent, ReactNode, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Tracks pointer coordinates (--mouse-x, --mouse-y) on desktop fine pointers to illuminate
 * a soft radial #EE7104 border spotlight (0.45 opacity dark mode, 0.16 opacity light mode).
 * Automatically disabled on touch devices and reduced-motion.
 */
export function SpotlightCard({ children, className = '' }: SpotlightCardProps) {
  const prefersReduced = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
  const [hovered, setHovered] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const enabled = canHover && !prefersReduced;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!enabled || !wrapperRef.current) return;
    const rect = wrapperRef.current.getBoundingClientRect();
    wrapperRef.current.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    wrapperRef.current.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={wrapperRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => enabled && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`spotlight-card relative rounded-2xl p-[1px] ${className}`}
      data-spotlight-active={hovered ? 'true' : 'false'}
    >
      {/* Radial border spotlight layer */}
      {enabled && (
        <div
          aria-hidden="true"
          className={`spotlight-border-glow pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-300 ${
            hovered ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
      <div className="relative z-10 h-full w-full rounded-[15px]">{children}</div>
    </div>
  );
}
