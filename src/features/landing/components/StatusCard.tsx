import React, { useRef } from 'react';
import { Check } from 'lucide-react';
import { motion } from 'motion/react';
import { useCycle } from '../useCycle';

const STAGES = ['Submitted', 'Under review', 'Shortlisted', 'Interview scheduled', 'Hired'];

/** An example application that moves through the real stages of HireFlow. */
export const StatusCard: React.FC<{ className?: string }> = ({ className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const step = useCycle(ref, STAGES.length, 1800, 3);

  return (
    <div ref={ref} aria-hidden="true" className={`w-64 rounded-3xl p-5 ${className}`}>
      <p className="font-display text-lg font-semibold">Backend Engineer</p>
      <p className="text-sm opacity-70">Example application</p>
      <ol className="mt-4 space-y-2.5">
        {STAGES.map((stage, i) => (
          <li key={stage} className="flex items-center gap-3 text-[15px]">
            <motion.span
              className="grid h-5 w-5 shrink-0 place-items-center rounded-full"
              animate={{ backgroundColor: i <= step ? '#ff7a1a' : 'rgb(128 140 150 / 0.35)', scale: i === step ? 1.25 : 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            >
              {i <= step && <Check className="h-3 w-3 text-brand-950" strokeWidth={3.5} />}
            </motion.span>
            <span className={`transition-opacity ${i <= step ? 'font-semibold' : 'opacity-65'}`}>{stage}</span>
          </li>
        ))}
      </ol>
    </div>
  );
};
