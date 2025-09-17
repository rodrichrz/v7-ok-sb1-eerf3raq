import { supabase } from '../lib/supabase';
import type { UserRole, UserStatus, PaymentStatus, ExpenseCategory } from '../types/database';

// Datos base para generación realista
const MEXICAN_NAMES = {
  firstNames: [
    'Alejandro', 'María', 'José', 'Ana', 'Carlos', 'Lucia', 'Miguel', 'Carmen', 'Francisco', 'Isabel',
    'Antonio', 'Rosa', 'Manuel', 'Teresa', 'Jesús', 'Pilar', 'David', 'Dolores', 'Daniel', 'Josefa',
    'Rafael', 'Antonia', 'Pedro', 'Francisca', 'Ángel', 'Mercedes', 'Alejandra', 'Juan', 'Concepción', 'Fernando',
    'Manuela', 'Javier', 'Esperanza', 'Ignacio', 'Rosario', 'Salvador', 'Amparo', 'Eduardo', 'Inés', 'Sergio',
    'Soledad', 'Pablo', 'Remedios', 'Jorge', 'Montserrat', 'Roberto', 'Encarnación', 'Tomás', 'Milagros', 'Diego'
  ],
  lastNames: [
    'García', 'Rodríguez', 'González', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Pérez', 'Gómez', 'Martín',
    'Jiménez', 'Ruiz', 'Hernández', 'Díaz', 'Moreno', 'Muñoz', 'Álvarez', 'Romero', 'Alonso', 'Gutiérrez',
    'Navarro', 'Torres', 'Domínguez', 'Vázquez', 'Ramos', 'Gil', 'Ramírez', 'Serrano', 'Blanco', 'Suárez',
    'Molina', 'Morales', 'Ortega', 'Delgado', 'Castro', 'Ortiz', 'Rubio', 'Marín', 'Sanz', 'Iglesias',
    'Medina', 'Garrido', 'Cortés', 'Castillo', 'Santos', 'Lozano', 'Guerrero', 'Cano', 'Prieto', 'Méndez'
  ]
};

const MEXICAN_COMPANIES = [
  { name: 'Constructora del Valle', type: 'SA de CV', sector: 'Construcción' },
  { name: 'Tecnologías Avanzadas México', type: 'SAPI de CV', sector: 'Tecnología' },
  { name: 'Servicios Integrales del Norte', type: 'SA de CV', sector: 'Servicios' },
  { name: 'Industrias Manufactureras del Bajío', type: 'SA de CV', sector: 'Manufactura' },
  { name: 'Comercializadora Internacional', type: 'SA de CV', sector: 'Comercio' },
  { name: 'Desarrollos Inmobiliarios Premium', type: 'SAPI de CV', sector: 'Inmobiliario' },
  { name: 'Logística y Transporte Nacional', type: 'SA de CV', sector: 'Logística' },
  { name: 'Consultoría Empresarial Estratégica', type: 'SC', sector: 'Consultoría' },
  { name: 'Alimentos y Bebidas del Pacífico', type: 'SA de CV', sector: 'Alimentos' },
  { name: 'Energías Renovables Sustentables', type: 'SAPI de CV', sector: 'Energía' },
  { name: 'Textiles y Confecciones Modernas', type: 'SA de CV', sector: 'Textil' },
  { name: 'Minería y Recursos Naturales', type: 'SA de CV', sector: 'Minería' },
  { name: 'Farmacéutica y Biotecnología', type: 'SAPI de CV', sector: 'Farmacéutica' },
  { name: 'Turismo y Hospitalidad Premium', type: 'SA de CV', sector: 'Turismo' },
  { name: 'Educación y Capacitación Integral', type: 'AC', sector: 'Educación' },
  { name: 'Medios de Comunicación Digital', type: 'SA de CV', sector: 'Medios' },
  { name: 'Seguros y Fianzas del Centro', type: 'SA de CV', sector: 'Seguros' },
  { name: 'Automotriz y Autopartes Nacional', type: 'SA de CV', sector: 'Automotriz' },
  { name: 'Química y Petroquímica Industrial', type: 'SA de CV', sector: 'Química' },
  { name: 'Telecomunicaciones y Conectividad', type: 'SAPI de CV', sector: 'Telecomunicaciones' }
];

