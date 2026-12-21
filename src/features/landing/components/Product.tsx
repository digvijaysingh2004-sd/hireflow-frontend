import React, { useRef } from 'react';
import { CalendarCheck, MailCheck, Video } from 'lucide-react';
import { LayoutGroup, motion } from 'motion/react';
import { LightWords } from './TextEffects';
import { Tilt } from './Tilt';
import { useCycle } from '../useCycle';

const COLUMNS = ['Review', 'Shortlist', 'Interview'];
const PEOPLE = [
  { name: 'Mei', role: 'Frontend', photo: '01' },
  { name: 'Andre', role: 'Backend', photo: '02' },
  { name: 'Clara', role: 'Product', photo: '03' },
  { name: 'Arjun', role: 'DevOps', photo: '04' },
];
/** The column of each person at every moment of the loop. */
const MOVES = [
  [0, 0, 1, 2],
  [1, 0, 1, 2],
  [1, 0, 2, 2],
  [1, 1, 2, 2],
  [2, 1, 2, 2],
];

const PipelineBoard: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const columns = MOVES[useCycle(ref, MOVES.length, 1700, 1)];

  return (
    <div ref={ref} aria-hidden="true" className="grid grid-cols-3 gap-2 sm:gap-4">
      <LayoutGroup>
        {COLUMNS.map((column, c) => (
          <div key={column} className="min-h-[19rem] min-w-0 rounded-3xl bg-surface/45 p-2 dark:bg-white/5 sm:min-h-[22rem] sm:p-3">
            <p className="mb-3 px-1.5 pt-1 text-sm font-semibold sm:text-base">{column}</p>
            <div className="space-y-2">
              {PEOPLE.map(
                (person, p) =>
                  columns[p] === c && (
                    <motion.div
                      key={person.name}
                      layoutId={person.name}
                      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                      className="flex flex-col gap-2 rounded-2xl bg-surface p-2 shadow-sm dark:bg-brand-700 sm:flex-row sm:items-center sm:p-2.5"
                    >
                      <img src={`/media/people/${person.photo}.webp`} alt="" loading="lazy" className="h-10 w-10 rounded-xl object-cover" />
                      <span className="min-w-0">
                        <span className="block font-semibold leading-tight">{person.name}</span>
                        <span className="block text-[13px] text-ink-500">{person.role}</span>
                      </span>
                    </motion.div>
                  )
              )}
            </div>
          </div>
        ))}
      </LayoutGroup>
    </div>
  );
};

const OTP = ['4', '8', '2', '9', '1', '6'];

const OtpPreview: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const typed = useCycle(ref, OTP.length + 5, 420, OTP.length);
  const complete = typed >= OTP.length;

  return (
    <div ref={ref} aria-hidden="true">
      <div className="grid grid-cols-6 gap-1.5">
        {OTP.map((digit, i) => (
          <div
            key={i}
            className={`grid h-14 place-items-center rounded-2xl bg-surface font-display text-2xl font-medium ring-2 transition-shadow ${i < typed ? 'ring-ember-500' : 'ring-transparent'}`}
          >
            <motion.span animate={{ scale: i < typed ? 1 : 0 }} transition={{ type: 'spring', stiffness: 500, damping: 22 }}>
              {digit}
            </motion.span>
          </div>
        ))}
      </div>
      <motion.p animate={{ opacity: complete ? 1 : 0, y: complete ? 0 : 8 }} className="mt-3 flex items-center gap-2 font-semibold">
        <MailCheck className="h-5 w-5 text-ember-700" /> Email verified
      </motion.p>
    </div>
  );
};

const SLOTS = ['10:00', '11:30', '14:00', '15:30'];

