import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';

const SKILLS = ['Frontend', 'Backend', 'DevOps', 'Product', 'Design', 'Data', 'QA', 'Mobile', 'Management'];

/** One row of skills. It is rendered twice inside the moving strip, so the loop has no seam. */
const Row: React.FC<{ hidden?: boolean }> = ({ hidden }) => (
  <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
    {SKILLS.map((skill) => (
      <li key={skill} className="flex items-center">
        <Link
          to={`/jobs?search=${encodeURIComponent(skill)}`}
          tabIndex={hidden ? -1 : undefined}
          className="px-6 font-serif text-[clamp(3rem,8vw,7.5rem)] leading-none text-ink-950 italic transition-colors hover:text-ember-700 sm:px-10"
        >
          {skill}
        </Link>
        <span aria-hidden="true" className="text-[clamp(1.2rem,2.4vw,2rem)] text-ember-500">
          ✦
        </span>
      </li>
    ))}
  </ul>
);

/**
 * A wide band of skills that runs across the page. Scrolling also pushes it sideways, so it moves
 * faster while the reader scrolls past. Each skill opens the job list with that search.
 */
export const SkillsBand: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0, 1], ['6%', '-14%']);

  return (
    <section ref={ref} aria-labelledby="skills-title" className="overflow-hidden bg-mist-100 py-14 sm:py-20">
      <p id="skills-title" className="eyebrow mx-auto max-w-[92rem] px-4 text-ink-500 sm:px-8">
        Find work in
      </p>
      <motion.div style={{ x }} className="mt-8">
        <div className="flex w-max animate-ticker hover:[animation-play-state:paused]">
          <Row />
          <Row hidden />
        </div>
      </motion.div>
    </section>
  );
};
