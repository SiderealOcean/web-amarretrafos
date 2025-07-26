import { auth } from '@/lib/firebase/config';
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
  AuthError,
} from 'firebase/auth';

/**
 * Signs in a user with email and password.
 * @param email - The user's email.
 * @param password - The user's password.
 * @returns A promise that resolves with the user credential.
 */
export const login = async (email: string, password: string) => {
  try {
    console.log('Login attempt with:', { email });
    return await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    const authError = error as AuthError;
    console.error('Firebase login error:', authError.code, authError.message);
    
    // Mapeo de errores para mostrar mensajes más amigables
    switch(authError.code) {
      case 'auth/invalid-credential':
        throw new Error('Credenciales incorrectas. Por favor, verifica tu correo y contraseña.');
      case 'auth/user-not-found':
        throw new Error('No existe una cuenta con este correo electrónico.');
      case 'auth/wrong-password':
        throw new Error('Contraseña incorrecta. Por favor, inténtalo de nuevo.');
      case 'auth/invalid-email':
        throw new Error('El formato del correo electrónico no es válido.');
      case 'auth/too-many-requests':
        throw new Error('Demasiados intentos fallidos. Por favor, intenta más tarde.');
      default:
        throw new Error(`Error al iniciar sesión: ${authError.message}`);
    }
  }
};

/**
 * Signs out the current user.
 * @returns A promise that resolves when the sign out is complete.
 */
export const logout = () => {
  return signOut(auth);
};

/**
 * Subscribes to authentication state changes.
 * @param callback - A function to call with the user object.
 * @returns The unsubscribe function.
 */
export const onAuthStateChange = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};
