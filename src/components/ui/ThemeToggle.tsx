import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { toggleTheme, useIsDark } from '../../lib/theme';

/** Round button that swaps sun and moon and switches the theme. */
export const ThemeToggle: React.FC<{ className?: string }> = ({ className = 'bg-surface/70 hover:bg-surface' }) => {
  const dark = useIsDark();
  const Icon = dark ? Sun : Moon;

  return (
    <button
      type="button"
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        toggleTheme(box.left + box.width / 2, box.top + box.height / 2);
      }}
      className={`grid h-11 w-11 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full transition-colors ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? 'sun' : 'moon'}
          initial={{ y: 26, rotate: -70, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -26, rotate: 70, opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <Icon className="h-5 w-5" />
        </motion.span>
      </AnimatePresence>
    </button>
  );
};
