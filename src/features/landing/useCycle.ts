import { RefObject, useEffect, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';

/**
 * Steps through 0..length-1 for the animated product previews.
 * Runs only while the element is on screen, and stays on `restAt` for people who prefer no motion.
 */
export const useCycle = (ref: RefObject<Element | null>, length: number, ms: number, restAt = 0) => {
  const inView = useInView(ref, { amount: 0.3 });
  const reduced = useReducedMotion();
  const [step, setStep] = useState(restAt);

  useEffect(() => {
    if (!inView || reduced) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % length), ms);
    return () => clearInterval(timer);
  }, [inView, reduced, length, ms]);

  return reduced ? restAt : step;
};
