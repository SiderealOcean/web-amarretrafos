'use client';

import { MapContainer, TileLayer, Marker, Popup, useMapEvents, LayersControl } from 'react-leaflet';
import type { TransformerWithId } from '@/types/transformer';
import { greenIcon, redIcon, grayIcon } from './MarkerIcon';
import { useEffect } from 'react';
import { useGeoportal, Coordinates } from '@/features/geoportal/geoportal.store';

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

// Componente interno que captura eventos del mapa
function MapEvents() {
  const { setCursorCoordinates, setMapScale } = useGeoportal();
  
  const map = useMapEvents({
    mousemove: (e) => {
      // Actualizamos las coordenadas cuando el cursor se mueve
      setCursorCoordinates({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
    zoomend: () => {
      // Actualizamos la escala cuando el zoom cambia
      const currentZoom = map.getZoom();
      const scale = Math.round(591657550.5 / Math.pow(2, currentZoom));
      setMapScale(`1:${scale}`);
    }
  });
  
  return null;
}

export function MapBase({ transformers }: MapBaseProps) {
  // Log para verificar que los datos están llegando correctamente
  useEffect(() => {
    console.log('Transformers recibidos:', transformers);
  }, [transformers]);

  return (
    <div className="w-full h-full" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      <MapContainer
        center={[14.634915, -87.719727]} // Coordenadas de Honduras (centradas en el país)
        zoom={7}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
      >
        {/* Control de capas para seleccionar diferentes fondos de mapa */}
        <LayersControl position="topright">
          {/* Capa base OpenStreetMap */}
          <LayersControl.BaseLayer checked name="OpenStreetMap">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>
          
          {/* Capa base Satelital (ESRI) */}
          <LayersControl.BaseLayer name="Satelital">
            <TileLayer
              attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </LayersControl.BaseLayer>
          
          {/* Capa base Híbrida (Google) */}
          <LayersControl.BaseLayer name="Híbrido">
            <TileLayer
              attribution='&copy; Google Maps'
              url="https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}"
            />
          </LayersControl.BaseLayer>
          
          {/* Capa alternativa Topográfica */}
          <LayersControl.BaseLayer name="Topográfico">
            <TileLayer
              attribution='Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)'
              url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>
        </LayersControl>

        {/* Componente que captura eventos del mapa */}
        <MapEvents />

        {transformers && transformers.length > 0 ? (
          transformers.map((transformer) => (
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
          ))
        ) : (
          <div className="leaflet-control leaflet-bar p-2 bg-white">
            No hay transformadores para mostrar
          </div>
        )}
      </MapContainer>
    </div>
  );
}
