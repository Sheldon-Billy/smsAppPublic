'use client';

import React from 'react';
import { cn } from './cn';

interface AvatarProps {
  initials: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Avatar({ initials, color, size = 'md', className }: AvatarProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-full font-semibold text-white select-none flex-shrink-0',
        size === 'sm' && 'w-9 h-9 text-xs',
        size === 'md' && 'w-11 h-11 text-sm',
        size === 'lg' && 'w-14 h-14 text-base',
        className
      )}
      style={{ backgroundColor: color }}
      aria-hidden
    >
      {initials.slice(0, 2).toUpperCase()}
    </div>
  );
}
