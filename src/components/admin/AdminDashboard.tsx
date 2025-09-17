import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { DatabaseSeeder } from './DatabaseSeeder';
import { UserManager } from './UserManager';
import { 
  Settings, 
  Database, 
  Users, 
  Shield,
  Activity,
  BarChart3,
  FileText,
  Cog
} from 'lucide-react';

type AdminSection = 'overview' | 'users' | 'database' | 'settings' | 'activity' | 'reports';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');

  if (user?.role !== 'Administrador') {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <Shield className="w-5 h-5 text-red-400 mr-2" />
            <p className="text-red-800">Acceso denegado. Solo los administradores pueden acceder a esta sección.</p>
          </div>
        </div>
      </div>
    );
  }

  const menuItems = [
    { id: 'overview', label: 'Resumen', icon: BarChart3 },
    { id: 'users', label: 'Usuarios', icon: Users },
    { id: 'database', label: 'Base de Datos', icon: Database },
    { id: 'activity', label: 'Actividad', icon: Activity },
    { id: 'reports', label: 'Reportes', icon: FileText },
    { id: 'settings', label: 'Configuración', icon: Cog }
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'users':
        return <UserManager />;
      case 'database':
        return <DatabaseSeeder />;
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Panel de Administración</h2>
              <p className="text-slate-600 mb-6">
                Bienvenido al panel de administración de MADE Event Manager Pro. 
                Desde aquí puedes gestionar usuarios, configurar la base de datos y monitorear la actividad del sistema.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <Users className="w-8 h-8 text-blue-600 mb-2" />
                  <h3 className="font-semibold text-blue-900">Gestión de Usuarios</h3>
                  <p className="text-sm text-blue-700">Crear, editar y administrar cuentas de usuario</p>
                </div>
                
                <div className="bg-green-50 rounded-lg p-4">
                  <Database className="w-8 h-8 text-green-600 mb-2" />
                  <h3 className="font-semibold text-green-900">Base de Datos</h3>
                  <p className="text-sm text-green-700">Generar datos de prueba y verificar integridad</p>
                </div>
                
                <div className="bg-purple-50 rounded-lg p-4">
                  <Activity className="w-8 h-8 text-purple-600 mb-2" />
                  <h3 className="font-semibold text-purple-900">Monitoreo</h3>
                  <p className="text-sm text-purple-700">Revisar logs y actividad del sistema</p>
                </div>
              </div>
            </div>
          </div>
        );
      case 'activity':
        return (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Log de Actividades</h2>
            <p className="text-slate-600">Funcionalidad en desarrollo...</p>
          </div>
        );
      case 'reports':
        return (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Reportes del Sistema</h2>
            <p className="text-slate-600">Funcionalidad en desarrollo...</p>
          </div>
        );
      case 'settings':
        return (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Configuración del Sistema</h2>
            <p className="text-slate-600">Funcionalidad en desarrollo...</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center space-x-3 mb-6">
        <Settings className="w-8 h-8 text-blue-600" />
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Administración</h1>
          <p className="text-slate-600">Panel de control del sistema</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="lg:w-64 flex-shrink-0">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <nav className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id as AdminSection)}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-5 h-5 mr-3" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};