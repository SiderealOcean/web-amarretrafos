'use client';

import { useRef, useState } from 'react';
import { useGeoportal } from '@/features/geoportal/geoportal.store';
import styles from './DetailPanel.module.css';
import ClientAccordionItem from './ClientAccordionItem';
import ImageWithFallback from './ImageWithFallback';

export default function DetailPanel() {
  const { 
    detailPanel, 
    selectedTransformer,
    closeDetailPanel
  } = useGeoportal();
  
  const panelRef = useRef<HTMLDivElement>(null);
  const [openClientId, setOpenClientId] = useState<string | null>(null);
  const [openNewClientId, setOpenNewClientId] = useState<string | null>(null);

  const handleClientClick = (clientId: string) => {
    setOpenClientId(prevId => (prevId === clientId ? null : clientId));
  };

  const handleNewClientClick = (newClientId: string) => {
    setOpenNewClientId(prevId => (prevId === newClientId ? null : newClientId));
  };
  
  // Si el panel no está abierto o no hay transformador seleccionado, no renderizar
  if (!detailPanel.isOpen || !selectedTransformer) return null;
  
  return (
    <div 
      ref={panelRef}
      className={styles.detailPanel}
    >
      <div className={styles.panelHeader}>
        <h2 className={styles.title}>
          Transformador: {selectedTransformer.id_transformador}
        </h2>
        <button 
          className={styles.closeButton}
          onClick={closeDetailPanel}
          aria-label="Cerrar panel"
        >
          ×
        </button>
      </div>
      
      <div className={styles.panelContent}>
        {/* Aquí irán los componentes de información */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Información del Transformador</h3>
          
          {/* Sección IP */}
          <div className={styles.infoIP}>
            <h4 className={styles.infoTitle}>Información Precargada (IP)</h4>
            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <span className={styles.label}>ID:</span>
                <span>{selectedTransformer.id_transformador}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.label}>Capacidad:</span>
                <span>{selectedTransformer.capacidad}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.label}>Macromedidor:</span>
                <span>{selectedTransformer.macromedidor}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.label}>Clientes Asociados:</span>
                <span>{selectedTransformer.clientes_asociados}</span>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.label}>Coordenadas:</span>
                <span>
                  {selectedTransformer.coordenadas_transformador?.lat?.toFixed(6) || 'N/A'}, 
                  {selectedTransformer.coordenadas_transformador?.lon?.toFixed(6) || 'N/A'}
                </span>
              </div>
            </div>
          </div>
          
          {/* Sección IC */}
          {selectedTransformer.estado && (
            <div className={styles.infoIC}>
              <h4 className={styles.infoTitle}>Información de Campo (IC)</h4>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <span className={styles.label}>Estado:</span>
                  {selectedTransformer.estado.valor ? (
                    <span className={`${styles.statusBadge} ${styles.statusIdentificado}`}>
                      {selectedTransformer.estado.valor}
                    </span>
                  ) : (
                    <span className={`${styles.statusBadge} ${styles.statusSinEstado}`}>
                      Sin estado
                    </span>
                  )}
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.label}>Fecha:</span>
                  <span>{new Date(selectedTransformer.estado.fecha).toLocaleDateString()}</span>
                </div>
                {selectedTransformer.estado.coordenadas && (
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Ubicación:</span>
                    <span>
                      {selectedTransformer.estado.coordenadas.lat?.toFixed(6) || 'N/A'}, 
                      {selectedTransformer.estado.coordenadas.lon?.toFixed(6) || 'N/A'}
                    </span>
                  </div>
                )}
              </div>
              
              {/* Fotos del transformador */}
              {selectedTransformer.fotos_transformador && (
                <div className={styles.photosSection}>
                  <h4 className={styles.photosTitle}>Fotos</h4>
                  <div className={styles.photosGrid}>
                    {selectedTransformer.fotos_transformador.foto_transformador && (
                      <div className={styles.photoItem}>
                        <ImageWithFallback 
                          src={selectedTransformer.fotos_transformador.foto_transformador} 
                          alt="Transformador" 
                          className={styles.thumbnail}
                        />
                        <span className={styles.photoLabel}>Transformador</span>
                      </div>
                    )}
                    {selectedTransformer.fotos_transformador.foto_medidor && (
                      <div className={styles.photoItem}>
                        <ImageWithFallback 
                          src={selectedTransformer.fotos_transformador.foto_medidor} 
                          alt="Medidor" 
                          className={styles.thumbnail}
                        />
                        <span className={styles.photoLabel}>Medidor</span>
                      </div>
                    )}
                    {selectedTransformer.fotos_transformador.foto_pintado_apoyo && (
                      <div className={styles.photoItem}>
                        <ImageWithFallback 
                          src={selectedTransformer.fotos_transformador.foto_pintado_apoyo} 
                          alt="Pintado de Apoyo" 
                          className={styles.thumbnail}
                        />
                        <span className={styles.photoLabel}>Pintado de Apoyo</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            Clientes ({selectedTransformer.clientes?.length || 0})
          </h3>
          <div className={styles.accordionContainer}>
            {selectedTransformer.clientes?.map((client, index) => (
              <ClientAccordionItem
                key={`${client.medidor}-${index}`}
                client={client}
                isOpen={openClientId === client.medidor}
                onClick={() => handleClientClick(client.medidor)}
              />
            ))}
          </div>
        </div>

        {/* Sección de clientes nuevos */}
        {selectedTransformer.clientes_nuevos && selectedTransformer.clientes_nuevos.length > 0 && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              Clientes Nuevos ({selectedTransformer.clientes_nuevos.length})
            </h3>
            <div className={styles.accordionContainer}>
              {selectedTransformer.clientes_nuevos.map((client, index) => (
                <ClientAccordionItem
                  key={`new-${client.medidor}-${index}`}
                  client={client}
                  isOpen={openNewClientId === client.medidor}
                  onClick={() => handleNewClientClick(client.medidor)}
                />
              ))}
            </div>
          </div>
        )}
        
        {/* Sección del inspector */}
        {selectedTransformer.inspector && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Inspector</h3>
            <div className={styles.infoIP}>
              <div className={styles.infoGrid}>
                <div className={styles.infoItem}>
                  <span className={styles.label}>Nombre:</span>
                  <span>{selectedTransformer.inspector.nombre}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.label}>Correo:</span>
                  <span>{selectedTransformer.inspector.correo}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.label}>ID:</span>
                  <span>{selectedTransformer.inspector.id}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
