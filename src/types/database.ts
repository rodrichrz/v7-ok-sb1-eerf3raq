export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

// Enums de la base de datos
export type UserRole = 'Administrador' | 'Ejecutivo' | 'Visualizador';
export type UserStatus = 'Activo' | 'Bloqueado' | 'Inactivo' | 'Pendiente';
export type PaymentStatus = 'Pagado' | 'Pago Pendiente' | 'Pendiente Facturar' | 'Vencido';
export type ExpenseCategory = 'Combustible/Peaje' | 'Materiales' | 'Provisiones' | 'RH' | 'SPs';
export type ActionType = 'CREATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'STATUS_CHANGE' | 'UPDATE';

// Interfaces principales
export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  updated_at: string;
  password_changed_at?: string;
  password_changed_by?: string;
  force_password_change: boolean;
}

export interface Client {
  id: number;
  razon_social: string;
  nombre_comercial: string;
  rfc: string;
  created_at: string;
}

export interface Event {
  id: number;
  clave_evento: string;
  nombre_proyecto: string;
  subtotal: number;
  iva: number;
  total: number;
  client_id: number;
  status_pago: PaymentStatus;
  utilidad: number;
  created_at: string;
  invoice_pdf_url?: string;
  payment_pdf_url?: string;
  // Relaciones
  client?: Client;
  incomes?: Income[];
  expenses?: Expense[];
}

export interface Income {
  id: number;
  concepto: string;
  monto_a_pagar: number;
  event_id: number;
  created_at: string;
  // Relaciones
  event?: Event;
}

export interface Expense {
  id: number;
  concepto: string;
  monto_a_pagar: number;
  event_id: number;
  category: ExpenseCategory;
  created_at: string;
  deleted_at?: string;
  deleted_by?: string;
  // Relaciones
  event?: Event;
}

export interface ActivityLog {
  id: number;
  user_email: string;
  action_type: ActionType;
  affected_table: string;
  record_id: number;
  details: Json;
  created_at: string;
}

// Tipo completo de la base de datos
export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: Omit<User, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<User, 'id' | 'created_at'>>;
      };
      clients: {
        Row: Client;
        Insert: Omit<Client, 'id' | 'created_at'>;
        Update: Partial<Omit<Client, 'id' | 'created_at'>>;
      };
      events: {
        Row: Event;
        Insert: Omit<Event, 'id' | 'created_at'>;
        Update: Partial<Omit<Event, 'id' | 'created_at'>>;
      };
      incomes: {
        Row: Income;
        Insert: Omit<Income, 'id' | 'created_at'>;
        Update: Partial<Omit<Income, 'id' | 'created_at'>>;
      };
      expenses: {
        Row: Expense;
        Insert: Omit<Expense, 'id' | 'created_at'>;
        Update: Partial<Omit<Expense, 'id' | 'created_at'>>;
      };
      activity_log: {
        Row: ActivityLog;
        Insert: Omit<ActivityLog, 'id' | 'created_at'>;
        Update: Partial<Omit<ActivityLog, 'id' | 'created_at'>>;
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      user_role: UserRole;
      user_status: UserStatus;
      payment_status: PaymentStatus;
      expense_category: ExpenseCategory;
      action_type: ActionType;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

// Tipos auxiliares para queries
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];
export type Inserts<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert'];
export type Updates<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update'];