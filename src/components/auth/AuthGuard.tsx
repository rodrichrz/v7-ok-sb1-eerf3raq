import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { canAccessRoute } from '../../utils/authGuards';
import type { UserRole } from '../../types/database';
import { Shield, AlertTriangle } from 'lucide-react';

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  fallback?: React.ReactNode;
  requireAuth?: boolean;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({
  children,
  allowedRoles,
  fallback,
  requireAuth = true
}) => {
  const { user, loading } = useAuth();

  // Mostrar loading durante la inicialización
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-slate-600">Verificando permisos...</p>
        </div>
      </div>
    );
  }

  // Verificar autenticación
  if (requireAuth && !user) {
    return fallback || (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-md p-8 max-w-md text-center">
          <Shield className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-900 mb-2">
            Acceso Denegado
          </h2>
          <p className="text-slate-600">
            Debes iniciar sesión para acceder a esta sección.
          </p>
        </div>
      </div>
    );
  }

  // Verificar permisos de rol
  if (allowedRoles && !canAccessRoute(user?.role, allowedRoles)) {
    return fallback || (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-md p-8 max-w-md text-center">
          <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-900 mb-2">
            Permisos Insuficientes
          </h2>
          <p className="text-slate-600 mb-4">
            Tu rol actual ({user?.role}) no tiene permisos para acceder a esta sección.
          </p>
          <div className="text-sm text-slate-500">
            <p>Roles permitidos:</p>
            <p className="font-medium">{allowedRoles.join(', ')}</p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

// Guard específico para administradores
export const AdminGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AuthGuard allowedRoles={['Administrador']}>
    {children}
  </AuthGuard>
);

// Guard específico para gestión (Admin + Ejecutivo)
export const ManagementGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AuthGuard allowedRoles={['Administrador', 'Ejecutivo']}>
    {children}
  </AuthGuard>
);

// Guard específico para visualización (todos los roles)
export const ViewGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AuthGuard allowedRoles={['Administrador', 'Ejecutivo', 'Visualizador']}>
    {children}
  </AuthGuard>
);