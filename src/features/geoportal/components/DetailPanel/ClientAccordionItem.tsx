'use client';

import styles from './ClientAccordionItem.module.css';
import ImageWithFallback from './ImageWithFallback';

// Definimos una interfaz genérica para los props, ya que puede ser un cliente o un cliente nuevo.
interface ClientAccordionItemProps {
  client: any; // Usamos 'any' por ahora, se puede tipar mejor más adelante.
  isOpen: boolean;
  onClick: () => void;
}

export default function ClientAccordionItem({ client, isOpen, onClick }: ClientAccordionItemProps) {
  const { nombre, direccion, medidor, estado } = client;

  // Función auxiliar para verificar si un valor existe y no es nulo
  const exists = (value: any) => value !== undefined && value !== null && value !== '';

  // Detectamos si es un cliente nuevo 
  // 1. Por tipo explícito si existe
  // 2. Por estructura de datos si no hay tipo explícito
  const isClienteNuevo = 
    client.tipo_cliente === 'nuevo' || 
    (!exists(client.clave) && !exists(client.consumo) && !exists(client.anomalia) && exists(client.estado?.valor));

  // Si es cliente nuevo con estado eliminado, no mostrar nada
  // Comprobamos múltiples formatos posibles de "eliminado"
  if (isClienteNuevo && estado && 
      (estado.valor === "eliminado" || 
       estado.valor?.toLowerCase() === "eliminado" || 
       estado.valor?.trim().toLowerCase() === "eliminado")) {
    return null;
  }
  
  // Para clientes regulares, también verificamos si tienen estado eliminado
  if (estado && 
      (estado.valor === "eliminado" || 
       estado.valor?.toLowerCase() === "eliminado" || 
       estado.valor?.trim().toLowerCase() === "eliminado")) {
    return null;
  }

  return (
    <div className={styles.accordionItem}>
      <button className={styles.accordionHeader} onClick={onClick}>
        <div className={styles.headerInfo}>
          <span className={styles.meterId}>{medidor}</span>
          {estado?.valor ? (
            <span className={`${styles.statusBadge} ${
              // Si es cliente nuevo con estado Identificado, usar estilo morado
              isClienteNuevo && estado.valor === "Identificado"
                ? styles.statusNuevoIdentificado
                : styles[`status${estado.valor.replace(/\s+/g, '')}`]
            }`}>
              {isClienteNuevo && estado.valor === "Identificado" ? "Nuevo" : estado.valor}
            </span>
          ) : (
            <span className={`${styles.statusBadge} ${styles.statusSinEstado}`}>
              Sin estado
            </span>
          )}
        </div>
        <span className={`${styles.icon} ${isOpen ? styles.iconOpen : ''}`}>▼</span>
      </button>
      {isOpen && (
        <div className={styles.accordionContent}>
          {/* Sección de Información Precargada (IP) - Solo para clientes regulares */}
          {!isClienteNuevo && (
            <>
              <div className={styles.sectionTitle}>Información Precargada (IP)</div>
              <div className={styles.infoGrid}>
                {exists(nombre) && (
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Nombre:</span>
                    <span>{nombre}</span>
                  </div>
                )}
                {exists(direccion) && (
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Dirección:</span>
                    <span>{direccion}</span>
                  </div>
                )}
                {exists(medidor) && (
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Medidor:</span>
                    <span>{medidor}</span>
                  </div>
                )}
                {exists(client.clave) && (
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Clave:</span>
                    <span>{client.clave}</span>
                  </div>
                )}
                {exists(client.consumo) && (
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Consumo:</span>
                    <span>{client.consumo}</span>
                  </div>
                )}
                {exists(client.anomalia) && (
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Anomalía:</span>
                    <span>{client.anomalia}</span>
                  </div>
                )}
                {exists(client.coordenadas_cliente) && (
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Coordenadas:</span>
                    <span>
                      {exists(client.coordenadas_cliente.lat) ? client.coordenadas_cliente.lat.toFixed(6) : 'N/A'}, 
                      {exists(client.coordenadas_cliente.lon) ? client.coordenadas_cliente.lon.toFixed(6) : 'N/A'}
                    </span>
                  </div>
                )}
              </div>
            </>
          )}
          
          {/* Sección de Información de Campo (IC) */}
          {(exists(estado) || exists(client.otro_transformador) || exists(client.fotos) || exists(client.serie_medidor) || isClienteNuevo) && (
            <>
              <div className={`${styles.sectionTitle} ${styles.icSection}`}>Información de Campo (IC)</div>
              <div className={styles.infoGrid}>
                {/* Estado */}
                {exists(estado) && (
                  <>
                    {exists(estado.valor) && (
                      <div className={styles.infoItem}>
                        <span className={styles.label}>Estado:</span>
                        <span className={`${styles.statusBadge} ${styles[`status${estado.valor.replace(/\s+/g, '')}`]}`}>
                          {estado.valor}
                        </span>
                      </div>
                    )}
                    {exists(estado.fecha) && (
                      <div className={styles.infoItem}>
                        <span className={styles.label}>Fecha:</span>
                        <span>{new Date(estado.fecha).toLocaleDateString()}</span>
                      </div>
                    )}
                    {exists(estado.coordenadas) && (
                      <div className={styles.infoItem}>
                        <span className={styles.label}>Coordenadas:</span>
                        <span>
                          {exists(estado.coordenadas.lat) ? estado.coordenadas.lat.toFixed(6) : 'N/A'}, 
                          {exists(estado.coordenadas.lon) ? estado.coordenadas.lon.toFixed(6) : 'N/A'}
                        </span>
                      </div>
                    )}
                  </>
                )}
                
                {/* Otro Transformador */}
                {exists(client.otro_transformador) && estado?.valor !== "Identificado" && estado?.valor !== "No identificado" && (
                  <div className={styles.subSection}>
                    <div className={styles.subTitle}>Otro Transformador</div>
                    {exists(client.otro_transformador.id_pintado_apoyo) && (
                      <div className={styles.infoItem}>
                        <span className={styles.label}>ID Pintado:</span>
                        <span>{client.otro_transformador.id_pintado_apoyo}</span>
                      </div>
                    )}
                    {exists(client.otro_transformador.coordenadas) && (
                      <div className={styles.infoItem}>
                        <span className={styles.label}>Coordenadas:</span>
                        <span>
                          {exists(client.otro_transformador.coordenadas.lat) ? client.otro_transformador.coordenadas.lat.toFixed(6) : 'N/A'}, 
                          {exists(client.otro_transformador.coordenadas.lon) ? client.otro_transformador.coordenadas.lon.toFixed(6) : 'N/A'}
                        </span>
                      </div>
                    )}
                    
                    {/* Fotos de Otro Transformador */}
                    {exists(client.otro_transformador.fotos) && (
                      <div className={styles.photosGrid}>
                        {exists(client.otro_transformador.fotos.foto_transformador) && (
                          <div className={styles.photoItem}>
                            <ImageWithFallback 
                              src={client.otro_transformador.fotos.foto_transformador} 
                              alt="Transformador" 
                              className={styles.thumbnail}
                            />
                            <span className={styles.photoLabel}>Transformador</span>
                          </div>
                        )}
                        {exists(client.otro_transformador.fotos.foto_medidor) && (
                          <div className={styles.photoItem}>
                            <ImageWithFallback 
                              src={client.otro_transformador.fotos.foto_medidor} 
                              alt="Medidor" 
                              className={styles.thumbnail}
                            />
                            <span className={styles.photoLabel}>Medidor</span>
                          </div>
                        )}
                        {exists(client.otro_transformador.fotos.foto_pintado_apoyo) && (
                          <div className={styles.photoItem}>
                            <ImageWithFallback 
                              src={client.otro_transformador.fotos.foto_pintado_apoyo} 
                              alt="Pintado de Apoyo" 
                              className={styles.thumbnail}
                            />
                            <span className={styles.photoLabel}>Pintado de Apoyo</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
                
                {/* Fotos del Cliente */}
                {exists(client.fotos) && estado?.valor !== "No identificado" && estado?.valor !== "Otro transformador" && (
                  <div className={styles.subSection}>
                    <div className={styles.subTitle}>Fotos</div>
                    <div className={styles.photosGrid}>
                      {exists(client.fotos.foto_medidor) && (
                        <div className={styles.photoItem}>
                          <ImageWithFallback 
                            src={client.fotos.foto_medidor} 
                            alt="Medidor" 
                            className={styles.thumbnail}
                          />
                          <span className={styles.photoLabel}>Medidor</span>
                        </div>
                      )}
                      {exists(client.fotos.foto_fachada) && (
                        <div className={styles.photoItem}>
                          <ImageWithFallback 
                            src={client.fotos.foto_fachada} 
                            alt="Fachada" 
                            className={styles.thumbnail}
                          />
                          <span className={styles.photoLabel}>Fachada</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                
                {/* Serie del Medidor */}
                {exists(client.serie_medidor) && estado?.valor !== "No identificado" && (
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Serie Medidor:</span>
                    <span>{client.serie_medidor}</span>
                  </div>
                )}
                
                {/* Datos de Cliente Nuevo */}
                {isClienteNuevo && (
                  <>
                    {exists(client.estado?.valor) && (
                      <div className={styles.infoItem}>
                        <span className={styles.label}>Estado:</span>
                        <span className={`${styles.statusBadge} ${
                          // Si es cliente nuevo con estado Identificado, usar estilo morado
                          isClienteNuevo && client.estado.valor === "Identificado"
                            ? styles.statusNuevoIdentificado
                            : styles[`status${client.estado.valor.replace(/\s+/g, '')}`]
                        }`}>
                          {/* Mostrar "Nuevo" para clientes nuevos identificados */}
                          {isClienteNuevo && client.estado.valor === "Identificado" ? "Nuevo" : client.estado.valor}
                        </span>
                      </div>
                    )}
                    {exists(client.estado?.fecha) && (
                      <div className={styles.infoItem}>
                        <span className={styles.label}>Fecha:</span>
                        <span>{new Date(client.estado.fecha).toLocaleDateString()}</span>
                      </div>
                    )}
                    {/* Coordenadas del cliente nuevo */}
                    {exists(client.coordenadas_cliente) && (
                      <div className={styles.infoItem}>
                        <span className={styles.label}>Coordenadas Cliente:</span>
                        <span>
                          {exists(client.coordenadas_cliente.lat) ? client.coordenadas_cliente.lat.toFixed(6) : 'N/A'}, 
                          {exists(client.coordenadas_cliente.lon) ? client.coordenadas_cliente.lon.toFixed(6) : 'N/A'}
                        </span>
                      </div>
                    )}
                    {exists(client.estado?.coordenadas) && (
                      <div className={styles.infoItem}>
                        <span className={styles.label}>Coordenadas Estado:</span>
                        <span>
                          {exists(client.estado.coordenadas.lat) ? client.estado.coordenadas.lat.toFixed(6) : 'N/A'}, 
                          {exists(client.estado.coordenadas.lon) ? client.estado.coordenadas.lon.toFixed(6) : 'N/A'}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
