'use client';

import React from 'react';
import { cn } from './cn';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  prefix?: string;
}

export function Input({ label, error, prefix, className, id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm font-medium select-none">
            {prefix}
          </span>
        )}
        <input
          id={inputId}
          className={cn(
            'w-full rounded-xl border bg-white dark:bg-dark-surface dark:text-gray-100 text-gray-900 text-sm placeholder-gray-400 dark:placeholder-gray-500 transition-colors duration-150',
            'focus:outline-none focus:ring-2 focus:ring-wallet-500 focus:border-transparent',
            error
              ? 'border-red-400 dark:border-red-500'
              : 'border-gray-200 dark:border-dark-border hover:border-gray-300 dark:hover:border-gray-600',
            prefix ? 'pl-9 pr-4 py-3' : 'px-4 py-3',
            className
          )}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-red-500 mt-0.5">{error}</p>}
    </div>
  );
}