const InterviewPreview: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const picked = useCycle(ref, SLOTS.length, 1500, 2);

  return (
    <div ref={ref} aria-hidden="true">
      <div className="grid grid-cols-4 gap-1.5">
        {SLOTS.map((slot, i) => (
          <div key={slot} className="relative rounded-2xl bg-white/10 py-3 text-center font-semibold">
            {i === picked && (
              <motion.span
                layoutId="picked-slot"
                className="absolute inset-0 rounded-2xl bg-ember-500"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className={`relative transition-colors ${i === picked ? 'text-ink-950' : ''}`}>{slot}</span>
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex items-center gap-3 rounded-2xl bg-white/10 p-4 font-semibold">
        <Video className="h-5 w-5 shrink-0 text-ember-400" />
        <span className="min-w-0 flex-1">Interview at {SLOTS[picked]}</span>
        <CalendarCheck className="h-5 w-5 shrink-0 text-ember-400" />
      </div>
    </div>
  );
};

/** Leans back in 3D and stands up straight once it comes into view, then stays. */
const FlipUp: React.FC<{ children: React.ReactNode; className?: string; lag?: number }> = ({ children, className = '', lag = 0 }) => (
  <div className={`perspective-[1400px] ${className}`}>
    <motion.div
      initial={{ rotateX: 14, y: 90, opacity: 0 }}
      whileInView={{ rotateX: 0, y: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: lag }}
      style={{ transformOrigin: '50% 100%' }}
      className="h-full"
    >
      {children}
    </motion.div>
  </div>
);

export const Product: React.FC = () => (
  <section className="relative overflow-clip bg-mist-100 py-24 sm:py-36">
    <div
      aria-hidden="true"
      className="absolute left-[18%] top-[22%] h-[70vmax] w-[70vmax] animate-drift rounded-full bg-[radial-gradient(circle,rgb(255_122_26/0.5),rgb(255_189_133/0.22)_40%,transparent_68%)]"
    />
    <div className="relative mx-auto max-w-[92rem] px-4 sm:px-8">
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <h2 className="max-w-4xl title">
          <LightWords text="Nobody wonders what happens next" />
        </h2>
        <p className="max-w-sm text-lg leading-snug">How HireFlow looks at work. Names and times are examples.</p>
      </div>

      <div className="mt-14 grid gap-4 lg:grid-cols-[1.65fr_1fr] lg:gap-6">
        <FlipUp className="lg:row-span-2">
          <Tilt className="h-full rounded-[2rem]" strength={5}>
            <article className="flex h-full flex-col justify-between gap-10 rounded-[2rem] p-4 glass sm:p-8">
              <PipelineBoard />
              <div className="px-1">
                <h3 className="text-3xl font-medium tracking-tight sm:text-4xl">Move people forward, not spreadsheets</h3>
                <p className="mt-3 max-w-xl text-lg leading-snug">
                  Recruiters take each applicant from review to interview, and candidates see it in their own account.
                </p>
              </div>
            </article>
          </Tilt>
        </FlipUp>
        <FlipUp lag={0.12}>
          <Tilt className="h-full rounded-[2rem]" strength={8}>
            <article className="flex h-full flex-col justify-between gap-8 rounded-[2rem] p-5 glass sm:p-7">
              <OtpPreview />
              <div>
                <h3 className="text-2xl font-medium tracking-tight">Every email is confirmed</h3>
                <p className="mt-2 text-lg leading-snug">A six-digit code protects each new candidate account.</p>
              </div>
            </article>
          </Tilt>
        </FlipUp>
        <FlipUp lag={0.24}>
          <Tilt className="h-full rounded-[2rem]" strength={8}>
            <article className="flex h-full flex-col justify-between gap-8 rounded-[2rem] bg-onyx p-5 text-white sm:p-7">
              <InterviewPreview />
              <div>
                <h3 className="text-2xl font-medium tracking-tight">Interviews in one place</h3>
                <p className="mt-2 text-lg leading-snug text-fog-300">Time, notes and meeting link, even after a reschedule.</p>
              </div>
            </article>
          </Tilt>
        </FlipUp>
      </div>
    </div>
  </section>
);
