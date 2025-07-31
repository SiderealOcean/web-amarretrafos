'use client';

import { MapContainer, TileLayer, Marker, Popup, useMapEvents, LayersControl, LayerGroup } from 'react-leaflet';
import type { TransformerWithId, Cliente } from '@/types/transformer';
import { 
  greenIcon, redIcon, grayIcon, orangeIcon, purpleIcon,
  greenTransformerIcon, redTransformerIcon, grayTransformerIcon 
} from './MarkerIcon';
import { useEffect, useState, useRef } from 'react';
import { useGeoportal, Coordinates } from '@/features/geoportal/geoportal.store';
import L from 'leaflet';
import { TransformerSearch } from '../Search/TransformerSearch';
import DetailPanel from '../DetailPanel';

interface MapBaseProps {
  transformers: TransformerWithId[];
}

// Crear iconos resaltados para clientes (con borde amarillo)
const createHighlightedClientIcon = (regularIcon: L.DivIcon): L.DivIcon => {
  // Clonar el icono original
  const iconHtml = regularIcon.options.html;
  if (!iconHtml) return regularIcon;

  // Asegurarse de que estamos trabajando con un string
  if (typeof iconHtml !== 'string') return regularIcon;

  // Añadir un borde amarillo al SVG
  const highlightedHtml = iconHtml.replace(
    '<svg',
    '<svg filter="drop-shadow(0 0 4px #FFD700)"'
  );

  return L.divIcon({
    ...regularIcon.options,
    html: highlightedHtml,
    className: regularIcon.options.className + ' highlighted-marker',
  });
};

// Precalcular los íconos resaltados
const highlightedGreenIcon = createHighlightedClientIcon(greenIcon);
const highlightedRedIcon = createHighlightedClientIcon(redIcon);
const highlightedOrangeIcon = createHighlightedClientIcon(orangeIcon);
const highlightedPurpleIcon = createHighlightedClientIcon(purpleIcon);
const highlightedGrayIcon = createHighlightedClientIcon(grayIcon);

// Crear iconos resaltados para transformadores (con borde amarillo)
const createHighlightedTransformerIcon = (regularIcon: L.DivIcon): L.DivIcon => {
  // Clonar el icono original
  const iconHtml = regularIcon.options.html;
  if (!iconHtml) return regularIcon;

  // Asegurarse de que estamos trabajando con un string
  if (typeof iconHtml !== 'string') return regularIcon;

  // Añadir un borde amarillo al SVG
  const highlightedHtml = iconHtml.replace(
    '<svg',
    '<svg filter="drop-shadow(0 0 5px #FFD700)"'
  );

  return L.divIcon({
    ...regularIcon.options,
    html: highlightedHtml,
    className: regularIcon.options.className + ' highlighted-transformer',
  });
};

// Precalcular los íconos de transformadores resaltados
const highlightedGreenTransformerIcon = createHighlightedTransformerIcon(greenTransformerIcon);
const highlightedRedTransformerIcon = createHighlightedTransformerIcon(redTransformerIcon);
const highlightedGrayTransformerIcon = createHighlightedTransformerIcon(grayTransformerIcon);

const getIconForTransformer = (transformer: TransformerWithId, isHighlighted: boolean = false, isSelected: boolean = false): L.DivIcon => {
  if (!transformer.estado) return isHighlighted || isSelected ? highlightedGrayTransformerIcon : grayTransformerIcon;

  switch (transformer.estado.valor) {
    case 'Identificado':
      return isHighlighted || isSelected ? highlightedGreenTransformerIcon : greenTransformerIcon;
    case 'No identificado':
      return isHighlighted || isSelected ? highlightedRedTransformerIcon : redTransformerIcon;
    default:
      return isHighlighted || isSelected ? highlightedGrayTransformerIcon : grayTransformerIcon;
  }
};

