import React, { useRef } from 'react';
import { motion, MotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Text animations for the section titles. Every section uses its own one, so the page does not
 * repeat itself. Each is read out as one normal sentence by screen readers.
 */

/** Lines that slide up out of a mask, one after the other. */
export const MaskLines: React.FC<{ lines: string[]; delay?: number }> = ({ lines, delay = 0 }) => (
  <>
    <span className="sr-only">{lines.join(' ')}</span>
    <motion.span
      aria-hidden="true"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
      transition={{ staggerChildren: 0.12, delayChildren: delay }}
      className="block"
    >
      {lines.map((line) => (
        <span key={line} className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className="block"
            variants={{ hidden: { y: '110%', rotate: 3 }, shown: { y: 0, rotate: 0, transition: { duration: 1, ease: EASE } } }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>
  </>
);

/** Words that come into focus from a blur, one after the other. */
export const BlurWords: React.FC<{ text: string }> = ({ text }) => (
  <>
    <span className="sr-only">{text}</span>
    <motion.span
      aria-hidden="true"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
      transition={{ staggerChildren: 0.08 }}
    >
      {text.split(' ').map((word, i) => (
        <React.Fragment key={i}>
          <motion.span
            className="inline-block"
            variants={{
              hidden: { opacity: 0, filter: 'blur(14px)', y: 12 },
              shown: { opacity: 1, filter: 'blur(0px)', y: 0, transition: { duration: 0.9, ease: EASE } },
            }}
          >
            {word}
          </motion.span>{' '}
        </React.Fragment>
      ))}
    </motion.span>
  </>
);

const LitWord: React.FC<{ word: string; range: [number, number]; progress: MotionValue<number> }> = ({ word, range, progress }) => {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
};

/** Words that light up one by one while the text is scrolled through the screen. */
export const LightWords: React.FC<{ text: string }> = ({ text }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.55'] });
  const words = text.split(' ');
  if (reduced) return <span ref={ref}>{text}</span>;
  return (
    <span ref={ref}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, i) => (
          <LitWord key={i} word={word} progress={scrollYProgress} range={[i / words.length, (i + 1.5) / words.length]} />
        ))}
      </span>
    </span>
  );
};

/** Solid text that is wiped in from left to right over a faint copy of itself, following the scroll. */
export const WipeText: React.FC<{ text: string }> = ({ text }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'start 0.45'] });
  const clipPath = useTransform(scrollYProgress, [0, 1], ['inset(0% 100% 0% 0%)', 'inset(0% 0% 0% 0%)']);
  if (reduced) return <span ref={ref}>{text}</span>;
  return (
    <span ref={ref} className="relative inline-block">
      <span className="opacity-15">{text}</span>
      <motion.span aria-hidden="true" style={{ clipPath }} className="absolute inset-0">
        {text}
      </motion.span>
    </span>
  );
};

/**
 * Letters that come into focus from the middle of the line outwards, like a lens finding them.
 * `italic` sets the text in the italic accent style.
 */
export const FocusText: React.FC<{ text: string; delay?: number; italic?: boolean }> = ({ text, delay = 0, italic }) => {
  const reduced = useReducedMotion();
  const letters = [...text];
  const middle = (letters.length - 1) / 2;
  if (reduced) return <span className={italic ? 'italic' : ''}>{text}</span>;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={italic ? 'italic' : ''}>
        {letters.map((letter, i) => (
          <motion.span
            key={i}
            className="inline-block whitespace-pre"
            initial={{ opacity: 0, filter: 'blur(18px)', y: '0.25em', scale: 1.15 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0, scale: 1 }}
            transition={{ duration: 1.3, delay: delay + Math.abs(i - middle) * 0.035, ease: EASE }}
          >
            {letter}
          </motion.span>
        ))}
      </span>
    </>
  );
};
