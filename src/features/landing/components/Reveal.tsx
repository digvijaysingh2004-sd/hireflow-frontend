import React from 'react';
import { motion } from 'motion/react';

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  /** Where the content comes from. */
  from?: 'below' | 'left' | 'right';
}

const OFFSET = { below: { x: 0, y: 50 }, left: { x: -70, y: 0 }, right: { x: 70, y: 0 } };

/** Slides its content from a blur into focus, the first time it is scrolled into view. */
export const Reveal: React.FC<RevealProps> = ({ children, delay = 0, className, from = 'below' }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, filter: 'blur(14px)', ...OFFSET[from] }}
    whileInView={{ opacity: 1, filter: 'blur(0px)', x: 0, y: 0, transitionEnd: { filter: 'none' } }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.95, delay, ease: [0.16, 1, 0.3, 1] }}
  >
    {children}
  </motion.div>
);
