import { db } from '@/lib/firebase/config';
import { collection, getDocs, query, limit } from 'firebase/firestore';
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
