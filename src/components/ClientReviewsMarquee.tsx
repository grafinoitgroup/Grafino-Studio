import { useState } from 'react';
import { Star } from 'lucide-react';
import { CLIENT_REVIEWS, ClientReviewItem } from '../data/studioData';
import { Reveal } from './Reveal';

function ReviewCard({ review }: { review: ClientReviewItem }) {
  return (
    <article
      data-cursor="expand"
      className="flex w-[280px] sm:w-[360px] lg:w-[400px] shrink-0 flex-col justify-between rounded-2xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#0D0D10] p-5 sm:p-6 transition-colors duration-300 hover:border-[#EE7104]/60"
    >
      <div>
        {/* Top 5 #EE7104 Stars */}
        <div
          className="flex items-center gap-1"
          aria-label={`${review.rating} out of 5 stars`}
        >
          {Array.from({ length: review.rating }).map((_, idx) => (
            <Star
              key={idx}
              className="h-4 w-4 fill-[#EE7104] text-[#EE7104]"
              aria-hidden="true"
            />
          ))}
        </div>

        {/* Middle Italicized Quote Copy */}
        <blockquote className="mt-4 sm:mt-5 font-editorial text-base sm:text-[19px] leading-relaxed text-[#0A0A0A] dark:text-[#F4F4F5]">
          &ldquo;{review.quote}&rdquo;
        </blockquote>
      </div>

      {/* Bottom 1px Hairline Divider + Author & Role */}
      <div className="mt-5 sm:mt-6 border-t border-[#E5E7EB] dark:border-[#262626] pt-4 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-display text-sm sm:text-base font-bold text-[#0A0A0A] dark:text-white">
            {review.author}
          </p>
          <p className="mt-0.5 truncate text-xs text-[#52525B] dark:text-[#9CA3AF]">
            {review.role}
          </p>
        </div>
        <span className="shrink-0 font-mono-tech text-[9px] text-[#71717A] dark:text-[#71717A]">
          {review.location}
        </span>
      </div>
    </article>
  );
}

export function ClientReviewsMarquee() {
  const [tapPaused, setTapPaused] = useState(false);
  const loopReviews = [...CLIENT_REVIEWS, ...CLIENT_REVIEWS];

  return (
    <section
      data-testid="client-reviews-section"
      aria-label="Clients Reviews"
      className="border-t border-[#E5E7EB] dark:border-[#262626] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <Reveal className="max-w-2xl">
          <div className="inline-flex items-center gap-3 mb-4">
            <span
              aria-hidden="true"
              className="h-[2px] w-7 rounded-full bg-[#EE7104]"
            />
            <span className="font-mono-tech text-[11px] font-semibold text-[#D46200] dark:text-[#EE7104]">
              TRUST &amp; FEEDBACK
            </span>
          </div>

          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight text-[#0A0A0A] dark:text-white leading-[0.98]">
            CLIENTS{' '}
            <span className="font-editorial font-bold italic text-[#EE7104] normal-case">
              Reviews
            </span>
          </h2>

          <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#52525B] dark:text-[#9CA3AF]">
            Hear from partners and studio leaders shaping digital growth with Grafino Studio.
            <span className="hidden lg:inline"> Hover to pause.</span>
            <span className="lg:hidden">
              {' '}
              {tapPaused ? 'Paused — tap card to resume.' : 'Tap card to pause.'}
            </span>
          </p>
        </Reveal>
      </div>

      {/* Full-Bleed Auto-Scrolling Horizontal Marquee (Pauses on Hover or Tap) */}
      <div
        data-testid="client-reviews-marquee"
        data-paused={tapPaused ? 'true' : 'false'}
        onClick={() => setTapPaused((prev) => !prev)}
        className="marquee-pause-wrapper marquee-edge-mask mt-10 sm:mt-14 overflow-hidden cursor-pointer lg:cursor-default"
      >
        <div
          className="marquee-track-pauseable gap-4 sm:gap-5 pr-4 sm:pr-5"
          style={{ ['--marquee-duration' as string]: '46s' }}
        >
          {loopReviews.map((review, idx) => (
            <ReviewCard key={`${review.id}-${idx}`} review={review} />
          ))}
        </div>
      </div>
    </section>
  );
}