const MEXICAN_CITIES = [
  { city: 'Ciudad de México', state: 'CDMX', postalCodes: ['01000', '03100', '06700', '11000', '14000'] },
  { city: 'Guadalajara', state: 'Jalisco', postalCodes: ['44100', '44200', '44300', '44600', '44700'] },
  { city: 'Monterrey', state: 'Nuevo León', postalCodes: ['64000', '64100', '64700', '64800', '64900'] },
  { city: 'Puebla', state: 'Puebla', postalCodes: ['72000', '72100', '72400', '72500', '72600'] },
  { city: 'Tijuana', state: 'Baja California', postalCodes: ['22000', '22100', '22200', '22400', '22500'] },
  { city: 'León', state: 'Guanajuato', postalCodes: ['37000', '37100', '37200', '37400', '37500'] },
  { city: 'Juárez', state: 'Chihuahua', postalCodes: ['32000', '32100', '32300', '32400', '32500'] },
  { city: 'Torreón', state: 'Coahuila', postalCodes: ['27000', '27100', '27200', '27300', '27400'] },
  { city: 'Querétaro', state: 'Querétaro', postalCodes: ['76000', '76100', '76200', '76230', '76240'] },
  { city: 'Mérida', state: 'Yucatán', postalCodes: ['97000', '97100', '97200', '97300', '97400'] }
];

const EVENT_TYPES = [
  'Conferencia Empresarial', 'Seminario de Capacitación', 'Lanzamiento de Producto',
  'Convención Anual', 'Workshop Técnico', 'Reunión de Directorio',
  'Presentación Corporativa', 'Evento de Networking', 'Feria Comercial',
  'Congreso Industrial', 'Simposio Académico', 'Exposición Tecnológica',
  'Ceremonia de Premiación', 'Inauguración de Sucursal', 'Junta de Accionistas',
  'Capacitación Especializada', 'Mesa Redonda', 'Conferencia de Prensa',
  'Evento de Integración', 'Presentación de Resultados'
];

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Combustible/Peaje', 'Materiales', 'Provisiones', 'RH', 'SPs'
];

const EXPENSE_DESCRIPTIONS = {
  'Combustible/Peaje': [
    'Gasolina vehículo corporativo', 'Casetas autopista México-Guadalajara',
    'Combustible traslado equipo', 'Peaje Circuito Exterior Mexiquense',
    'Gasolina Premium vehículo ejecutivo', 'Casetas carretera federal'
  ],
  'Materiales': [
    'Material promocional evento', 'Equipo audiovisual especializado',
    'Mobiliario temporal salón', 'Decoración temática corporativa',
    'Señalética y banners', 'Material didáctico capacitación'
  ],
  'Provisiones': [
    'Catering ejecutivo 50 personas', 'Coffee break matutino',
    'Almuerzo corporativo', 'Refrigerios y bebidas',
    'Cena de gala directivos', 'Desayuno continental'
  ],
  'RH': [
    'Honorarios conferencista magistral', 'Personal de apoyo logístico',
    'Coordinador general evento', 'Asistente técnico especializado',
    'Traductor simultáneo', 'Personal de seguridad'
  ],
  'SPs': [
    'Servicio de limpieza especializada', 'Transporte ejecutivo aeropuerto',
    'Servicio de fotografía profesional', 'Producción audiovisual',
    'Servicio de traducción', 'Montaje y desmontaje'
  ]
};

// Utilidades de generación
const randomChoice = <T>(array: T[]): T => array[Math.floor(Math.random() * array.length)];

const randomInt = (min: number, max: number): number => 
  Math.floor(Math.random() * (max - min + 1)) + min;

const randomFloat = (min: number, max: number, decimals: number = 2): number =>
  parseFloat((Math.random() * (max - min) + min).toFixed(decimals));

