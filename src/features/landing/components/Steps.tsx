import React, { useRef, useState } from 'react';
import { Check, FileText, Link2, Mail, Video } from 'lucide-react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { Reveal } from './Reveal';
import { RisingText } from './RisingText';

const SECONDS = 5;
const EASE = [0.16, 1, 0.3, 1] as const;

const Row: React.FC<{ icon: React.ReactNode; children: React.ReactNode }> = ({ icon, children }) => (
  <p className="mt-2 flex items-center gap-3 rounded-xl bg-white/10 px-3.5 py-2.5 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0 [&_svg]:text-ember-400">
    {icon}
    {children}
  </p>
);

const STEPS = [
  {
    title: 'Create your account',
    text: 'Your name, an email address and a password are all it takes.',
    image: 'profile',
    card: 'New account',
    detail: (
      <>
        <Row icon={<Check />}>Clara Novak</Row>
        <Row icon={<Mail />}>clara@example.com</Row>
      </>
    ),
  },
  {
    title: 'Confirm your email',
    text: 'Type the six-digit code we send you, and you are in.',
    image: 'code',
    card: 'Your code',
    detail: (
      <p className="mt-2 grid grid-cols-6 gap-1.5 text-center font-display text-xl font-medium">
        {[...'482916'].map((digit, i) => (
          <span key={i} className="rounded-xl bg-white/10 py-2.5">
            {digit}
          </span>
        ))}
      </p>
    ),
  },
  {
    title: 'Apply for the role',
    text: 'Add your resume link and a short note, then send it.',
    image: 'apply',
    card: 'Backend Engineer',
    detail: (
      <>
        <Row icon={<Link2 />}>Resume link added</Row>
        <Row icon={<FileText />}>Cover note added</Row>
      </>
    ),
  },
  {
    title: 'Follow the review',
    text: 'Every decision and comment appears in your timeline.',
    image: 'review',
    card: 'Timeline',
    detail: (
      <>
        <Row icon={<Check />}>Under review</Row>
        <Row icon={<Check />}>Shortlisted</Row>
      </>
    ),
  },
  {
    title: 'Meet the team',
    text: 'Join the interview with the link in your account.',
    image: 'interview',
    card: 'Interview',
    detail: <Row icon={<Video />}>Today at 14:00</Row>,
  },
];

/** The journey as one large photo above a timeline that moves on by itself until a step is pointed at or chosen. */
export const Steps: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(0);
  const [held, setHeld] = useState(false);
  const playing = inView && !reduced && !held;
  const step = STEPS[open];

  const choose = (i: number) => {
    setOpen(i);
    setHeld(true);
  };

  return (
    <section id="how-it-works" className="overflow-clip bg-mist-50 py-24 sm:py-36">
      <div className="mx-auto max-w-[92rem] px-4 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <h2 className="title">
            <RisingText text="Five steps, nothing hidden" />
          </h2>
          <Reveal from="right">
            <p className="max-w-sm text-lg leading-snug text-ink-600">
              From a new account to the interview, you always know where you stand.
            </p>
          </Reveal>
        </div>

        <div ref={ref} className="mt-12">
          <div aria-hidden="true" className="relative h-80 overflow-hidden rounded-[2rem] bg-onyx text-white sm:h-[28rem] lg:h-[27rem]">
            {/* All photos stay mounted, so the next one is loaded before it opens */}
            {STEPS.map(({ image }, i) => (
              <motion.img
                key={image}
                src={`/media/photos/${image}.webp`}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-[50%_35%]"
                initial={false}
                animate={{ opacity: i === open ? 1 : 0, scale: i === open ? 1 : 1.08 }}
                transition={{ opacity: { duration: 0.8 }, scale: { duration: 1.6, ease: EASE } }}
              />
            ))}
            <span className="absolute inset-0 bg-linear-to-tr from-brand-950/75 via-brand-950/10 to-transparent" />
            <span className="absolute inset-3 rounded-[1.4rem] border border-white/30 sm:inset-5" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step.card}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12, transition: { duration: 0.2 } }}
                transition={{ duration: 0.6, ease: EASE }}
                className="absolute inset-x-6 bottom-6 max-w-80 rounded-3xl p-4 glass-dark sm:inset-x-11 sm:bottom-11 sm:p-5"
              >
                <p className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-xl font-medium">{step.card}</span>
                  <span className="text-sm text-fog-300">Example</span>
                </p>
                {step.detail}
              </motion.div>
            </AnimatePresence>
          </div>

          <ol className="mt-6 grid lg:mt-8 lg:grid-cols-5 lg:gap-6" onMouseLeave={() => setHeld(false)}>
            {STEPS.map(({ title, text }, i) => {
              const active = i === open;
              return (
                <li key={title} onMouseEnter={() => choose(i)}>
                  <button
                    type="button"
                    aria-current={active ? 'step' : undefined}
                    onClick={() => choose(i)}
                    className="group relative flex w-full cursor-pointer gap-5 py-5 text-left lg:block lg:pb-0 lg:pt-7"
                  >
                    <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-mist-300">
                      {(active || i < open) && (
                        <motion.span
                          key={active && playing ? 'run' : 'full'}
                          className="absolute inset-x-0 -top-px h-[3px] origin-left rounded-full bg-ember-500"
                          initial={{ scaleX: active && playing ? 0 : 1 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: active && playing ? SECONDS : 0, ease: 'linear' }}
                          onAnimationComplete={() => active && playing && setOpen((i + 1) % STEPS.length)}
                        />
                      )}
                    </span>
                    <span
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border font-display text-lg font-medium transition-colors duration-500 ${
                        active ? 'border-ember-500 bg-ember-500 text-brand-950' : 'border-mist-300 text-ink-600 group-hover:border-ink-950'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="block lg:mt-5">
                      <span className="block font-display text-2xl font-medium leading-tight tracking-tight">{title}</span>
                      <span className="mt-2 block max-w-sm leading-snug text-ink-600">{text}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
};
