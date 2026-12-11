import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface ScrambleTextProps {
  text: string;
  trigger?: 'hover' | 'inView';
  durationMs?: number;
  className?: string;
}

const CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+';

/**
 * 250ms monospace character-decode animation triggered on hover (for nav links)
 * or once on entering viewport (for bracketed section labels).
 * Preserves spaces and brackets cleanly and respects prefers-reduced-motion.
 */
export function ScrambleText({
  text,
  trigger = 'inView',
  durationMs = 250,
  className = '',
}: ScrambleTextProps) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(text);
  const elRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number>(0);
  const hasPlayedRef = useRef(false);

  useEffect(() => {
    setDisplay(text);
  }, [text]);

  const runScramble = useCallback(() => {
    if (prefersReduced) {
      setDisplay(text);
      return;
    }

    window.cancelAnimationFrame(rafRef.current);
    const start = performance.now();
    const chars = text.split('');

    const step = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const revealedCount = Math.floor(progress * chars.length);

      const next = chars
        .map((ch, idx) => {
          if (ch === ' ' || ch === '[' || ch === ']' || ch === '·' || ch === '/') {
            return ch;
          }
          if (idx < revealedCount) {
            return ch;
          }
          return CHARSET[Math.floor(Math.random() * CHARSET.length)];
        })
        .join('');

      setDisplay(next);

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        setDisplay(text);
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [durationMs, prefersReduced, text]);

  useEffect(() => {
    if (trigger !== 'inView' || prefersReduced) return;
    const node = elRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasPlayedRef.current) {
          hasPlayedRef.current = true;
          runScramble();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafRef.current);
    };
  }, [prefersReduced, runScramble, trigger]);

  useEffect(() => {
    return () => window.cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <span
      ref={elRef}
      onMouseEnter={trigger === 'hover' ? runScramble : undefined}
      className={`inline-block ${className}`}
    >
      {display}
    </span>
  );
}
