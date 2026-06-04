'use client';

import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'purple' | 'blue' | 'pink' | 'cyan' | 'green' | 'orange';
  size?: 'sm' | 'md';
}

const variantStyles = {
  default: 'bg-surface text-text-secondary border-border-custom',
  purple: 'bg-accent-purple/15 text-accent-purple border-accent-purple/30',
  blue: 'bg-accent-blue/15 text-accent-blue border-accent-blue/30',
  pink: 'bg-accent-pink/15 text-accent-pink border-accent-pink/30',
  cyan: 'bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30',
  green: 'bg-accent-green/15 text-accent-green border-accent-green/30',
  orange: 'bg-accent-orange/15 text-accent-orange border-accent-orange/30',
};

const genreColorMap: Record<string, BadgeProps['variant']> = {
  '액션': 'purple',
  '판타지': 'blue',
  '무협': 'orange',
  '로맨스': 'pink',
  '일상': 'green',
  '드라마': 'cyan',
  '스릴러': 'purple',
  '공포': 'orange',
  '코미디': 'green',
  'SF': 'blue',
  '스포츠': 'cyan',
  '학원': 'pink',
  '아포칼립스': 'orange',
};

export function getGenreVariant(genre: string): BadgeProps['variant'] {
  return genreColorMap[genre] || 'default';
}

export default function Badge({ children, variant = 'default', size = 'sm' }: BadgeProps) {
  const sizeStyles = size === 'sm' ? 'px-3 py-1 text-xs' : 'px-4 py-1.5 text-sm';
  return (
    <span className={`inline-flex items-center rounded-full border font-medium ${variantStyles[variant]} ${sizeStyles}`}>
      {children}
    </span>
  );
}
