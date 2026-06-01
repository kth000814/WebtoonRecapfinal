'use client';

import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glass?: boolean;
  hover?: boolean;
  onClick?: () => void;
}

export default function Card({ children, className = '', glass = false, hover = false, onClick }: CardProps) {
  return (
    <div
      className={`rounded-2xl ${glass ? 'glass' : 'bg-bg-card border border-border-custom'} ${hover ? 'hover:bg-bg-card-hover hover:border-accent-purple/30 cursor-pointer transition-all duration-300' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