const generateRFC = (companyName: string): string => {
  const words = companyName.split(' ').filter(w => w.length > 2);
  let rfc = '';
  
  // Tomar primeras letras de las primeras 3 palabras significativas
  for (let i = 0; i < Math.min(3, words.length); i++) {
    rfc += words[i].charAt(0).toUpperCase();
  }
  
  // Si no hay suficientes palabras, completar con consonantes
  while (rfc.length < 3) {
    rfc += randomChoice(['B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Y', 'Z']);
  }
  
  // Agregar fecha (YYMMDD)
  const year = randomInt(80, 99).toString().padStart(2, '0');
  const month = randomInt(1, 12).toString().padStart(2, '0');
  const day = randomInt(1, 28).toString().padStart(2, '0');
  
  // Agregar homoclave (3 caracteres)
  const homoclave = randomChoice(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z']) +
                   randomChoice(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9']) +
                   randomInt(0, 9);
  
  return `${rfc}${year}${month}${day}${homoclave}`;
};

const generatePhoneNumber = (): string => {
  const areaCodes = ['55', '33', '81', '222', '664', '477', '656', '871', '442', '999'];
  const areaCode = randomChoice(areaCodes);
  const number = randomInt(1000000, 9999999);
  return `${areaCode}-${number}`;
};

const generateEventCode = (clientId: number, eventIndex: number): string => {
  const year = new Date().getFullYear();
  return `EVT-${year}-${clientId.toString().padStart(3, '0')}-${eventIndex.toString().padStart(3, '0')}`;
};

const generateDateInRange = (startDate: Date, endDate: Date): Date => {
  const start = startDate.getTime();
  const end = endDate.getTime();
  return new Date(start + Math.random() * (end - start));
};

// Funciones principales de generación
export const generateTestUsers = (count: number = 15) => {
  const users = [];
  const roles: UserRole[] = ['Administrador', 'Ejecutivo', 'Visualizador'];
  const statuses: UserStatus[] = ['Activo', 'Activo', 'Activo', 'Activo', 'Inactivo']; // Mayoría activos
  
  for (let i = 1; i <= count; i++) {
    const firstName = randomChoice(MEXICAN_NAMES.firstNames);
    const lastName1 = randomChoice(MEXICAN_NAMES.lastNames);
    const lastName2 = randomChoice(MEXICAN_NAMES.lastNames);
    const fullName = `${firstName} ${lastName1} ${lastName2}`;
    
    const email = `${firstName.toLowerCase()}.${lastName1.toLowerCase()}${i}@made.com`;
    const role = i <= 3 ? 'Administrador' : i <= 8 ? 'Ejecutivo' : 'Visualizador';
    const status = i === count ? 'Inactivo' : randomChoice(statuses);
    
    const createdAt = generateDateInRange(
      new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), // 1 año atrás
      new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)   // 1 mes atrás
    );
    
    users.push({
      id: `user-${i.toString().padStart(3, '0')}`,
      username: fullName,
      email,
      role: role as UserRole,
      status: status as UserStatus,
      created_at: createdAt.toISOString(),
      updated_at: createdAt.toISOString(),
      force_password_change: false
    });
  }
  
  return users;
};

export const generateMexicanClients = (count: number = 20) => {
  const clients = [];
  
  for (let i = 1; i <= count; i++) {
    const company = MEXICAN_COMPANIES[i - 1];
    const razonSocial = `${company.name} ${company.type}`;
    const nombreComercial = company.name;
    const rfc = generateRFC(company.name);
    
    const location = randomChoice(MEXICAN_CITIES);
    const postalCode = randomChoice(location.postalCodes);
    
    const contactFirstName = randomChoice(MEXICAN_NAMES.firstNames);
    const contactLastName = randomChoice(MEXICAN_NAMES.lastNames);
    const contactName = `${contactFirstName} ${contactLastName}`;
    
    const phone = generatePhoneNumber();
    const email = `contacto@${company.name.toLowerCase().replace(/\s+/g, '')}.com.mx`;
    
    const createdAt = generateDateInRange(
      new Date(Date.now() - 730 * 24 * 60 * 60 * 1000), // 2 años atrás
      new Date(Date.now() - 60 * 24 * 60 * 60 * 1000)   // 2 meses atrás
    );
    
    clients.push({
      id: i,
      razon_social: razonSocial,
      nombre_comercial: nombreComercial,
      rfc: rfc,
      sector: company.sector,
      ciudad: location.city,
      estado: location.state,
      codigo_postal: postalCode,
      telefono: phone,
      email: email,
      contacto: contactName,
      created_at: createdAt.toISOString()
    });
  }
  
  return clients;
};

