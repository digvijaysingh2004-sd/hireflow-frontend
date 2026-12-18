import React, { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface AuthFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  icon?: React.ReactNode;
  /** Shown at the right of the label, e.g. a link. */
  hint?: React.ReactNode;
}

/** A labelled input for the account pages. Passwords get a button to show them. */
export const AuthField = React.forwardRef<HTMLInputElement, AuthFieldProps>(
  ({ label, error, icon, hint, type = 'text', className = '', ...props }, ref) => {
    const id = useId();
    const [visible, setVisible] = useState(false);
    const isPassword = type === 'password';

    return (
      <div className="min-w-0">
        <div className="mb-1.5 flex items-center justify-between px-1 text-[15px]">
          <label htmlFor={id} className="font-medium">
            {label}
          </label>
          {hint}
        </div>
        <div
          className={`flex h-14 items-center gap-3 rounded-2xl border bg-surface pl-4 transition-[border-color,box-shadow] duration-300 focus-within:border-ember-500 focus-within:ring-4 focus-within:ring-ember-500/20 ${error ? 'border-red-500' : 'border-mist-300 hover:border-ink-400'}`}
        >
          {icon && <span className="shrink-0 text-ink-500 [&_svg]:h-5 [&_svg]:w-5">{icon}</span>}
          <input
            ref={ref}
            id={id}
            type={isPassword && visible ? 'text' : type}
            aria-invalid={!!error}
            aria-describedby={error ? `${id}-error` : undefined}
            className={`h-full min-w-0 flex-1 rounded-2xl bg-transparent pr-4 text-base outline-hidden placeholder:text-ink-400 ${className}`}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
              className="-ml-3 grid h-full w-12 shrink-0 cursor-pointer place-items-center text-ink-500 hover:text-ink-950"
            >
              {visible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          )}
        </div>
        {error && (
          <p id={`${id}-error`} className="mt-1.5 px-1 text-sm font-medium text-red-700">
            {error}
          </p>
        )}
      </div>
    );
  }
);
AuthField.displayName = 'AuthField';
