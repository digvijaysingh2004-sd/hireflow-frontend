import React, { useEffect } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

/** A slim position marker that takes the place of the browser's scroll bar on the landing page. */
export const ScrollThumb: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const top = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '-100%']);

  useEffect(() => {
    document.documentElement.classList.add('no-scrollbar');
    return () => document.documentElement.classList.remove('no-scrollbar');
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-y-2 right-1 z-50 w-1">
      <motion.span style={{ top, y }} className="absolute inset-x-0 h-16 rounded-full bg-ember-500" />
    </div>
  );
};
