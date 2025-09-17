import type { PaymentStatus } from '../types/database';

// Secuencia de estados de pago
export const INVOICE_STATUS_SEQUENCE: PaymentStatus[] = [
  'Pendiente Facturar',
  'Pago Pendiente', 
  'Pagado',
  'Vencido'
] as const;

// Obtener siguiente estado en la secuencia
export const getNextStatus = (currentStatus: PaymentStatus): PaymentStatus | null => {
  const currentIndex = INVOICE_STATUS_SEQUENCE.indexOf(currentStatus);
  
  if (currentIndex === -1 || currentIndex >= INVOICE_STATUS_SEQUENCE.length - 1) {
    return null;
  }
  
  return INVOICE_STATUS_SEQUENCE[currentIndex + 1];
};

// Obtener estado anterior en la secuencia  
export const getPreviousStatus = (currentStatus: PaymentStatus): PaymentStatus | null => {
  const currentIndex = INVOICE_STATUS_SEQUENCE.indexOf(currentStatus);
  
  if (currentIndex <= 0) {
    return null;
  }
  
  return INVOICE_STATUS_SEQUENCE[currentIndex - 1];
};

// Verificar si se puede avanzar al siguiente estado
export const canAdvanceStatus = (
  currentStatus: PaymentStatus,
  hasInvoicePDF: boolean = false,
  hasPaymentPDF: boolean = false
): boolean => {
  switch (currentStatus) {
    case 'Pendiente Facturar':
      return true; // Siempre se puede pasar a "Pago Pendiente"
    case 'Pago Pendiente':
      return true; // Se puede marcar como "Pagado"
    case 'Pagado':
      return false; // Estado final
    case 'Vencido':
      return true; // Se puede recuperar a "Pago Pendiente"
    default:
      return false;
  }
};

// Verificar si se puede retroceder al estado anterior
export const canRegressStatus = (currentStatus: PaymentStatus): boolean => {
  return currentStatus !== 'Pendiente Facturar';
};

// Obtener descripción del estado
export const getStatusDescription = (status: PaymentStatus): string => {
  const descriptions: Record<PaymentStatus, string> = {
    'Pendiente Facturar': 'El evento está registrado pero aún no se ha generado la factura',
    'Pago Pendiente': 'La factura ha sido generada y enviada, esperando el pago del cliente',
    'Pagado': 'El cliente ha realizado el pago y se ha confirmado la transacción',
    'Vencido': 'El plazo de pago ha vencido y requiere seguimiento especial'
  };
  
  return descriptions[status] || 'Estado desconocido';
};

// Obtener acciones disponibles para un estado
export const getAvailableActions = (
  status: PaymentStatus,
  hasInvoicePDF: boolean = false,
  hasPaymentPDF: boolean = false
): Array<{
  action: string;
  label: string;
  type: 'primary' | 'secondary' | 'danger';
  icon: string;
}> => {
  const actions = [];

  switch (status) {
    case 'Pendiente Facturar':
      actions.push({
        action: 'upload_invoice',
        label: 'Subir Factura PDF',
        type: 'primary' as const,
        icon: 'Upload'
      });
      actions.push({
        action: 'advance_status',
        label: 'Marcar como Pendiente de Pago',
        type: 'secondary' as const,
        icon: 'ArrowRight'
      });
      break;

    case 'Pago Pendiente':
      actions.push({
        action: 'upload_payment',
        label: 'Subir Comprobante de Pago',
        type: 'primary' as const,
        icon: 'Upload'
      });
      actions.push({
        action: 'advance_status',
        label: 'Marcar como Pagado',
        type: 'primary' as const,
        icon: 'CheckCircle'
      });
      actions.push({
        action: 'mark_overdue',
        label: 'Marcar como Vencido',
        type: 'danger' as const,
        icon: 'AlertTriangle'
      });
      break;

    case 'Pagado':
      actions.push({
        action: 'regress_status',
        label: 'Regresar a Pago Pendiente',
        type: 'secondary' as const,
        icon: 'ArrowLeft'
      });
      break;

    case 'Vencido':
      actions.push({
        action: 'recover_status',
        label: 'Recuperar a Pago Pendiente',
        type: 'primary' as const,
        icon: 'RefreshCw'
      });
      actions.push({
        action: 'advance_status',
        label: 'Marcar como Pagado',
        type: 'primary' as const,
        icon: 'CheckCircle'
      });
      break;
  }

  // Acciones siempre disponibles
  actions.push({
    action: 'view_details',
    label: 'Ver Detalles',
    type: 'secondary' as const,
    icon: 'Eye'
  });

  return actions;
};

// Calcular días vencidos
export const calculateOverdueDays = (createdAt: string, currentStatus: PaymentStatus): number => {
  if (currentStatus === 'Pagado') return 0;
  
  const created = new Date(createdAt);
  const now = new Date();
  const daysDiff = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
  
  // Considerar vencido después de 30 días
  return Math.max(0, daysDiff - 30);
};

// Verificar si un evento está vencido
export const isEventOverdue = (createdAt: string, currentStatus: PaymentStatus): boolean => {
  return calculateOverdueDays(createdAt, currentStatus) > 0;
};

// Obtener prioridad del estado para ordenamiento
export const getStatusPriority = (status: PaymentStatus): number => {
  const priorities: Record<PaymentStatus, number> = {
    'Vencido': 1,        // Mayor prioridad
    'Pago Pendiente': 2,
    'Pendiente Facturar': 3,
    'Pagado': 4          // Menor prioridad
  };
  
  return priorities[status] || 5;
};

// Validar transición de estado
export const validateStatusTransition = (
  from: PaymentStatus,
  to: PaymentStatus
): { isValid: boolean; error?: string } => {
  // Transiciones válidas
  const validTransitions: Record<PaymentStatus, PaymentStatus[]> = {
    'Pendiente Facturar': ['Pago Pendiente'],
    'Pago Pendiente': ['Pagado', 'Vencido'],
    'Pagado': ['Pago Pendiente'], // Permitir regresión
    'Vencido': ['Pago Pendiente', 'Pagado']
  };

  const allowedTargets = validTransitions[from] || [];
  
  if (!allowedTargets.includes(to)) {
    return {
      isValid: false,
      error: `No es posible cambiar de "${from}" a "${to}"`
    };
  }

  return { isValid: true };
};