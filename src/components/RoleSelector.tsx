import React from 'react';
import { Shield, User, Eye } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import type { UserRole } from '../types/database';

const roleConfig = {
  Administrador: {
    icon: Shield,
    color: 'bg-red-100 text-red-700 border-red-200',
    hoverColor: 'hover:bg-red-200',
    description: 'Acceso completo al sistema'
  },
  Ejecutivo: {
    icon: User,
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    hoverColor: 'hover:bg-blue-200',
    description: 'Gestión de eventos y clientes'
  },
  Visualizador: {
    icon: Eye,
    color: 'bg-green-100 text-green-700 border-green-200',
    hoverColor: 'hover:bg-green-200',
    description: 'Solo consulta de información'
  }
};

export const RoleSelector: React.FC = () => {
  const { selectRole, loading } = useAuth();

  const handleRoleSelect = async (role: UserRole) => {
    try {
      await selectRole(role);
    } catch (error) {
      console.error('Error selecting role:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">Selecciona tu Rol</h2>
        <p className="text-slate-600">Elige el rol para acceder al sistema</p>
      </div>

      <div className="space-y-3">
        {Object.entries(roleConfig).map(([role, config]) => {
          const Icon = config.icon;
          
          return (
            <button
              key={role}
              onClick={() => handleRoleSelect(role as UserRole)}
              disabled={loading}
              className={`w-full p-4 rounded-lg border-2 transition-all duration-200 ${config.color} ${config.hoverColor} hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <div className="flex items-center space-x-4">
                <div className="flex-shrink-0">
                  <Icon className="w-8 h-8" />
                </div>
                <div className="flex-grow text-left">
                  <h3 className="font-semibold text-lg">{role}</h3>
                  <p className="text-sm opacity-75">{config.description}</p>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="text-center text-xs text-slate-500 space-y-1">
        <p>🔧 Modo Desarrollo Activo</p>
        <p>Los roles se asignan sin autenticación real</p>
      </div>
    </div>
  );
};