const getIconForCliente = (cliente: Cliente, highlighted: boolean): L.DivIcon => {
  if (!cliente.estado) return highlighted ? highlightedGrayIcon : grayIcon;

  switch (cliente.estado.valor) {
    case 'Identificado':
      return highlighted ? highlightedGreenIcon : greenIcon;
    case 'No identificado':
      return highlighted ? highlightedRedIcon : redIcon;
    case 'Otro transformador':
      return highlighted ? highlightedOrangeIcon : orangeIcon;
    default:
      return highlighted ? highlightedGrayIcon : grayIcon;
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
  // Log detallado para verificar que los datos están llegando correctamente
  useEffect(() => {
    console.log('Transformers recibidos (cantidad):', transformers?.length || 0);
    if (transformers && transformers.length > 0) {
      console.log('Ejemplo de primer transformador:', JSON.stringify(transformers[0], null, 2));
      console.log('Coordenadas del primer transformador:', 
        transformers[0].coordenadas_transformador ? 
        `lat: ${transformers[0].coordenadas_transformador.lat}, lon: ${transformers[0].coordenadas_transformador.lon}` : 
        'No tiene coordenadas');
      
      // Verificar si hay clientes
      const primerTransformador = transformers[0];
      if (primerTransformador.clientes && primerTransformador.clientes.length > 0) {
        console.log('Cantidad de clientes del primer transformador:', primerTransformador.clientes.length);
        console.log('Ejemplo de primer cliente:', JSON.stringify(primerTransformador.clientes[0], null, 2));
      } else {
        console.log('El primer transformador no tiene clientes');
      }
    } else {
      console.log('No se recibieron transformadores');
    }
  }, [transformers]);

  // Verificar si hay transformadores con coordenadas válidas
  const validTransformers = transformers?.filter(t => 
    t.coordenadas_transformador && 
    typeof t.coordenadas_transformador.lat === 'number' && 
    typeof t.coordenadas_transformador.lon === 'number'
  ) || [];
  
  console.log('Transformadores con coordenadas válidas:', validTransformers.length);

  // Estado para saber si el mouse está sobre un transformador
  const [highlightedTransformerId, setHighlightedTransformerId] = useState<string | null>(null);

  // Referencia al mapa para controlar la navegación desde el buscador
  const mapRef = useRef<L.Map | null>(null);
  
  // Obtener funciones del store para el panel de detalles
  const { setSelectedTransformer, openDetailPanel, selectedTransformer } = useGeoportal();
  
  // Función para manejar el clic en un transformador
  const handleTransformerClick = (transformer: TransformerWithId) => {
    setSelectedTransformer(transformer);
    openDetailPanel(transformer.id_transformador);
  };
  
  return (
    <div className="relative w-full h-full">
      {/* Mapa en posición absoluta */}
      <div className="absolute inset-0 z-0">
        <MapContainer
          center={[14.634915, -87.719727]} // Coordenadas de Honduras (centradas en el país)
          zoom={7}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
          zoomControl={false} // Desactivamos el control de zoom por defecto
          ref={mapRef}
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
            
            {/* Capas superpuestas */}
            <LayersControl.Overlay checked name="Transformadores">
              <LayerGroup>
                {validTransformers.length > 0 ? (
                  validTransformers.map((transformer) => (
                    <Marker
                      key={transformer.id}
                      position={[
                        transformer.coordenadas_transformador.lat,
                        transformer.coordenadas_transformador.lon
                      ]}
                      icon={getIconForTransformer(
                        transformer, 
                        highlightedTransformerId === transformer.id, 
                        selectedTransformer?.id === transformer.id
                      )}
                      eventHandlers={{
                        mouseover: () => setHighlightedTransformerId(transformer.id),
                        mouseout: () => setHighlightedTransformerId(null),
                        click: () => handleTransformerClick(transformer)
                      }}
                    >
                      {/* Solo mostrar el popup cuando NO sea el transformador seleccionado */}
                      {(!selectedTransformer || selectedTransformer.id !== transformer.id) && (
                        <Popup>
                          <div className="text-xs">
                            <h3 className="font-bold mb-1">Transformador</h3>
                            <p><b>ID:</b> {transformer.id_transformador}</p>
                            <p><b>Capacidad:</b> {transformer.capacidad}</p>
                            <p><b>Estado:</b> {transformer.estado?.valor || 'Sin estado'}</p>
                            <p><b>Clientes asociados:</b> {transformer.clientes_asociados || 0}</p>
                          </div>
                        </Popup>
                      )}
                    </Marker>
                  ))
                ) : null}
              </LayerGroup>
            </LayersControl.Overlay>
            
            <LayersControl.Overlay checked name="Clientes">
              <LayerGroup>
                {validTransformers.length > 0 ? (
                  validTransformers.flatMap((transformer) => 
                    transformer.clientes
                      ? transformer.clientes
                        .filter(cliente => 
                          cliente.coordenadas_cliente && 
                          typeof cliente.coordenadas_cliente.lat === 'number' && 
                          typeof cliente.coordenadas_cliente.lon === 'number'
                        )
                        .map((cliente, idx) => (
                          <Marker
                            key={`${transformer.id}-cliente-${idx}`}
                            position={[
                              cliente.coordenadas_cliente.lat,
                              cliente.coordenadas_cliente.lon,
                            ]}
                            icon={getIconForCliente(cliente, highlightedTransformerId === transformer.id)}
                          >
                            <Popup>
                              <div className="text-xs">
                                <h3 className="font-bold mb-1">Cliente</h3>
                                <p><b>Nombre:</b> {cliente.nombre}</p>
                                <p><b>Dirección:</b> {cliente.direccion}</p>
                                <p><b>Medidor:</b> {cliente.medidor}</p>
                                <p><b>Estado:</b> {cliente.estado?.valor || 'Sin estado'}</p>
                                <p className="mt-1"><b>Transformador:</b> {transformer.id_transformador}</p>
                              </div>
                            </Popup>
                          </Marker>
                        ))
                      : []
                  )
                ) : null}
              </LayerGroup>
            </LayersControl.Overlay>
            
            <LayersControl.Overlay checked name="Clientes Nuevos">
              <LayerGroup>
                {validTransformers.length > 0 ? (
                  validTransformers.flatMap((transformer) => 
                    transformer.clientes_nuevos
                      ? transformer.clientes_nuevos
                        .filter(cliente => 
                          cliente.coordenadas_cliente && 
                          typeof cliente.coordenadas_cliente.lat === 'number' && 
                          typeof cliente.coordenadas_cliente.lon === 'number' &&
                          cliente.estado?.valor !== "eliminado"
                        )
                        .map((cliente, idx) => (
                          <Marker
                            key={`${transformer.id}-cliente-nuevo-${idx}`}
                            position={[
                              cliente.coordenadas_cliente.lat,
                              cliente.coordenadas_cliente.lon,
                            ]}
                            icon={highlightedTransformerId === transformer.id ? highlightedPurpleIcon : purpleIcon}
                          >
                            <Popup>
                              <div className="text-xs">
                                <h3 className="font-bold mb-1">Cliente Nuevo</h3>
                                <p><b>Nombre:</b> {cliente.nombre}</p>
                                <p><b>Dirección:</b> {cliente.direccion}</p>
                                <p><b>Medidor:</b> {cliente.medidor}</p>
                                <p><b>Estado:</b> {cliente.estado?.valor || 'Identificado'}</p>
                                <p className="mt-1"><b>Transformador:</b> {transformer.id_transformador}</p>
                              </div>
                            </Popup>
                          </Marker>
                        ))
                      : []
                  )
                ) : null}
              </LayerGroup>
            </LayersControl.Overlay>
          </LayersControl>

          {/* Componente que captura eventos del mapa */}
          <MapEvents />
          
          {/* Mensaje de depuración en el mapa */}
          <div className="leaflet-bottom leaflet-left">
            <div className="leaflet-control leaflet-bar bg-white p-2 m-2 text-xs">
              Total transformadores: {transformers?.length || 0}<br />
              Con coordenadas válidas: {validTransformers.length}
            </div>
          </div>
        </MapContainer>
      </div>
      
      {/* Capa de controles por encima del mapa con z-index superior */}
      <div className="absolute inset-0 z-[1000] pointer-events-none">
        {/* Controles que necesitan recibir eventos de puntero */}
        <div className="pointer-events-auto">
          {/* Buscador en posición fija */}
          <div className="absolute top-3 left-3">
            <TransformerSearch mapRef={mapRef} />
          </div>
          
          {/* Control de zoom personalizado debajo del buscador */}
          <div className="absolute top-20 left-[25px] bg-white rounded-md shadow-md">
            <button 
              onClick={() => mapRef.current?.zoomIn()} 
              className="flex items-center justify-center w-8 h-8 hover:bg-gray-100 border-b border-gray-200"
              aria-label="Acercar"
            >
              <span className="text-xl font-bold">+</span>
            </button>
            <button 
              onClick={() => mapRef.current?.zoomOut()} 
              className="flex items-center justify-center w-8 h-8 hover:bg-gray-100"
              aria-label="Alejar"
            >
              <span className="text-xl font-bold">−</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* Panel de detalles */}
      <DetailPanel />
    </div>
  );
}
