import { MouseEvent, ReactNode, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  href?: string;
  target?: string;
  rel?: string;
  type?: 'button' | 'submit' | 'reset';
  showDualArrow?: boolean;
  maxPull?: number;
  ariaLabel?: string;
}

/**
 * Desktop-only magnetic pill CTA pulling subtly (max 6px) toward the pointer with spring physics
 * and a dual-arrow swap where the top-right arrow shoots out while a fresh arrow slides in.
 * Automatically disables magnetic pull on touch devices and prefers-reduced-motion.
 */
export function MagneticButton({
  children,
  className = '',
  onClick,
  href,
  target,
  rel,
  type = 'button',
  showDualArrow = true,
  maxPull = 6,
  ariaLabel,
}: MagneticButtonProps) {
  const prefersReduced = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
  const [hovered, setHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 320, damping: 20, mass: 0.35 });
  const springY = useSpring(rawY, { stiffness: 320, damping: 20, mass: 0.35 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanHover(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const magneticActive = canHover && !prefersReduced;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!magneticActive || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    rawX.set(Math.max(-maxPull, Math.min(maxPull, relX * maxPull)));
    rawY.set(Math.max(-maxPull, Math.min(maxPull, relY * maxPull)));
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
  };

  const arrowSlot = showDualArrow ? (
    <span className="relative inline-flex h-4 w-4 shrink-0 overflow-hidden" aria-hidden="true">
      <ArrowUpRight
        className={`absolute inset-0 h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          hovered && !prefersReduced
            ? 'translate-x-full -translate-y-full opacity-0'
            : 'translate-x-0 translate-y-0 opacity-100'
        }`}
      />
      <ArrowUpRight
        className={`absolute inset-0 h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          hovered && !prefersReduced
            ? 'translate-x-0 translate-y-0 opacity-100'
            : '-translate-x-full translate-y-full opacity-0'
        }`}
      />
    </span>
  ) : null;

  return (
    <motion.div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={magneticActive ? { x: springX, y: springY } : undefined}
      className="inline-flex"
    >
      {href ? (
        <a
          href={href}
          target={target}
          rel={rel}
          aria-label={ariaLabel}
          onClick={onClick}
          className={className}
        >
          <span>{children}</span>
          {arrowSlot}
        </a>
      ) : (
        <button
          type={type}
          aria-label={ariaLabel}
          onClick={onClick}
          className={className}
        >
          <span>{children}</span>
          {arrowSlot}
        </button>
      )}
    </motion.div>
  );
}
