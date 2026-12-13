'use client';

import React, { useState, useEffect } from 'react';
import { cn } from './cn';

const CORRECT_PIN = '0723';
const STORAGE_KEY = 'sms_app_unlocked';

interface PinLockProps {
  children: React.ReactNode;
}

export function PinLock({ children }: PinLockProps) {
  const [unlocked, setUnlocked] = useState<boolean | null>(null); // null = loading
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  // Check if already unlocked on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      setUnlocked(stored === 'true');
    }
  }, []);

  const handleDigit = (d: string) => {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    setError(false);

    if (next.length === 4) {
      if (next === CORRECT_PIN) {
        localStorage.setItem(STORAGE_KEY, 'true');
        setTimeout(() => setUnlocked(true), 200);
      } else {
        setError(true);
        setShake(true);
        setTimeout(() => { setPin(''); setShake(false); }, 700);
      }
    }
  };

  const handleDelete = () => {
    setPin(p => p.slice(0, -1));
    setError(false);
  };

  // Still loading from localStorage
  if (unlocked === null) return null;

  // Already unlocked — show the app
  if (unlocked) return <>{children}</>;

  const DIGITS = [
    ['1','2','3'],
    ['4','5','6'],
    ['7','8','9'],
    ['','0','⌫'],
  ];

  return (
    <div className="fixed inset-0 z-[999] flex flex-col items-center justify-center bg-white dark:bg-[#121212]">
      {/* Logo */}
      <div className="mb-8 flex flex-col items-center gap-3">
        <div className="w-16 h-16 rounded-2xl bg-[#16a34a] flex items-center justify-center shadow-lg">
          <svg viewBox="0 0 48 48" width="36" height="36" fill="none">
            <path d="M8 12C8 9.8 9.8 8 12 8H36C38.2 8 40 9.8 40 12V30C40 32.2 38.2 34 36 34H16L8 42V12Z" fill="white" opacity="0.95"/>
            <text x="24" y="27" textAnchor="middle" dominantBaseline="middle" fontSize="16" fontWeight="800" fill="#16a34a">M</text>
          </svg>
        </div>
        <p className="text-[15px] font-semibold text-gray-900 dark:text-gray-100">SMS Messages</p>
        <p className="text-sm text-gray-400 dark:text-gray-500">Enter your PIN to continue</p>
      </div>

      {/* PIN dots */}
      <div className={cn('flex gap-4 mb-10', shake && 'animate-bounce')}>
        {[0,1,2,3].map(i => (
          <div
            key={i}
            className={cn(
              'w-4 h-4 rounded-full border-2 transition-all duration-150',
              pin.length > i
                ? error
                  ? 'bg-red-500 border-red-500'
                  : 'bg-[#16a34a] border-[#16a34a]'
                : 'bg-transparent border-gray-300 dark:border-gray-600'
            )}
          />
        ))}
      </div>

      {/* Keypad */}
      <div className="flex flex-col gap-3">
        {DIGITS.map((row, ri) => (
          <div key={ri} className="flex gap-3">
            {row.map((d, di) => {
              if (d === '') return <div key={di} className="w-20 h-14" />;
              return (
                <button
                  key={di}
                  onClick={() => d === '⌫' ? handleDelete() : handleDigit(d)}
                  className={cn(
                    'w-20 h-14 rounded-2xl text-xl font-semibold transition-all duration-100 active:scale-95',
                    d === '⌫'
                      ? 'text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-[#2a2a2a] hover:bg-gray-200 dark:hover:bg-[#3a3a3a]'
                      : 'bg-gray-100 dark:bg-[#1e1e1e] text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-[#2a2a2a] border border-gray-200 dark:border-[#2a2a2a]'
                  )}
                >
                  {d}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {error && (
        <p className="mt-6 text-sm text-red-500 font-medium">Incorrect PIN. Try again.</p>
      )}
    </div>
  );
}
