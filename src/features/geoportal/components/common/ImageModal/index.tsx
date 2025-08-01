'use client';

import { useEffect } from 'react';
import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import 'yet-another-react-lightbox/styles.css';
import styles from './ImageModal.module.css';

interface ImageModalProps {
  images: string[];
  currentIndex?: number;
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

export default function ImageModal({ 
  images, 
  currentIndex = 0, 
  isOpen, 
  onClose,
  title = 'Vista previa de imagen'
}: ImageModalProps) {
  // Cerrar con la tecla Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <Lightbox
        open={isOpen}
        close={onClose}
        index={currentIndex}
        slides={images.map((src) => ({ 
          src,
          alt: title
        }))}
        plugins={[Zoom]}
        animation={{ 
          fade: 300,
          swipe: 300 
        }}
        controller={{ 
          closeOnPullDown: true,
          closeOnBackdropClick: true
        }}
        render={{
          buttonPrev: () => null,
          buttonNext: () => null,
          iconPrev: () => null,
          iconNext: () => null,
          iconClose: () => (
            <span 
              className={styles.closeButton}
              onClick={onClose}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onClose()}
              aria-label="Cerrar vista previa"
            >
              ×
            </span>
          ),
        }}
        styles={{
          container: { 
            backgroundColor: 'rgba(0, 0, 0, 0.9)',
          },
          icon: {
            '--yarl__color_button': '#ffffff',
            '--yarl__color_button_hover': '#f0f0f0',
          }
        }}
      />
    </div>
  );
}