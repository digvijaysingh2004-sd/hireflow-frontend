import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, Video } from 'lucide-react';
import { motion, MotionConfig, MotionValue, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { Logo } from '../components/ui/Logo';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { SilkVideo } from '../features/landing/components/SilkVideo';
import { StatusCard } from '../features/landing/components/StatusCard';

const SPRING = { stiffness: 60, damping: 16 };
const PHOTOS = ['03', '04', '08', '02'];

interface FloatingProps {
  x: MotionValue<number>;
  y: MotionValue<number>;
  /** Nearer cards move further with the mouse. */
  depth: number;
  delay: number;
  className: string;
  children: React.ReactNode;
}

const Floating: React.FC<FloatingProps> = ({ x, y, depth, delay, className, children }) => {
  const moveX = useTransform(x, (v) => v * depth);
  const moveY = useTransform(y, (v) => v * depth);
  return (
    <motion.div
      style={{ x: moveX, y: moveY }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
      className={`absolute ${className}`}
    >
      <div className="animate-float" style={{ animationDelay: `${-delay * 9}s` }}>
        {children}
      </div>
    </motion.div>
  );
};

/** Full-screen frame of the account pages: moving silk with floating glass cards beside the form, or behind its top on phones. */
export const AuthLayout: React.FC = () => {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const x = useSpring(useMotionValue(0), SPRING);
  const y = useSpring(useMotionValue(0), SPRING);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative min-h-svh overflow-clip bg-mist-100 selection:bg-ember-500 lg:grid lg:grid-cols-[1.08fr_1fr]"
        onPointerMove={(e) => {
          if (reduced || e.pointerType !== 'mouse') return;
          x.set(e.clientX / window.innerWidth - 0.5);
          y.set(e.clientY / window.innerHeight - 0.5);
        }}
      >
        <div
          aria-hidden="true"
          className="absolute -right-[20%] -top-[35%] h-[75vmax] w-[75vmax] animate-drift rounded-full bg-[radial-gradient(circle,rgb(255_154_69/0.5),rgb(255_189_133/0.2)_42%,transparent_68%)]"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-[40%] right-[5%] h-[65vmax] w-[65vmax] animate-drift rounded-full bg-[radial-gradient(circle,rgb(255_255_255),transparent_66%)] dark:hidden [animation-delay:-10s]"
        />

        <aside aria-hidden="true" className="absolute inset-x-0 top-0 h-[46svh] lg:sticky lg:h-svh lg:p-4">
          <div className="relative h-full overflow-hidden rounded-b-[2.5rem] bg-ember-500 lg:rounded-[2.5rem]">
            <SilkVideo />
            <div className="hidden h-full lg:block">
              <div className="absolute inset-0 bg-linear-to-t from-brand-950/70 via-transparent to-transparent" />
              <Floating x={x} y={y} depth={-70} delay={0.2} className="left-[9%] top-[15%]">
                <StatusCard className="glass" />
              </Floating>
              <Floating x={x} y={y} depth={-130} delay={0.4} className="right-[8%] top-[11%]">
                <div className="rounded-[2rem] p-2 glass">
                  <img src="/media/people/01.webp" alt="" className="h-52 w-40 rounded-[1.5rem] object-cover xl:h-64 xl:w-48" />
                </div>
              </Floating>
              <Floating x={x} y={y} depth={-40} delay={0.6} className="right-[12%] top-[52%]">
                <div className="flex items-center gap-4 rounded-3xl p-4 pr-6 glass-dark">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-ember-500 text-brand-950">
                    <Video className="h-5 w-5" />
                  </span>
                  <span className="text-white">
                    <span className="block font-semibold">Interview at 14:00</span>
                    <span className="flex items-center gap-1.5 text-sm text-fog-200">
                      <CalendarCheck className="h-4 w-4" /> Example
                    </span>
                  </span>
                </div>
              </Floating>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-10 text-white">
                <p className="max-w-lg font-display text-[clamp(2.4rem,4vw,4rem)] font-medium leading-none tracking-[-0.04em]">
                  Good things start with hello
                </p>
                <div className="mb-1 hidden -space-x-3 xl:flex">
                  {PHOTOS.map((photo) => (
                    <img key={photo} src={`/media/people/${photo}.webp`} alt="" className="h-12 w-12 rounded-full object-cover ring-2 ring-white" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div className="relative flex min-h-svh flex-col p-3 sm:p-6 lg:p-8">
          <div className="flex items-center justify-between rounded-full p-1.5 pl-4 glass lg:border-transparent lg:bg-none lg:p-0 lg:shadow-none lg:backdrop-filter-none">
            <Link to="/" aria-label="HireFlow home">
              <Logo />
            </Link>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link to="/" className="group inline-flex min-h-11 items-center gap-2 rounded-full bg-surface/80 px-5 font-medium">
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Home
              </Link>
            </div>
          </div>
          <main className="grid flex-1 grid-cols-[minmax(0,1fr)] place-items-center py-6">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 40, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[32rem] rounded-[2rem] p-6 glass sm:rounded-[2.5rem] sm:p-10"
            >
              <Outlet />
            </motion.div>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
};
