'use client';

import React from 'react';
import { formatDateSeparator } from '@sms-app/core';

interface DateSeparatorProps {
  isoDate: string;
}

export function DateSeparator({ isoDate }: DateSeparatorProps) {
  return (
    <div className="flex items-center justify-center my-3 px-4">
      <span className="text-[11px] text-gray-400 dark:text-gray-500 bg-[#f5f5f5] dark:bg-[#121212] px-3 py-0.5 rounded-full">
        {formatDateSeparator(isoDate)}
      </span>
    </div>
  );
}
