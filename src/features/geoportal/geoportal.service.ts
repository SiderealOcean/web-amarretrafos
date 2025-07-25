import { db } from '@/lib/firebase/config';
import { collection, getDocs, query } from 'firebase/firestore';
import type { Transformer, TransformerWithId } from '@/types/transformer';

/**
 * Fetches all transformers from the 'transformador' collection in Firestore.
 * @returns A promise that resolves with an array of transformers, including their document IDs.
 */
export const getTransformers = async (): Promise<TransformerWithId[]> => {
  const transformersCollection = collection(db, 'transformador');
  const q = query(transformersCollection);
  const querySnapshot = await getDocs(q);

  const transformers = querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Transformer),
  }));

  return transformers;
};
