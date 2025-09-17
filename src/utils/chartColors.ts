// Paleta de colores para gráficos 3D
export const CHART_COLORS = {
  // Colores principales
  MINT_GREEN: '#74F1C8',
  WHITE: '#FFFFFF',
  BLACK: '#000000',
  DARK_GRAY: '#6E7C89',
  MEDIUM_GRAY: '#9B9B9B',
  SOFT_GRAY: '#B4B4B4',
  
  // Colores semánticos
  SUCCESS: '#10B981',
  WARNING: '#F59E0B',
  DANGER: '#EF4444',
  INFO: '#3B82F6',
  
  // Gradientes para efectos 3D
  gradients: {
    mint: ['#74F1C8', '#4AE99B', '#20E16E'],
    blue: ['#60A5FA', '#3B82F6', '#2563EB'],
    purple: ['#A78BFA', '#8B5CF6', '#7C3AED'],
    orange: ['#FBBF24', '#F59E0B', '#D97706'],
    red: ['#F87171', '#EF4444', '#DC2626'],
    gray: ['#D1D5DB', '#9CA3AF', '#6B7280']
  },
  
  // Estados de pago
  paymentStatus: {
    'Pendiente Facturar': '#F59E0B',
    'Pago Pendiente': '#3B82F6', 
    'Pagado': '#10B981',
    'Vencido': '#EF4444'
  },
  
  // Categorías de gastos
  expenseCategories: {
    'Combustible/Peaje': '#EF4444',
    'Materiales': '#3B82F6',
    'Provisiones': '#10B981',
    'RH': '#8B5CF6',
    'SPs': '#F59E0B'
  }
};

// Generar colores para datasets dinámicos
export const generateChartColors = (count: number): string[] => {
  const baseColors = [
    CHART_COLORS.MINT_GREEN,
    CHART_COLORS.INFO,
    CHART_COLORS.WARNING,
    CHART_COLORS.SUCCESS,
    CHART_COLORS.DANGER,
    '#8B5CF6', // Purple
    '#06B6D4', // Cyan
    '#84CC16', // Lime
    '#F97316', // Orange
    '#EC4899'  // Pink
  ];
  
  if (count <= baseColors.length) {
    return baseColors.slice(0, count);
  }
  
  // Generar colores adicionales si son necesarios
  const colors = [...baseColors];
  const hueStep = 360 / count;
  
  for (let i = baseColors.length; i < count; i++) {
    const hue = (i * hueStep) % 360;
    colors.push(`hsl(${hue}, 70%, 60%)`);
  }
  
  return colors;
};

// Obtener color con opacidad
export const withOpacity = (color: string, opacity: number): string => {
  // Si el color es hex, convertir a rgba
  if (color.startsWith('#')) {
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
  
  // Si ya es rgba o hsla, reemplazar la opacidad
  if (color.includes('rgba')) {
    return color.replace(/[\d\.]+\)$/g, `${opacity})`);
  }
  
  if (color.includes('hsla')) {
    return color.replace(/[\d\.]+\)$/g, `${opacity})`);
  }
  
  // Para colores nombrados, usar css con opacidad
  return color;
};

// Generar gradiente CSS
export const createGradient = (
  direction: string = 'to bottom',
  colors: string[]
): string => {
  return `linear-gradient(${direction}, ${colors.join(', ')})`;
};

// Colores para diferentes tipos de gráfico
export const getChartColorScheme = (type: 'income' | 'expense' | 'profit' | 'events') => {
  switch (type) {
    case 'income':
      return {
        primary: CHART_COLORS.SUCCESS,
        secondary: CHART_COLORS.MINT_GREEN,
        gradient: CHART_COLORS.gradients.mint
      };
    
    case 'expense':
      return {
        primary: CHART_COLORS.DANGER,
        secondary: CHART_COLORS.WARNING,
        gradient: CHART_COLORS.gradients.red
      };
    
    case 'profit':
      return {
        primary: CHART_COLORS.INFO,
        secondary: CHART_COLORS.MINT_GREEN,
        gradient: CHART_COLORS.gradients.blue
      };
    
    case 'events':
      return {
        primary: CHART_COLORS.WARNING,
        secondary: CHART_COLORS.INFO,
        gradient: CHART_COLORS.gradients.orange
      };
    
    default:
      return {
        primary: CHART_COLORS.DARK_GRAY,
        secondary: CHART_COLORS.MEDIUM_GRAY,
        gradient: CHART_COLORS.gradients.gray
      };
  }
};

// Constantes para animaciones y efectos
export const CHART_ANIMATIONS = {
  duration: 750,
  easing: 'ease-in-out',
  delay: 150
};

export const CHART_DIMENSIONS = {
  height: 400,
  margin: {
    top: 20,
    right: 30,
    bottom: 40,
    left: 60
  }
};