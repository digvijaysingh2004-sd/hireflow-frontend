import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { easeInOut, motion, MotionConfig, MotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { SilkVideo } from '../features/landing/components/SilkVideo';
import { useEndProgress, useShrinkInto } from '../features/landing/useShrinkInto';

const GROUPS = [
  {
    title: 'Candidates',
    links: [
      { to: '/jobs', label: 'Browse jobs' },
      { to: '/candidate/applications', label: 'My applications' },
      { to: '/candidate/interviews', label: 'My interviews' },
    ],
  },
  {
    title: 'Recruiters',
    links: [
      { to: '/recruiter/dashboard', label: 'Hiring dashboard' },
      { to: '/recruiter/jobs', label: 'Manage jobs' },
      { to: '/recruiter/applications', label: 'Applicants' },
    ],
  },
];

const NAME = [...'HireFlow'];

interface SiteFooterProps {
  action: { to: string; label: string };
  /** The landing page ends with a large call to action and the full reveal of the name. */
  large?: boolean;
}

const ScrollLetter: React.FC<{ letter: string; index: number; progress: MotionValue<number> }> = ({ letter, index, progress }) => {
  const from = (index / NAME.length) * 0.75;
  const range = [from, from + 0.25];
  const opacity = useTransform(progress, range, [0, 1]);
  const y = useTransform(progress, range, ['40%', '0%']);
  const filter = useTransform(progress, range, ['blur(16px)', 'blur(0px)']);
  return (
    <motion.span style={{ opacity, y, filter }} className="inline-block">
      {letter}
    </motion.span>
  );
};

/** The name in large white letters over blurred, moving silk. */
const Band: React.FC<{ progress?: MotionValue<number> }> = ({ progress }) => (
  <div className="relative h-full w-full overflow-hidden bg-brand-900">
    <div aria-hidden="true" className="absolute -inset-16 scale-110 blur-2xl">
      <SilkVideo />
    </div>
    <div aria-hidden="true" className="absolute inset-0 bg-brand-950/35" />
    <p
      aria-hidden="true"
      className="relative flex h-full select-none items-center justify-center font-display text-[22vw] font-semibold leading-none tracking-[-0.06em] text-white"
    >
      {progress
        ? NAME.map((letter, i) => <ScrollLetter key={i} letter={letter} index={i} progress={progress} />)
        : NAME.map((letter, i) => (
            <motion.span
              key={i}
              className="inline-block"
              initial={{ opacity: 0, y: '40%', filter: 'blur(16px)' }}
              whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.9, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
            >
              {letter}
            </motion.span>
          ))}
    </p>
  </div>
);

export const SiteFooter: React.FC<SiteFooterProps> = ({ action, large }) => {
  const ref = useRef<HTMLElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const reveal = !!large && !reduced;

  const scrollYProgress = useEndProgress(ref);
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const letters = useTransform(smooth, [0.12, 0.46], [0, 1]);
  const shrink = useTransform(smooth, [0.52, 0.86], [0, 1], { ease: easeInOut });
  const contentOpacity = useTransform(smooth, [0.62, 0.84], [0, 1]);
  const contentY = useTransform(smooth, [0.62, 0.86], [40, 0]);
  const box = useShrinkInto(screenRef, slotRef, shrink, 0, reveal);

  const toTop = () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });

  const content = (
    <div className="flex h-full flex-col">
      <motion.div
        style={reveal ? { opacity: contentOpacity, y: contentY } : undefined}
        className={`mx-auto grid w-full max-w-[88rem] gap-12 px-5 sm:px-12 lg:grid-cols-[1.4fr_1fr] lg:items-start ${
          reveal ? 'pt-28 pb-10 sm:pt-32' : 'py-16 sm:py-20'
        }`}
      >
        <div>
          <h2 className="max-w-xl font-display text-[clamp(2.2rem,4.4vw,4rem)] font-medium leading-[1.02] tracking-[-0.035em]">
            {large ? 'Your next job is one application away.' : 'Open roles, applications and interviews in one place.'}
          </h2>
          {large && (
            <Link to={action.to} className="group btn mt-8 min-h-14 bg-action pl-7 pr-2 text-on-action">
              {action.label}
              <span className="ml-2 grid h-10 w-10 place-items-center rounded-full bg-ember-500 text-brand-950 transition-transform duration-300 group-hover:-rotate-45">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          )}
        </div>
        <div className="grid grid-cols-2 gap-8">
          {GROUPS.map((group) => (
            <div key={group.title}>
              <h2 className="font-sans text-sm font-semibold uppercase tracking-[0.12em] text-ink-500">{group.title}</h2>
              <ul className="mt-3">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="group relative inline-block py-1.5 text-lg font-medium">
                      {link.label}
                      <span className="absolute inset-x-0 bottom-1 h-px origin-left scale-x-0 bg-ember-500 transition-transform duration-300 group-hover:scale-x-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </motion.div>

      {/* The band; on the landing page it is drawn in its own layer so that it can shrink into this place */}
      <div ref={slotRef} className={reveal ? 'min-h-[11rem] flex-1' : 'relative h-[clamp(11rem,29vw,26rem)]'}>
        {!reveal && <Band />}
      </div>

      <motion.div
        style={reveal ? { opacity: contentOpacity } : undefined}
        className="mx-auto flex w-full max-w-[88rem] items-center justify-between gap-4 px-5 py-6 text-sm text-ink-500 sm:px-12"
      >
        <p>© {new Date().getFullYear()} HireFlow</p>
        <button
          type="button"
          onClick={toTop}
          aria-label="Back to top"
          className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-ink-950/15 text-ink-950 transition-colors hover:bg-action hover:text-on-action"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </motion.div>
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      {reveal ? (
        <footer ref={ref} className="relative box h-[220svh] bg-mist-50">
          <div ref={screenRef} className="box-screen">
            {content}
            <motion.div style={box} className="absolute">
              <Band progress={letters} />
            </motion.div>
          </div>
        </footer>
      ) : (
        <footer ref={ref} className="box bg-mist-50">
          {content}
        </footer>
      )}
    </MotionConfig>
  );
};
