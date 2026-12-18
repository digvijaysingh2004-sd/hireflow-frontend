import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { motion, MotionConfig, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { Logo } from '../components/ui/Logo';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { StatusCard } from '../features/landing/components/StatusCard';

const SPRING = { stiffness: 60, damping: 16 };
const COLUMNS = [
  { photos: ['03', '04', '10', '05'], time: '70s' },
  { photos: ['07', '11', '02', '09'], time: '90s' },
  { photos: ['08', '01', '06', '12'], time: '80s' },
];

/** Slowly moving columns of portraits. Each column is rendered twice for a seamless loop. */
const PeopleWall: React.FC = () => (
  <div className="absolute -inset-x-[12%] -top-[20%] bottom-[-20%] grid rotate-[-7deg] grid-cols-3 gap-3 lg:gap-5">
    {COLUMNS.map(({ photos, time }, i) => (
      <div
        key={time}
        style={{ '--marquee-time': time } as React.CSSProperties}
        className={`h-max marquee-column ${i === 1 ? '[animation-direction:reverse]' : ''}`}
      >
        {[...photos, ...photos].map((photo, n) => (
          <img
            key={n}
            src={`/media/people/${photo}.webp`}
            alt=""
            className="mb-3 aspect-[3/4] w-full rounded-2xl object-cover lg:mb-5 lg:rounded-[1.75rem]"
          />
        ))}
      </div>
    ))}
  </div>
);

/** Full-screen frame of the account pages: a moving wall of people beside the form, or above it on phones. */
export const AuthLayout: React.FC = () => {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const x = useSpring(useMotionValue(0), SPRING);
  const y = useSpring(useMotionValue(0), SPRING);
  const cardX = useTransform(x, (v) => v * -2.2);
  const cardY = useTransform(y, (v) => v * -2.2);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative min-h-svh overflow-clip bg-mist-50 selection:bg-ember-500 lg:grid lg:grid-cols-[1.1fr_1fr]"
        onPointerMove={(e) => {
          if (reduced || e.pointerType !== 'mouse') return;
          x.set((e.clientX / window.innerWidth - 0.5) * 28);
          y.set((e.clientY / window.innerHeight - 0.5) * 28);
        }}
      >
        <aside aria-hidden="true" className="relative h-[34svh] lg:sticky lg:top-0 lg:h-svh lg:p-4">
          <div className="relative h-full overflow-hidden bg-brand-950 text-white lg:rounded-[2.5rem]">
            <motion.div style={{ x, y }} className="absolute inset-0">
              <PeopleWall />
            </motion.div>
            <div className="absolute inset-0 bg-linear-to-t from-brand-950 via-brand-950/35 to-brand-950/15 lg:via-brand-950/45" />
            <div className="absolute -bottom-1/3 -left-1/4 h-[80%] w-[90%] rounded-full bg-[radial-gradient(closest-side,rgb(255_122_26/0.5),transparent)]" />
            <motion.div
              style={{ x: cardX, y: cardY }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="absolute right-12 top-12 hidden lg:block"
            >
              <StatusCard className="glass-dark" />
            </motion.div>
            <div className="absolute inset-x-0 bottom-0 hidden p-12 lg:block">
              <p className="max-w-xl font-display text-[clamp(3rem,4.6vw,5.25rem)] font-medium leading-[0.98] tracking-[-0.04em]">
                Good things start with hello
              </p>
              <p className="mt-5 max-w-md text-lg leading-snug text-fog-200">
                One account for your applications, interviews and every update in between.
              </p>
            </div>
          </div>
        </aside>

        <div className="relative z-10 -mt-8 flex flex-col rounded-t-[2rem] bg-mist-50 px-5 pb-8 pt-9 sm:px-10 lg:mt-0 lg:min-h-svh lg:rounded-none lg:py-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
          >
            <div className="absolute inset-0 paper" />
            <div className="absolute -right-48 -top-48 h-[34rem] w-[34rem] animate-drift rounded-full bg-[radial-gradient(closest-side,rgb(255_154_69/0.3),transparent)] dark:opacity-50" />
          </div>
          <div className="relative m-auto w-full max-w-[27rem]">
            <Link to="/" aria-label="HireFlow home" className="mb-8 inline-block">
              <Logo />
            </Link>
            <main key={pathname} className="stagger">
              <Outlet />
            </main>
            <div className="mt-8 flex items-center justify-between border-t border-mist-300 pt-4">
              <Link to="/" className="group inline-flex min-h-11 items-center gap-2 font-medium text-ink-600 hover:text-ink-950">
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to home
              </Link>
              <ThemeToggle className="text-ink-600 hover:bg-mist-200 hover:text-ink-950" />
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
};
