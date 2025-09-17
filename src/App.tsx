import React from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { AuthContainer } from './components/auth/AuthContainer';
import { AuthGuard } from './components/auth/AuthGuard';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import './styles/design-system.css';

const AppContent: React.FC = () => {
  const { user, loading, initialized } = useAuth();
  const [currentPage, setCurrentPage] = React.useState('dashboard');

  // Detectar página actual desde URL (simplificado)
  React.useEffect(() => {
    const path = window.location.pathname;
    if (path.includes('/admin')) {
      setCurrentPage('admin');
    } else {
      setCurrentPage('dashboard');
    }
  }, []);

  // Mostrar pantalla de carga durante inicialización
  if (!initialized || loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-slate-600">Cargando aplicación...</p>
        </div>
      </div>
    );
  }

  // Mostrar pantalla de autenticación si no hay usuario
  if (!user) {
    return <AuthContainer />;
  }

  // Mostrar aplicación principal
  return (
    <AuthGuard>
      <Layout currentPage={currentPage}>
        {currentPage === 'admin' ? <AdminDashboard /> : <Dashboard />}
      </Layout>
    </AuthGuard>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;