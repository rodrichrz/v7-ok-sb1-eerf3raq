import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { authConfig } from '../../utils/authConfig';
import { RoleSelector } from '../RoleSelector';
import { LoginForm } from './LoginForm';
import { Loader } from 'lucide-react';

export const AuthContainer: React.FC = () => {
  const { loading, initialized } = useAuth();

  if (!initialized || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
          <p className="text-slate-600 font-medium">Inicializando sistema de autenticación...</p>
          <p className="text-sm text-slate-500">
            Modo: {authConfig.mode === 'development' ? 'Desarrollo' : 'Producción'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
            <span className="text-2xl font-bold text-white">M</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900">MADE Event Manager</h1>
          <p className="text-slate-600">Sistema de gestión empresarial</p>
        </div>

        {/* Indicador de modo */}
        <div className="text-center">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
            authConfig.mode === 'development'
              ? 'bg-amber-100 text-amber-800'
              : 'bg-green-100 text-green-800'
          }`}>
            {authConfig.mode === 'development' ? '🔧 Modo Desarrollo' : '🔒 Modo Producción'}
          </span>
        </div>

        {/* Formulario de autenticación */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8">
          {authConfig.mode === 'development' && authConfig.enableRoleSelector ? (
            <RoleSelector />
          ) : (
            <LoginForm />
          )}
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-slate-500 space-y-2">
          <p>© 2025 MADE Event Manager Pro</p>
          {authConfig.mode === 'development' && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <p className="text-amber-700 font-medium">Usuarios de prueba disponibles:</p>
              <p className="text-xs text-amber-600 mt-1">
                Administrador: admin@made.com / admin123<br />
                Ejecutivo: ejecutivo@made.com / ejecutivo123<br />
                Visualizador: visualizador@made.com / visualizador123
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};