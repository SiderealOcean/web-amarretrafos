'use client';

import { useRef, useEffect } from 'react';
import { useGeoportal } from '@/features/geoportal/geoportal.store';
import styles from './DetailPanel.module.css';

export default function DetailPanel() {
  const { 
    detailPanel, 
    selectedTransformer,
    resizeDetailPanel,
    closeDetailPanel
  } = useGeoportal();
  
  const panelRef = useRef<HTMLDivElement>(null);
  const resizeHandleRef = useRef<HTMLDivElement>(null);
  
  // Efecto para manejar el redimensionamiento
  useEffect(() => {
    if (!resizeHandleRef.current) return;
    
    const resizeHandle = resizeHandleRef.current;
    let startX = 0;
    let startWidth = 0;
    
    const onMouseDown = (e: MouseEvent) => {
      e.preventDefault();
      startX = e.clientX;
      startWidth = panelRef.current?.offsetWidth || 400;
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    };
    
    const onMouseMove = (e: MouseEvent) => {
      if (!panelRef.current) return;
      const newWidth = startWidth - (e.clientX - startX);
      resizeDetailPanel(newWidth);
    };
    
    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
    
    resizeHandle.addEventListener('mousedown', onMouseDown);
    
    return () => {
      resizeHandle.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, [resizeDetailPanel]);
  
  // Si el panel no está abierto o no hay transformador seleccionado, no renderizar
  if (!detailPanel.isOpen || !selectedTransformer) return null;
  
  return (
    <div 
      ref={panelRef}
      className={styles.detailPanel} 
      style={{ width: `${detailPanel.width}px` }}
    >
      <div ref={resizeHandleRef} className={styles.resizeHandle} />
      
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
                        <img 
                          src={selectedTransformer.fotos_transformador.foto_transformador} 
                          alt="Transformador" 
                          className={styles.thumbnail}
                        />
                        <span className={styles.photoLabel}>Transformador</span>
                      </div>
                    )}
                    {selectedTransformer.fotos_transformador.foto_medidor && (
                      <div className={styles.photoItem}>
                        <img 
                          src={selectedTransformer.fotos_transformador.foto_medidor} 
                          alt="Medidor" 
                          className={styles.thumbnail}
                        />
                        <span className={styles.photoLabel}>Medidor</span>
                      </div>
                    )}
                    {selectedTransformer.fotos_transformador.foto_pintado_apoyo && (
                      <div className={styles.photoItem}>
                        <img 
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
        
        {/* Sección de clientes */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            Clientes ({selectedTransformer.clientes?.length || 0})
          </h3>
          {/* Aquí irá la tabla de clientes */}
          <div className={styles.clientsTable}>
            {/* Implementación básica de tabla */}
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Dirección</th>
                  <th>Medidor</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {selectedTransformer.clientes?.map((cliente, index) => (
                  <tr key={`${cliente.medidor}-${index}`} className={styles.clientRow}>
                    <td>{cliente.nombre}</td>
                    <td>{cliente.direccion}</td>
                    <td>{cliente.medidor}</td>
                    <td>
                      {cliente.estado ? (
                        <span className={`${styles.statusBadge} ${styles[`status${cliente.estado.valor ? cliente.estado.valor.replace(/\s+/g, '') : 'SinEstado'}`]}`}>
                          {cliente.estado.valor || 'Sin estado'}
                        </span>
                      ) : (
                        <span className={`${styles.statusBadge} ${styles.statusSinEstado}`}>
                          Sin estado
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
        {/* Sección de clientes nuevos (si existen) */}
        {selectedTransformer.clientes_nuevos?.length > 0 && (
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              Clientes Nuevos ({selectedTransformer.clientes_nuevos.length})
            </h3>
            <div className={styles.clientsTable}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Dirección</th>
                    <th>Medidor</th>
                    <th>Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedTransformer.clientes_nuevos.map((cliente, index) => (
                    <tr key={`nuevo-${cliente.medidor}-${index}`} className={styles.clientRow}>
                      <td>{cliente.nombre}</td>
                      <td>{cliente.direccion}</td>
                      <td>{cliente.medidor}</td>
                      <td>{cliente.estado?.fecha ? new Date(cliente.estado.fecha).toLocaleDateString() : 'Sin fecha'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
