import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import type { AuthUser, AuthContextType, LoginCredentials, RegisterCredentials, AuthState } from '../types/auth';
import type { UserRole } from '../types/database';
import { authConfig, DEV_TEST_USERS, getDevTestUser } from '../utils/authConfig';
import { AUTH_CONSTANTS } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Circuit breaker para prevenir loops infinitos
class AuthCircuitBreaker {
  private failures = 0;
  private lastFailTime = 0;
  private readonly maxFailures = 3;
  private readonly timeout = 30000; // 30 segundos

  canProceed(): boolean {
    if (this.failures < this.maxFailures) return true;
    
    const now = Date.now();
    if (now - this.lastFailTime > this.timeout) {
      this.reset();
      return true;
    }
    
    return false;
  }

  recordFailure(): void {
    this.failures++;
    this.lastFailTime = Date.now();
  }

  reset(): void {
    this.failures = 0;
    this.lastFailTime = 0;
  }
}

const circuitBreaker = new AuthCircuitBreaker();

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    initialized: false,
    error: null,
    sessionTimeout: undefined,
    loginAttempts: 0,
    isBlocked: false
  });

  // Session timeout management
  const setupSessionTimeout = useCallback(() => {
    if (state.sessionTimeout) {
      clearTimeout(state.sessionTimeout);
    }

    const timeout = setTimeout(() => {
      console.warn('Sesión expirada por inactividad');
      signOut();
    }, authConfig.sessionTimeout * 60 * 1000);

    setState(prev => ({ ...prev, sessionTimeout: timeout }));
  }, []);

  const clearSessionTimeout = useCallback(() => {
    if (state.sessionTimeout) {
      clearTimeout(state.sessionTimeout);
      setState(prev => ({ ...prev, sessionTimeout: undefined }));
    }
  }, [state.sessionTimeout]);

  // Rate limiting para login
  const checkLoginAttempts = (): boolean => {
    const attemptsStr = localStorage.getItem(AUTH_CONSTANTS.LOCAL_STORAGE_KEYS.LOGIN_ATTEMPTS);
    const lastAttemptStr = localStorage.getItem(AUTH_CONSTANTS.LOCAL_STORAGE_KEYS.LAST_ATTEMPT);
    
    if (!attemptsStr || !lastAttemptStr) return true;

    const attempts = parseInt(attemptsStr, 10);
    const lastAttempt = parseInt(lastAttemptStr, 10);
    const now = Date.now();

    // Reset después del tiempo de bloqueo
    if (now - lastAttempt > authConfig.blockDuration * 60 * 1000) {
      localStorage.removeItem(AUTH_CONSTANTS.LOCAL_STORAGE_KEYS.LOGIN_ATTEMPTS);
      localStorage.removeItem(AUTH_CONSTANTS.LOCAL_STORAGE_KEYS.LAST_ATTEMPT);
      return true;
    }

    return attempts < authConfig.maxLoginAttempts;
  };

  const recordLoginAttempt = (successful: boolean): void => {
    if (successful) {
      localStorage.removeItem(AUTH_CONSTANTS.LOCAL_STORAGE_KEYS.LOGIN_ATTEMPTS);
      localStorage.removeItem(AUTH_CONSTANTS.LOCAL_STORAGE_KEYS.LAST_ATTEMPT);
      setState(prev => ({ ...prev, loginAttempts: 0, isBlocked: false }));
    } else {
      const attemptsStr = localStorage.getItem(AUTH_CONSTANTS.LOCAL_STORAGE_KEYS.LOGIN_ATTEMPTS);
      const attempts = attemptsStr ? parseInt(attemptsStr, 10) + 1 : 1;
      
      localStorage.setItem(AUTH_CONSTANTS.LOCAL_STORAGE_KEYS.LOGIN_ATTEMPTS, attempts.toString());
      localStorage.setItem(AUTH_CONSTANTS.LOCAL_STORAGE_KEYS.LAST_ATTEMPT, Date.now().toString());
      
      setState(prev => ({ 
        ...prev, 
        loginAttempts: attempts,
        isBlocked: attempts >= authConfig.maxLoginAttempts 
      }));
    }
  };

  // Desarrollo: Seleccionar rol sin autenticación real
  const selectRole = async (role: UserRole): Promise<void> => {
    if (authConfig.mode !== 'development') {
      throw new Error('Role selector only available in development mode');
    }

    const testUser = DEV_TEST_USERS.find(u => u.role === role);
    if (!testUser) {
      throw new Error(`No test user found for role: ${role}`);
    }

    const mockUser: AuthUser = {
      id: `dev-${role.toLowerCase()}`,
      email: testUser.email,
      role: testUser.role,
      username: testUser.username,
      aud: 'authenticated',
      created_at: new Date().toISOString(),
      app_metadata: {},
      user_metadata: {},
      status: 'Activo'
    };

    localStorage.setItem(AUTH_CONSTANTS.LOCAL_STORAGE_KEYS.SELECTED_ROLE, role);
    setState(prev => ({ ...prev, user: mockUser, error: null }));
    setupSessionTimeout();

    // Log actividad
    await logActivity('LOGIN', 'users', mockUser.id, {
      email: mockUser.email,
      role: mockUser.role,
      mode: 'development'
    });
  };

  // Login real con Supabase
  const signIn = async (credentials: LoginCredentials): Promise<{ success: boolean; error?: string }> => {
    if (!circuitBreaker.canProceed()) {
      return { success: false, error: 'Demasiados intentos fallidos. Intente más tarde.' };
    }

    if (!checkLoginAttempts()) {
      return { 
        success: false, 
        error: `Cuenta bloqueada por ${authConfig.blockDuration} minutos debido a demasiados intentos fallidos.` 
      };
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      // En modo desarrollo, verificar usuarios de prueba
      if (authConfig.mode === 'development') {
        const testUser = getDevTestUser(credentials.email);
        if (testUser && testUser.password === credentials.password) {
          const mockUser: AuthUser = {
            id: `dev-${testUser.email}`,
            email: testUser.email,
            role: testUser.role,
            username: testUser.username,
            aud: 'authenticated',
            created_at: new Date().toISOString(),
            app_metadata: {},
            user_metadata: {},
            status: 'Activo'
          };

          setState(prev => ({ ...prev, user: mockUser, loading: false, error: null }));
          recordLoginAttempt(true);
          setupSessionTimeout();

          await logActivity('LOGIN', 'users', mockUser.id, {
            email: mockUser.email,
            role: mockUser.role,
            mode: 'development'
          });

          circuitBreaker.reset();
          return { success: true };
        }
      }

      // Login real con Supabase
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password
      });

      if (error) {
        recordLoginAttempt(false);
        circuitBreaker.recordFailure();
        setState(prev => ({ ...prev, loading: false, error: error.message }));
        return { success: false, error: error.message };
      }

      if (data.user) {
        recordLoginAttempt(true);
        circuitBreaker.reset();
        setupSessionTimeout();

        await logActivity('LOGIN', 'users', data.user.id, {
          email: data.user.email,
          mode: 'production'
        });
      }

      return { success: true };
    } catch (error) {
      recordLoginAttempt(false);
      circuitBreaker.recordFailure();
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
      return { success: false, error: errorMessage };
    }
  };

  // Registro de usuarios
  const signUp = async (credentials: RegisterCredentials): Promise<{ success: boolean; error?: string }> => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const { data, error } = await supabase.auth.signUp({
        email: credentials.email,
        password: credentials.password,
        options: {
          data: {
            username: credentials.username,
            role: credentials.role
          }
        }
      });

      if (error) {
        setState(prev => ({ ...prev, loading: false, error: error.message }));
        return { success: false, error: error.message };
      }

      setState(prev => ({ ...prev, loading: false }));
      return { success: true };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      setState(prev => ({ ...prev, loading: false, error: errorMessage }));
      return { success: false, error: errorMessage };
    }
  };

  // Logout
  const signOut = async (): Promise<void> => {
    try {
      const currentUser = state.user;
      
      if (currentUser) {
        await logActivity('LOGOUT', 'users', currentUser.id, {
          email: currentUser.email,
          role: currentUser.role
        });
      }

      clearSessionTimeout();
      
      if (authConfig.mode === 'production') {
        await supabase.auth.signOut();
      }

      // Limpiar datos locales
      localStorage.removeItem(AUTH_CONSTANTS.LOCAL_STORAGE_KEYS.SELECTED_ROLE);
      
      setState({
        user: null,
        loading: false,
        initialized: true,
        error: null,
        sessionTimeout: undefined,
        loginAttempts: 0,
        isBlocked: false
      });
    } catch (error) {
      console.error('Error during sign out:', error);
      // Forzar logout local incluso si falla el logout remoto
      setState(prev => ({ 
        ...prev, 
        user: null, 
        loading: false,
        sessionTimeout: undefined 
      }));
    }
  };

  const resetError = (): void => {
    setState(prev => ({ ...prev, error: null }));
  };

  // Log de actividad
  const logActivity = async (
    action: string,
    table: string,
    recordId: string,
    details: any = {}
  ): Promise<void> => {
    try {
      if (state.user) {
        await supabase.from('activity_log').insert({
          user_email: state.user.email || 'unknown',
          action_type: action as any,
          affected_table: table,
          record_id: parseInt(recordId.replace(/\D/g, '') || '0', 10),
          details
        });
      }
    } catch (error) {
      console.warn('Failed to log activity:', error);
    }
  };

  // Inicialización del auth
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        if (authConfig.mode === 'development' && authConfig.enableRoleSelector) {
          const savedRole = localStorage.getItem(AUTH_CONSTANTS.LOCAL_STORAGE_KEYS.SELECTED_ROLE) as UserRole;
          
          if (savedRole && mounted) {
            await selectRole(savedRole);
          }
          
          if (mounted) {
            setState(prev => ({ ...prev, loading: false, initialized: true }));
          }
          return;
        }

        // Modo producción: verificar sesión de Supabase
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user && mounted) {
          const { data: userData } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .single();

          const authUser: AuthUser = {
            ...session.user,
            role: userData?.role,
            status: userData?.status,
            username: userData?.username
          };

          setState(prev => ({ 
            ...prev, 
            user: authUser, 
            loading: false, 
            initialized: true 
          }));
          
          setupSessionTimeout();
        } else if (mounted) {
          setState(prev => ({ ...prev, loading: false, initialized: true }));
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        if (mounted) {
          setState(prev => ({ 
            ...prev, 
            loading: false, 
            initialized: true,
            error: 'Error al inicializar autenticación' 
          }));
        }
      }
    };

    initializeAuth();

    // Listener de cambios de autenticación (solo producción)
    let authListener: any;
    if (authConfig.mode === 'production') {
      authListener = supabase.auth.onAuthStateChange(async (event, session) => {
        if (!mounted) return;

        if (event === 'SIGNED_OUT') {
          setState(prev => ({ 
            ...prev, 
            user: null, 
            loading: false,
            sessionTimeout: undefined 
          }));
        } else if (session?.user) {
          setupSessionTimeout();
        }
      });
    }

    return () => {
      mounted = false;
      if (authListener) {
        authListener.data.subscription.unsubscribe();
      }
      clearSessionTimeout();
    };
  }, []);

  // Cleanup de timers al desmontar
  useEffect(() => {
    return () => {
      clearSessionTimeout();
    };
  }, [clearSessionTimeout]);

  const contextValue: AuthContextType = {
    ...state,
    signIn,
    signUp,
    signOut,
    resetError,
    selectRole
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};