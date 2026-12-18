import React from 'react';

/** Round initials of a person. */
export const Avatar: React.FC<{ name: string; className?: string }> = ({ name, className = 'bg-action text-on-action' }) => (
  <span
    aria-hidden="true"
    className={`grid h-11 w-11 shrink-0 place-items-center rounded-full font-display font-medium uppercase ${className}`}
  >
    {name
      .split(/[\s@.]+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')}
  </span>
);
