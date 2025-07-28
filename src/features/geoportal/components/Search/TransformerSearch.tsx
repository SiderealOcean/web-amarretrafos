'use client';

import React, { useEffect, useRef, useState } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';
import { useGeoportal } from '@/features/geoportal/geoportal.store';
import { getTransformerById } from '@/features/geoportal/geoportal.service';
import type { TransformerWithId } from '@/types/transformer';
import { Map as LeafletMap } from 'leaflet';

interface TransformerSearchProps {
  mapRef: React.RefObject<LeafletMap | null>;
}

export function TransformerSearch({ mapRef }: TransformerSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Acceder al contexto de geoportal para actualizar el transformador seleccionado
  const { setSelectedTransformer } = useGeoportal();

  // Manejar el atajo de teclado (Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen(true);
        // Dar tiempo al input para renderizarse si estaba cerrado
        setTimeout(() => {
          inputRef.current?.focus();
        }, 10);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Enfocar el input automáticamente cuando se abre
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  // Manejar la búsqueda de transformador
  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      return;
    }

    setIsSearching(true);
    setError(null);

    try {
      const transformer = await getTransformerById(searchTerm.trim());
      
      if (transformer && transformer.coordenadas_transformador) {
        // Actualizar el transformador seleccionado en el contexto
        setSelectedTransformer(transformer);
        
        // Centrar el mapa en las coordenadas del transformador con animación
        if (mapRef.current) {
          mapRef.current.flyTo(
            [transformer.coordenadas_transformador.lat, transformer.coordenadas_transformador.lon],
            18, // Nivel de zoom adecuado para ver el transformador
            { duration: 1 } // Duración de la animación en segundos
          );
          
          // Opcionalmente cerrar el buscador después de encontrar el transformador
          setIsOpen(false);
          setSearchTerm('');
        }
      } else {
        setError('No se encontró ningún transformador con ese ID');
      }
    } catch (err) {
      console.error('Error al buscar transformador:', err);
      setError('Error al buscar el transformador');
    } finally {
      setIsSearching(false);
    }
  };

  // Manejar cambio en el input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setError(null);
  };

  // Manejar la tecla Enter para realizar la búsqueda
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className="absolute top-3 left-3 z-[1001]">
      {/* Botón de búsqueda */}
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-white rounded-full p-2 shadow-md hover:bg-gray-100 focus:outline-none"
          title="Buscar transformador (Ctrl+K)"
        >
          <FiSearch className="h-5 w-5 text-gray-600" />
        </button>
      ) : (
        <div className="flex items-center bg-white rounded-md shadow-md">
          <div className="px-3 py-2">
            <FiSearch className="h-5 w-5 text-gray-500" />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Buscar por ID..."
            className="px-2 py-2 w-48 focus:outline-none"
            disabled={isSearching}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="p-2 text-gray-400 hover:text-gray-600"
            >
              <FiX className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 text-gray-400 hover:text-gray-600 ml-1"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>
      )}
      
      {/* Mensaje de error */}
      {error && (
        <div className="absolute top-12 left-0 mt-1 bg-red-100 text-red-800 text-xs px-2 py-1 rounded">
          {error}
        </div>
      )}
      
      {/* Indicador de atajo de teclado */}
      {!isOpen && (
        <div className="absolute left-10 top-2 bg-gray-100 text-gray-500 text-xs px-1 rounded hidden md:block">
          Ctrl+K
        </div>
      )}
    </div>
  );
}
