import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { motion, MotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Reveal } from './Reveal';

const WORDS =
  'Applying should never feel like shouting into a void. HireFlow shows candidates and recruiters the same story, every step of the way.'.split(
    ' '
  );

const AUDIENCE = [
  { title: 'For candidates', text: 'Search, apply and follow every change.', image: 'candidate', to: '/jobs' },
  { title: 'For recruiters', text: 'Post jobs and screen applicants.', image: 'recruiter', to: '/recruiter/jobs' },
  { title: 'For hiring managers', text: 'See the whole pipeline at a glance.', image: 'manager', to: '/recruiter/dashboard' },
];

const Word: React.FC<{ word: string; index: number; progress: MotionValue<number> }> = ({ word, index, progress }) => {
  const start = index / WORDS.length;
  const opacity = useTransform(progress, [start, start + 2 / WORDS.length], [0.16, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
};

const PhotoCard: React.FC<(typeof AUDIENCE)[number]> = ({ title, text, image, to }) => {
  const ref = useRef<HTMLAnchorElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-9%', '9%']);

  return (
    <Link ref={ref} to={to} className="group relative block h-[27rem] overflow-hidden rounded-[2rem] text-white lg:h-[34rem]">
      <motion.img
        src={`/media/photos/${image}.webp`}
        alt=""
        loading="lazy"
        style={reduced ? undefined : { y }}
        className="absolute -inset-y-[10%] h-[120%] w-full object-cover transition-[scale] duration-700 ease-out group-hover:scale-105"
      />
      <span className="absolute inset-0 bg-linear-to-t from-brand-950/75 via-brand-950/10 to-transparent" />
      <span className="absolute inset-x-3 bottom-3 flex items-center gap-4 rounded-3xl p-4 pl-5 glass-dark">
        <span className="min-w-0 flex-1">
          <span className="block font-display text-2xl font-medium">{title}</span>
          <span className="block text-[15px] text-mist-200">{text}</span>
        </span>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-brand-950 transition-all duration-500 group-hover:rotate-90 group-hover:bg-ember-500">
          <Plus className="h-5 w-5" />
        </span>
      </span>
    </Link>
  );
};

/** A sentence that lights up word by word with the scroll, and one photo card for each kind of user. */
export const About: React.FC = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] });

  return (
    <section className="overflow-clip bg-mist-100 pb-24 pt-28 sm:pb-36 sm:pt-44">
      <div className="mx-auto max-w-[92rem] px-4 sm:px-8">
        <p
          ref={ref}
          className="max-w-6xl font-display text-[clamp(2rem,4.8vw,4.5rem)] font-medium leading-[1.08] tracking-[-0.035em]"
        >
          {reduced ? WORDS.join(' ') : WORDS.map((word, i) => <Word key={i} word={word} index={i} progress={scrollYProgress} />)}
        </p>
        <div className="mt-16 grid gap-4 sm:mt-24 md:grid-cols-3 lg:gap-6">
          {AUDIENCE.map((item, i) => (
            <Reveal key={item.title} from="left" delay={i * 0.12}>
              <PhotoCard {...item} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
