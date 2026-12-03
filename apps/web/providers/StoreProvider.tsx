'use client';

import React, { useEffect, type PropsWithChildren } from 'react';
import { useAppStore } from '../store';

export function StoreProvider({ children }: PropsWithChildren) {
  const { seedIfEmpty, isHydrated } = useAppStore();

  useEffect(() => {
    if (isHydrated) {
      seedIfEmpty();
    }
  }, [isHydrated, seedIfEmpty]);

  return <>{children}</>;
}
