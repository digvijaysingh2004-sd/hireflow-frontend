import React, { useRef } from 'react';
import { BarChart3, UserRound, Users } from 'lucide-react';
import { motion, MotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { MaskLines } from './TextEffects';
import { useWideScreen } from '../useShrinkInto';

const EASE = [0.16, 1, 0.3, 1] as const;

export const POINTS = [
  {
    icon: UserRound,
    title: 'For candidates',
    text: 'Every application shows its current step, so you always know where you stand.',
  },
  {
    icon: Users,
    title: 'For recruiters',
    text: 'Screen, shortlist and schedule interviews from one pipeline instead of scattered emails.',
  },
  {
    icon: BarChart3,
    title: 'For hiring managers',
    text: 'Open roles, interviews and offers of your team, at a glance.',
  },
];

const STATEMENT = 'We built HireFlow so that no one has to wonder where their application went.';

const Word: React.FC<{ word: string; light: MotionValue<number>; from: number; to: number }> = ({ word, light, from, to }) => {
  const opacity = useTransform(light, [from, to], [0.22, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
};

/**
 * The sentence that tells why HireFlow exists, on dark glass. Its words light up one by one as
 * `light` goes from 0 to 1.
 */
export const Statement: React.FC<{ light: MotionValue<number> }> = ({ light }) => {
  const words = STATEMENT.split(' ');
  return (
    <div className="w-full max-w-[30rem] rounded-[1.75rem] border border-white/15 p-7 text-white glass-dark shadow-[0_40px_80px_-30px_rgb(11_14_18/0.6)] sm:p-9">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ember-300">Why we built it</p>
      <p className="mt-4 font-display text-[1.6rem] font-medium leading-[1.18] tracking-[-0.02em] sm:text-[2rem]">
        {words.map((word, i) => (
          <Word key={i} word={word} light={light} from={i / words.length} to={(i + 1) / words.length} />
        ))}
      </p>
      <div className="mt-7 flex items-center gap-3 border-t border-white/15 pt-5 text-sm text-fog-200">
        <span className="flex -space-x-2">
          {POINTS.map((point) => (
            <span key={point.title} className="grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-white/10">
              <point.icon className="h-3.5 w-3.5" />
            </span>
          ))}
        </span>
        One page for candidates, recruiters and hiring managers
      </div>
    </div>
  );
};

/** Heading, a short paragraph and three numbered points that come in one after the other once `show` is true. */
export const AboutCopy: React.FC<{ show: boolean; compact?: boolean }> = ({ show, compact }) => (
  <div>
    <p className="eyebrow text-ember-700">About HireFlow</p>
    <h2 className={`title ${compact ? 'mt-3 text-[2.6rem]' : 'mt-4'}`}>
      <MaskLines lines={['Hiring that', 'feels human']} />
    </h2>
    <motion.p
      initial={false}
      animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.9, delay: show ? 0.15 : 0, ease: EASE }}
      className={`max-w-md leading-relaxed text-ink-600 ${compact ? 'mt-4 text-base' : 'mt-6 text-lg'}`}
    >
      Jobs, applications and interviews usually live in a dozen places. We put them on one page, so every
      application moves forward and nobody is left waiting for an answer.
    </motion.p>
    {!compact && <Points show={show} />}
  </div>
);

/** The three audiences, numbered, coming in one after the other once `show` is true. */
const Points: React.FC<{ show: boolean }> = ({ show }) => (
    <ol className="mt-10 max-w-lg">
      {POINTS.map((point, i) => (
        <motion.li
          key={point.title}
          initial={false}
          animate={show ? { opacity: 1, x: 0 } : { opacity: 0, x: -40 }}
          transition={{ duration: 0.9, delay: show ? 0.3 + i * 0.12 : 0, ease: EASE }}
          className="grid grid-cols-[2rem_1fr] gap-x-3 sm:grid-cols-[3rem_1fr] sm:gap-x-4 border-t border-ink-950/10 py-5 last:border-b"
        >
          <span className="font-display text-sm font-semibold tabular-nums text-ember-700">0{i + 1}</span>
          <div>
            <h3 className="font-display text-xl font-medium">{point.title}</h3>
            <p className="mt-1 text-ink-600">{point.text}</p>
          </div>
        </motion.li>
      ))}
    </ol>
);

/** The film behind the hero; the About frame shows the same one. */
export const Film = React.forwardRef<HTMLVideoElement, { autoPlay?: boolean }>(({ autoPlay = false }, ref) => (
  <video
    ref={ref}
    aria-hidden="true"
    muted
    loop
    playsInline
    autoPlay={autoPlay}
    preload="auto"
    poster="/media/interview-poster.webp"
    className="h-full w-full object-cover"
  >
    <source src="/media/interview.mp4" type="video/mp4" />
  </video>
));
Film.displayName = 'Film';

/**
 * On wide screens the hero itself turns into this section (see Hero), so this renders nothing there.
 * On phones, and for people who prefer less motion, it is a plain section with the same content.
 */
export const About: React.FC = () => {
  const reduced = useReducedMotion();
  const wide = useWideScreen();
  if (reduced) return <AboutSection reduced />;
  // The hero turns into this section; on phones the numbered points follow it in a box of their own
  return wide ? null : <PointsSection />;
};

const AboutSection: React.FC<{ reduced: boolean }> = ({ reduced }) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ['start 0.9', 'center 0.45'] });
  const light = useTransform(scrollYProgress, (v) => (reduced ? 1 : v));

  return (
    <section className="bg-mist-50 px-4 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-[92rem]">
        <InViewCopy />
        <div ref={frameRef} className="relative mt-12 overflow-hidden rounded-[2rem] bg-brand-950 px-4 py-16 sm:px-10 sm:py-24">
          <div className="absolute inset-0">
            {reduced ? <img src="/media/interview-poster.webp" alt="" className="h-full w-full object-cover" /> : <Film autoPlay />}
          </div>
          <div aria-hidden="true" className="absolute inset-0 bg-brand-950/35" />
          <div className="relative flex justify-center">
            <Statement light={light} />
          </div>
        </div>
      </div>
    </section>
  );
};

const PointsSection: React.FC = () => {
  const [show, setShow] = React.useState(false);
  return (
    <section className="bg-mist-50 px-4 pb-14 pt-6">
      <motion.div onViewportEnter={() => setShow(true)} viewport={{ once: true, amount: 0.3 }}>
        <Points show={show} />
      </motion.div>
    </section>
  );
};

/** AboutCopy that starts when it scrolls into view. */
const InViewCopy: React.FC = () => {
  const [show, setShow] = React.useState(false);
  return (
    <motion.div onViewportEnter={() => setShow(true)} viewport={{ once: true, amount: 0.3 }}>
      <AboutCopy show={show} />
    </motion.div>
  );
};
