import { db } from '@/lib/firebase/config';
import { collection, getDocs, query, limit, where } from 'firebase/firestore';
import { ref, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase/config';
import type { Transformer, TransformerWithId } from '@/types/transformer';

/**
 * Fetches all transformers from the 'transformadores' collection in Firestore.
 * @returns A promise that resolves with an array of transformers, including their document IDs.
 */
export const getTransformers = async (): Promise<TransformerWithId[]> => {
  try {
    console.log('Intentando obtener transformadores de Firestore...');
    
    const transformersCollection = collection(db, 'transformadores');
    console.log('Colección de Firestore:', transformersCollection.path);
    
    const q = query(transformersCollection);
    const querySnapshot = await getDocs(q);
    
    console.log('Documentos obtenidos de Firestore:', querySnapshot.size);

    if (querySnapshot.empty) {
      console.log('No se encontraron documentos en la colección transformadores');
      
      // Intentar obtener cualquier documento de Firestore para verificar conexión
      const testCollection = collection(db, 'test');
      const testQuery = query(testCollection, limit(1));
      const testSnapshot = await getDocs(testQuery);
      console.log('¿Se puede acceder a otras colecciones?', !testSnapshot.empty);
      
      return [];
    }

    const transformers = querySnapshot.docs.map((doc) => {
      const data = doc.data() as Transformer;
      console.log(`Transformador encontrado - ID: ${doc.id}, id_transformador: ${data.id_transformador}`);
      return {
        id: doc.id,
        ...data,
      };
    });

    console.log(`Total de transformadores procesados: ${transformers.length}`);
    
    if (transformers.length > 0) {
      // Verificar estructura del primer transformador
      const first = transformers[0];
      console.log('Ejemplo de transformador (ID):', first.id);
      console.log('Tiene coordenadas:', !!first.coordenadas_transformador);
      if (first.coordenadas_transformador) {
        console.log('Coordenadas válidas:', 
          typeof first.coordenadas_transformador.lat === 'number' && 
          typeof first.coordenadas_transformador.lon === 'number');
      }
    }

    return transformers;
  } catch (error) {
    console.error('Error al obtener transformadores de Firestore:', error);
    return [];
  }
};

/**
 * Busca un transformador por su ID en la colección 'transformadores'.
 * @param transformerId El ID del transformador a buscar
 * @returns El transformador encontrado o null si no existe
 */
export const getTransformerById = async (transformerId: string): Promise<TransformerWithId | null> => {
  try {
    console.log('Buscando transformador por ID:', transformerId);
    
    // Primero intentamos buscar en la lista de transformadores cargados en memoria
    // para evitar consultas innecesarias a Firestore
    const transformers = await getTransformers();
    const transformer = transformers.find(
      t => t.id_transformador === transformerId || t.id === transformerId
    );
    
    if (transformer) {
      console.log('Transformador encontrado en caché local:', transformer.id);
      return transformer;
    }
    
    // Si no se encuentra en caché, podríamos implementar aquí una búsqueda directa a Firestore
    // utilizando where('id_transformador', '==', transformerId)
    
    console.log('Transformador no encontrado');
    return null;
  } catch (error) {
    console.error('Error al buscar transformador por ID:', error);
    return null;
  }
};

/**
 * Obtiene la URL de descarga de una imagen desde Firebase Storage
 * @param relativePath Ruta relativa de la imagen en el storage (ej: 'transformadores/TRF123/foto.jpg')
 * @returns Promise que resuelve con la URL de descarga pública de la imagen
 */
export const getImageUrl = async (relativePath: string): Promise<string> => {
  try {
    if (!relativePath) {
      throw new Error('La ruta de la imagen es requerida');
    }

    // Eliminar diagonales iniciales si existen
    const cleanPath = relativePath.replace(/^\/+/, '');
    
    // Obtener referencia al archivo en Storage
    const imageRef = ref(storage, cleanPath);
    
    // Obtener la URL de descarga
    const url = await getDownloadURL(imageRef);
    
    return url;
  } catch (error) {
    console.error('Error al obtener la URL de la imagen:', error);
    throw error; // Relanzar el error para manejarlo en el componente
  }
};
