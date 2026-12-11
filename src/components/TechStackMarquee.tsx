import {
  Atom,
  Box,
  Cpu,
  Database,
  Figma,
  FileCode2,
  Film,
  Globe,
  Image,
  Layers,
  PenTool,
  SearchCheck,
  Server,
  Smartphone,
  Sparkles,
  Terminal,
  Wand2,
  Wind,
} from 'lucide-react';
import { TECH_STACK_ITEMS, TechStackItem } from '../data/studioData';
import { Reveal } from './Reveal';

function TechGlyph({ iconKey }: { iconKey: string }) {
  const cls =
    'h-5 w-5 sm:h-6 sm:w-6 text-[#0A0A0A]/80 dark:text-white/80 stroke-[1.55] transition-colors duration-300 group-hover:text-[#EE7104]';

  switch (iconKey) {
    case 'react':
      return <Atom className={cls} aria-hidden="true" />;
    case 'typescript':
      return <FileCode2 className={cls} aria-hidden="true" />;
    case 'nextjs':
      return <Layers className={cls} aria-hidden="true" />;
    case 'tailwind':
      return <Wind className={cls} aria-hidden="true" />;
    case 'threejs':
      return <Box className={cls} aria-hidden="true" />;
    case 'nodejs':
      return <Server className={cls} aria-hidden="true" />;
    case 'python':
      return <Terminal className={cls} aria-hidden="true" />;
    case 'odoo':
      return <Cpu className={cls} aria-hidden="true" />;
    case 'wordpress':
      return <Globe className={cls} aria-hidden="true" />;
    case 'postgresql':
      return <Database className={cls} aria-hidden="true" />;
    case 'flutter':
      return <Smartphone className={cls} aria-hidden="true" />;
    case 'figma':
      return <Figma className={cls} aria-hidden="true" />;
    case 'illustrator':
      return <PenTool className={cls} aria-hidden="true" />;
    case 'photoshop':
      return <Image className={cls} aria-hidden="true" />;
    case 'premiere':
      return <Film className={cls} aria-hidden="true" />;
    case 'aftereffects':
      return <Wand2 className={cls} aria-hidden="true" />;
    case 'seo':
      return <SearchCheck className={cls} aria-hidden="true" />;
    case 'grafinoai':
    default:
      return <Sparkles className={cls} aria-hidden="true" />;
  }
}

function TechTile({ item }: { item: TechStackItem }) {
  return (
    <div
      data-cursor="expand"
      className="group flex h-24 w-28 sm:h-28 sm:w-32 shrink-0 flex-col items-center justify-center gap-2 sm:gap-3 rounded-2xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] px-2.5 sm:px-3 text-center transition-colors duration-300 hover:border-[#EE7104]/60"
    >
      <TechGlyph iconKey={item.iconKey} />
      <span className="font-mono-tech text-[10px] leading-tight tracking-[0.06em] text-[#52525B] dark:text-[#9CA3AF] group-hover:text-[#0A0A0A] dark:group-hover:text-white transition-colors">
        {item.name}
      </span>
    </div>
  );
}

export function TechStackMarquee() {
  const row1 = TECH_STACK_ITEMS.filter((t) => t.row === 1);
  const row2 = TECH_STACK_ITEMS.filter((t) => t.row === 2);
  const row3 = TECH_STACK_ITEMS.filter((t) => t.row === 3);

  // Quadruple each row for gapless infinite loop on wide screens
  const row1Loop = [...row1, ...row1, ...row1, ...row1];
  const row2Loop = [...row2, ...row2, ...row2, ...row2];
  const row3Loop = [...row3, ...row3, ...row3, ...row3];

  return (
    <section
      data-testid="tech-stack-marquee-section"
      aria-label="Powered by Modern Technologies"
      className="border-t border-[#E5E7EB] dark:border-[#262626] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <Reveal className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-3 mb-4">
            <span
              aria-hidden="true"
              className="h-[2px] w-7 rounded-full bg-[#EE7104]"
            />
            <span className="font-mono-tech text-[11px] font-semibold text-[#D46200] dark:text-[#EE7104]">
              POWERED BY MODERN TECHNOLOGIES
            </span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-[1.06] max-w-4xl text-balance">
            Modern technologies powering secure, scalable and{' '}
            <span className="font-editorial font-normal text-[#EE7104]">
              high-performance
            </span>{' '}
            digital solutions
          </h2>
        </Reveal>
      </div>

      {/* 3 Stacked Alternating Horizontal Marquee Rows with Smooth Gradient Edge-Fade Masks */}
      <div className="mt-12 sm:mt-14 space-y-4 overflow-hidden marquee-edge-mask">
        {/* Row 1: Right -> Left */}
        <div className="overflow-hidden" data-testid="tech-row-1">
          <div
            className="marquee-track-rtl gap-4 pr-4"
            style={{ ['--marquee-duration' as string]: '34s' }}
          >
            {row1Loop.map((item, idx) => (
              <TechTile key={`${item.id}-1-${idx}`} item={item} />
            ))}
          </div>
        </div>

        {/* Row 2: Left -> Right (horizontally offset for staggered brick rhythm) */}
        <div className="overflow-hidden -ml-8 sm:-ml-16" data-testid="tech-row-2">
          <div
            className="marquee-track-ltr gap-4 pr-4"
            style={{ ['--marquee-duration' as string]: '36s' }}
          >
            {row2Loop.map((item, idx) => (
              <TechTile key={`${item.id}-2-${idx}`} item={item} />
            ))}
          </div>
        </div>

        {/* Row 3: Right -> Left */}
        <div className="overflow-hidden" data-testid="tech-row-3">
          <div
            className="marquee-track-rtl gap-4 pr-4"
            style={{ ['--marquee-duration' as string]: '32s' }}
          >
            {row3Loop.map((item, idx) => (
              <TechTile key={`${item.id}-3-${idx}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
