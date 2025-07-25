import { LoginForm } from '@/features/auth/components/LoginForm';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-honduras-blue-500 via-honduras-blue-400 to-honduras-blue-300 p-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="px-6 pt-6 pb-4 bg-honduras-blue-50">
          <h1 className="text-2xl font-bold text-honduras-blue-700 text-center">Geoportal Amarretrafos</h1>
          <div className="h-1 w-16 mx-auto mt-3 bg-honduras-blue-400 rounded-full"></div>
        </div>
        <div className="px-6 py-6">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
