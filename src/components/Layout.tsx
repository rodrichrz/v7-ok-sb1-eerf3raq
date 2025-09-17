import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getAvailableMenuItems } from '../utils/authGuards';
import {
  BarChart3,
  FileText,
  Calendar,
  Users,
  Activity,
  Settings,
  LogOut,
  Menu,
  X,
  User,
  Shield
} from 'lucide-react';

const iconMap = {
  BarChart3,
  FileText,
  Calendar,
  Users,
  Activity,
  Settings
};

interface LayoutProps {
  children: React.ReactNode;
  currentPage?: string;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentPage = 'dashboard' }) => {
  const { user, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const menuItems = getAvailableMenuItems(user?.role);

  // Agregar item de administración si es admin
  const allMenuItems = user?.role === 'Administrador' 
    ? [...menuItems, { id: 'admin', label: 'Administración', icon: 'Settings', path: '/admin' }]
    : menuItems;

  const handleSignOut = async () => {
    await signOut();
  };

  const getRoleIcon = (role?: string) => {
    switch (role) {
      case 'Administrador': return <Shield className="w-4 h-4 text-red-600" />;
      case 'Ejecutivo': return <User className="w-4 h-4 text-blue-600" />;
      case 'Visualizador': return <User className="w-4 h-4 text-green-600" />;
      default: return <User className="w-4 h-4 text-gray-600" />;
    }
  };

  const getRoleBadgeColor = (role?: string) => {
    switch (role) {
      case 'Administrador': return 'bg-red-100 text-red-800';
      case 'Ejecutivo': return 'bg-blue-100 text-blue-800';
      case 'Visualizador': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        
        {/* Sidebar header */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <h1 className="font-bold text-slate-900 text-lg">MADE Events</h1>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-md hover:bg-slate-100 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {allMenuItems.map((item) => {
            const Icon = iconMap[item.icon as keyof typeof iconMap];
            const isActive = currentPage === item.id;
            
            return (
              <a
                key={item.id}
                href={item.path}
                className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* User info at bottom */}
        <div className="p-4 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center">
                {getRoleIcon(user?.role)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">
                  {user?.username || user?.email}
                </p>
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getRoleBadgeColor(user?.role)}`}>
                  {user?.role}
                </span>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-md transition-colors"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Mobile header */}
        <div className="lg:hidden">
          <div className="flex items-center justify-between h-16 px-4 bg-white border-b border-slate-200">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-md hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-semibold text-slate-900">MADE Events</h1>
            <div className="w-10"></div> {/* Spacer for centering */}
          </div>
        </div>

        {/* Page content */}
        <main className="min-h-screen bg-slate-50">
          {children}
        </main>
      </div>
    </div>
  );
};