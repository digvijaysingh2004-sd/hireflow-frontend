import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Pause, Play, Search } from 'lucide-react';
import {
  easeInOut,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { introWillPlay } from './Intro';
import { FocusText } from './TextEffects';
import { AboutCopy, Film, Statement } from './About';
import { useShrinkInto, useWideScreen } from '../useShrinkInto';

interface HeroProps {
  /** Number of published jobs, once known. */
  openRoles?: number;
}

const EASE = [0.16, 1, 0.3, 1] as const;

const PauseButton: React.FC<{ paused: boolean; onToggle: () => void }> = ({ paused, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={paused ? 'Play film' : 'Pause film'}
    className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-white glass-dark"
  >
    {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
  </button>
);

/**
 * The opening of the landing page, told as one scene:
 * 1. A film fills the screen, with the headline over it and small product cards beside it.
 * 2. While scrolling, the headline leaves, the film goes out of focus and a glass card rises
 *    over it, its words lighting up one by one.
 * 3. The film then shrinks, card and all, into the right column of the About section, and the
 *    text of that section comes in on the left.
 * On phones, and for people who prefer less motion, the hero is one screen and About follows
 * as its own section.
 */
export const Hero: React.FC<HeroProps> = ({ openRoles }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const wide = useWideScreen();
  // Phones get the same scene as laptops; only people who prefer less motion get a still hero
  const merged = !reduced;
  const inView = useInView(sectionRef);
  const [paused, setPaused] = useState(false);
  const [search, setSearch] = useState('');
  const [heroGone, setHeroGone] = useState(false);
  const [settled, setSettled] = useState(false);
  // The intro curtain covers the page for a moment; the hero waits for it so its animation is seen
  const [start] = useState(() => (introWillPlay() && !reduced ? 1.45 : 0.15));
  const at = (offset: number) => start + offset;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: merged ? ['start start', 'end end'] : ['start start', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  // Without the merged scene the whole range is one screen, so the steps are stretched
  const k = merged ? 1 : 2.2;

  const heroOpacity = useTransform(smooth, [0.03 * k, 0.2 * k], [1, 0]);
  const heroY = useTransform(smooth, [0, 0.28 * k], [0, -180]);
  const heroBlur = useTransform(smooth, [0.03 * k, 0.2 * k], ['blur(0px)', 'blur(10px)']);
  // The film goes out of focus as the card comes over it, like the camera refocusing on the card
  const filmBlur = useTransform(smooth, [0.06, 0.3], ['blur(0px)', 'blur(16px)']);
  const shade = useTransform(smooth, [0.05, 0.3], [0.5, 0.3]);

  const rise = useTransform(smooth, [0.1, 0.34], [1, 0], { ease: easeInOut });
  const cardOpacity = useTransform(smooth, [0.1, 0.2], [0, 1]);
  const light = useTransform(smooth, [0.2, 0.42], [0, 1]);
  const shrink = useTransform(smooth, [0.46, 0.7], [0, 1], { ease: easeInOut });
  const copyOpacity = useTransform(smooth, [0.62, 0.74], [0, 1]);
  const framePause = useTransform(smooth, [0.7, 0.78], [0, 1]);
  // Big while the film fills the screen, its own size once it sits in the frame
  const cardScale = useTransform(shrink, [0, 1], wide ? [1.25, 1] : [1, 0.86]);

  useMotionValueEvent(smooth, 'change', (v) => {
    setHeroGone(v > (merged ? 0.2 : 0.45));
    setSettled(v > 0.66);
  });

  // The film layer is clipped to the box that shrinks from the full screen into the slot
  const box = useShrinkInto(screenRef, slotRef, shrink, 0, merged);
  const screenW = useMotionValue(0);
  const screenH = useMotionValue(0);
  useLayoutEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const measure = () => {
      screenW.set(el.clientWidth);
      screenH.set(el.clientHeight);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [screenW, screenH]);

  const clipPath = useTransform(() => {
    const t = box.top.get();
    const l = box.left.get();
    const w = box.width.get();
    const h = box.height.get();
    const W = screenW.get();
    const H = screenH.get();
    const r = 32 * shrink.get();
    if (!merged || !w || !W) return 'inset(0px)';
    return `inset(${t}px ${Math.max(0, W - l - w)}px ${Math.max(0, H - t - h)}px ${l}px round ${r}px)`;
  });
  const cardY = useTransform(() => rise.get() * screenH.get() * 0.8);

  useEffect(() => {
    // Browsers may refuse to play, e.g. in low power mode; the poster stays then.
    const visible = merged || !heroGone;
    if (inView && visible && !paused && !reduced) videoRef.current?.play()?.catch(() => undefined);
    else videoRef.current?.pause();
  }, [inView, paused, reduced, heroGone, merged]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = search.trim();
    navigate(text ? `/jobs?search=${encodeURIComponent(text)}` : '/jobs');
  };

  const enter = (offset: number) => ({
    initial: { opacity: 0, y: 24, filter: 'blur(8px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: { duration: 1, delay: at(offset), ease: EASE },
  });

  const togglePause = () => setPaused((p) => !p);

  return (
    <section ref={sectionRef} className={`relative ${merged ? 'h-[400vh]' : ''}`}>
      <div ref={screenRef} className={`${merged ? 'box-screen' : 'relative h-[calc(100svh-2*var(--gap))] overflow-hidden'} bg-mist-50`}>
        {/* 3. The About section, which the scene ends in */}
        {merged && (
          <div className="absolute inset-0 mx-auto flex max-w-[92rem] flex-col gap-6 px-4 pb-24 pt-24 lg:grid lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16 lg:px-8 lg:pb-10">
            <motion.div style={{ opacity: copyOpacity }} className={settled ? '' : 'pointer-events-none'}>
              <AboutCopy show={settled} compact={!wide} />
            </motion.div>
            <div ref={slotRef} className="min-h-0 flex-1 lg:h-[min(76svh,44rem)] lg:flex-none" />
          </div>
        )}

        {/* The film: it fills the hero and becomes the picture of the About section */}
        <motion.div style={{ clipPath }} className="absolute inset-0 z-10 bg-brand-950">
          {reduced ? (
            <img src="/media/interview-poster.webp" alt="" className="h-full w-full object-cover" />
          ) : (
            <motion.div style={{ filter: filmBlur }} className="absolute -inset-10">
              <Film ref={videoRef} />
            </motion.div>
          )}
          <motion.div aria-hidden="true" style={{ opacity: shade }} className="absolute inset-0 bg-brand-950" />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-brand-950/70 via-transparent to-brand-950/30" />
        </motion.div>

        {/* 1. The hero itself: one headline, one line under it, a short text and a search, one card */}
        <motion.div
          style={reduced ? undefined : { opacity: heroOpacity, y: heroY, filter: heroBlur }}
          className={`absolute inset-0 z-20 mx-auto flex max-w-[92rem] flex-col px-4 pb-24 pt-28 text-white sm:px-8 lg:pb-10 ${
            heroGone ? 'invisible' : ''
          }`}
        >
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <motion.p {...enter(0)} className="eyebrow flex items-center gap-2.5 text-white/80">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inset-0 rounded-full bg-ember-400 motion-safe:animate-ping" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-ember-400" />
              </span>
              Jobs · Applications · Interviews
            </motion.p>

            <h1 className="mt-6 font-serif text-[clamp(3.2rem,13vw,5rem)] font-normal leading-[0.92] tracking-[-0.02em] [text-shadow:0_4px_50px_rgb(11_14_18/0.35)] sm:text-[clamp(5rem,min(10.5vw,17svh),11rem)]">
              <span className="block">
                <FocusText text="Meet the work" delay={at(0.1)} />
              </span>
              <span className="block">
                <FocusText text="you were " delay={at(0.35)} />
                <span className="text-ember-300">
                  <FocusText text="made for" delay={at(0.55)} italic />
                </span>
              </span>
            </h1>

            <motion.p {...enter(1)} className="eyebrow mt-7 text-white/70">
              Find a role &nbsp;+&nbsp; apply in minutes &nbsp;+&nbsp; follow every step
            </motion.p>
          </div>

          <div className="grid w-full items-end gap-5 sm:grid-cols-2 sm:gap-8">
            <motion.div {...enter(1.2)} className="max-w-md">
              <p className="hidden max-w-sm text-[15px] leading-relaxed text-white/80 sm:block">
                HireFlow puts jobs, applications and interviews on one page, so you always know where you stand.
              </p>
              <form onSubmit={submit} role="search" className="mt-5">
                <label htmlFor="hero-search" className="sr-only">
                  Search jobs by title or skill
                </label>
                <div className="flex items-center gap-2 rounded-full border border-white/25 bg-white/10 p-1.5 pl-5 backdrop-blur-md transition-colors focus-within:border-ember-400 focus-within:bg-white/15">
                  <Search className="h-5 w-5 shrink-0 text-white/70" />
                  <input
                    id="hero-search"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Job title or skill"
                    className="h-10 min-w-0 flex-1 bg-transparent text-base text-white outline-hidden placeholder:text-white/60"
                  />
                  <button
                    type="submit"
                    aria-label="Search"
                    className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-brand-950 transition-colors hover:bg-ember-500"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </form>
            </motion.div>

            <motion.div {...enter(1.35)} className="flex items-end gap-3 sm:justify-self-end">
              <Link
                to="/jobs"
                className="group flex min-w-[17rem] items-center justify-between gap-6 rounded-2xl p-4 pl-5 text-ink-950 transition-transform hover:-translate-y-0.5 glass"
              >
                <span>
                  <span className="eyebrow block text-ink-500">Open roles</span>
                  <span className="mt-1 flex items-baseline gap-2">
                    <span className="font-serif text-5xl leading-none">{openRoles ?? '—'}</span>
                    <span className="text-sm text-ink-600">updated live</span>
                  </span>
                </span>
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-action text-on-action transition-colors group-hover:bg-ember-500 group-hover:text-brand-950">
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-45" />
                </span>
                <span className="sr-only">Browse open roles</span>
              </Link>
              {!reduced && <PauseButton paused={paused} onToggle={togglePause} />}
            </motion.div>
          </div>
        </motion.div>

        {/* 2. The card rises over the film and then travels with it into the frame */}
        {merged && (
          <motion.div style={box} className="pointer-events-none absolute z-30 flex items-center justify-center p-3 sm:p-8">
            <motion.div style={{ y: cardY, opacity: cardOpacity, scale: cardScale }} className="flex w-full justify-center">
              <Statement light={light} />
            </motion.div>
            <motion.div style={{ opacity: framePause }} className={`absolute bottom-3 right-3 hidden sm:block sm:bottom-5 sm:right-5 ${settled ? 'pointer-events-auto' : ''}`}>
              <PauseButton paused={paused} onToggle={togglePause} />
            </motion.div>
          </motion.div>
        )}
      </div>
    </section>
  );
};
