import { useRef } from 'react';
import { MotionValue, motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

interface BlurWordRevealProps {
  text: string;
  accentWords?: string[];
  className?: string;
}

interface ScrubbedWordProps {
  word: string;
  index: number;
  total: number;
  isAccent: boolean;
  progress: MotionValue<number>;
}

function ScrubbedWord({ word, index, total, isAccent, progress }: ScrubbedWordProps) {
  // Spread sequential reveal windows cleanly across [0.04 -> 0.78], then softly dim on exit [0.86 -> 1.0]
  const stepSpan = 0.7 / Math.max(total, 1);
  const revealStart = Math.max(0, 0.04 + index * stepSpan * 0.85);
  const revealEnd = Math.min(0.84, revealStart + Math.max(stepSpan * 2.1, 0.14));
  const exitStart = Math.max(revealEnd + 0.04, 0.86);
  const exitEnd = 1;

  const opacity = useTransform(progress, [revealStart, revealEnd, exitStart, exitEnd], [
    0.08,
    1,
    1,
    0.34,
  ]);

  const filter = useTransform(progress, [revealStart, revealEnd, exitStart, exitEnd], [
    'blur(10px)',
    'blur(0px)',
    'blur(0px)',
    'blur(3px)',
  ]);

  const accentGlow = useTransform(progress, [revealStart, revealEnd, exitStart, exitEnd], [
    '0 0 0px rgba(238, 113, 4, 0)',
    '0 0 26px rgba(238, 113, 4, 0.42)',
    '0 0 26px rgba(238, 113, 4, 0.35)',
    '0 0 0px rgba(238, 113, 4, 0)',
  ]);

  return (
    <motion.span
      style={{
        opacity,
        filter,
        textShadow: isAccent ? accentGlow : undefined,
        willChange: 'opacity, filter',
      }}
      className={`inline-block mr-[0.26em] ${
        isAccent
          ? 'font-editorial font-normal text-[#EE7104]'
          : 'text-[#0A0A0A] dark:text-white'
      }`}
    >
      {word}
    </motion.span>
  );
}

/**
 * Scroll-scrubbed blur-to-sharp word-by-word editorial reveal using motion/react useScroll + useTransform.
 * Renders immediately crisp and sharp when prefers-reduced-motion is active.
 */
export function BlurWordReveal({
  text,
  accentWords = ['digital', 'confidence.'],
  className = '',
}: BlurWordRevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.9', 'end 0.35'],
  });

  const words = text.split(' ');
  const accentSet = new Set(accentWords.map((w) => w.toLowerCase()));

  if (prefersReduced) {
    return (
      <div ref={containerRef} className={className}>
        <p className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.18] tracking-tight text-balance">
          {words.map((word, idx) => {
            const isAccent = accentSet.has(word.toLowerCase());
            return (
              <span
                key={`${word}-${idx}`}
                className={`inline-block mr-[0.26em] ${
                  isAccent
                    ? 'font-editorial font-normal text-[#EE7104]'
                    : 'text-[#0A0A0A] dark:text-white'
                }`}
              >
                {word}
              </span>
            );
          })}
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className={className}>
      <p className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.18] tracking-tight text-balance">
        {words.map((word, idx) => (
          <ScrubbedWord
            key={`${word}-${idx}`}
            word={word}
            index={idx}
            total={words.length}
            isAccent={accentSet.has(word.toLowerCase())}
            progress={scrollYProgress}
          />
        ))}
      </p>
    </div>
  );
}
