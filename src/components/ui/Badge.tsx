import React from 'react';
import { readable } from '../../lib/labels';

export type StatusVariant =
  | 'Draft'
  | 'Published'
  | 'Closed'
  | 'Submitted'
  | 'UnderReview'
  | 'Shortlisted'
  | 'InterviewScheduled'
  | 'Offered'
  | 'Hired'
  | 'Rejected'
  | 'Withdrawn'
  | 'success'
  | 'danger'
  | 'warning'
  | 'primary'
  | 'info'
  | 'default';

interface BadgeProps {
  status?: string;
  variant?: StatusVariant;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  status,
  variant,
  size = 'md',
  className = '',
  children,
}) => {
  const content = children || status || '';
  const resolvedVariant = (variant || status || 'default') as StatusVariant;

  const styleMap: Record<StatusVariant, string> = {
    Draft: 'bg-mist-100 text-brand-700',
    Published: 'bg-emerald-50 text-emerald-700',
    Closed: 'bg-red-50 text-red-700',
    Submitted: 'bg-mist-100 text-brand-700',
    UnderReview: 'bg-ember-200/60 text-ember-700',
    Shortlisted: 'bg-ember-200/60 text-ember-700',
    InterviewScheduled: 'bg-brand-950 text-white',
    Offered: 'bg-brand-950 text-white',
    Hired: 'bg-emerald-50 text-emerald-700',
    Rejected: 'bg-red-50 text-red-700',
    Withdrawn: 'bg-mist-100 text-brand-700',

    success: 'bg-emerald-50 text-emerald-700',
    danger: 'bg-red-50 text-red-700',
    warning: 'bg-ember-200/60 text-ember-700',
    primary: 'bg-brand-950 text-white',
    info: 'bg-mist-100 text-brand-700',
    default: 'bg-mist-100 text-brand-700',
  };

  const sizeMap = {
    sm: 'px-2.5 py-1 text-[13px]',
    md: 'px-3 py-1 text-sm',
    lg: 'px-3.5 py-1.5 text-base',
  };

  const style = styleMap[resolvedVariant] || styleMap.default;
  const sizeStyle = sizeMap[size] || sizeMap.md;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-medium ${style} ${sizeStyle} ${className}`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {typeof content === 'string' ? <span>{readable(content)}</span> : content}
    </span>
  );
};
