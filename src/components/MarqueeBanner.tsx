import { useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';

interface MarqueeBannerProps {
  phrase?: string;
}

/**
 * Scroll-velocity-reactive bidirectional marquee driven by Motion's useScroll + useVelocity
 * + useAnimationFrame. Continuously glides horizontally, accelerates on fast scroll,
 * and subtly reverses direction when scrolling upward.
 */
export function MarqueeBanner({ phrase = "LET'S CONNECT, LET'S BUILD" }: MarqueeBannerProps) {
  const prefersReduced = useReducedMotion();
  const baseX = useMotionValue(0);
  const directionFactor = useRef<number>(-1);
  const pausedRef = useRef(false);

  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 350,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 3.2], {
    clamp: false,
  });

  useAnimationFrame((_, delta) => {
    if (prefersReduced || pausedRef.current) return;

    const vel = velocityFactor.get();
    if (vel < -0.05) {
      directionFactor.current = 1;
    } else if (vel > 0.05) {
      directionFactor.current = -1;
    }

    const baseVelocity = 3.2; // percent per second
    const clampedDelta = Math.min(delta, 50) / 1000;
    let moveBy = directionFactor.current * baseVelocity * clampedDelta;
    moveBy += directionFactor.current * Math.min(Math.abs(vel), 4) * baseVelocity * clampedDelta;

    let next = baseX.get() + moveBy;
    if (next <= -50) {
      next += 50;
    } else if (next > 0) {
      next -= 50;
    }
    baseX.set(next);
  });

  const xTransform = useTransform(baseX, (v) => `${v}%`);
  const items = Array.from({ length: 8 }, (_, idx) => idx);

  return (
    <div
      data-testid="velocity-marquee"
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      className="overflow-hidden border-b border-[#E5E7EB] dark:border-[#262626] bg-[#F4F4F5] dark:bg-[#0C0C0C] py-3.5 select-none"
      aria-hidden="true"
    >
      <motion.div
        style={{
          x: prefersReduced ? '0%' : xTransform,
          willChange: 'transform',
        }}
        className="flex w-max items-center"
      >
        {[0, 1].map((loop) => (
          <div key={loop} className="flex items-center shrink-0">
            {items.map((idx) => (
              <div key={`${loop}-${idx}`} className="flex items-center shrink-0">
                <span className="font-mono-tech text-xs font-semibold text-[#0A0A0A] dark:text-white px-6 whitespace-nowrap">
                  {phrase}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-[#EE7104] shrink-0" />
              </div>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
