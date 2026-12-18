import React, { forwardRef } from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-brand-700">
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
              {leftIcon}
            </div>
          )}
          <input
            id={inputId}
            ref={ref}
            className={`block h-12 w-full rounded-2xl border bg-white text-base ${
              leftIcon ? 'pl-11' : 'pl-4'
            } pr-4 ${
              error
                ? 'border-red-300 text-red-900 focus:ring-red-500 focus:border-red-500'
                : 'border-mist-300 focus:ring-ember-500 focus:border-ember-500'
            } placeholder-brand-500 focus:outline-hidden focus:ring-1 disabled:bg-mist-100 disabled:text-brand-500 ${className}`}
            {...props}
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {!error && helperText && <p className="text-sm text-brand-500">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
