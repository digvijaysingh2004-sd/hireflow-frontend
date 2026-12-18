import React from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Info, Loader2 } from 'lucide-react';

export const AuthHeading: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-7">
    <h1 className="text-[2.6rem] font-medium leading-none tracking-[-0.04em] sm:text-5xl">{title}</h1>
    <p className="mt-3 text-lg leading-snug text-brand-600">{children}</p>
  </div>
);

const NOTICE = {
  error: { icon: AlertCircle, style: 'bg-red-50 text-red-800', role: 'alert' },
  success: { icon: CheckCircle2, style: 'bg-emerald-50 text-emerald-900', role: 'status' },
  info: { icon: Info, style: 'bg-ember-200/60 text-brand-950', role: 'status' },
} as const;

export const AuthNotice: React.FC<{ kind: keyof typeof NOTICE; children: React.ReactNode }> = ({ kind, children }) => {
  const { icon: Icon, style, role } = NOTICE[kind];
  return (
    <div role={role} className={`mb-5 flex items-start gap-3 rounded-2xl p-4 text-[15px] leading-snug ${style}`}>
      <Icon className="mt-px h-5 w-5 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
};

export const AuthSubmit: React.FC<{ loading: boolean; disabled?: boolean; loadingText: string; children: React.ReactNode }> = ({
  loading,
  disabled,
  loadingText,
  children,
}) => (
  <button
    type="submit"
    disabled={loading || disabled}
    className="group btn min-h-14 w-full justify-between bg-brand-950 pl-7 pr-2 text-lg text-white disabled:opacity-60"
  >
    {loading ? loadingText : children}
    <span className="grid h-10 w-10 place-items-center rounded-full bg-ember-500 text-brand-950 transition-transform duration-300 group-hover:translate-x-0.5">
      {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5" />}
    </span>
  </button>
);

export const authLink = 'font-semibold underline decoration-ember-500 decoration-2 underline-offset-4 hover:text-ember-700';
