import type { User as SupabaseUser } from '@supabase/supabase-js';
import type { UserRole, UserStatus } from './database';

export interface AuthUser extends SupabaseUser {
  role?: UserRole;
  status?: UserStatus;
  username?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials extends LoginCredentials {
  username: string;
  role: UserRole;
}

export interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  initialized: boolean;
  error: string | null;
  sessionTimeout?: number;
  loginAttempts: number;
  isBlocked: boolean;
}

export interface AuthContextType extends AuthState {
  signIn: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  signUp: (credentials: RegisterCredentials) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  resetError: () => void;
  selectRole: (role: UserRole) => Promise<void>; // Para modo desarrollo
}

// Configuración de autenticación
export interface AuthConfig {
  mode: 'development' | 'production';
  enableRoleSelector: boolean;
  sessionTimeout: number; // minutos
  maxLoginAttempts: number;
  blockDuration: number; // minutos
}

// Tipos para desarrollo
export interface DevTestUser {
  email: string;
  password: string;
  role: UserRole;
  username: string;
}

// Permisos por rol
export type Permission = 'read' | 'write' | 'delete' | 'admin';

export interface RolePermissions {
  [key: string]: Permission[];
}

// Constantes de autenticación
export const AUTH_CONSTANTS = {
  LOCAL_STORAGE_KEYS: {
    LOGIN_ATTEMPTS: 'made_login_attempts',
    LAST_ATTEMPT: 'made_last_attempt',
    SESSION_START: 'made_session_start',
    SELECTED_ROLE: 'made_selected_role'
  },
  EVENTS: {
    SESSION_EXPIRED: 'made_session_expired',
    FORCE_LOGOUT: 'made_force_logout'
  },
  TIMEOUTS: {
    RETRY_DELAY: 1000,
    SESSION_WARNING: 300000, // 5 minutos antes del timeout
    CLEANUP_INTERVAL: 60000 // 1 minuto
  }
} as const;