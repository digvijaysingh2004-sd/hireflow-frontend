import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { RisingText } from './RisingText';

const FIELDS = [
  { search: 'Backend', name: 'Backend', detail: 'C#, .NET, PostgreSQL, microservices', image: 'backend' },
  { search: 'Frontend', name: 'Frontend', detail: 'React, TypeScript, Tailwind CSS', image: 'frontend' },
  { search: 'DevOps', name: 'DevOps', detail: 'Docker, Kubernetes, CI/CD pipelines', image: 'devops' },
  { search: 'Management', name: 'Leadership', detail: 'Managers, tech leads, product owners', image: 'leadership' },
];

/** A list of job fields; the photo beside it opens for the field under the mouse or keyboard focus. */
export const Fields: React.FC = () => {
  const [active, setActive] = useState(0);

  return (
    <section className="bg-mist-100 p-2 sm:p-4">
      <div className="rounded-[2rem] bg-brand-950 px-4 py-20 text-white sm:rounded-[3rem] sm:px-10 sm:py-28">
        <div className="mx-auto grid max-w-[88rem] gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          <div className="flex flex-col justify-between gap-10">
            <h2 className="title">
              <RisingText text="Pick your field" />
            </h2>
            <div aria-hidden="true" className="relative h-56 overflow-hidden rounded-[2rem] bg-brand-800 sm:h-80 lg:h-[26rem]">
              <AnimatePresence initial={false}>
                <motion.img
                  key={FIELDS[active].image}
                  src={`/media/photos/${FIELDS[active].image}.webp`}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                  initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.25 }}
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }}
                  exit={{ opacity: 0.99 }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                />
              </AnimatePresence>
            </div>
          </div>
          <ul className="self-end border-t border-white/20">
            {FIELDS.map((field, i) => (
              <li key={field.name} className="border-b border-white/20">
                <Link
                  to={`/jobs?search=${field.search}`}
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="flex items-center gap-4 py-6 sm:py-8"
                >
                  <span
                    className={`grid h-12 shrink-0 place-items-center overflow-hidden rounded-full bg-ember-500 text-brand-950 transition-all duration-500 ${active === i ? 'w-12' : 'w-0'}`}
                  >
                    <ArrowRight className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1 md:flex md:items-baseline md:justify-between md:gap-6">
                    <span
                      className={`block font-display text-4xl font-medium tracking-[-0.03em] transition-opacity duration-500 sm:text-6xl ${active === i ? '' : 'opacity-55'}`}
                    >
                      {field.name}
                    </span>
                    <span className="mt-1 block text-brand-300 md:text-right">{field.detail}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
