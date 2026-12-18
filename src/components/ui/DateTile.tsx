import React from 'react';

/** Day and month as a small calendar sheet. */
export const DateTile: React.FC<{ date: Date }> = ({ date }) => (
  <span className="grid h-14 w-14 shrink-0 content-center rounded-2xl bg-ember-500 text-center text-brand-950">
    <span className="font-display text-2xl font-medium leading-none">{date.getDate()}</span>
    <span className="mt-0.5 text-sm font-medium leading-none">{date.toLocaleDateString(undefined, { month: 'short' })}</span>
  </span>
);
