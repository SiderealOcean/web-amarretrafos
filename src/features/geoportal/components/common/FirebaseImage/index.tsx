'use client';

import { useEffect, useState } from 'react';
import { getImageUrl } from '@/features/geoportal/geoportal.service';
import ImageWithFallback from '../../DetailPanel/ImageWithFallback';
import styles from './FirebaseImage.module.css';

interface FirebaseImageProps {
  /** Ruta relativa de la imagen en Firebase Storage */
  path: string;
  /** Texto alternativo para accesibilidad */
  alt: string;
  /** Clases CSS adicionales */
  className?: string;
  /** Tamaño de imagen opcional para generar URLs optimizadas */
  size?: 'small' | 'medium' | 'large' | 'original';
}

/**
 * Componente que carga y muestra imágenes desde Firebase Storage con manejo de estados de carga y error.
 * Utiliza ImageWithFallback para mostrar un estado de carga y manejar errores.
 */
export default function FirebaseImage({ 
  path, 
  alt, 
  className,
  size = 'original'
}: FirebaseImageProps) {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;
    
    const loadImage = async () => {
      if (!path) {
        setError(new Error('No se proporcionó una ruta de imagen'));
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        
        // Aquí podríamos modificar la ruta según el tamaño solicitado
        // Por ejemplo, añadir sufijos como _thumb, _small, etc.
        const processedPath = processImagePath(path, size);
        
        const url = await getImageUrl(processedPath);
        
        if (isMounted) {
          setImageUrl(url);
        }
      } catch (err) {
        console.error('Error al cargar la imagen:', err);
        if (isMounted) {
          setError(err instanceof Error ? err : new Error('Error al cargar la imagen'));
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadImage();

    return () => {
      isMounted = false;
    };
  }, [path, size]);

  // Si hay un error o la ruta está vacía, mostramos el fallback
  if (error || !path) {
    return <ImageWithFallback src="" alt={alt} className={className} />;
  }

  // Si está cargando, mostramos un placeholder
  if (isLoading) {
    return (
      <div className={`${className} ${styles.loadingPlaceholder}`}>
        <div className={styles.spinner} />
      </div>
    );
  }

  // Cuando la imagen está cargada, usamos ImageWithFallback
  return (
    <ImageWithFallback 
      src={imageUrl} 
      alt={alt} 
      className={className}
    />
  );
}

/**
 * Procesa la ruta de la imagen según el tamaño solicitado
 * Esto es útil para cargar versiones optimizadas de las imágenes
 */
function processImagePath(path: string, size: string): string {
  if (size === 'original') return path;
  
  // Aquí podríamos implementar lógica para modificar la ruta
  // según el tamaño solicitado, por ejemplo:
  // - Añadir sufijos: imagen.jpg -> imagen_small.jpg
  // - Usar parámetros de consulta si el backend lo soporta
  // - O cualquier otra lógica de transformación necesaria
  
  return path;
}