export const generateEvents = (clients: any[], users: any[], eventsPerClient: number = 124) => {
  const events = [];
  const paymentStatuses: PaymentStatus[] = ['Pendiente Facturar', 'Pago Pendiente', 'Pagado', 'Vencido'];
  const statusWeights = [0.2, 0.3, 0.4, 0.1]; // Distribución realista
  
  let eventId = 1;
  
  for (const client of clients) {
    for (let i = 1; i <= eventsPerClient; i++) {
      const eventCode = generateEventCode(client.id, i);
      const eventType = randomChoice(EVENT_TYPES);
      const nombreProyecto = `${eventType} - ${client.nombre_comercial}`;
      
      // Generar fecha en los últimos 12 meses
      const eventDate = generateDateInRange(
        new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), // 1 año atrás
        new Date() // Hoy
      );
      
      // Calcular montos realistas
      const subtotal = randomFloat(10000, 500000, 2);
      const iva = Math.round(subtotal * 0.16 * 100) / 100;
      const total = subtotal + iva;
      
      // Seleccionar estado de pago con distribución ponderada
      let statusIndex = 0;
      const random = Math.random();
      let cumulative = 0;
      for (let j = 0; j < statusWeights.length; j++) {
        cumulative += statusWeights[j];
        if (random <= cumulative) {
          statusIndex = j;
          break;
        }
      }
      const statusPago = paymentStatuses[statusIndex];
      
      // Calcular utilidad (ingresos - gastos estimados)
      const estimatedExpenses = subtotal * randomFloat(0.6, 0.8); // 60-80% del subtotal
      const utilidad = total - estimatedExpenses;
      
      const createdBy = randomChoice(users.filter(u => u.role !== 'Visualizador'));
      
      events.push({
        id: eventId++,
        clave_evento: eventCode,
        nombre_proyecto: nombreProyecto,
        subtotal: subtotal,
        iva: iva,
        total: total,
        client_id: client.id,
        status_pago: statusPago,
        utilidad: Math.round(utilidad * 100) / 100,
        created_at: eventDate.toISOString(),
        created_by: createdBy.id,
        evento_tipo: eventType,
        ubicacion: `${client.ciudad}, ${client.estado}`,
        descripcion: `${eventType} organizado para ${client.nombre_comercial} en ${client.ciudad}`,
        fecha_evento: generateDateInRange(eventDate, new Date(eventDate.getTime() + 90 * 24 * 60 * 60 * 1000)).toISOString(),
        invoice_pdf_url: statusPago !== 'Pendiente Facturar' ? `https://storage.supabase.co/invoices/${eventCode}.pdf` : null,
        payment_pdf_url: statusPago === 'Pagado' ? `https://storage.supabase.co/payments/${eventCode}.pdf` : null
      });
    }
  }
  
  return events;
};

export const generateExpenses = (events: any[], users: any[], expensesPerEvent: number = 10) => {
  const expenses = [];
  let expenseId = 1;
  
  for (const event of events) {
    const eventDate = new Date(event.created_at);
    
    for (let i = 1; i <= expensesPerEvent; i++) {
      const category = randomChoice(EXPENSE_CATEGORIES);
      const descriptions = EXPENSE_DESCRIPTIONS[category];
      const concepto = randomChoice(descriptions);
      
      // Generar monto basado en categoría
      let minAmount, maxAmount;
      switch (category) {
        case 'Combustible/Peaje':
          minAmount = 500;
          maxAmount = 3000;
          break;
        case 'Materiales':
          minAmount = 2000;
          maxAmount = 15000;
          break;
        case 'Provisiones':
          minAmount = 1500;
          maxAmount = 12000;
          break;
        case 'RH':
          minAmount = 3000;
          maxAmount = 25000;
          break;
        case 'SPs':
          minAmount = 2500;
          maxAmount = 20000;
          break;
        default:
          minAmount = 1000;
          maxAmount = 10000;
      }
      
      const montoAPagar = randomFloat(minAmount, maxAmount, 2);
      
      // Fecha del gasto (entre fecha del evento y 30 días después)
      const expenseDate = generateDateInRange(
        eventDate,
        new Date(eventDate.getTime() + 30 * 24 * 60 * 60 * 1000)
      );
      
      const createdBy = randomChoice(users.filter(u => u.role !== 'Visualizador'));
      
      // Generar número de recibo
      const receiptNumber = `REC-${event.clave_evento}-${i.toString().padStart(2, '0')}`;
      
      // Método de pago
      const paymentMethods = ['Efectivo', 'Transferencia', 'Tarjeta Corporativa', 'Cheque'];
      const paymentMethod = randomChoice(paymentMethods);
      
      expenses.push({
        id: expenseId++,
        concepto: concepto,
        monto_a_pagar: montoAPagar,
        event_id: event.id,
        category: category,
        created_at: expenseDate.toISOString(),
        created_by: createdBy.id,
        numero_recibo: receiptNumber,
        metodo_pago: paymentMethod,
        proveedor: `Proveedor ${category} ${randomInt(1, 100)}`,
        notas: `Gasto generado para ${event.nombre_proyecto}`,
        deleted_at: null,
        deleted_by: null
      });
    }
  }
  
  return expenses;
};

