import React, { useState } from 'react';
import { Eye, EyeOff, LogIn, AlertCircle, Loader } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const LoginForm: React.FC = () => {
  const { signIn, loading, error, resetError, isBlocked, loginAttempts } = useAuth();
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const validateForm = (): boolean => {
    const errors: string[] = [];

    if (!credentials.email) {
      errors.push('El correo electrónico es requerido');
    } else if (!/\S+@\S+\.\S+/.test(credentials.email)) {
      errors.push('El correo electrónico no es válido');
    }

    if (!credentials.password) {
      errors.push('La contraseña es requerida');
    } else if (credentials.password.length < 3) {
      errors.push('La contraseña debe tener al menos 3 caracteres');
    }

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    if (isBlocked) return;

    resetError();
    
    const result = await signIn(credentials);
    
    if (!result.success) {
      console.error('Login failed:', result.error);
    }
  };

  const handleChange = (field: keyof typeof credentials, value: string) => {
    setCredentials(prev => ({ ...prev, [field]: value }));
    if (validationErrors.length > 0) {
      setValidationErrors([]);
    }
    resetError();
  };

  const remainingAttempts = 5 - loginAttempts;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">Iniciar Sesión</h2>
        <p className="text-slate-600">Ingresa tus credenciales para acceder</p>
      </div>

      {/* Mensajes de error */}
      {(error || validationErrors.length > 0 || isBlocked) && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">
                {isBlocked ? 'Cuenta Bloqueada' : 'Error de Validación'}
              </h3>
              <ul className="mt-2 text-sm text-red-700 space-y-1">
                {isBlocked && (
                  <li>Tu cuenta ha sido bloqueada temporalmente por demasiados intentos fallidos.</li>
                )}
                {error && <li>{error}</li>}
                {validationErrors.map((err, index) => (
                  <li key={index}>{err}</li>
                ))}
              </ul>
              {!isBlocked && remainingAttempts < 5 && remainingAttempts > 0 && (
                <p className="mt-2 text-sm text-red-600">
                  Intentos restantes: {remainingAttempts}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Email */}
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
          Correo Electrónico
        </label>
        <input
          id="email"
          type="email"
          value={credentials.email}
          onChange={(e) => handleChange('email', e.target.value)}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          placeholder="tu@ejemplo.com"
          disabled={loading || isBlocked}
          autoComplete="email"
        />
      </div>

      {/* Password */}
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
          Contraseña
        </label>
        <div className="relative">
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={credentials.password}
            onChange={(e) => handleChange('password', e.target.value)}
            className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            placeholder="••••••••"
            disabled={loading || isBlocked}
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
            disabled={loading || isBlocked}
          >
            {showPassword ? (
              <EyeOff className="w-5 h-5 text-slate-400" />
            ) : (
              <Eye className="w-5 h-5 text-slate-400" />
            )}
          </button>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading || isBlocked}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-medium py-2.5 px-4 rounded-lg transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed"
      >
        {loading ? (
          <div className="flex items-center justify-center">
            <Loader className="w-5 h-5 animate-spin mr-2" />
            Iniciando sesión...
          </div>
        ) : (
          <div className="flex items-center justify-center">
            <LogIn className="w-5 h-5 mr-2" />
            Iniciar Sesión
          </div>
        )}
      </button>

      {/* Additional Info */}
      <div className="text-center text-sm text-slate-500">
        <p>¿Problemas para iniciar sesión?</p>
        <p>Contacta al administrador del sistema</p>
      </div>
    </form>
  );
};