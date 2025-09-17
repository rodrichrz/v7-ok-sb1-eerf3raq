import type { AuthConfig, DevTestUser } from '../types/auth';

// Configuración de autenticación basada en variables de entorno
export const authConfig: AuthConfig = {
  mode: (import.meta.env.VITE_AUTH_MODE as 'development' | 'production') || 'development',
  enableRoleSelector: import.meta.env.VITE_ENABLE_ROLE_SELECTOR === 'true',
  sessionTimeout: parseInt(import.meta.env.VITE_SESSION_TIMEOUT || '480', 10), // 8 horas por defecto
  maxLoginAttempts: parseInt(import.meta.env.VITE_MAX_LOGIN_ATTEMPTS || '5', 10),
  blockDuration: 15 // 15 minutos de bloqueo
};

// Usuarios de prueba para desarrollo
export const DEV_TEST_USERS: DevTestUser[] = [
  {
    email: 'admin@made.com',
    password: 'admin123',
    role: 'Administrador',
    username: 'Administrador MADE'
  },
  {
    email: 'admin2@made.com',
    password: 'admin456',
    role: 'Administrador',
    username: 'Admin Secundario'
  },
  {
    email: 'ejecutivo@made.com',
    password: 'ejecutivo123',
    role: 'Ejecutivo',
    username: 'Ejecutivo Principal'
  },
  {
    email: 'proyectos@made.com',
    password: 'proyectos123',
    role: 'Ejecutivo',
    username: 'Gestor de Proyectos'
  },
  {
    email: 'regional@made.com',
    password: 'regional123',
    role: 'Ejecutivo',
    username: 'Ejecutivo Regional'
  },
  {
    email: 'visualizador@made.com',
    password: 'visualizador123',
    role: 'Visualizador',
    username: 'Visualizador General'
  },
  {
    email: 'consultor@made.com',
    password: 'consultor123',
    role: 'Visualizador',
    username: 'Consultor Externo'
  },
  {
    email: 'auditor@made.com',
    password: 'auditor123',
    role: 'Visualizador',
    username: 'Auditor Interno'
  },
  {
    email: 'inactivo@made.com',
    password: 'inactivo123',
    role: 'Visualizador',
    username: 'Usuario Inactivo'
  },
  {
    email: 'bloqueado@made.com',
    password: 'bloqueado123',
    role: 'Ejecutivo',
    username: 'Usuario Bloqueado'
  }
];

// Permisos por rol
export const ROLE_PERMISSIONS = {
  Administrador: ['read', 'write', 'delete', 'admin'],
  Ejecutivo: ['read', 'write'],
  Visualizador: ['read']
} as const;

// Rutas protegidas por rol
export const PROTECTED_ROUTES = {
  admin: ['Administrador'],
  management: ['Administrador', 'Ejecutivo'],
  readonly: ['Administrador', 'Ejecutivo', 'Visualizador']
} as const;

// Validar configuración de autenticación
export const validateAuthConfig = (): string[] => {
  const errors: string[] = [];

  if (!authConfig.mode || !['development', 'production'].includes(authConfig.mode)) {
    errors.push('VITE_AUTH_MODE must be either "development" or "production"');
  }

  if (authConfig.sessionTimeout < 1 || authConfig.sessionTimeout > 1440) {
    errors.push('VITE_SESSION_TIMEOUT must be between 1 and 1440 minutes');
  }

  if (authConfig.maxLoginAttempts < 1 || authConfig.maxLoginAttempts > 10) {
    errors.push('VITE_MAX_LOGIN_ATTEMPTS must be between 1 and 10');
  }

  return errors;
};

// Obtener usuario de prueba por email
export const getDevTestUser = (email: string): DevTestUser | undefined => {
  return DEV_TEST_USERS.find(user => user.email === email);
};

// Verificar si el email es de usuario de prueba
export const isDevTestUser = (email: string): boolean => {
  return DEV_TEST_USERS.some(user => user.email === email);
};