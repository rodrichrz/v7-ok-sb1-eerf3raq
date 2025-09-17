// Utilidades para cálculos financieros mexicanos

// Función de redondeo "half-up" (redondeo bancario mexicano)
export const roundHalfUp = (value: number, decimals: number = 2): number => {
  const multiplier = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * multiplier) / multiplier;
};

// Cálculo de IVA desde subtotal (método tradicional)
export const calculateIVAFromSubtotal = (subtotal: number): number => {
  return roundHalfUp(subtotal * 0.16);
};

// Cálculo de IVA desde total (método mexicano inverso)
export const calculateIVAFromTotal = (total: number): number => {
  return roundHalfUp(total * (0.16 / 1.16));
};

// Cálculo de subtotal desde total
export const calculateSubtotalFromTotal = (total: number): number => {
  return roundHalfUp(total / 1.16);
};

// Auto-cálculo financiero basado en el campo de entrada
export const autoCalculateFinancials = (
  inputField: 'subtotal' | 'total',
  inputValue: number
): { subtotal: number; vat: number; total: number } => {
  let subtotal: number;
  let vat: number;
  let total: number;

  if (inputField === 'subtotal') {
    subtotal = roundHalfUp(inputValue);
    vat = calculateIVAFromSubtotal(subtotal);
    total = roundHalfUp(subtotal + vat);
  } else {
    total = roundHalfUp(inputValue);
    subtotal = calculateSubtotalFromTotal(total);
    vat = roundHalfUp(total - subtotal);
  }

  return { subtotal, vat, total };
};

// Formatear moneda mexicana
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

// Formatear número con separadores
export const formatNumber = (value: number, decimals: number = 2): string => {
  return new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
};

// Parsear entrada de moneda
export const parseCurrencyInput = (input: string): number => {
  if (!input) return 0;
  
  // Remover símbolos de moneda y espacios
  const cleaned = input
    .replace(/[$,\s]/g, '')
    .replace(/[^\d.-]/g, '');
  
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
};

// Validar RFC mexicano
export const validateRFC = (rfc: string): boolean => {
  if (!rfc) return false;
  
  // Remover espacios y convertir a mayúsculas
  const cleanRFC = rfc.replace(/\s/g, '').toUpperCase();
  
  // Persona moral (12 caracteres) o física (13 caracteres)
  const rfcPattern = /^[A-ZÑ&]{3,4}[0-9]{6}[A-V1-9][A-Z0-9][0-9]$/;
  
  return rfcPattern.test(cleanRFC) && (cleanRFC.length === 12 || cleanRFC.length === 13);
};

// Calcular utilidad/margen
export const calculateProfit = (income: number, expenses: number): number => {
  return roundHalfUp(income - expenses);
};

// Calcular margen de utilidad porcentual
export const calculateProfitMargin = (income: number, expenses: number): number => {
  if (income === 0) return 0;
  const profit = calculateProfit(income, expenses);
  return roundHalfUp((profit / income) * 100);
};

// Validar montos financieros
export const validateFinancialAmount = (amount: number): {
  isValid: boolean;
  error?: string;
} => {
  if (isNaN(amount)) {
    return { isValid: false, error: 'El monto debe ser un número válido' };
  }
  
  if (amount < 0) {
    return { isValid: false, error: 'El monto no puede ser negativo' };
  }
  
  if (amount > 999999999.99) {
    return { isValid: false, error: 'El monto excede el límite máximo' };
  }
  
  return { isValid: true };
};

// Calcular totales de eventos
export const calculateEventTotals = (events: Array<{
  subtotal: number;
  iva: number;
  total: number;
  utilidad: number;
}>): {
  totalSubtotal: number;
  totalIVA: number;
  totalAmount: number;
  totalProfit: number;
} => {
  const totals = events.reduce(
    (acc, event) => ({
      totalSubtotal: acc.totalSubtotal + event.subtotal,
      totalIVA: acc.totalIVA + event.iva,
      totalAmount: acc.totalAmount + event.total,
      totalProfit: acc.totalProfit + event.utilidad
    }),
    { totalSubtotal: 0, totalIVA: 0, totalAmount: 0, totalProfit: 0 }
  );

  return {
    totalSubtotal: roundHalfUp(totals.totalSubtotal),
    totalIVA: roundHalfUp(totals.totalIVA),
    totalAmount: roundHalfUp(totals.totalAmount),
    totalProfit: roundHalfUp(totals.totalProfit)
  };
};

// Constantes financieras mexicanas
export const FINANCIAL_CONSTANTS = {
  IVA_RATE: 0.16,
  MAX_AMOUNT: 999999999.99,
  CURRENCY_CODE: 'MXN',
  LOCALE: 'es-MX',
  DECIMAL_PLACES: 2
} as const;