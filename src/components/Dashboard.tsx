import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { formatCurrency } from '../utils/financial';
import { IncomeChart3D } from './charts/IncomeChart3D';
import { ExpenseChart3D } from './charts/ExpenseChart3D';
import { ProfitChart3D } from './charts/ProfitChart3D';
import { MonthlyEventsChart } from './charts/MonthlyEventsChart';
import {
  TrendingUp,
  TrendingDown,
  Calendar,
  Users,
  DollarSign,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';

interface DashboardStats {
  totalEvents: number;
  totalClients: number;
  totalIncome: number;
  totalExpenses: number;
  totalProfit: number;
  pendingPayments: number;
  overdueEvents: number;
  monthlyGrowth: number;
}

interface ChartData {
  incomes: Array<{ label: string; value: number; color: string }>;
  expenses: Array<{ label: string; value: number; color: string }>;
  profits: Array<{ month: string; profit: number; income: number; expenses: number }>;
  monthlyEvents: Array<{ month: string; count: number }>;
}

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    totalEvents: 0,
    totalClients: 0,
    totalIncome: 0,
    totalExpenses: 0,
    totalProfit: 0,
    pendingPayments: 0,
    overdueEvents: 0,
    monthlyGrowth: 0
  });
  const [chartData, setChartData] = useState<ChartData>({
    incomes: [],
    expenses: [],
    profits: [],
    monthlyEvents: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Test Supabase connection first
      try {
        const { error: connectionError } = await supabase
          .from('events')
          .select('id')
          .limit(1);

        if (connectionError) {
          if (connectionError.code === 'PGRST116') {
            // Table doesn't exist - show setup message
            setError('Base de datos no configurada. Por favor, conecta tu proyecto a Supabase y ejecuta las migraciones.');
            return;
          } else {
            // Other database errors
            throw connectionError;
          }
        }
      } catch (fetchError) {
        // Network/connection errors
        if (fetchError instanceof TypeError && fetchError.message.includes('Failed to fetch')) {
          setError('Error de conexión con Supabase. Verifica tu configuración de red y las variables de entorno.');
          return;
        }
        throw fetchError;
      }

      // Cargar estadísticas generales
      const [
        { count: eventsCount },
        { count: clientsCount },
        eventsData,
        expensesData
      ] = await Promise.all([
        supabase.from('events').select('*', { count: 'exact', head: true }),
        supabase.from('clients').select('*', { count: 'exact', head: true }),
        supabase.from('events').select('total, status_pago, created_at'),
        supabase.from('expenses').select('monto_a_pagar, category, created_at').is('deleted_at', null)
      ]);

      if (eventsData.error) throw eventsData.error;
      if (expensesData.error) throw expensesData.error;

      const events = eventsData.data || [];
      const expenses = expensesData.data || [];

      // Calcular métricas
      const totalIncome = events.reduce((sum, event) => sum + (event.total || 0), 0);
      const totalExpenses = expenses.reduce((sum, expense) => sum + expense.monto_a_pagar, 0);
      const totalProfit = totalIncome - totalExpenses;

      const pendingPayments = events.filter(e => 
        e.status_pago === 'Pago Pendiente' || e.status_pago === 'Pendiente Facturar'
      ).length;

      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const overdueEvents = events.filter(e => 
        e.status_pago !== 'Pagado' && new Date(e.created_at) < thirtyDaysAgo
      ).length;

      // Crecimiento mensual (simplificado)
      const currentMonth = events.filter(e => 
        new Date(e.created_at).getMonth() === now.getMonth()
      ).length;
      const lastMonth = events.filter(e => 
        new Date(e.created_at).getMonth() === now.getMonth() - 1
      ).length;
      const monthlyGrowth = lastMonth > 0 ? ((currentMonth - lastMonth) / lastMonth) * 100 : 0;

      setStats({
        totalEvents: eventsCount || 0,
        totalClients: clientsCount || 0,
        totalIncome,
        totalExpenses,
        totalProfit,
        pendingPayments,
        overdueEvents,
        monthlyGrowth
      });

      // Preparar datos para gráficos
      prepareChartData(events, expenses);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setError('Error al cargar los datos del dashboard');
    } finally {
      setLoading(false);
    }
  };

  const prepareChartData = (events: any[], expenses: any[]) => {
    // Datos de ingresos por estado de pago
    const incomesByStatus = events.reduce((acc, event) => {
      const status = event.status_pago || 'Sin estado';
      acc[status] = (acc[status] || 0) + (event.total || 0);
      return acc;
    }, {} as Record<string, number>);

    const incomeColors = {
      'Pagado': '#10B981',
      'Pago Pendiente': '#3B82F6',
      'Pendiente Facturar': '#F59E0B',
      'Vencido': '#EF4444'
    };

    const incomes = Object.entries(incomesByStatus).map(([status, value]) => ({
      label: status,
      value: value as number,
      color: incomeColors[status as keyof typeof incomeColors] || '#6B7280'
    }));

    // Datos de gastos por categoría
    const expensesByCategory = expenses.reduce((acc, expense) => {
      const category = expense.category || 'Sin categoría';
      acc[category] = (acc[category] || 0) + expense.monto_a_pagar;
      return acc;
    }, {} as Record<string, number>);

    const expenseColors = {
      'Combustible/Peaje': '#EF4444',
      'Materiales': '#3B82F6',
      'Provisiones': '#10B981',
      'RH': '#8B5CF6',
      'SPs': '#F59E0B'
    };

    const expensesChart = Object.entries(expensesByCategory).map(([category, value]) => ({
      label: category,
      value: value as number,
      color: expenseColors[category as keyof typeof expenseColors] || '#6B7280'
    }));

    // Datos de rentabilidad por mes (últimos 12 meses)
    const profits = Array.from({ length: 12 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (11 - i));
      const month = date.toLocaleDateString('es-MX', { month: 'short' });
      
      const monthEvents = events.filter(e => {
        const eventDate = new Date(e.created_at);
        return eventDate.getMonth() === date.getMonth() && 
               eventDate.getFullYear() === date.getFullYear();
      });

      const monthExpenses = expenses.filter(e => {
        const expenseDate = new Date(e.created_at);
        return expenseDate.getMonth() === date.getMonth() && 
               expenseDate.getFullYear() === date.getFullYear();
      });

      const income = monthEvents.reduce((sum, e) => sum + (e.total || 0), 0);
      const expense = monthExpenses.reduce((sum, e) => sum + e.monto_a_pagar, 0);

      return {
        month,
        profit: income - expense,
        income,
        expenses: expense
      };
    });

    // Eventos por mes
    const monthlyEvents = Array.from({ length: 12 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - (11 - i));
      const month = date.toLocaleDateString('es-MX', { month: 'short' });
      
      const count = events.filter(e => {
        const eventDate = new Date(e.created_at);
        return eventDate.getMonth() === date.getMonth() && 
               eventDate.getFullYear() === date.getFullYear();
      }).length;

      return { month, count };
    });

    setChartData({
      incomes,
      expenses: expensesChart,
      profits,
      monthlyEvents
    });
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center space-y-4">
            <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
            <p className="text-slate-600">Cargando dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-400 mr-2" />
            <p className="text-red-800">{error}</p>
          </div>
          <button
            onClick={loadDashboardData}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Eventos Totales',
      value: stats.totalEvents.toLocaleString(),
      icon: Calendar,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      label: 'Clientes Activos',
      value: stats.totalClients.toLocaleString(),
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      label: 'Ingresos Totales',
      value: formatCurrency(stats.totalIncome),
      icon: TrendingUp,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-100'
    },
    {
      label: 'Gastos Totales',
      value: formatCurrency(stats.totalExpenses),
      icon: TrendingDown,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    },
    {
      label: 'Utilidad Total',
      value: formatCurrency(stats.totalProfit),
      icon: DollarSign,
      color: stats.totalProfit >= 0 ? 'text-green-600' : 'text-red-600',
      bgColor: stats.totalProfit >= 0 ? 'bg-green-100' : 'bg-red-100'
    },
    {
      label: 'Pagos Pendientes',
      value: stats.pendingPayments.toLocaleString(),
      icon: AlertTriangle,
      color: 'text-amber-600',
      bgColor: 'bg-amber-100'
    }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600">Bienvenido, {user?.username || user?.email}</p>
        </div>
        <button
          onClick={loadDashboardData}
          className="flex items-center px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Actualizar
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">{stat.label}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
                </div>
                <div className={`${stat.bgColor} p-3 rounded-lg`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Alerts */}
      {(stats.overdueEvents > 0 || stats.pendingPayments > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stats.overdueEvents > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 text-red-400 mr-2" />
                <div>
                  <h3 className="font-medium text-red-800">Eventos Vencidos</h3>
                  <p className="text-sm text-red-600">
                    {stats.overdueEvents} eventos tienen pagos vencidos que requieren seguimiento.
                  </p>
                </div>
              </div>
            </div>
          )}

          {stats.pendingPayments > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex items-center">
                <AlertTriangle className="w-5 h-5 text-amber-400 mr-2" />
                <div>
                  <h3 className="font-medium text-amber-800">Pagos Pendientes</h3>
                  <p className="text-sm text-amber-600">
                    {stats.pendingPayments} eventos están esperando pagos o facturación.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Ingresos por Estado</h2>
          <IncomeChart3D data={chartData.incomes} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Gastos por Categoría</h2>
          <ExpenseChart3D data={chartData.expenses} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Rentabilidad Mensual</h2>
          <ProfitChart3D data={chartData.profits} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-semibold text-slate-900 mb-4">Eventos por Mes</h2>
          <MonthlyEventsChart data={chartData.monthlyEvents} />
        </div>
      </div>

      {/* Growth indicator */}
      {stats.monthlyGrowth !== 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-center space-x-4">
            <div className="text-center">
              <p className="text-sm font-medium text-slate-600">Crecimiento Mensual</p>
              <div className="flex items-center justify-center space-x-2 mt-2">
                {stats.monthlyGrowth > 0 ? (
                  <TrendingUp className="w-5 h-5 text-green-600" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-red-600" />
                )}
                <span className={`text-2xl font-bold ${
                  stats.monthlyGrowth > 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stats.monthlyGrowth > 0 ? '+' : ''}{stats.monthlyGrowth.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};