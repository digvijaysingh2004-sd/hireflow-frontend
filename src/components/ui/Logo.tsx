import React from 'react';

/** Steps that climb to a goal: the path from a new account to an offer. */
export const LogoMark: React.FC<{ className?: string }> = ({ className = 'h-8 w-8' }) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
    <rect width="32" height="32" rx="9" fill="#0b0e12" />
    <path d="M8 22.5h5v-5h5v-5h6" fill="none" stroke="#ff7a1a" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="24" cy="12.5" r="3" fill="#f8f9f9" />
  </svg>
);

/** `light` is the version for dark backgrounds. */
export const Logo: React.FC<{ light?: boolean }> = ({ light }) => (
  <span
    className={`flex items-center gap-2.5 font-display text-[1.4rem] font-semibold tracking-[-0.03em] ${light ? 'text-white' : 'text-ink-950'}`}
  >
    <LogoMark className={`h-8 w-8 rounded-[9px] ${light ? 'ring-1 ring-white/30' : 'dark:ring-1 dark:ring-white/25'}`} />
    HireFlow
  </span>
);
