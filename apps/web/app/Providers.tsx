'use client';

import React from 'react';
import { StoreProvider } from '../providers/StoreProvider';
import { ThemeProvider } from '../providers/ThemeProvider';

export function Providers({ children }: { children: React.ReactElement | React.ReactElement[] | null }) {
  return (
    <StoreProvider>
      <ThemeProvider>
        {children}
      </ThemeProvider>
    </StoreProvider>
  );
}
