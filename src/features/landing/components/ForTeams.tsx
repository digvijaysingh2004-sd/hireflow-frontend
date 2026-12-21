import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, ClipboardList, Megaphone, UsersRound } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';

const EASE = [0.16, 1, 0.3, 1] as const;

const FEATURES = [
  { icon: Megaphone, title: 'Publish a role', text: 'Write the job once. It is live on the job board the moment you publish it.' },
  { icon: ClipboardList, title: 'Review applicants', text: 'Every application in one list, with the resume link and the note of the candidate.' },
  { icon: UsersRound, title: 'Shortlist together', text: 'Move people from review to shortlist, and the candidate sees the change right away.' },
  { icon: CalendarClock, title: 'Schedule interviews', text: 'Pick a time, add the meeting link and reschedule without a chain of emails.' },
];

/**
 * The page for the other side of hiring. The photo slides slower than the page, and each feature
 * draws its line from left to right as it comes into view.
 */
export const ForTeams: React.FC = () => {
  const photoRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: photoRef, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-12%', '12%']);

  return (
    <section className="bg-mist-50 py-24 sm:py-36">
      <div className="mx-auto grid max-w-[92rem] items-center gap-14 px-4 sm:px-8 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <div>
          <p className="eyebrow text-ember-700">For recruiters and hiring managers</p>
          <h2 className="mt-5 title">
            Hiring? Run it all
            <br />
            from <em>one place</em>
          </h2>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-600">
            The same page your candidates use, seen from the other side. Every step you take shows up in their account,
            so nobody has to ask for an update.
          </p>

          <ul className="mt-10">
            {FEATURES.map((feature, i) => (
              <motion.li
                key={feature.title}
                initial="hidden"
                whileInView="shown"
                viewport={{ once: true, amount: 0.6 }}
                className="relative grid grid-cols-[2.75rem_1fr] gap-4 py-5"
              >
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px origin-left bg-ink-950/15"
                  variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1, transition: { duration: 1.2, ease: EASE, delay: i * 0.05 } } }}
                />
                <motion.span
                  className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-950 text-ember-400 dark:bg-brand-700"
                  variants={{ hidden: { scale: 0.6, opacity: 0 }, shown: { scale: 1, opacity: 1, transition: { duration: 0.8, ease: EASE, delay: 0.15 } } }}
                >
                  <feature.icon className="h-5 w-5" />
                </motion.span>
                <motion.div
                  variants={{ hidden: { opacity: 0, x: 30 }, shown: { opacity: 1, x: 0, transition: { duration: 0.9, ease: EASE, delay: 0.25 } } }}
                >
                  <h3 className="font-display text-xl font-medium">{feature.title}</h3>
                  <p className="mt-1 text-ink-600">{feature.text}</p>
                </motion.div>
              </motion.li>
            ))}
          </ul>

          <Link
            to="/register"
            className="group mt-8 inline-flex min-h-11 items-center gap-2 text-lg font-semibold underline decoration-ink-950/20 underline-offset-8 transition-colors hover:decoration-ember-500"
          >
            Start hiring with HireFlow
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div ref={photoRef} className="relative h-[32rem] overflow-hidden rounded-[2.5rem] sm:h-[40rem]">
          <motion.img
            src="/media/photos/recruiter.webp"
            alt=""
            loading="lazy"
            style={{ y }}
            className="absolute -inset-y-[14%] inset-x-0 h-[128%] w-full object-cover object-[45%_50%]"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-brand-950/70 via-transparent to-transparent" />
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1, ease: EASE, delay: 0.3 }}
            className="absolute inset-x-5 bottom-5 rounded-3xl p-5 glass sm:inset-x-8 sm:bottom-8"
          >
            <p className="eyebrow text-ink-500">Backend Engineer · example</p>
            <div className="mt-4 grid grid-cols-4 gap-2 text-center">
              {[
                ['Applied', 24],
                ['Review', 11],
                ['Shortlist', 5],
                ['Interview', 2],
              ].map(([label, count], i) => (
                <div key={label} className={`rounded-2xl p-3 ${i === 3 ? 'bg-brand-950 text-white dark:bg-ember-500 dark:text-brand-950' : 'bg-white/50 ring-1 ring-white/60 dark:bg-white/5 dark:ring-white/10'}`}>
                  <p className="font-serif text-4xl leading-none">{count}</p>
                  <p className={`mt-1.5 text-xs ${i === 3 ? 'text-fog-300 dark:text-brand-900' : 'text-ink-500'}`}>{label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
