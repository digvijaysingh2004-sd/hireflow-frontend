import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { WipeText } from './TextEffects';

const FIELDS = [
  { search: 'Backend', name: 'Backend', detail: 'C#, .NET, PostgreSQL, microservices', image: 'backend', focus: 'object-[42%_50%]' },
  { search: 'Frontend', name: 'Frontend', detail: 'React, TypeScript, Tailwind CSS', image: 'frontend', focus: 'object-[48%_50%]' },
  { search: 'DevOps', name: 'DevOps', detail: 'Docker, Kubernetes, CI/CD pipelines', image: 'devops', focus: 'object-center' },
  { search: 'Management', name: 'Leadership', detail: 'Managers, tech leads, product owners', image: 'leadership', focus: 'object-[47%_50%]' },
];

/** The job fields as four arched windows; each one leads to the jobs of that field. */
export const Fields: React.FC = () => (
  <section className="bg-mist-100 p-2 sm:p-4">
    <div className="relative overflow-hidden rounded-[2rem] bg-onyx px-4 py-20 text-white sm:rounded-[3rem] sm:px-10 sm:py-28">
      <div
        aria-hidden="true"
        className="absolute -bottom-[60%] left-1/2 h-[80rem] w-[80rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_122_26/0.2),transparent_62%)]"
      />
      <div className="relative mx-auto max-w-[88rem]">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <h2 className="title">
            <WipeText text="Pick your field" />
          </h2>
          <p className="max-w-sm text-lg leading-snug text-fog-300">Start with the work you know best and see the roles that match it.</p>
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-8 lg:mt-20 lg:grid-cols-4">
          {FIELDS.map(({ search, name, detail, image, focus }, i) => (
            <li key={name} className={i % 2 ? 'lg:mt-14' : ''}>
              {/* The arch opens from the bottom like a window blind, and the photo settles inside it */}
              <motion.div
                initial="closed"
                whileInView="open"
                viewport={{ once: true, amount: 0.35 }}
                transition={{ delayChildren: i * 0.12 }}
              >
                <Link to={`/jobs?search=${search}`} className="group block rounded-t-[11rem] rounded-b-3xl outline-offset-8">
                  <span className="relative block p-2 sm:p-3">
                    {/* The thin arch around the photo lights up */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-t-[11rem] rounded-b-[2rem] border border-white/25 transition-colors duration-500 group-hover:border-ember-500 group-focus-visible:border-ember-500"
                    />
                    <motion.span
                      variants={{
                        closed: { clipPath: 'inset(100% 0% 0% 0%)' },
                        open: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.3, ease: [0.76, 0, 0.24, 1] } },
                      }}
                      className="block h-56 overflow-hidden rounded-t-[11rem] rounded-b-[1.4rem] bg-brand-800 sm:h-96 lg:h-[27rem]"
                    >
                      <motion.img
                        variants={{ closed: { scale: 1.4 }, open: { scale: 1, transition: { duration: 1.8, ease: [0.16, 1, 0.3, 1] } } }}
                        src={`/media/photos/${image}.webp`}
                        alt=""
                        loading="lazy"
                        className={`h-full w-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 ${focus}`}
                      />
                    </motion.span>
                  </span>
                  <span className="mt-6 flex items-center justify-between gap-2">
                    <span className="font-display text-2xl font-medium tracking-[-0.03em] sm:text-4xl">{name}</span>
                    <span className="hidden h-12 w-12 shrink-0 place-items-center rounded-full border border-white/25 transition-colors duration-500 group-hover:border-ember-500 group-hover:bg-ember-500 group-hover:text-brand-950 sm:grid">
                      <ArrowRight className="h-5 w-5 transition-transform duration-500 group-hover:-rotate-45" />
                    </span>
                  </span>
                  <span className="mt-2 block max-w-64 leading-snug text-fog-300 sm:text-lg">{detail}</span>
                </Link>
              </motion.div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);
