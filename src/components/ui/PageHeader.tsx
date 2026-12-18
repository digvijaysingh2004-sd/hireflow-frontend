import React from 'react';

interface PageHeaderProps {
  title: string;
  text?: string;
  /** Main action of the page. */
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, text, children }) => (
  <div className="flex flex-col gap-5 pb-2 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <h1 className="text-[clamp(2.1rem,4vw,3.25rem)] font-medium leading-[1.04] tracking-[-0.035em]">{title}</h1>
      {text && <p className="mt-2 max-w-2xl text-brand-500 sm:text-lg">{text}</p>}
    </div>
    {children && <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>}
  </div>
);
