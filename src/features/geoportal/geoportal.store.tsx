'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import type { TransformerWithId } from '@/types/transformer';

// Tipo para las coordenadas
export interface Coordinates {
  lat: number;
  lng: number;
}

interface GeoportalState {
  selectedTransformer: TransformerWithId | null;
  setSelectedTransformer: (transformer: TransformerWithId | null) => void;
  cursorCoordinates: Coordinates | null;
  setCursorCoordinates: (coordinates: Coordinates | null) => void;
  mapScale: string;
  setMapScale: (scale: string) => void;
}

const GeoportalContext = createContext<GeoportalState | undefined>(undefined);

export function GeoportalProvider({ children }: { children: ReactNode }) {
  const [selectedTransformer, setSelectedTransformer] =
    useState<TransformerWithId | null>(null);
  const [cursorCoordinates, setCursorCoordinates] = useState<Coordinates | null>(null);
  const [mapScale, setMapScale] = useState<string>("1:24.951");

  const value = {
    selectedTransformer,
    setSelectedTransformer,
    cursorCoordinates,
    setCursorCoordinates,
    mapScale,
    setMapScale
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
