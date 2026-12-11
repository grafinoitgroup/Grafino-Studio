import { useState } from 'react';
import { CLIENT_PARTNERS, ClientPartner } from '../data/studioData';
import { Reveal } from './Reveal';

interface ClientsMarqueeProps {
  compact?: boolean;
}

function PartnerTile({ partner }: { partner: ClientPartner }) {
  const [imgFailed, setImgFailed] = useState(
    !partner.logoSrc || partner.logoSrc.startsWith('blob:')
  );

  return (
    <div
      data-cursor="expand"
      title={partner.name}
      aria-label={partner.name}
      className="flex h-16 w-36 sm:h-20 sm:w-48 shrink-0 items-center justify-center rounded-xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] px-3 sm:px-4 transition-colors duration-300 hover:border-[#EE7104]/55"
    >
      {!imgFailed && partner.logoSrc ? (
        partner.logoBg === 'dark' ? (
          <div className="inline-flex h-10 sm:h-12 max-w-[116px] sm:max-w-[156px] items-center justify-center rounded-lg bg-[#111111] dark:bg-transparent px-2 sm:px-3 py-1 sm:py-1.5">
            <img
              src={partner.logoSrc}
              alt={`${partner.name} logo`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="max-h-8 sm:max-h-10 max-w-[108px] sm:max-w-[144px] w-auto object-contain"
            />
          </div>
        ) : partner.logoBg === 'transparent' ? (
          <div className="inline-flex h-10 sm:h-12 max-w-[118px] sm:max-w-[160px] items-center justify-center px-1">
            <img
              src={partner.logoSrc}
              alt={`${partner.name} logo`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgFailed(true)}
              className={`max-h-9 sm:max-h-11 max-w-[112px] sm:max-w-[152px] w-auto object-contain ${partner.darkFilterClass ?? ''}`}
            />
          </div>
        ) : (
          <div className="inline-flex h-10 sm:h-12 max-w-[116px] sm:max-w-[152px] items-center justify-center overflow-hidden rounded-lg bg-[#FFFFFF] px-2 sm:px-2.5 py-1 sm:py-1.5">
            <img
              src={partner.logoSrc}
              alt={`${partner.name} logo`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="max-h-7 sm:max-h-9 max-w-[104px] sm:max-w-[136px] w-auto object-contain"
            />
          </div>
        )
      ) : (
        <div className="flex items-center justify-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#EE7104]/50 bg-[#EE7104]/15 font-mono-tech text-[9px] font-bold tracking-normal text-[#EE7104]">
            {partner.monogram}
          </span>
          <span className="font-display text-sm font-extrabold uppercase tracking-[0.06em] text-[#0A0A0A] dark:text-white">
            {partner.name}
          </span>
        </div>
      )}
    </div>
  );
}

export function ClientsMarquee({ compact = false }: ClientsMarqueeProps) {
  // Split into 4 distinct client logos on top row and 4 distinct client logos on bottom row
  const row1 = CLIENT_PARTNERS.filter((partner) => partner.row === 1);
  const row2 = CLIENT_PARTNERS.filter((partner) => partner.row === 2);

  // Repeat 6x (3 identical cycles per half) so -50% loop covers wide screens (1920px+) seamlessly
  const row1Loop = [...row1, ...row1, ...row1, ...row1, ...row1, ...row1];
  const row2Loop = [...row2, ...row2, ...row2, ...row2, ...row2, ...row2];

  return (
    <section
      data-testid="clients-marquee-section"
      aria-label="Our Clients"
      className={`border-t border-[#E5E7EB] dark:border-[#262626] ${
        compact ? 'py-16 sm:py-20' : 'py-20 sm:py-28'
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <Reveal className="flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-3 mb-4">
            <span
              aria-hidden="true"
              className="h-[2px] w-7 rounded-full bg-[#EE7104]"
            />
            <span className="font-mono-tech text-[11px] font-semibold text-[#D46200] dark:text-[#EE7104]">
              OUR CLIENTS
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-[1.04] text-balance">
            Companies That{' '}
            <span className="font-editorial font-normal text-[#EE7104]">Trust</span> Us
          </h2>
        </Reveal>
      </div>

      {/* Dual Opposite-Direction Continuous Marquee Rows with Edge Fade Masks */}
      <div className="mt-12 sm:mt-14 space-y-4 overflow-hidden marquee-edge-mask">
        {/* Row 1: Left -> Right (continuous, never pauses on hover) */}
        <div className="overflow-hidden" data-testid="clients-marquee-row-1">
          <div
            className="marquee-track-ltr gap-4 pr-4"
            style={{ ['--marquee-duration' as string]: '36s' }}
          >
            {row1Loop.map((partner, idx) => (
              <PartnerTile key={`${partner.id}-r1-${idx}`} partner={partner} />
            ))}
          </div>
        </div>

        {/* Row 2: Right -> Left (continuous, never pauses on hover) */}
        <div className="overflow-hidden" data-testid="clients-marquee-row-2">
          <div
            className="marquee-track-rtl gap-4 pr-4"
            style={{ ['--marquee-duration' as string]: '38s' }}
          >
            {row2Loop.map((partner, idx) => (
              <PartnerTile key={`${partner.id}-r2-${idx}`} partner={partner} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
