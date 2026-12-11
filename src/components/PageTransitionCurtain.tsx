import { AnimatePresence, motion } from 'motion/react';
import { GrafinoLogo } from './GrafinoLogo';

export type CurtainPhase = 'idle' | 'entering' | 'exiting';

interface PageTransitionCurtainProps {
  phase: CurtainPhase;
}

const CURTAIN_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

/**
 * Full-viewport pitch-black shutter wipe with a bright 2px #EE7104 leading hairline edge
 * and centered Grafino logo pulse. Swaps routes cleanly at the midpoint without applying
 * transforms to <main>, preserving position: sticky on all descendants.
 */
export function PageTransitionCurtain({ phase }: PageTransitionCurtainProps) {
  const active = phase !== 'idle';

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="route-curtain"
          data-testid="page-transition-curtain"
          aria-hidden="true"
          initial={{ y: '100%' }}
          animate={{ y: phase === 'entering' ? '0%' : '-100%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.175, ease: CURTAIN_EASE }}
          className="pointer-events-none fixed inset-0 z-[92] flex items-center justify-center bg-[#050505]"
          style={{ willChange: 'transform' }}
        >
          {/* Bright 2px #EE7104 leading hairline edge */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#EE7104] shadow-[0_0_16px_rgba(238,113,4,0.85)]" />
          <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#EE7104]/70" />

          {/* Centered small Grafino logo pulse */}
          <motion.div
            initial={{ scale: 0.86, opacity: 0.4 }}
            animate={{ scale: 1.04, opacity: 1 }}
            transition={{ duration: 0.17, ease: CURTAIN_EASE }}
            className="flex flex-col items-center gap-3"
          >
            <GrafinoLogo size={42} />
            <span className="font-mono-tech text-[10px] text-[#EE7104]">GRAFINO STUDIO</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
