import React from 'react';
import { Plus } from 'lucide-react';
import { Reveal } from './Reveal';
import { RisingText } from './RisingText';

const QUESTIONS = [
  {
    question: 'Can I look at jobs without an account?',
    answer: 'Yes. Every published role is open to read and search. You only need an account when you want to apply.',
  },
  {
    question: 'What do I need to apply?',
    answer: 'A confirmed candidate account. You can add a link to your resume and a note to the recruiter, so the team can assess your application.',
  },
  {
    question: 'How will I know what happened to my application?',
    answer: 'Open it under My applications. The timeline shows each status change with its date, and any comment the hiring team has added.',
  },
  {
    question: 'What if an interview is moved?',
    answer: 'The new time appears under My interviews, together with the meeting link if the team has added one.',
  },
  {
    question: 'Can I withdraw an application?',
    answer: 'Yes, until a final decision has been made. You give a short reason, and the hiring team is told. This cannot be undone.',
  },
  {
    question: 'I am hiring. Where do I start?',
    answer: 'Register as a recruiter or hiring manager. From the dashboard you can publish roles, review applicants and schedule interviews.',
  },
];

export const Faq: React.FC = () => (
  <section id="faq" className="relative overflow-clip bg-mist-100 py-24 sm:py-36">
    <div
      aria-hidden="true"
      className="absolute -right-[20%] top-1/3 h-[60vmax] w-[60vmax] animate-drift rounded-full bg-[radial-gradient(circle,rgb(255_122_26/0.35),rgb(255_189_133/0.12)_45%,transparent_68%)]"
    />
    <div className="relative mx-auto grid max-w-[92rem] gap-10 px-4 sm:px-8 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
      <div>
        <p className="eyebrow text-ember-700">FAQ</p>
        <h2 className="mt-5 title">
          <RisingText text="Questions, answered" />
        </h2>
        <p className="mt-6 max-w-sm text-lg leading-relaxed text-ink-600">
          The things people ask most before they make an account.
        </p>
      </div>
      <Reveal>
        <div className="rounded-[2rem] px-5 py-2 glass sm:px-8">
          {QUESTIONS.map(({ question, answer }) => (
            <details key={question} name="faq" className="group border-b border-ink-950/10 last:border-b-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 font-display text-xl font-medium tracking-tight sm:text-2xl [&::-webkit-details-marker]:hidden">
                {question}
                <Plus aria-hidden="true" className="h-5 w-5 shrink-0 transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="max-w-2xl pb-7 text-lg leading-relaxed text-ink-600">{answer}</p>
            </details>
          ))}
        </div>
      </Reveal>
    </div>
  </section>
);