// Función principal de siembra
export const seedDatabase = async (options: {
  users?: number;
  clients?: number;
  eventsPerClient?: number;
  expensesPerEvent?: number;
} = {}) => {
  const {
    users: userCount = 15,
    clients: clientCount = 20,
    eventsPerClient = 124,
    expensesPerEvent = 10
  } = options;
  
  try {
    console.log('🌱 Iniciando siembra de base de datos...');
    
    // Generar datos
    console.log('📊 Generando datos de prueba...');
    const users = generateTestUsers(userCount);
    const clients = generateMexicanClients(clientCount);
    const events = generateEvents(clients, users, eventsPerClient);
    const expenses = generateExpenses(events, users, expensesPerEvent);
    
    console.log(`✅ Datos generados:
    - ${users.length} usuarios
    - ${clients.length} clientes
    - ${events.length} eventos
    - ${expenses.length} gastos`);
    
    // Insertar en base de datos
    console.log('💾 Insertando usuarios...');
    const { error: usersError } = await supabase
      .from('users')
      .insert(users);
    
    if (usersError) throw usersError;
    
    console.log('💾 Insertando clientes...');
    const { error: clientsError } = await supabase
      .from('clients')
      .insert(clients);
    
    if (clientsError) throw clientsError;
    
    console.log('💾 Insertando eventos...');
    // Insertar eventos en lotes para evitar timeouts
    const eventBatchSize = 100;
    for (let i = 0; i < events.length; i += eventBatchSize) {
      const batch = events.slice(i, i + eventBatchSize);
      const { error: eventsError } = await supabase
        .from('events')
        .insert(batch);
      
      if (eventsError) throw eventsError;
      console.log(`   Insertados ${Math.min(i + eventBatchSize, events.length)}/${events.length} eventos`);
    }
    
    console.log('💾 Insertando gastos...');
    // Insertar gastos en lotes
    const expenseBatchSize = 500;
    for (let i = 0; i < expenses.length; i += expenseBatchSize) {
      const batch = expenses.slice(i, i + expenseBatchSize);
      const { error: expensesError } = await supabase
        .from('expenses')
        .insert(batch);
      
      if (expensesError) throw expensesError;
      console.log(`   Insertados ${Math.min(i + expenseBatchSize, expenses.length)}/${expenses.length} gastos`);
    }
    
    console.log('🎉 ¡Siembra completada exitosamente!');
    
    return {
      success: true,
      summary: {
        users: users.length,
        clients: clients.length,
        events: events.length,
        expenses: expenses.length
      }
    };
    
  } catch (error) {
    console.error('❌ Error durante la siembra:', error);
    throw error;
  }
};

// Función para siembra rápida (datos reducidos para testing)
export const seedDatabaseQuick = async () => {
  return await seedDatabase({
    users: 10,
    clients: 5,
    eventsPerClient: 10,
    expensesPerEvent: 5
  });
};

// Función para siembra completa (datos completos según especificaciones)
export const seedDatabaseComplete = async () => {
  return await seedDatabase({
    users: 15,
    clients: 20,
    eventsPerClient: 124,
    expensesPerEvent: 10
  });
};

// Función para limpiar base de datos
export const clearDatabase = async () => {
  try {
    console.log('🧹 Limpiando base de datos...');
    
    // Eliminar en orden inverso por dependencias
    await supabase.from('expenses').delete().neq('id', 0);
    await supabase.from('incomes').delete().neq('id', 0);
    await supabase.from('events').delete().neq('id', 0);
    await supabase.from('clients').delete().neq('id', 0);
    await supabase.from('activity_log').delete().neq('id', 0);
    await supabase.from('users').delete().neq('id', '');
    
    console.log('✅ Base de datos limpiada');
    return { success: true };
    
  } catch (error) {
    console.error('❌ Error limpiando base de datos:', error);
    throw error;
  }
};

// Función para verificar estado de la base de datos
export const getDatabaseStats = async () => {
  try {
    const [
      { count: usersCount },
      { count: clientsCount },
      { count: eventsCount },
      { count: expensesCount },
      { count: incomesCount },
      { count: logsCount }
    ] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('clients').select('*', { count: 'exact', head: true }),
      supabase.from('events').select('*', { count: 'exact', head: true }),
      supabase.from('expenses').select('*', { count: 'exact', head: true }),
      supabase.from('incomes').select('*', { count: 'exact', head: true }),
      supabase.from('activity_log').select('*', { count: 'exact', head: true })
    ]);
    
    return {
      users: usersCount || 0,
      clients: clientsCount || 0,
      events: eventsCount || 0,
      expenses: expensesCount || 0,
      incomes: incomesCount || 0,
      activityLogs: logsCount || 0
    };
    
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    return {
      users: 0,
      clients: 0,
      events: 0,
      expenses: 0,
      incomes: 0,
      activityLogs: 0
    };
  }
};