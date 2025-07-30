'use client';

import styles from './ClientAccordionItem.module.css';

// Definimos una interfaz genérica para los props, ya que puede ser un cliente o un cliente nuevo.
interface ClientAccordionItemProps {
  client: any; // Usamos 'any' por ahora, se puede tipar mejor más adelante.
  isOpen: boolean;
  onClick: () => void;
}

export default function ClientAccordionItem({ client, isOpen, onClick }: ClientAccordionItemProps) {
  const { nombre, direccion, medidor, estado } = client;

  return (
    <div className={styles.accordionItem}>
      <button className={styles.accordionHeader} onClick={onClick}>
        <div className={styles.headerInfo}>
          <span className={styles.meterId}>{medidor}</span>
          {estado?.valor ? (
            <span className={`${styles.statusBadge} ${styles[`status${estado.valor.replace(/\s+/g, '')}`]}`}>
              {estado.valor}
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
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <span className={styles.label}>Nombre:</span>
              <span>{nombre}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.label}>Dirección:</span>
              <span>{direccion}</span>
            </div>
            {/* Aquí se pueden agregar más detalles del cliente */}
          </div>
        </div>
      )}
    </div>
  );
}
