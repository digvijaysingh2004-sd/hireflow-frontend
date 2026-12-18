import React, { useState } from 'react';
import { RisingText } from './RisingText';

const STEPS = [
  { title: 'Create your account', text: 'Your name, an email address and a password are all it takes.', image: 'profile' },
  { title: 'Confirm your email', text: 'Type the six-digit code we send you, and you are in.', image: 'code' },
  { title: 'Apply for the role', text: 'Add your resume link and a short note, then send it.', image: 'apply' },
  { title: 'Follow the review', text: 'Every decision and comment appears in your timeline.', image: 'review' },
  { title: 'Meet the team', text: 'Join the interview with the link in your account.', image: 'interview' },
];

/** The journey as five photo panels; the one under the mouse, or the one tapped, opens up. */
export const Steps: React.FC = () => {
  const [open, setOpen] = useState(0);

  return (
    <section id="how-it-works" className="bg-mist-50 py-24 sm:py-36">
      <div className="mx-auto max-w-[92rem] px-4 sm:px-8">
        <h2 className="title">
          <RisingText text="Five steps, nothing hidden" />
        </h2>
        <ol className="mt-12 flex h-[46rem] flex-col gap-3 lg:h-[36rem] lg:flex-row lg:gap-4">
          {STEPS.map((step, i) => {
            const active = i === open;
            return (
              <li
                key={step.title}
                onMouseEnter={() => setOpen(i)}
                style={{ flexGrow: active ? 3.4 : 1 }}
                className="relative min-h-0 min-w-0 basis-0 overflow-hidden rounded-[2rem] text-white transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              >
                <img
                  src={`/media/photos/${step.image}.webp`}
                  alt=""
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover transition-[filter,scale] duration-700 ${active ? '' : 'scale-105 grayscale'}`}
                />
                <span className="absolute inset-0 bg-linear-to-t from-brand-950/85 via-brand-950/35 to-brand-950/10" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <span className={`font-display text-lg ${active ? 'text-ember-300' : 'text-mist-200'}`}>Step {i + 1}</span>
                  <h3 className={`font-medium leading-tight tracking-tight ${active ? 'text-3xl lg:text-4xl' : 'text-xl'}`}>
                    {/* The button covers the whole panel */}
                    <button
                      type="button"
                      aria-expanded={active}
                      onClick={() => setOpen(i)}
                      onFocus={() => setOpen(i)}
                      className="cursor-pointer text-left after:absolute after:inset-x-0 after:-top-[40rem] after:bottom-0"
                    >
                      {step.title}
                    </button>
                  </h3>
                  {active && <p className="mt-2 max-w-md text-lg leading-snug text-mist-100">{step.text}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};
