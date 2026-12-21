import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

// Once per visit: going back to the home page must not play it again
let played = false;

/** True while the curtain still has to play, so the page can start its own animations after it. */
export const introWillPlay = () => !played;

/** A short onyx curtain with the name, which lifts to reveal the page. */
export const Intro: React.FC = () => {
  const reduced = useReducedMotion();
  const [done, setDone] = useState(played);
  if (done || reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] grid place-items-center overflow-hidden bg-brand-950 text-white"
      initial={{ clipPath: 'inset(0% 0% 0% 0% round 0px)' }}
      animate={{ clipPath: 'inset(0% 0% 100% 0% round 0px 0px 60px 60px)' }}
      transition={{ duration: 0.85, delay: 0.75, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => {
        played = true;
        setDone(true);
      }}
    >
      <p className="flex overflow-hidden font-display text-[clamp(3.5rem,13vw,12rem)] font-medium leading-tight tracking-[-0.05em]">
        {[...'HireFlow'].map((letter, i) => (
          <motion.span
            key={i}
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            transition={{ duration: 0.6, delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
          >
            {letter}
          </motion.span>
        ))}
      </p>
    </motion.div>
  );
};
