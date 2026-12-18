import React from 'react';
import { motion } from 'motion/react';

/** Text whose letters rise and turn into place. Read out as one normal sentence by screen readers. */
export const RisingText: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  let index = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden="true"
        initial="down"
        whileInView="up"
        viewport={{ once: true, amount: 0.3 }}
        transition={{ staggerChildren: 0.022, delayChildren: delay }}
      >
        {text.split(' ').map((word) => (
          <React.Fragment key={`${word}-${index}`}>
            <span className="inline-block whitespace-nowrap perspective-midrange">
              {[...word].map((letter) => (
                <motion.span
                  key={index++}
                  className="inline-block origin-bottom"
                  variants={{
                    down: { opacity: 0, y: '70%', rotateX: -85 },
                    up: { opacity: 1, y: 0, rotateX: 0, transition: { type: 'spring', stiffness: 190, damping: 17 } },
                  }}
                >
                  {letter}
                </motion.span>
              ))}
            </span>{' '}
          </React.Fragment>
        ))}
      </motion.span>
    </>
  );
};
