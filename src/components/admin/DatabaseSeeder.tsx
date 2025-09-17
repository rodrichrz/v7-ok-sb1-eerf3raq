import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { 
  seedDatabaseQuick, 
  seedDatabaseComplete, 
  clearDatabase, 
  getDatabaseStats 
} from '../../utils/databaseSeeder';
import {
  Database,
  Trash2,
  Zap,
  Package,
  Users,
  Building2,
  Calendar,
  Receipt,
  Activity,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Loader
} from 'lucide-react';

interface DatabaseStats {
  users: number;
  clients: number;
  events: number;
  expenses: number;
  incomes: number;
  activityLogs: number;
}

export const DatabaseSeeder: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DatabaseStats>({
    users: 0,
    clients: 0,
    events: 0,
    expenses: 0,
    incomes: 0,
    activityLogs: 0
  });
  const [loading, setLoading] = useState(false);
  const [operation, setOperation] = useState<string>('');
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  const loadStats = async () => {
    try {
      const newStats = await getDatabaseStats();
      setStats(newStats);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleOperation = async (operationType: 'quick' | 'complete' | 'clear') => {
    if (user?.role !== 'Administrador') {
      setMessage({ type: 'error', text: 'Solo los administradores pueden realizar esta operación' });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      switch (operationType) {
        case 'quick':
          setOperation('Siembra Rápida');
          setMessage({ type: 'info', text: 'Iniciando siembra rápida (10 usuarios, 5 clientes, 50 eventos, 250 gastos)...' });
          await seedDatabaseQuick();
          setMessage({ type: 'success', text: '¡Siembra rápida completada exitosamente!' });
          break;

        case 'complete':
          setOperation('Siembra Completa');
          setMessage({ type: 'info', text: 'Iniciando siembra completa (15 usuarios, 20 clientes, 2,480 eventos, 24,800 gastos)...' });
          await seedDatabaseComplete();
          setMessage({ type: 'success', text: '¡Siembra completa finalizada exitosamente!' });
          break;

        case 'clear':
          setOperation('Limpieza');
          setMessage({ type: 'info', text: 'Limpiando base de datos...' });
          await clearDatabase();
          setMessage({ type: 'success', text: 'Base de datos limpiada correctamente' });
          break;
      }

      await loadStats();
    } catch (error) {
      console.error(`Error en ${operationType}:`, error);
      setMessage({ 
        type: 'error', 
        text: `Error durante ${operation.toLowerCase()}: ${error instanceof Error ? error.message : 'Error desconocido'}` 
      });
    } finally {
      setLoading(false);
      setOperation('');
    }
  };

  const confirmClear = () => {
    if (window.confirm('⚠️ ADVERTENCIA: Esta acción eliminará TODOS los datos de la base de datos de forma permanente.\n\n¿Estás seguro de que deseas continuar?')) {
      handleOperation('clear');
    }
  };

  const totalRecords = stats.users + stats.clients + stats.events + stats.expenses + stats.incomes + stats.activityLogs;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Database className="w-8 h-8 text-blue-600" />
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Generador de Datos</h2>
            <p className="text-slate-600">Herramientas para poblar la base de datos con datos de prueba</p>
          </div>
        </div>
        <button
          onClick={loadStats}
          disabled={loading}
          className="flex items-center px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Actualizar
        </button>
      </div>

      {/* Estadísticas Actuales */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Estado Actual de la Base de Datos</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-blue-900">{stats.users.toLocaleString()}</p>
            <p className="text-sm text-blue-600">Usuarios</p>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <Building2 className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-green-900">{stats.clients.toLocaleString()}</p>
            <p className="text-sm text-green-600">Clientes</p>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Calendar className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-purple-900">{stats.events.toLocaleString()}</p>
            <p className="text-sm text-purple-600">Eventos</p>
          </div>
          
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <Receipt className="w-6 h-6 text-orange-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-orange-900">{stats.expenses.toLocaleString()}</p>
            <p className="text-sm text-orange-600">Gastos</p>
          </div>
          
          <div className="text-center p-4 bg-emerald-50 rounded-lg">
            <Package className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-emerald-900">{stats.incomes.toLocaleString()}</p>
            <p className="text-sm text-emerald-600">Ingresos</p>
          </div>
          
          <div className="text-center p-4 bg-slate-50 rounded-lg">
            <Activity className="w-6 h-6 text-slate-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-slate-900">{stats.activityLogs.toLocaleString()}</p>
            <p className="text-sm text-slate-600">Logs</p>
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-600">Total de Registros:</span>
            <span className="text-lg font-bold text-slate-900">{totalRecords.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Mensaje de Estado */}
      {message && (
        <div className={`rounded-lg p-4 ${
          message.type === 'success' ? 'bg-green-50 border border-green-200' :
          message.type === 'error' ? 'bg-red-50 border border-red-200' :
          'bg-blue-50 border border-blue-200'
        }`}>
          <div className="flex items-center">
            {message.type === 'success' && <CheckCircle className="w-5 h-5 text-green-400 mr-2" />}
            {message.type === 'error' && <AlertTriangle className="w-5 h-5 text-red-400 mr-2" />}
            {message.type === 'info' && <Loader className="w-5 h-5 text-blue-400 mr-2 animate-spin" />}
            <p className={`${
              message.type === 'success' ? 'text-green-800' :
              message.type === 'error' ? 'text-red-800' :
              'text-blue-800'
            }`}>
              {message.text}
            </p>
          </div>
        </div>
      )}

      {/* Operaciones de Siembra */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Siembra Rápida */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Zap className="w-6 h-6 text-yellow-600" />
            <h3 className="text-lg font-semibold text-slate-900">Siembra Rápida</h3>
          </div>
          
          <div className="space-y-3 mb-6">
            <p className="text-sm text-slate-600">Genera un conjunto básico de datos para pruebas rápidas:</p>
            <ul className="text-sm text-slate-600 space-y-1">
              <li>• 10 usuarios de prueba</li>
              <li>• 5 clientes mexicanos</li>
              <li>• 50 eventos (10 por cliente)</li>
              <li>• 250 gastos (5 por evento)</li>
            </ul>
            <p className="text-xs text-slate-500">⏱️ Tiempo estimado: 30 segundos</p>
          </div>
          
          <button
            onClick={() => handleOperation('quick')}
            disabled={loading}
            className="w-full flex items-center justify-center px-4 py-3 bg-yellow-600 hover:bg-yellow-700 disabled:bg-slate-300 text-white font-medium rounded-lg transition-colors"
          >
            {loading && operation === 'Siembra Rápida' ? (
              <Loader className="w-5 h-5 animate-spin mr-2" />
            ) : (
              <Zap className="w-5 h-5 mr-2" />
            )}
            {loading && operation === 'Siembra Rápida' ? 'Generando...' : 'Iniciar Siembra Rápida'}
          </button>
        </div>

        {/* Siembra Completa */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Package className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-semibold text-slate-900">Siembra Completa</h3>
          </div>
          
          <div className="space-y-3 mb-6">
            <p className="text-sm text-slate-600">Genera el conjunto completo de datos según especificaciones:</p>
            <ul className="text-sm text-slate-600 space-y-1">
              <li>• 15 usuarios con roles variados</li>
              <li>• 20 clientes mexicanos realistas</li>
              <li>• 2,480 eventos (124 por cliente)</li>
              <li>• 24,800 gastos (10 por evento)</li>
            </ul>
            <p className="text-xs text-slate-500">⏱️ Tiempo estimado: 5-10 minutos</p>
          </div>
          
          <button
            onClick={() => handleOperation('complete')}
            disabled={loading}
            className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-medium rounded-lg transition-colors"
          >
            {loading && operation === 'Siembra Completa' ? (
              <Loader className="w-5 h-5 animate-spin mr-2" />
            ) : (
              <Package className="w-5 h-5 mr-2" />
            )}
            {loading && operation === 'Siembra Completa' ? 'Generando...' : 'Iniciar Siembra Completa'}
          </button>
        </div>
      </div>

      {/* Operaciones de Limpieza */}
      <div className="bg-white rounded-xl shadow-sm border border-red-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Trash2 className="w-6 h-6 text-red-600" />
          <h3 className="text-lg font-semibold text-slate-900">Limpiar Base de Datos</h3>
        </div>
        
        <div className="space-y-3 mb-6">
          <p className="text-sm text-slate-600">
            Elimina todos los datos de prueba de la base de datos de forma permanente.
          </p>
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-800 font-medium">
              ⚠️ ADVERTENCIA: Esta acción no se puede deshacer
            </p>
          </div>
        </div>
        
        <button
          onClick={confirmClear}
          disabled={loading || totalRecords === 0}
          className="flex items-center justify-center px-4 py-3 bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white font-medium rounded-lg transition-colors"
        >
          {loading && operation === 'Limpieza' ? (
            <Loader className="w-5 h-5 animate-spin mr-2" />
          ) : (
            <Trash2 className="w-5 h-5 mr-2" />
          )}
          {loading && operation === 'Limpieza' ? 'Limpiando...' : 'Limpiar Base de Datos'}
        </button>
      </div>

      {/* Información Adicional */}
      <div className="bg-slate-50 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-3">Información sobre los Datos Generados</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-600">
          <div>
            <h4 className="font-medium text-slate-900 mb-2">Usuarios de Prueba</h4>
            <ul className="space-y-1">
              <li>• Nombres mexicanos realistas</li>
              <li>• Distribución de roles: Admin, Ejecutivo, Visualizador</li>
              <li>• Estados variados: Activo, Inactivo, Bloqueado</li>
              <li>• Fechas de creación distribuidas</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-slate-900 mb-2">Clientes Mexicanos</h4>
            <ul className="space-y-1">
              <li>• Razones sociales con SA de CV, SAPI de CV</li>
              <li>• RFC válidos de 12 caracteres</li>
              <li>• Direcciones con códigos postales reales</li>
              <li>• Sectores empresariales variados</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-slate-900 mb-2">Eventos</h4>
            <ul className="space-y-1">
              <li>• Códigos únicos por cliente y año</li>
              <li>• Tipos realistas: conferencias, seminarios, etc.</li>
              <li>• Montos entre $10,000 - $500,000 MXN</li>
              <li>• Estados de pago distribuidos</li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-medium text-slate-900 mb-2">Gastos</h4>
            <ul className="space-y-1">
              <li>• 5 categorías: Combustible, Materiales, etc.</li>
              <li>• Montos realistas por categoría</li>
              <li>• Números de recibo únicos</li>
              <li>• Métodos de pago variados</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};