import React, { useRef, useState } from 'react';
import { Check } from 'lucide-react';
import {
  easeInOut,
  motion,
  type MotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { useWideScreen } from '../useShrinkInto';

const EASE = [0.16, 1, 0.3, 1] as const;

const STEPS = [
  {
    title: 'Create your account',
    text: 'Your name, an email address and a password. Confirm it with the six-digit code we send you.',
    image: 'candidate',
    focus: 'object-[50%_30%]',
  },
  {
    title: 'Apply in minutes',
    text: 'Add your resume link and a short note to the role you like, then send it. Even from your phone.',
    image: 'code',
    focus: 'object-[60%_40%]',
  },
  {
    title: 'Follow every step',
    text: 'Review, shortlist and interview appear in your account the moment they happen.',
    image: 'interview',
    focus: 'object-[55%_50%]',
  },
];

const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold text-brand-950 glass-light">
    {children}
  </div>
);

/** A small piece of the product on the photo of each step. */
const Detail: React.FC<{ index: number }> = ({ index }) => {
  if (index === 0)
    return (
      <Chip>
        <span className="grid h-5 w-5 place-items-center rounded-full bg-ember-500">
          <Check className="h-3 w-3 text-brand-950" strokeWidth={4} />
        </span>
        Email verified
      </Chip>
    );
  if (index === 1)
    return (
      <Chip>
        <span className="h-2 w-2 rounded-full bg-ember-500" />
        Application sent
      </Chip>
    );
  return (
    <div className="w-48 rounded-2xl p-3 text-sm text-brand-950 glass-light">
      {['Under review', 'Shortlisted', 'Interview'].map((stage, i) => (
        <p key={stage} className="flex items-center gap-2 py-0.5">
          <span className={`grid h-4 w-4 place-items-center rounded-full ${i < 2 ? 'bg-ember-500' : 'bg-brand-950/10'}`}>
            {i < 2 && <Check className="h-2.5 w-2.5 text-brand-950" strokeWidth={4} />}
          </span>
          <span className={i < 2 ? 'font-semibold' : 'text-brand-500'}>{stage}</span>
        </p>
      ))}
    </div>
  );
};

/**
 * One tall photo card with its step written over the dark bottom of the photo.
 * `zoom` scales the photo; the text comes in once `shown` is true and then stays.
 */
const Card: React.FC<{ index: number; zoom?: MotionValue<number>; shown?: boolean }> = ({ index, zoom, shown = true }) => {
  const step = STEPS[index];
  return (
    <div className="relative h-full overflow-hidden rounded-[2rem] bg-brand-900 shadow-[0_40px_80px_-40px_rgb(0_0_0/0.8)]">
      <motion.img
        src={`/media/photos/${step.image}.webp`}
        alt=""
        loading="lazy"
        style={zoom ? { scale: zoom } : undefined}
        className={`absolute inset-0 h-full w-full object-cover ${step.focus}`}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-brand-950 via-brand-950/25 to-transparent" />
      <div aria-hidden="true" className="absolute left-5 top-5">
        <Detail index={index} />
      </div>
      <motion.div
        initial={false}
        animate={shown ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y: 40, filter: 'blur(8px)' }}
        transition={{ duration: 0.9, ease: EASE }}
        className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-7"
      >
        <p className="font-display text-sm font-semibold tabular-nums text-ember-400">Step 0{index + 1}</p>
        <h3 className="mt-2 font-display text-2xl font-medium tracking-tight sm:text-[1.75rem]">{step.title}</h3>
        <p className="mt-2 leading-snug text-fog-200">{step.text}</p>
      </motion.div>
    </div>
  );
};

const Dealt: React.FC<{ index: number; progress: MotionValue<number> }> = ({ index, progress }) => {
  // Each card starts on the middle one, in a deck, and slides out to its own column
  const deal = useTransform(progress, [0.08, 0.46], [0, 1], { ease: easeInOut });
  const x = useTransform(deal, [0, 1], [`${(1 - index) * 113}%`, '0%']);
  const rotate = useTransform(deal, [0, 1], [(index - 1) * 5, 0]);
  const y = useTransform(deal, [0, 1], [Math.abs(index - 1) * 24, 0]);
  const scale = useTransform(deal, [0, 1], [0.86, 1]);
  const zoom = useTransform(progress, [0.08, 0.6], [1.3, 1]);
  // Scroll only starts the text; it then plays to the end, so it never stops half visible
  const [shown, setShown] = useState(false);
  const from = 0.4 + index * 0.05;
  useMotionValueEvent(progress, 'change', (v) => setShown(v > from));

  return (
    <motion.li style={{ x, y, rotate, scale, zIndex: index === 1 ? 3 : 2 }} className="h-full">
      <Card index={index} zoom={zoom} shown={shown} />
    </motion.li>
  );
};

const Heading: React.FC = () => (
  <>
    <p className="eyebrow text-ember-400">How it works</p>
    <h2 className="mt-4 title text-white">
      Three steps
      <br />
      to your next role
    </h2>
  </>
);

/**
 * Three photo cards lie in a deck in the middle of a dark screen. While the section is scrolled
 * they are dealt out into a row, their photos settle and each step's text rises in.
 */
export const Steps: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const wide = useWideScreen() && !reduced;

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const titleOpacity = useTransform(smooth, [0, 0.14], [0, 1]);
  const titleY = useTransform(smooth, [0, 0.14], [40, 0]);

  if (!wide) {
    return (
      <section id="how-it-works" ref={sectionRef} className="bg-brand-950 px-4 py-24 sm:px-8 sm:py-32">
        <div className="mx-auto max-w-3xl">
          <Heading />
        </div>
        <ol className="mx-auto mt-12 grid max-w-3xl gap-5">
          {STEPS.map((step, i) => (
            <motion.li
              key={step.title}
              initial={reduced ? false : { clipPath: 'inset(14% 6% 14% 6% round 2rem)', opacity: 0.5 }}
              whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 2rem)', opacity: 1 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 1.1, ease: EASE }}
              className="h-[28rem]"
            >
              <Card index={i} />
            </motion.li>
          ))}
        </ol>
      </section>
    );
  }

  return (
    <section id="how-it-works" ref={sectionRef} className="relative h-[260vh] bg-brand-950">
      <div className="box-screen flex flex-col px-8 pb-10 pt-28">
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-[70%] h-[60vmax] w-[60vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_122_26/0.2),transparent_62%)]"
        />
        <motion.div
          style={{ opacity: titleOpacity, y: titleY }}
          className="relative mx-auto flex w-full max-w-[92rem] items-end justify-between gap-8"
        >
          <div>
            <Heading />
          </div>
          <p className="max-w-xs pb-2 text-lg leading-snug text-fog-300">
            From a new account to your first interview, without a single email asking for an update.
          </p>
        </motion.div>
        <ol className="relative mx-auto mt-10 grid min-h-0 w-full max-w-[92rem] flex-1 grid-cols-3 gap-[4%]">
          {STEPS.map((step, i) => (
            <Dealt key={step.title} index={i} progress={smooth} />
          ))}
        </ol>
      </div>
    </section>
  );
};
