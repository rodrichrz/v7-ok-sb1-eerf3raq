/*
  # Esquema Completo de Base de Datos - MADE Event Manager Pro

  1. Tipos Personalizados
     - user_role: Roles de usuario (Administrador, Ejecutivo, Visualizador)
     - user_status: Estados de usuario (Activo, Bloqueado, Inactivo, Pendiente)
     - payment_status: Estados de pago (Pagado, Pago Pendiente, Pendiente Facturar, Vencido)
     - expense_category: Categorías de gastos (Combustible/Peaje, Materiales, Provisiones, RH, SPs)
     - action_type: Tipos de acción para auditoría

  2. Tablas Principales
     - users: Gestión de usuarios del sistema
     - clients: Catálogo de clientes
     - events: Gestión de eventos y proyectos
     - incomes: Ingresos asociados a eventos
     - expenses: Gastos asociados a eventos
     - activity_log: Registro de actividades del sistema

  3. Configuración de Seguridad
     - RLS habilitado en todas las tablas
     - Políticas de acceso basadas en roles
     - Índices para optimización de consultas
*/

-- ================================
-- TIPOS PERSONALIZADOS
-- ================================

-- Roles de usuario
CREATE TYPE user_role AS ENUM ('Administrador', 'Ejecutivo', 'Visualizador');

-- Estados de usuario  
CREATE TYPE user_status AS ENUM ('Activo', 'Bloqueado', 'Inactivo', 'Pendiente');

-- Estados de pago
CREATE TYPE payment_status AS ENUM ('Pagado', 'Pago Pendiente', 'Pendiente Facturar', 'Vencido');

-- Categorías de gastos
CREATE TYPE expense_category AS ENUM ('Combustible/Peaje', 'Materiales', 'Provisiones', 'RH', 'SPs');

-- Tipos de acción para auditoría
CREATE TYPE action_type AS ENUM ('CREATE', 'DELETE', 'LOGIN', 'LOGOUT', 'STATUS_CHANGE', 'UPDATE');

-- ================================
-- TABLAS PRINCIPALES
-- ================================

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text NOT NULL,
  email text UNIQUE NOT NULL,
  role user_role NOT NULL DEFAULT 'Visualizador',
  status user_status DEFAULT 'Activo',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  password_changed_at timestamptz,
  password_changed_by uuid REFERENCES auth.users(id),
  force_password_change boolean DEFAULT false
);

-- Tabla de clientes
CREATE TABLE IF NOT EXISTS clients (
  id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  razon_social text NOT NULL,
  nombre_comercial text NOT NULL,
  rfc text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Tabla de eventos
CREATE TABLE IF NOT EXISTS events (
  id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  clave_evento text UNIQUE NOT NULL,
  nombre_proyecto text NOT NULL,
  subtotal numeric DEFAULT 0,
  iva numeric DEFAULT 0,
  total numeric DEFAULT 0,
  client_id integer REFERENCES clients(id) ON DELETE CASCADE,
  status_pago payment_status DEFAULT 'Pendiente Facturar',
  utilidad numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  invoice_pdf_url text,
  payment_pdf_url text
);

-- Tabla de ingresos
CREATE TABLE IF NOT EXISTS incomes (
  id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  concepto text NOT NULL,
  monto_a_pagar numeric NOT NULL DEFAULT 0,
  event_id integer REFERENCES events(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

-- Tabla de gastos
CREATE TABLE IF NOT EXISTS expenses (
  id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  concepto text NOT NULL,
  monto_a_pagar numeric NOT NULL DEFAULT 0,
  event_id integer REFERENCES events(id) ON DELETE CASCADE,
  category expense_category NOT NULL DEFAULT 'SPs',
  created_at timestamptz DEFAULT now(),
  deleted_at timestamptz,
  deleted_by uuid REFERENCES auth.users(id)
);

-- Tabla de log de actividades
CREATE TABLE IF NOT EXISTS activity_log (
  id integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  user_email text NOT NULL,
  action_type action_type NOT NULL,
  affected_table text NOT NULL,
  record_id integer NOT NULL,
  details jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- ================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ================================

-- Índices para usuarios
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

-- Índices para clientes
CREATE INDEX IF NOT EXISTS idx_clients_rfc ON clients(rfc);
CREATE INDEX IF NOT EXISTS idx_clients_razon_social ON clients(razon_social);

-- Índices para eventos
CREATE INDEX IF NOT EXISTS idx_events_client_id ON events(client_id);
CREATE INDEX IF NOT EXISTS idx_events_status_pago ON events(status_pago);
CREATE INDEX IF NOT EXISTS idx_events_created_at ON events(created_at);
CREATE INDEX IF NOT EXISTS idx_events_clave_evento ON events(clave_evento);

-- Índices para ingresos
CREATE INDEX IF NOT EXISTS idx_incomes_event_id ON incomes(event_id);

-- Índices para gastos
CREATE INDEX IF NOT EXISTS idx_expenses_event_id ON expenses(event_id);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);
CREATE INDEX IF NOT EXISTS idx_expenses_deleted_at ON expenses(deleted_at);

-- Índices para logs
CREATE INDEX IF NOT EXISTS idx_activity_log_user_email ON activity_log(user_email);
CREATE INDEX IF NOT EXISTS idx_activity_log_action_type ON activity_log(action_type);
CREATE INDEX IF NOT EXISTS idx_activity_log_created_at ON activity_log(created_at);

-- ================================
-- CONFIGURACIÓN RLS
-- ================================

-- Habilitar RLS en todas las tablas
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE incomes ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- ================================
-- POLÍTICAS RLS
-- ================================

-- Políticas para usuarios
CREATE POLICY "administrators_full_access_users" ON users FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM auth.users 
  WHERE id = auth.uid() 
  AND raw_user_meta_data->>'role' = 'Administrador'
));

CREATE POLICY "users_read_own_profile" ON users FOR SELECT TO authenticated
USING (auth.uid() = id);

-- Políticas para clientes
CREATE POLICY "admin_ejecutivo_manage_clients" ON clients FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM users 
  WHERE id = auth.uid() 
  AND role IN ('Administrador', 'Ejecutivo')
));

