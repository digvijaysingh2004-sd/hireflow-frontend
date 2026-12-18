import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  disabled,
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex shrink-0 items-center justify-center whitespace-nowrap font-medium rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer';

  const variantStyles = {
    primary: 'bg-action text-on-action hover:bg-ember-500 hover:text-brand-950',
    secondary: 'bg-mist-100 hover:bg-mist-200 text-ink-950',
    outline: 'border border-mist-300 bg-surface hover:bg-mist-100 text-ink-950',
    danger: 'bg-[#dc2626] hover:bg-[#b91c1c] text-white',
    ghost: 'hover:bg-mist-100 text-ink-700',
  };

  const sizeStyles = {
    sm: 'min-h-10 px-4 text-[15px] gap-1.5',
    md: 'min-h-12 px-6 text-base gap-2',
    lg: 'min-h-14 px-7 text-lg gap-2.5',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      {children != null && <span>{children}</span>}
      {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </button>
  );
};
