import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { motion, MotionConfig, useMotionTemplate, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';

const GROUPS = [
  {
    title: 'Candidates',
    links: [
      { to: '/jobs', label: 'Browse jobs' },
      { to: '/register', label: 'Create account' },
      { to: '/candidate/applications', label: 'My applications' },
      { to: '/candidate/interviews', label: 'My interviews' },
    ],
  },
  {
    title: 'Recruiters',
    links: [
      { to: '/recruiter/dashboard', label: 'Hiring dashboard' },
      { to: '/recruiter/jobs', label: 'Manage jobs' },
      { to: '/recruiter/applications', label: 'Applicants' },
    ],
  },
];

const SPRING = { stiffness: 70, damping: 18 };

interface SiteFooterProps {
  action: { to: string; label: string };
  /** The landing page ends with a large call to action. */
  large?: boolean;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ action, large }) => {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const glowX = useSpring(70, SPRING);
  const glowY = useSpring(20, SPRING);
  const glow = useMotionTemplate`radial-gradient(42rem circle at ${glowX}% ${glowY}%, rgb(255 122 26 / 0.5), rgb(255 122 26 / 0.12) 45%, transparent 70%)`;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const nameY = useTransform(scrollYProgress, [0.5, 1], ['55%', '0%']);

  return (
    <MotionConfig reducedMotion="user">
      <footer
        ref={ref}
        className="bg-mist-50 p-2 sm:p-4"
        onPointerMove={(e) => {
          if (reduced || e.pointerType !== 'mouse') return;
          const box = e.currentTarget.getBoundingClientRect();
          glowX.set(((e.clientX - box.left) / box.width) * 100);
          glowY.set(((e.clientY - box.top) / box.height) * 100);
        }}
      >
        <div className="relative overflow-hidden rounded-[2rem] bg-brand-950 text-white sm:rounded-[3rem]">
          <motion.div aria-hidden="true" style={{ background: glow }} className="absolute inset-0" />
          <div className="relative mx-auto max-w-[92rem] px-5 pt-16 sm:px-12 sm:pt-24">
            {large && (
              <div className="mb-20 flex flex-col justify-between gap-8 sm:mb-28 lg:flex-row lg:items-end">
                <h2 className="max-w-4xl title">Your next job is one application away</h2>
                <Link to={action.to} className="group btn min-h-16 shrink-0 self-start bg-white pl-8 pr-2 text-lg text-brand-950 lg:self-auto">
                  {action.label}
                  <span className="ml-3 grid h-12 w-12 place-items-center rounded-full bg-ember-500 transition-transform duration-300 group-hover:-rotate-45">
                    <ArrowRight className="h-5 w-5" />
                  </span>
                </Link>
              </div>
            )}

            <div className="grid grid-cols-2 gap-x-6 gap-y-10 rounded-[2rem] p-6 glass-dark sm:p-10 lg:grid-cols-[1.6fr_1fr_1fr_auto]">
              <p className="col-span-2 max-w-sm font-display text-2xl font-medium leading-tight tracking-tight lg:col-span-1">
                Open roles, applications and interviews in one place.
              </p>
              {GROUPS.map((group) => (
                <div key={group.title}>
                  <h2 className="font-sans text-mist-300">{group.title}</h2>
                  <ul className="mt-2">
                    {group.links.map((link) => (
                      <li key={link.to}>
                        <Link to={link.to} className="group relative inline-block py-1.5 text-lg">
                          {link.label}
                          <span className="absolute inset-x-0 bottom-1 h-px origin-left scale-x-0 bg-ember-500 transition-transform duration-300 group-hover:scale-x-100" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })}
                aria-label="Back to top"
                className="grid h-14 w-14 cursor-pointer place-items-center rounded-full border border-white/30 transition-colors hover:bg-white hover:text-brand-950"
              >
                <ArrowUp className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-6 text-sm text-mist-300">© {new Date().getFullYear()} HireFlow</p>
          </div>

          <motion.p
            aria-hidden="true"
            style={reduced ? undefined : { y: nameY }}
            className="relative -mb-[0.17em] mt-4 flex select-none justify-center font-display text-[24.5vw] font-semibold leading-[0.95] tracking-[-0.06em]"
          >
            {[...'HireFlow'].map((letter, i) => (
              <motion.span
                key={i}
                whileHover={{ y: '-9%', color: '#ff7a1a' }}
                transition={{ type: 'spring', stiffness: 300, damping: 14 }}
              >
                {letter}
              </motion.span>
            ))}
          </motion.p>
        </div>
      </footer>
    </MotionConfig>
  );
};
