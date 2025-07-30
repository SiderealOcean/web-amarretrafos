'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import type { TransformerWithId } from '@/types/transformer';

// Tipo para las coordenadas
export interface Coordinates {
  lat: number;
  lng: number;
}

// Tipo para el estado del panel de detalles
interface DetailPanelState {
  isOpen: boolean;
  width: number;
  selectedClientId: string | null;
}

interface GeoportalState {
  selectedTransformer: TransformerWithId | null;
  setSelectedTransformer: (transformer: TransformerWithId | null) => void;
  cursorCoordinates: Coordinates | null;
  setCursorCoordinates: (coordinates: Coordinates | null) => void;
  mapScale: string;
  setMapScale: (scale: string) => void;
  // Nuevas propiedades para el panel de detalles
  detailPanel: DetailPanelState;
  openDetailPanel: (transformerId: string) => void;
  closeDetailPanel: () => void;
  resizeDetailPanel: (width: number) => void;
  selectClient: (clientId: string | null) => void;
}

const GeoportalContext = createContext<GeoportalState | undefined>(undefined);

export function GeoportalProvider({ children }: { children: ReactNode }) {
  const [selectedTransformer, setSelectedTransformer] =
    useState<TransformerWithId | null>(null);
  const [cursorCoordinates, setCursorCoordinates] = useState<Coordinates | null>(null);
  const [mapScale, setMapScale] = useState<string>("1:24.951");
  // Estado para el panel de detalles
  const [detailPanel, setDetailPanel] = useState<DetailPanelState>({
    isOpen: false,
    width: 25, // Ahora usaremos este valor como porcentaje
    selectedClientId: null
  });

  // Funciones para el panel de detalles
  const openDetailPanel = (transformerId: string) => {
    // Asumimos que setSelectedTransformer se encargará de cargar el transformador
    // basado en el ID, posiblemente a través de un servicio
    setDetailPanel({
      ...detailPanel,
      isOpen: true,
      selectedClientId: null
    });
  };

  const closeDetailPanel = () => {
    // Limpiar el transformador seleccionado para quitar los resaltados
    setSelectedTransformer(null);
    setDetailPanel({
      ...detailPanel,
      isOpen: false,
      selectedClientId: null
    });
  };

  const resizeDetailPanel = (width: number) => {
    // Limitamos el ancho entre 300px y 600px
    const newWidth = Math.max(300, Math.min(600, width));
    setDetailPanel({
      ...detailPanel,
      width: newWidth
    });
  };

  const selectClient = (clientId: string | null) => {
    setDetailPanel({
      ...detailPanel,
      selectedClientId: clientId
    });
  };

  const value = {
    selectedTransformer,
    setSelectedTransformer,
    cursorCoordinates,
    setCursorCoordinates,
    mapScale,
    setMapScale,
    // Nuevas propiedades y funciones para el panel de detalles
    detailPanel,
    openDetailPanel,
    closeDetailPanel,
    resizeDetailPanel,
    selectClient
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
