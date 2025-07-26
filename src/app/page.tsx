'use client';

import { useState, useEffect } from 'react';
import { AuthGuard } from '@/features/auth/components/AuthGuard';
import { useAuth } from '@/features/auth/auth.store';
import { getTransformers } from '@/features/geoportal/geoportal.service';
import type { TransformerWithId } from '@/types/transformer';
import dynamic from 'next/dynamic';
import { HeaderBar } from '@/features/geoportal/components/UI/HeaderBar';
import { FooterBar } from '@/features/geoportal/components/UI/FooterBar';

// Importación dinámica del componente de mapa con SSR deshabilitado
const MapBase = dynamic(
  () => import('@/features/geoportal/components/Map/MapBase').then(mod => mod.MapBase),
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-honduras-blue border-t-transparent"></div>
          <p className="mt-2 text-honduras-blue">Cargando mapa...</p>
        </div>
      </div>
    )
  }
);

export default function HomePage() {
  const { user } = useAuth();
  const [transformers, setTransformers] = useState<TransformerWithId[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchTransformers = async () => {
      try {
        const data = await getTransformers();
        setTransformers(data);
      } catch (error) {
        console.error('Error al cargar transformadores:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTransformers();
  }, []);

  return (
    <AuthGuard>
      <main className="flex flex-col h-screen overflow-hidden">
        <HeaderBar />
        
        <div className="flex-1 relative">
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-80 z-10">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-honduras-blue border-t-transparent"></div>
                <p className="mt-2 text-honduras-blue">Cargando mapa...</p>
              </div>
            </div>
          ) : null}
          
          <div className="w-full h-full relative">
            <MapBase transformers={transformers} />
          </div>
        </div>
        
        <FooterBar />
      </main>
    </AuthGuard>
  );
}
