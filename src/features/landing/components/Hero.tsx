import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Pause, Play, Search } from 'lucide-react';
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import type { PeopleScene } from '../peopleScene';
import { useIsDark } from '../../../lib/theme';
import { HeroCards } from './HeroCards';
import { Magnetic } from './Magnetic';
import { RisingText } from './RisingText';
import { StatusCard } from './StatusCard';

interface HeroProps {
  secondary: { to: string; label: string };
  /** Number of published jobs, once known. */
  openRoles?: number;
}

const IDEAS = ['React', 'Designer', 'DevOps'];

/** A ring of people in 3D. While it is scrolled, one card comes forward and opens into a full-screen film. */
export const Hero: React.FC<HeroProps> = ({ secondary, openRoles }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const sceneRef = useRef<PeopleScene | null>(null);
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const dark = useIsDark();
  const inView = useInView(sectionRef);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const [introHidden, setIntroHidden] = useState(false);
  const [search, setSearch] = useState('');

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });

  // The headline stays until the film has grown over it, so the screen is never empty
  const titleOpacity = useTransform(smooth, [0.4, 0.49], [1, 0]);
  const introOpacity = useTransform(smooth, [0.12, 0.3], [1, 0]);
  const panelY = useTransform(smooth, [0.1, 0.32], [0, 120]);
  const filmOpacity = useTransform(smooth, [0.66, 0.8], [0, 1]);
  const filmY = useTransform(smooth, [0.66, 0.84], [90, 0]);

  useMotionValueEvent(smooth, 'change', (value) => {
    sceneRef.current?.setProgress(value);
    setIntroHidden(value > 0.3);
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    // Without WebGL the poster behind the canvas stays visible
    if (!canvas || !video || typeof WebGLRenderingContext === 'undefined') return;
    let cancelled = false;
    const resizer = new ResizeObserver(() => sceneRef.current?.resize());

    const start = async () => {
      try {
        const { createPeopleScene } = await import('../peopleScene');
        const scene = await createPeopleScene(canvas, video);
        if (cancelled) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        scene.setProgress(smooth.get());
        resizer.observe(canvas);
        setReady(true);
      } catch {
        // Same fallback as without WebGL
      }
    };
    void start();

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      sceneRef.current?.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener('pointermove', onPointer);
      resizer.disconnect();
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [smooth]);

  useEffect(() => {
    if (ready) sceneRef.current?.setDark(dark);
  }, [ready, dark]);

  useEffect(() => {
    const moving = inView && !paused && !reduced;
    if (ready) sceneRef.current?.setRunning(moving);
    // Browsers may refuse to play, e.g. in low power mode; the scene then shows the poster
    if (moving) videoRef.current?.play()?.catch(() => undefined);
    else videoRef.current?.pause();
  }, [ready, inView, paused, reduced]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = search.trim();
    navigate(text ? `/jobs?search=${encodeURIComponent(text)}` : '/jobs');
  };

  return (
    <section ref={sectionRef} className="relative h-[240vh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-mist-100">
        <div
          aria-hidden="true"
          className="absolute -right-[10%] top-[18%] h-[85vmax] w-[85vmax] animate-drift rounded-full bg-[radial-gradient(circle,rgb(255_154_69/0.42),rgb(255_189_133/0.16)_38%,transparent_66%)]"
        />
        <div
          aria-hidden="true"
          className="absolute -left-[25%] -top-[30%] h-[80vmax] w-[80vmax] animate-drift rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.95),transparent_65%)] [animation-delay:-9s] dark:hidden"
        />
        <div aria-hidden="true" className="absolute inset-0 paper" />
        {!ready && (
          <img
            src="/media/film-poster.webp"
            alt=""
            className="absolute inset-x-0 bottom-0 top-[45%] mx-auto h-[45%] w-[min(86vw,60rem)] rounded-[2rem] object-cover opacity-30"
          />
        )}
        {/* Only a source for the 3D scene; it must stay in the page to keep playing */}
        <video ref={videoRef} aria-hidden="true" tabIndex={-1} muted loop playsInline preload="auto" className="absolute h-px w-px opacity-0">
          <source src="/media/film-small.mp4" type="video/mp4" media="(max-width: 767px)" />
          <source src="/media/film.mp4" type="video/mp4" />
        </video>

        <motion.h1
          style={{ opacity: titleOpacity }}
          className="absolute inset-x-0 top-[max(13svh,6.25rem)] px-3 text-center font-display text-[min(10.4vw,7svh)] sm:text-[clamp(2.9rem,min(7vw,11.4svh),7rem)] font-medium leading-[0.98] tracking-[-0.045em] sm:top-[14svh]"
        >
          <span className="block">
            <RisingText text="Meet the work" delay={0.5} />
          </span>{' '}
          <span className="block">
            <RisingText text="you were made for" delay={0.68} />
          </span>
        </motion.h1>

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`}
        />

        <motion.div style={{ opacity: introOpacity }} className={introHidden ? 'invisible' : ''}>
          <HeroCards openRoles={openRoles} />
        </motion.div>

        <motion.div
          style={{ opacity: introOpacity, y: reduced ? 0 : panelY }}
          className={`absolute inset-x-0 bottom-0 mx-auto flex max-w-[92rem] flex-col justify-between gap-4 p-4 sm:p-8 lg:flex-row lg:items-end ${introHidden ? 'invisible' : ''}`}
        >
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 1, ease: [0.16, 1, 0.3, 1] }}
            className="hidden max-w-xs rounded-3xl p-6 glass lg:block"
          >
            <p className="text-lg leading-snug">
              Open roles, live application status and interviews, for candidates and recruiters in one place.
            </p>
            <Link to={secondary.to} className="group mt-4 inline-flex min-h-11 items-center gap-2 font-semibold">
              {secondary.label}
              <ArrowRight className="h-5 w-5 text-ember-700 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>

          <motion.form
            onSubmit={submit}
            role="search"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto w-full max-w-md rounded-[2rem] p-3 glass lg:mx-0"
          >
            <label htmlFor="hero-search" className="block px-3 pb-2 pt-1 font-medium min-[360px]:text-lg">
              What do you want to do next?
            </label>
            <div className="flex items-center gap-2 rounded-full bg-surface p-1.5 pl-5">
              <Search className="h-5 w-5 shrink-0 text-ink-500" />
              <input
                id="hero-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Job title or skill"
                className="h-11 min-w-0 flex-1 bg-transparent text-base outline-hidden placeholder:text-ink-500"
              />
              <Magnetic>
                <button type="submit" className="btn min-h-11 bg-ember-500 px-5 text-brand-950 hover:bg-ember-400">
                  Search
                </button>
              </Magnetic>
            </div>
            <p className="hidden items-center gap-1 px-3 pt-2 text-[15px] lg:flex">
              <span className="text-ink-500">Try</span>
              {IDEAS.map((idea) => (
                <Link key={idea} to={`/jobs?search=${idea}`} className="rounded-full px-3 py-1.5 font-medium transition-colors hover:bg-surface">
                  {idea}
                </Link>
              ))}
            </p>
            <Link to={secondary.to} className="flex min-h-11 items-center justify-center gap-2 pt-1 font-semibold lg:hidden">
              {secondary.label} <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.form>
        </motion.div>

        <motion.div
          style={{ opacity: filmOpacity, y: reduced ? 0 : filmY }}
          className="pointer-events-none absolute inset-0 mx-auto flex max-w-[92rem] flex-col justify-end gap-8 p-5 pb-12 text-white sm:p-8 sm:pb-16 lg:flex-row lg:items-end lg:justify-between"
        >
          <p className="max-w-4xl font-display text-[clamp(3rem,8vw,8rem)] font-medium leading-[0.96] tracking-[-0.045em]">
            From first hello to first day
          </p>
          <StatusCard className="hidden shrink-0 glass-dark sm:block" />
        </motion.div>

        {ready && !reduced && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Play animation' : 'Pause animation'}
            className="absolute bottom-52 right-4 grid h-11 w-11 cursor-pointer place-items-center rounded-full glass sm:bottom-auto sm:right-[max(2rem,calc((100vw-88rem)/2))] sm:top-24"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        )}
      </div>
    </section>
  );
};