CREATE POLICY "all_users_read_clients" ON clients FOR SELECT TO authenticated
USING (true);

-- Políticas para eventos
CREATE POLICY "admin_ejecutivo_manage_events" ON events FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM users 
  WHERE id = auth.uid() 
  AND role IN ('Administrador', 'Ejecutivo')
));

CREATE POLICY "all_users_read_events" ON events FOR SELECT TO authenticated
USING (true);

-- Políticas para ingresos
CREATE POLICY "admin_ejecutivo_manage_incomes" ON incomes FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM users 
  WHERE id = auth.uid() 
  AND role IN ('Administrador', 'Ejecutivo')
));

CREATE POLICY "all_users_read_incomes" ON incomes FOR SELECT TO authenticated
USING (true);

-- Políticas para gastos
CREATE POLICY "admin_ejecutivo_manage_expenses" ON expenses FOR ALL TO authenticated
USING (EXISTS (
  SELECT 1 FROM users 
  WHERE id = auth.uid() 
  AND role IN ('Administrador', 'Ejecutivo')
));

CREATE POLICY "all_users_read_expenses" ON expenses FOR SELECT TO authenticated
USING (true);

-- Políticas para logs
CREATE POLICY "admin_read_activity_logs" ON activity_log FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM users 
  WHERE id = auth.uid() 
  AND role = 'Administrador'
));

CREATE POLICY "system_insert_activity_logs" ON activity_log FOR INSERT TO authenticated
WITH CHECK (true);

-- ================================
-- TRIGGERS PARA AUDITORÍA
-- ================================

-- Función para actualizar timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para usuarios
CREATE TRIGGER update_users_updated_at 
BEFORE UPDATE ON users 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ================================
-- FUNCIONES AUXILIARES
-- ================================

-- Función para calcular utilidad de evento
CREATE OR REPLACE FUNCTION calculate_event_profit(event_id_param integer)
RETURNS numeric AS $$
DECLARE
  total_income numeric := 0;
  total_expenses numeric := 0;
BEGIN
  -- Sumar ingresos
  SELECT COALESCE(SUM(monto_a_pagar), 0) INTO total_income
  FROM incomes WHERE event_id = event_id_param;
  
  -- Sumar gastos (solo no eliminados)
  SELECT COALESCE(SUM(monto_a_pagar), 0) INTO total_expenses
  FROM expenses 
  WHERE event_id = event_id_param AND deleted_at IS NULL;
  
  RETURN total_income - total_expenses;
END;
$$ LANGUAGE plpgsql;

-- Función para obtener estadísticas del dashboard
CREATE OR REPLACE FUNCTION get_dashboard_stats()
RETURNS TABLE (
  total_events bigint,
  total_clients bigint,
  total_income numeric,
  total_expenses numeric,
  pending_payments bigint,
  overdue_events bigint
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    (SELECT COUNT(*) FROM events) as total_events,
    (SELECT COUNT(*) FROM clients) as total_clients,
    (SELECT COALESCE(SUM(total), 0) FROM events) as total_income,
    (SELECT COALESCE(SUM(monto_a_pagar), 0) FROM expenses WHERE deleted_at IS NULL) as total_expenses,
    (SELECT COUNT(*) FROM events WHERE status_pago IN ('Pago Pendiente', 'Pendiente Facturar')) as pending_payments,
    (SELECT COUNT(*) FROM events 
     WHERE status_pago != 'Pagado' 
     AND created_at < now() - interval '30 days') as overdue_events;
END;
$$ LANGUAGE plpgsql;

-- ================================
-- DATOS INICIALES (OPCIONAL)
-- ================================

-- Insertar usuario administrador por defecto (solo en desarrollo)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@made.com') THEN
    INSERT INTO users (username, email, role, status) 
    VALUES ('Administrador Principal', 'admin@made.com', 'Administrador', 'Activo');
  END IF;
END $$;

-- Comentarios para documentación
COMMENT ON TABLE users IS 'Gestión de usuarios del sistema con roles y permisos';
COMMENT ON TABLE clients IS 'Catálogo de clientes con información fiscal mexicana';
COMMENT ON TABLE events IS 'Eventos y proyectos con gestión financiera';
COMMENT ON TABLE incomes IS 'Ingresos asociados a eventos específicos';
COMMENT ON TABLE expenses IS 'Gastos categorizados por evento con soft delete';
COMMENT ON TABLE activity_log IS 'Registro completo de actividades para auditoría';

COMMENT ON TYPE user_role IS 'Roles del sistema: Administrador (acceso total), Ejecutivo (gestión), Visualizador (solo lectura)';
COMMENT ON TYPE payment_status IS 'Estados del flujo de facturación y pago mexicano';
COMMENT ON TYPE expense_category IS 'Categorías estándar de gastos para eventos';