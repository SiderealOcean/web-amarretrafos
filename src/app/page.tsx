'use client';

import { AuthGuard } from '@/features/auth/components/AuthGuard';
import { useAuth } from '@/features/auth/auth.store';
import { logout } from '@/features/auth/auth.service';

export default function HomePage() {
  const { user } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  };

  return (
    <AuthGuard>
      <main className="flex min-h-screen flex-col">
        <header className="flex justify-between items-center p-4 bg-honduras-blue text-white shadow-md z-10">
          <h1 className="text-xl font-bold">Geoportal Amarretrafos</h1>
          <div>
            <span className="text-sm mr-4">{user?.email}</span>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-honduras-white text-honduras-blue rounded-md hover:bg-gray-100 text-sm"
            >
              Cerrar Sesión
            </button>
          </div>
        </header>
        <div className="flex-grow flex flex-col items-center justify-center bg-gradient-to-b from-honduras-blue to-honduras-blue-50">
          <div className="bg-white p-8 rounded-lg shadow-lg text-center">
            <h1 className="text-4xl font-bold mb-4 text-honduras-blue">¡Hola Mundo!</h1>
            <p className="text-xl">Bienvenido a Geoportal Amarretrafos</p>
            <p className="mt-2">Has iniciado sesión como: <strong>{user?.email}</strong></p>
            
            {/* Muestra de los colores de los estados */}
            <div className="mt-8 grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="p-4 rounded-md bg-honduras-states-identified text-white text-center">
                Identificado
              </div>
              <div className="p-4 rounded-md bg-honduras-states-unidentified text-white text-center">
                No identificado
              </div>
              <div className="p-4 rounded-md bg-honduras-states-other text-white text-center">
                Otro transformador
              </div>
              <div className="p-4 rounded-md bg-honduras-states-new text-white text-center">
                Nuevo cliente
              </div>
              <div className="p-4 rounded-md bg-honduras-states-none text-white text-center">
                Sin estado
              </div>
            </div>
          </div>
        </div>
      </main>
    </AuthGuard>
  );
}
