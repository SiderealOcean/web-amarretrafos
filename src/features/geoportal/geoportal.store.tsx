'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import type { TransformerWithId } from '@/types/transformer';

interface GeoportalState {
  selectedTransformer: TransformerWithId | null;
  setSelectedTransformer: (transformer: TransformerWithId | null) => void;
}

const GeoportalContext = createContext<GeoportalState | undefined>(undefined);

export function GeoportalProvider({ children }: { children: ReactNode }) {
  const [selectedTransformer, setSelectedTransformer] =
    useState<TransformerWithId | null>(null);

  const value = {
    selectedTransformer,
    setSelectedTransformer,
  };

  return (
    <GeoportalContext.Provider value={value}>
      {children}
    </GeoportalContext.Provider>
  );
}

export function useGeoportal() {
  const context = useContext(GeoportalContext);
  if (context === undefined) {
    throw new Error('useGeoportal must be used within a GeoportalProvider');
  }
  return context;
}
