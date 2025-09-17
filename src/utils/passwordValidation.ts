// Validación de contraseñas según políticas empresariales
export interface PasswordValidationResult {
  isValid: boolean;
  score: number; // 0-100
  errors: string[];
  suggestions: string[];
}

export const validatePassword = (password: string): PasswordValidationResult => {
  const result: PasswordValidationResult = {
    isValid: false,
    score: 0,
    errors: [],
    suggestions: []
  };

  // Validaciones básicas
  if (!password) {
    result.errors.push('La contraseña es requerida');
    return result;
  }

  if (password.length < 8) {
    result.errors.push('La contraseña debe tener al menos 8 caracteres');
  }

  if (password.length > 128) {
    result.errors.push('La contraseña no puede exceder 128 caracteres');
  }

  // Patrones de validación
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChars = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

  // Verificar complejidad
  let complexityScore = 0;

  if (hasLowercase) {
    complexityScore += 20;
  } else {
    result.errors.push('La contraseña debe contener al menos una letra minúscula');
  }

  if (hasUppercase) {
    complexityScore += 20;
  } else {
    result.errors.push('La contraseña debe contener al menos una letra mayúscula');
  }

  if (hasNumbers) {
    complexityScore += 20;
  } else {
    result.errors.push('La contraseña debe contener al menos un número');
  }

  if (hasSpecialChars) {
    complexityScore += 20;
  } else {
    result.suggestions.push('Considera agregar caracteres especiales (!@#$%^&*)');
  }

  // Bonus por longitud
  if (password.length >= 12) {
    complexityScore += 10;
  }
  if (password.length >= 16) {
    complexityScore += 10;
  }

  // Validaciones de seguridad adicionales
  const commonPatterns = [
    /123456/,
    /password/i,
    /qwerty/i,
    /admin/i,
    /made/i
  ];

  for (const pattern of commonPatterns) {
    if (pattern.test(password)) {
      result.errors.push('La contraseña contiene patrones comunes inseguros');
      complexityScore -= 15;
      break;
    }
  }

  // Verificar repeticiones excesivas
  const hasRepeatingChars = /(.)\1{2,}/.test(password);
  if (hasRepeatingChars) {
    result.errors.push('La contraseña no debe tener más de 2 caracteres repetidos consecutivos');
    complexityScore -= 10;
  }

  // Calcular score final
  result.score = Math.max(0, Math.min(100, complexityScore));
  result.isValid = result.errors.length === 0 && result.score >= 60;

  // Sugerencias adicionales
  if (result.score < 80) {
    result.suggestions.push('Usa una combinación variada de caracteres');
  }
  if (password.length < 12) {
    result.suggestions.push('Considera usar una contraseña más larga (12+ caracteres)');
  }

  return result;
};

// Verificar fortaleza visual de la contraseña
export const getPasswordStrengthLabel = (score: number): {
  label: string;
  color: string;
  textColor: string;
} => {
  if (score < 30) {
    return {
      label: 'Muy débil',
      color: 'bg-red-500',
      textColor: 'text-red-600'
    };
  } else if (score < 50) {
    return {
      label: 'Débil',
      color: 'bg-orange-500',
      textColor: 'text-orange-600'
    };
  } else if (score < 70) {
    return {
      label: 'Regular',
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600'
    };
  } else if (score < 85) {
    return {
      label: 'Fuerte',
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    };
  } else {
    return {
      label: 'Muy fuerte',
      color: 'bg-green-500',
      textColor: 'text-green-600'
    };
  }
};

// Generar contraseña segura
export const generateSecurePassword = (length: number = 16): string => {
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  const special = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  let password = '';
  const allChars = lowercase + uppercase + numbers + special;

  // Asegurar al menos un carácter de cada tipo
  password += lowercase.charAt(Math.floor(Math.random() * lowercase.length));
  password += uppercase.charAt(Math.floor(Math.random() * uppercase.length));
  password += numbers.charAt(Math.floor(Math.random() * numbers.length));
  password += special.charAt(Math.floor(Math.random() * special.length));

  // Completar el resto
  for (let i = password.length; i < length; i++) {
    password += allChars.charAt(Math.floor(Math.random() * allChars.length));
  }

  // Mezclar la contraseña
  return password.split('').sort(() => Math.random() - 0.5).join('');
};