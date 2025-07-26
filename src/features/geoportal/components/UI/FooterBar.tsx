'use client';

import React from 'react';
import { useGeoportal } from '@/features/geoportal/geoportal.store';

export function FooterBar() {
  const { cursorCoordinates, mapScale } = useGeoportal();
  
  // Formateamos las coordenadas en formato decimal
  const lat = cursorCoordinates ? cursorCoordinates.lat.toFixed(6) : "--";
  const lon = cursorCoordinates ? cursorCoordinates.lng.toFixed(6) : "--";
    
  return (
    <footer className="bg-[#5FD0DF] text-white text-xs p-1 flex justify-between items-center">
      <div className="flex space-x-4">
        <span>Escala actual: {mapScale}</span>
      </div>
      <div className="flex space-x-4">
        <span>Proyección: EPSG:4326, WGS 84</span>
        <span>Coords: lon: {lon}, lat: {lat}</span>
      </div>
    </footer>
  );
}
