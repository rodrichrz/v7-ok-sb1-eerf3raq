# MADE Event Manager Pro

Sistema empresarial completo para gestión de eventos con facturación, análisis financiero y administración de usuarios.

## Stack Tecnológico

- **Frontend**: React 18.3.1 + TypeScript 5.5.3 + Vite 5.4.2
- **Styling**: Tailwind CSS 3.4.1
- **Icons**: Lucide React 0.344.0
- **Backend**: Supabase (PostgreSQL + Edge Functions)
- **Authentication**: Supabase Auth con sistema dual

## Instalación y Configuración

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd made-event-manager-pro
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**
```bash
cp .env.example .env
# Actualizar con tus credenciales de Supabase
```

4. **Ejecutar migraciones de base de datos**
- Conectar proyecto a Supabase
- Ejecutar archivos de `supabase/migrations/`

5. **Iniciar aplicación**
```bash
npm run dev
```

## Usuarios de Prueba

### Modo Desarrollo (Selector de Roles)
- **Administrador**: admin@made.com / admin123
- **Ejecutivo**: ejecutivo@made.com / ejecutivo123  
- **Visualizador**: visualizador@made.com / visualizador123

### Características Principales

- ✅ Sistema de autenticación dual (desarrollo/producción)
- ✅ Dashboard con gráficos 3D interactivos
- ✅ Gestión completa de clientes, eventos y facturación
- ✅ Cálculos automáticos de IVA mexicano (16%)
- ✅ Flujo de estados de pago automatizado
- ✅ Sistema de roles y permisos granular
- ✅ Audit trail completo de actividades
- ✅ Generación masiva de datos de prueba
- ✅ Responsive design mobile-first
- ✅ Seguridad multicapa con RLS

## Comandos Disponibles

```bash
npm run dev      # Desarrollo local
npm run build    # Build de producción
npm run lint     # Verificación de código
npm run preview  # Preview del build
```

## Arquitectura

```
src/
├── components/          # Componentes React
│   ├── auth/           # Sistema de autenticación
│   ├── admin/          # Panel administrativo
│   ├── charts/         # Gráficos 3D
│   ├── catalogs/       # Gestión de catálogos
│   ├── enhanced/       # Componentes mejorados
│   └── ui/             # Componentes base
├── hooks/              # Custom hooks
├── lib/                # Configuración Supabase
├── types/              # Definiciones TypeScript
├── utils/              # Utilidades y helpers
└── styles/             # Estilos globales
```

## Licencia

Propietario - MADE Event Manager Pro