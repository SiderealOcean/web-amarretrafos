'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import type { TransformerWithId } from '@/types/transformer';
import { greenIcon, redIcon, grayIcon } from './MarkerIcon';

interface MapBaseProps {
  transformers: TransformerWithId[];
}

const getIconForTransformer = (transformer: TransformerWithId) => {
  if (!transformer.estado) return grayIcon;

  switch (transformer.estado.valor) {
    case 'Identificado':
      return greenIcon;
    case 'No identificado':
      return redIcon;
    default:
      return grayIcon;
  }
};

export function MapBase({ transformers }: MapBaseProps) {
  return (
    <MapContainer
      center={[-12.046374, -77.042793]} // Coordenadas de Lima, Perú
      zoom={13}
      scrollWheelZoom={true}
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {transformers.map((transformer) => (
        <Marker
          key={transformer.id}
          position={[
            transformer.coordenadas_transformador.lat,
            transformer.coordenadas_transformador.lon,
          ]}
          icon={getIconForTransformer(transformer)}
        >
          <Popup>
            <b>ID:</b> {transformer.id_transformador} <br />
            <b>Capacidad:</b> {transformer.capacidad} <br />
            <b>Estado:</b> {transformer.estado?.valor || 'Sin estado'}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
