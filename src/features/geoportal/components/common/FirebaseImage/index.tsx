'use client';

import { useEffect, useState } from 'react';
import { getImageUrl } from '@/features/geoportal/geoportal.service';
import ImageWithFallback from '../../DetailPanel/ImageWithFallback';
import ImageModal from '../ImageModal';
import styles from './FirebaseImage.module.css';

interface FirebaseImageProps {
  path: string;
  alt: string;
  className?: string;
  size?: 'small' | 'medium' | 'large' | 'original';
  enableLightbox?: boolean;
  lightboxTitle?: string;
}

export default function FirebaseImage({ 
  path, 
  alt, 
  className,
  size = 'original',
  enableLightbox = true,
  lightboxTitle = 'Vista previa de imagen'
}: FirebaseImageProps) {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  const handleImageClick = () => {
    if (enableLightbox && !isLoading && !error && imageUrl) {
      setIsModalOpen(true);
    }
  };

  if (error || !path) {
    return <ImageWithFallback src="" alt={alt} className={className} />;
  }

  if (isLoading) {
    return (
      <div className={`${className} ${styles.loadingPlaceholder}`}>
        <div className={styles.spinner} />
      </div>
    );
  }

  return (
    <>
      <div 
        className={`${styles.imageContainer} ${enableLightbox ? styles.clickable : ''} ${className}`}
        onClick={handleImageClick}
        role={enableLightbox ? 'button' : undefined}
        aria-label={enableLightbox ? `Ampliar imagen: ${alt}` : alt}
        tabIndex={enableLightbox ? 0 : undefined}
        onKeyDown={e => enableLightbox && e.key === 'Enter' && handleImageClick()}
      >
        <ImageWithFallback 
          src={imageUrl} 
          alt={alt} 
          className={styles.image}
        />
        {enableLightbox && (
          <div className={styles.zoomHint} aria-hidden="true">
            <span className={styles.zoomIcon}>🔍</span>
          </div>
        )}
      </div>

      {enableLightbox && (
        <ImageModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          images={[imageUrl]}
          title={lightboxTitle}
        />
      )}
    </>
  );
}

function processImagePath(path: string, size: FirebaseImageProps['size']): string {
  if (!path || size === 'original') {
    return path;
  }

  const lastDotIndex = path.lastIndexOf('.');
  if (lastDotIndex === -1) return path;

  const basePath = path.substring(0, lastDotIndex);
  const extension = path.substring(lastDotIndex);
  const sizeSuffix = `_${size}`;
  return `${basePath}${sizeSuffix}${extension}`;
}
