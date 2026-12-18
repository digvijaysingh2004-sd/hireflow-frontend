import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCycle } from '../useCycle';

const STAGES = ['Submitted', 'Under review', 'Shortlisted', 'Interview', 'Hired'];
const CARD = 'absolute top-[19svh] hidden w-52 rounded-3xl p-5 glass xl:block 2xl:w-60';

/** Two small glass cards that fill the space beside the headline on wide screens. */
export const HeroCards: React.FC<{ openRoles?: number }> = ({ openRoles }) => {
  const ref = useRef<HTMLDivElement>(null);
  const step = useCycle(ref, STAGES.length, 1900, 3);

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-full max-w-[92rem]">
      {/* The number comes from the API, so the card waits for it */}
      {!!openRoles && (
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className={`left-8 ${CARD}`}
        >
          <Link to="/jobs" className="group pointer-events-auto block after:absolute after:inset-0 after:rounded-3xl">
            <span className="flex items-start justify-between">
              <span className="font-display text-5xl font-medium leading-none tracking-[-0.04em]">{openRoles}</span>
              <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
            <span className="mt-3 flex items-center gap-2 text-[15px]">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-ember-500 motion-safe:animate-pulse" />
              {openRoles === 1 ? 'open role' : 'open roles'} right now
            </span>
          </Link>
        </motion.div>
      )}

      <motion.div
        ref={ref}
        aria-hidden="true"
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1, delay: 1.15, ease: [0.16, 1, 0.3, 1] }}
        className={`right-8 ${CARD}`}
      >
        <p className="text-[15px] text-ink-600">Example application</p>
        <div className="relative mt-1 h-8 overflow-hidden font-display text-xl font-medium">
          <AnimatePresence initial={false}>
            <motion.p
              key={step}
              className="absolute inset-0"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              {STAGES[step]}
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="mt-3 flex gap-1.5">
          {STAGES.map((stage, i) => (
            <span key={stage} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${i <= step ? 'bg-ember-500' : 'bg-ink-950/15'}`} />
          ))}
        </div>
      </motion.div>
    </div>
  );
};
