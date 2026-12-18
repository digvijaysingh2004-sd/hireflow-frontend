import React from 'react';

/** `light` is the version for dark backgrounds. */
export const Logo: React.FC<{ light?: boolean }> = ({ light }) => (
  <span className={`flex items-center gap-2.5 font-display text-[1.4rem] font-semibold tracking-tight ${light ? 'text-white' : 'text-ink-950'}`}>
    <img src="/favicon.svg" alt="" className={`h-8 w-8 rounded-[10px] ${light ? 'ring-1 ring-white/30' : 'dark:ring-1 dark:ring-white/25'}`} />
    HireFlow
  </span>
);
