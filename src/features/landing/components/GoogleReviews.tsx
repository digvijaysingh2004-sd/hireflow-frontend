import React, { useEffect, useRef, useState } from 'react';
import { Star } from 'lucide-react';
import { animate, motion, useInView, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { googleReviews, Review } from '../reviews';
import { Reveal } from './Reveal';
import { BlurWords } from './TextEffects';
import { SilkVideo } from './SilkVideo';

const { items, isSample, profileUrl } = googleReviews;
const average = items.reduce((sum, review) => sum + review.rating, 0) / items.length;

const GoogleMark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 48 48" className={className} role="img" aria-label="Google">
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
);

const Stars: React.FC<{ rating: number; className: string }> = ({ rating, className }) => (
  <div role="img" aria-label={`${rating} out of 5 stars`} className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map((n) => (
      <motion.span
        key={n}
        className="relative"
        initial={{ scale: 0, rotate: -50 }}
        whileInView={{ scale: 1, rotate: 0 }}
        viewport={{ once: true }}
        transition={{ type: 'spring', stiffness: 320, damping: 14, delay: n * 0.08 }}
      >
        <Star className={`${className} fill-ink-950/15 text-transparent`} />
        {/* The coloured star is cut off at the rating, so 4.7 shows a partly filled fifth star */}
        <span
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${Math.min(1, Math.max(0, rating - n + 1)) * 100}%` }}
        >
          <Star className={`${className} max-w-none fill-ember-500 text-ember-500`} />
        </span>
      </motion.span>
    ))}
  </div>
);

const ReviewCard: React.FC<{ review: Review }> = ({ review }) => (
  <figure className="mb-4 rounded-3xl p-5 glass sm:p-6">
    <div className="flex items-center justify-between">
      <Stars rating={review.rating} className="h-5 w-5" />
      <GoogleMark className="h-6 w-6" />
    </div>
    <blockquote className="mt-4 text-lg leading-snug">{review.text}</blockquote>
    <figcaption className="mt-5 flex items-center gap-3">
      {review.photo ? (
        <img src={review.photo} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded-full object-cover" />
      ) : (
        <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-action font-display text-lg text-on-action">
          {review.author.charAt(0)}
        </span>
      )}
      <span>
        <span className="block font-semibold leading-tight">{review.author}</span>
        <span className="text-sm text-ink-600">{review.role}</span>
      </span>
    </figcaption>
  </figure>
);

/** Each column loops by itself. Without animation it is scrolled by hand, so it needs no second copy. */
const Column: React.FC<{ reviews: Review[]; time: string; reverse?: boolean; className?: string }> = ({
  reviews,
  time,
  reverse,
  className = '',
}) => {
  const reduced = useReducedMotion();
  return (
    <div
      style={{ '--marquee-time': time } as React.CSSProperties}
      className={`h-max marquee-column ${reverse ? '[animation-direction:reverse]' : ''} ${className}`}
    >
      {(reduced ? [false] : [false, true]).map((copy) => (
        <div key={String(copy)} aria-hidden={copy}>
          {reviews.map((review) => (
            <ReviewCard key={review.author} review={review} />
          ))}
        </div>
      ))}
    </div>
  );
};

const AverageRating: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const reduced = useReducedMotion();
  const [value, setValue] = useState(average);

  useEffect(() => {
    if (!inView || reduced) return;
    const controls = animate(0, average, { duration: 1.8, ease: 'easeOut', onUpdate: setValue });
    return () => controls.stop();
  }, [inView, reduced]);

  return (
    <div ref={ref} className="flex flex-wrap items-end gap-x-6 gap-y-3">
      <span aria-hidden="true" className="font-serif text-[clamp(8rem,16vw,15rem)] leading-[0.78] tracking-[-0.03em] tabular-nums">
        {value.toFixed(1)}
      </span>
      <div>
        <Stars rating={Number(average.toFixed(1))} className="h-7 w-7" />
        <p className="mt-2 flex items-center gap-2 text-lg">
          <GoogleMark className="h-5 w-5" /> {items.length} {isSample ? 'sample reviews' : 'Google reviews'}
        </p>
      </div>
    </div>
  );
};

export const GoogleReviews: React.FC = () => {
  const panelRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: panelRef, offset: ['start end', 'start 0.25'] });
  const clipPath = useTransform(scrollYProgress, [0, 1], ['inset(22% 18% 22% 18% round 48px)', 'inset(0% 0% 0% 0% round 40px)']);

  return (
    <section id="reviews" className="bg-mist-50 py-24 sm:py-36">
      <div className="mx-auto grid max-w-[92rem] items-stretch gap-12 px-4 sm:px-8 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div className="flex flex-col justify-between gap-12">
          <div>
            <h2 className="title">
              <BlurWords text="What people say on Google" />
            </h2>
            {isSample && <p className="mt-5 text-lg text-ink-600">Sample content. Real Google reviews will appear here.</p>}
            {!isSample && profileUrl && (
              <a
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-11 items-center text-lg font-semibold underline underline-offset-4"
              >
                Read all reviews on Google
              </a>
            )}
          </div>
          <Reveal from="left">
            <AverageRating />
          </Reveal>
        </div>

        <motion.div
          ref={panelRef}
          style={reduced ? undefined : { clipPath }}
          className="relative h-[38rem] overflow-hidden rounded-[2.5rem] bg-ember-500 lg:h-[46rem]"
        >
          <SilkVideo />
          <div
            className={`absolute inset-0 grid gap-4 p-4 sm:grid-cols-2 sm:p-6 ${reduced ? 'overflow-y-auto' : 'overflow-hidden'}`}
          >
            <Column reviews={items.slice(0, Math.ceil(items.length / 2))} time="26s" className="hidden sm:block" />
            <Column reviews={items.slice(Math.ceil(items.length / 2))} time="32s" reverse className="hidden sm:block" />
            <Column reviews={items} time="40s" className="sm:hidden" />
          </div>
        </motion.div>
      </div>
    </section>
  );
};
