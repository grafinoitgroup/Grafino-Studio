import { ArrowRight } from 'lucide-react';
import { RoutePath, STUDIO_IMAGES } from '../data/studioData';
import { Reveal } from './Reveal';

interface PreFooterCtaBannerProps {
  onNavigate: (path: RoutePath) => void;
}

export function PreFooterCtaBanner({ onNavigate }: PreFooterCtaBannerProps) {
  return (
    <section
      data-testid="prefooter-cta-banner"
      aria-label="Let's Build Something Great Together"
      className="border-t border-[#E5E7EB] dark:border-[#262626] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-[#262626] bg-[#070709] px-6 py-16 sm:px-12 sm:py-24 text-center shadow-[0_24px_70px_rgba(0,0,0,0.2)] dark:shadow-[0_28px_80px_rgba(0,0,0,0.65)]">
            {/* Darkened Atmospheric Studio-Collaboration Backdrop */}
            <img
              src={STUDIO_IMAGES.showcaseEditorial}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 grayscale contrast-125 scale-105"
              loading="lazy"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#070709]/90 via-[#070709]/80 to-[#070709]/95"
            />

            {/* Subtle Translucent #EE7104 and #30B7F5 Geometric HUD Grid & Data-Accent Lines */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 420"
              fill="none"
              preserveAspectRatio="xMidYMid slice"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
            >
              {/* Perspective HUD grid hairlines */}
              <line x1="0" y1="84" x2="1200" y2="84" stroke="#EE7104" strokeOpacity="0.14" strokeWidth="1" />
              <line x1="0" y1="336" x2="1200" y2="336" stroke="#30B7F5" strokeOpacity="0.14" strokeWidth="1" />
              <line x1="210" y1="0" x2="210" y2="420" stroke="#EE7104" strokeOpacity="0.12" strokeWidth="1" />
              <line x1="990" y1="0" x2="990" y2="420" stroke="#30B7F5" strokeOpacity="0.12" strokeWidth="1" />

              {/* Sweeping geometric data-accent arcs */}
              <path
                d="M -40 310 Q 300 180 600 220 T 1240 120"
                stroke="#EE7104"
                strokeOpacity="0.26"
                strokeWidth="1.25"
              />
              <path
                d="M -40 110 Q 340 240 620 190 T 1240 300"
                stroke="#30B7F5"
                strokeOpacity="0.22"
                strokeWidth="1.25"
                strokeDasharray="6 6"
              />

              {/* Corner coordinate brackets & telemetry nodes */}
              <circle cx="210" cy="84" r="3.5" fill="#EE7104" fillOpacity="0.8" />
              <circle cx="990" cy="84" r="3.5" fill="#30B7F5" fillOpacity="0.8" />
              <circle cx="210" cy="336" r="3.5" fill="#30B7F5" fillOpacity="0.65" />
              <circle cx="990" cy="336" r="3.5" fill="#EE7104" fillOpacity="0.65" />
            </svg>

            {/* Warm Brand Radial Aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(50% 60% at 50% 50%, rgba(238, 113, 4, 0.16) 0%, rgba(48, 183, 245, 0.06) 45%, transparent 74%)',
              }}
            />

            {/* Centered Single-Column Content */}
            <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center">
              <div className="inline-flex items-center gap-3 mb-5">
                <span
                  aria-hidden="true"
                  className="h-[2px] w-7 rounded-full bg-[#EE7104]"
                />
                <span className="font-mono-tech text-[11px] font-semibold text-[#EE7104]">
                  START YOUR NEXT CHAPTER
                </span>
                <span
                  aria-hidden="true"
                  className="h-[2px] w-7 rounded-full bg-[#30B7F5]"
                />
              </div>

              <h2 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-white leading-[1.04] text-balance">
                Let&apos;s Build Something{' '}
                <span className="font-editorial font-normal text-[#EE7104]">
                  Great
                </span>{' '}
                Together
              </h2>

              <p className="mt-5 max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed text-[#D4D4D8]">
                Tell us about your project, goals, or challenges. Our team will connect with you and craft the right solution.
              </p>

              {/* Solid White Pill Button Transitioning Smoothly to linear-gradient(135deg, #EE7104, #EB448B) on Hover */}
              <div className="mt-9">
                <button
                  type="button"
                  data-cursor="expand"
                  data-testid="prefooter-cta-button"
                  onClick={() => onNavigate('/contact')}
                  className="group cta-gradient-pill inline-flex min-h-[54px] items-center justify-center gap-3 rounded-full px-8 py-3.5 font-display text-sm sm:text-base font-bold tracking-tight cursor-pointer"
                >
                  <span className="relative z-10">Let&apos;s Get Started</span>
                  <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
