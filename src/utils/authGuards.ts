import type { UserRole } from '../types/database';
import type { Permission } from '../types/auth';
import { ROLE_PERMISSIONS } from './authConfig';

// Verificar si un usuario tiene un permiso específico
export const hasPermission = (
  userRole: UserRole | undefined,
  permission: Permission
): boolean => {
  if (!userRole) return false;
  
  const rolePermissions = ROLE_PERMISSIONS[userRole];
  return rolePermissions.includes(permission as never);
};

// Verificar si un usuario puede acceder a una ruta
export const canAccessRoute = (
  userRole: UserRole | undefined,
  allowedRoles: UserRole[]
): boolean => {
  if (!userRole) return false;
  return allowedRoles.includes(userRole);
};

// Verificar operaciones CRUD específicas
export const canRead = (userRole: UserRole | undefined): boolean => 
  hasPermission(userRole, 'read');

export const canWrite = (userRole: UserRole | undefined): boolean => 
  hasPermission(userRole, 'write');

export const canDelete = (userRole: UserRole | undefined): boolean => 
  hasPermission(userRole, 'delete');

export const canAdmin = (userRole: UserRole | undefined): boolean => 
  hasPermission(userRole, 'admin');

// Guards específicos para módulos
export const canManageUsers = (userRole: UserRole | undefined): boolean =>
  userRole === 'Administrador';

export const canManageEvents = (userRole: UserRole | undefined): boolean =>
  userRole === 'Administrador' || userRole === 'Ejecutivo';

export const canViewFinancials = (userRole: UserRole | undefined): boolean =>
  userRole === 'Administrador' || userRole === 'Ejecutivo';

export const canManageClients = (userRole: UserRole | undefined): boolean =>
  userRole === 'Administrador' || userRole === 'Ejecutivo';

export const canViewActivityLog = (userRole: UserRole | undefined): boolean =>
  userRole === 'Administrador';

export const canGenerateData = (userRole: UserRole | undefined): boolean =>
  userRole === 'Administrador';

export const canAccessDatabaseTools = (userRole: UserRole | undefined): boolean =>
  userRole === 'Administrador';

// Filtrar menús basado en permisos
export const getAvailableMenuItems = (userRole: UserRole | undefined) => {
  const baseItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'BarChart3', path: '/' }
  ];

  if (canViewFinancials(userRole)) {
    baseItems.push(
      { id: 'billing', label: 'Facturación', icon: 'FileText', path: '/billing' },
      { id: 'events', label: 'Eventos', icon: 'Calendar', path: '/events' }
    );
  }

  if (canManageClients(userRole)) {
    baseItems.push(
      { id: 'clients', label: 'Clientes', icon: 'Users', path: '/clients' }
    );
  }

  if (canViewActivityLog(userRole)) {
    baseItems.push(
      { id: 'activity', label: 'Actividad', icon: 'Activity', path: '/activity' }
    );
  }

  if (canAdmin(userRole)) {
    baseItems.push(
      { id: 'admin', label: 'Administración', icon: 'Settings', path: '/admin' }
    );
  }

  return baseItems;
};

// Mensaje de error para permisos insuficientes
export const getPermissionErrorMessage = (
  requiredRole?: UserRole[],
  requiredPermission?: Permission
): string => {
  if (requiredRole) {
    return `Acceso denegado. Se requiere uno de los siguientes roles: ${requiredRole.join(', ')}`;
  }
  
  if (requiredPermission) {
    return `Acceso denegado. Se requiere el permiso: ${requiredPermission}`;
  }
  
  return 'Acceso denegado. Permisos insuficientes.';
};