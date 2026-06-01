'use client';

import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  fullWidth?: boolean;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  fullWidth = false,
  className = '',
  ...props
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-gradient-to-r from-accent-purple to-accent-blue text-white hover:shadow-[0_0_30px_rgba(139,92,246,0.4)] btn-shine active:scale-95',
    secondary: 'bg-surface text-text-primary border border-border-custom hover:bg-surface-light hover:border-accent-purple/50 active:scale-95',
    outline: 'bg-transparent text-accent-purple border border-accent-purple/50 hover:bg-accent-purple/10 hover:border-accent-purple active:scale-95',
    ghost: 'bg-transparent text-text-secondary hover:text-text-primary hover:bg-surface/50 active:scale-95',
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm gap-1.5',
    md: 'px-6 py-3 text-base gap-2',
    lg: 'px-8 py-4 text-lg gap-2.5',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
