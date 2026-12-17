/* ==========================================================================
   Negocio360 — Maqueta UX V5.1 (Flujo Orgánico Guiado · Sin Menú Lateral)
   16/16 Áreas Siempre Accesibles · 277/277 Rutas · 0 Candados · 0 Sidebar
   Mejoras V5.1: Sub-bar unificado con Más ▾ (0 recorte), Inicio sin repetición
   (KPIs above-the-fold), scrollTop=0, OOUX con handoff pre-cargado y responsive
   ========================================================================== */

const WORKSPACES = [
  { id: 'inicio', label: 'Inicio', group: 'core', cta: { label: 'Análisis Inteligente', route: '/analisis-inteligente' }, desc: 'Centro de acción guiada: siguiente paso recomendado, ciclos del negocio y métricas clave.' },
  { id: 'ventas', label: 'Ventas', group: 'core', cta: { label: '+ Registrar Venta', route: '/ventas/crear' }, desc: 'Facturación legal con timbrado/IVA, POS, presupuestos, pedidos, remisiones y comisiones.' },
  { id: 'catalogo', label: 'Catálogo', group: 'core', cta: { label: '+ Nuevo Producto', route: '/productos' }, desc: 'Productos, clientes, proveedores, listas de precios, códigos de barras y promociones.' },
  { id: 'compras', label: 'Compras', group: 'core', cta: { label: '+ Registrar Compra', route: '/compras/crear' }, desc: 'Compras fiscales, gastos, órdenes a proveedores, importaciones y 13 reportes.' },
  { id: 'stock', label: 'Stock', group: 'core', cta: { label: '+ Transferencia', route: '/stock/transferencias' }, desc: 'Existencias por almacén, costo promedio ponderado (CPP), movimientos y logística.' },
  { id: 'finanzas', label: 'Finanzas', group: 'core', cta: { label: '+ Registrar Cobro', route: '/cobros/crear' }, desc: 'Flujo de fondos multimoneda, cuentas a cobrar/pagar, bancos, cajas y cheques.' },
  { id: 'contabilidad', label: 'Contabilidad', group: 'core', cta: { label: 'Libro de Ventas', route: '/contabilidad/libro-ventas' }, desc: 'Libros IVA, Hechauka SET/DNIT, asientos automáticos, plan de cuentas y balances.' },

  // Áreas Especializadas / Rubros (SIEMPRE accesibles en ⊞ Áreas; fijables en la barra diaria)
  { id: 'gastronomia', label: 'Gastronomía', group: 'rubro', cta: { label: 'Servidor Comandas', route: '/ventas/servidor-comandas' }, desc: 'Restaurantes y bares: Carta QR, mesas, comandas de cocina, menús y entregas.' },
  { id: 'produccion', label: 'Producción y Taller', group: 'rubro', cta: { label: '+ Orden Producción', route: '/produccion/ordenes/crear' }, desc: 'Manufactura, consola de taller, consumo de insumos, líneas y centros productivos.' },
  { id: 'servicios', label: 'Servicios Técnicos', group: 'rubro', cta: { label: '+ Orden Servicio', route: '/ordenes-servicio' }, desc: 'Órdenes de reparación, calendario técnico, guías, recursos y asistencia en campo.' },
  { id: 'proyectos_crm', label: 'Proyectos y CRM', group: 'rubro', cta: { label: 'Atención Clientes', route: '/atencion-clientes' }, desc: 'Proyectos, pipelines Kanban, formularios dinámicos, campañas y WhatsApp.' },
  { id: 'comercial_avz', label: 'Suscripciones y E-Com', group: 'rubro', cta: { label: 'Suscripciones', route: '/suscripciones' }, desc: 'Planes recurrentes, alquileres, pedidos E-Commerce, EDI, ProNET y RFID.' },
  { id: 'creditos', label: 'Créditos y Préstamos', group: 'rubro', cta: { label: '+ Solicitud Crédito', route: '/finanzas/solicitudes-credito' }, desc: 'Gestión crediticia, préstamos emitidos/recibidos, reglas de interés y garantías.' },
  { id: 'rrhh', label: 'RRHH y Nómina', group: 'rubro', cta: { label: 'Empleados', route: '/rrhh/empleados' }, desc: 'Legajos, selección, asistencia, reloj marcador, salarios y 4 libros MTESS.' },
  { id: 'turismo', label: 'Régimen Turismo', group: 'rubro', cta: { label: 'Inventario Turismo', route: '/stock/turismo-inventario' }, desc: 'Control fiscal diferenciado de inventario y movimientos bajo Régimen de Turismo.' },

  // Plataforma y Administración
  { id: 'tienda', label: 'Enfoque y Tienda+', group: 'util', cta: { label: 'Fijar todas (16/16)', route: '#activar-todos' }, desc: 'Elegí qué áreas fijar en tu barra diaria sin perder acceso al resto del ERP.' },
  { id: 'configuracion', label: 'Configuración', group: 'util', cta: { label: 'Tipos de Usuario', route: '/tipos-usuario' }, desc: 'Empresa, sucursales, roles/permisos, parámetros fiscales y auditoría técnica.' },
];

const RUBRO_IDS = WORKSPACES.filter((w) => w.group === 'rubro').map((w) => w.id);

const ROLE_PRESETS = {
  dueno: {
    name: 'Administrador Demo', initials: 'AD', shortRole: 'Dueño', greeting: 'Buenas tardes, Administrador', title: 'Dueño / Administrador',
    allowed: new Set(['inicio', 'ventas', 'catalogo', 'compras', 'stock', 'finanzas', 'contabilidad', ...RUBRO_IDS, 'tienda', 'configuracion']),
    showPos: true, showKpis: true,
    mobileSlot3: { label: 'POS', route: '/pos' },
    nba: {
      kicker: 'Prioridad #1 de hoy',
      title: '2 cobros vencidos (Gs. 3.450.000) y caja de mostrador sin abrir',
      desc: 'Resolvé estos 2 pendientes para mantener al día Casa Matriz antes del cierre.',
      primary: { label: 'Abrir Punto de venta', route: '/pos' },
      secondary: { label: 'Ir a Cobros vencidos →', ws: 'finanzas', tab: 'Cobros y CxC' },
    },
    tasks: [
      { verb: 'Vender en POS', sub: 'Caja y ticket rápido', route: '/pos' },
      { verb: 'Emitir factura', sub: 'Timbrado e IVA', ws: 'ventas', tab: 'Operación y Facturación' },
      { verb: 'Cargar compra', sub: 'Proveedores y gastos', ws: 'compras', tab: 'Operación de Compras' },
      { verb: 'Revisar stock', sub: 'Existencias y CPP', ws: 'stock', tab: 'Inventario y Costos' },
      { verb: 'Cobros y pagos', sub: 'Cajas y bancos', ws: 'finanzas', tab: 'Cobros y CxC' },
    ],
  },
  cajero: {
    name: 'Camila Benítez', initials: 'CB', shortRole: 'Cajero', greeting: 'Buenas tardes, Camila', title: 'Cajero / Mostrador',
    allowed: new Set(['inicio', 'ventas', 'finanzas', 'gastronomia']),
    showPos: true, showKpis: false,
    mobileSlot3: { label: 'POS', route: '/pos' },
    nba: {
      kicker: 'Turno de mostrador · Casa Matriz',
      title: 'Tu jornada de caja todavía no está abierta',
      desc: 'Iniciá tu apertura de caja con fondo inicial para cobrar en efectivo, tarjeta o QR.',
      primary: { label: 'Abrir Caja en POS', route: '/pos' },
      secondary: { label: 'Ver Jornadas de Caja →', ws: 'ventas', tab: 'POS y Caja' },
    },
    tasks: [
      { verb: 'Abrir POS', sub: 'Cobrar en mostrador', route: '/pos' },
      { verb: 'Jornada de caja', sub: 'Apertura y arqueo', ws: 'ventas', tab: 'POS y Caja' },
      { verb: 'Registrar cobro', sub: 'Cuotas y crédito', ws: 'finanzas', tab: 'Cobros y CxC' },
      { verb: 'Comandas / mesas', sub: 'Atención en salón', ws: 'gastronomia', tab: 'Gastronomía y Comandas' },
    ],
  },
  vendedor: {
    name: 'Lucas Giménez', initials: 'LG', shortRole: 'Vendedor', greeting: 'Buenas tardes, Lucas', title: 'Vendedor / Preventa',
    allowed: new Set(['inicio', 'ventas', 'catalogo', 'comercial_avz', 'proyectos_crm']),
    showPos: false, showKpis: false,
    mobileSlot3: { label: 'Ventas', ws: 'ventas' },
    nba: {
      kicker: 'Seguimiento comercial',
      title: '3 presupuestos enviados esperan confirmación esta semana',
      desc: 'Convertí presupuestos aprobados en pedidos o facturas sin volver a cargar ítems.',
      primary: { label: 'Revisar Presupuestos →', ws: 'ventas', tab: 'Pedidos y Presupuestos' },
      secondary: { label: 'Consultar Catálogo', ws: 'catalogo', tab: 'Productos y Precios' },
    },
    tasks: [
      { verb: 'Crear presupuesto', sub: 'Cotizar al cliente', ws: 'ventas', tab: 'Pedidos y Presupuestos' },
      { verb: 'Emitir factura', sub: 'Facturar pedido', ws: 'ventas', tab: 'Operación y Facturación' },
      { verb: 'Productos y precios', sub: 'Listas y perfiles', ws: 'catalogo', tab: 'Productos y Precios' },
      { verb: 'Clientes y CRM', sub: 'Pipelines y WhatsApp', ws: 'proyectos_crm', tab: 'WhatsApp, Atención y Campañas' },
    ],
  },
  deposito: {
    name: 'Diego Acosta', initials: 'DA', shortRole: 'Depósito', greeting: 'Buenas tardes, Diego', title: 'Depósito / Logística',
    allowed: new Set(['inicio', 'stock', 'catalogo', 'compras', 'produccion', 'turismo']),
    showPos: false, showKpis: false,
    mobileSlot3: { label: 'Stock', ws: 'stock' },
    nba: {
      kicker: 'Alerta de inventario · Depósito',
      title: '4 artículos bajo stock mínimo y 1 compra esperando ingreso',
      desc: 'Confirmá la recepción de Importadora Central y solicitá reposición de insumos críticos.',
      primary: { label: 'Revisar Inventario →', ws: 'stock', tab: 'Inventario y Costos' },
      secondary: { label: 'Ir a Recepciones', ws: 'stock', tab: 'Logística y Despacho' },
    },
    tasks: [
      { verb: 'Ver existencias', sub: 'Stock y alertas mínimas', ws: 'stock', tab: 'Inventario y Costos' },
      { verb: 'Transferir stock', sub: 'Entre depósitos', ws: 'stock', tab: 'Logística y Despacho' },
      { verb: 'Órdenes de compra', sub: 'Mercadería en camino', ws: 'compras', tab: 'Operación de Compras' },
      { verb: 'Consola taller', sub: 'Insumos y órdenes', ws: 'produccion', tab: 'Taller y Manufactura' },
    ],
  },
  contador: {
    name: 'Lic. Sofía Vera', initials: 'SV', shortRole: 'Contador', greeting: 'Buenas tardes, Sofía', title: 'Contador / Estudio Contable',
    allowed: new Set(['inicio', 'contabilidad', 'finanzas', 'compras', 'ventas', 'rrhh', 'turismo']),
    showPos: false, showKpis: true,
    mobileSlot3: { label: 'IVA', ws: 'contabilidad' },
    nba: {
      kicker: 'Cumplimiento fiscal SET / DNIT',
      title: 'Cierre de IVA 12/2026 en borrador · Saldo Gs. 2.202.728',
      desc: 'Validá el Libro de Ventas y el Libro de Compras unificado para exportar Hechauka.',
      primary: { label: 'Abrir IVA y Hechauka →', ws: 'contabilidad', tab: 'IVA y Hechauka' },
      secondary: { label: 'Estados Financieros', ws: 'finanzas', tab: 'Tableros y Flujo' },
    },
    tasks: [
      { verb: 'IVA y Hechauka', sub: 'Libros y TXT SET', ws: 'contabilidad', tab: 'IVA y Hechauka' },
      { verb: 'Asientos y Mayor', sub: 'Balance y diario', ws: 'contabilidad', tab: 'Contabilidad General' },
      { verb: 'Estados Financieros', sub: 'Flujo y ratios', ws: 'finanzas', tab: 'Tableros y Flujo' },
      { verb: 'Libros MTESS', sub: 'Salarios e IPS', ws: 'rrhh', tab: 'Nómina y Libros MTESS' },
    ],
  },
  rrhh: {
    name: 'Marcos Duarte', initials: 'MD', shortRole: 'RRHH', greeting: 'Buenas tardes, Marcos', title: 'Encargado de RRHH',
    allowed: new Set(['inicio', 'rrhh']),
    showPos: false, showKpis: false,
    mobileSlot3: { label: 'RRHH', ws: 'rrhh' },
    nba: {
      kicker: 'Cierre mensual de nómina',
      title: 'Liquidación de diciembre y aguinaldos listos para revisión',
      desc: 'Controlá marcaciones del reloj antes de emitir recibos y libros laborales MTESS.',
      primary: { label: 'Abrir Nómina y MTESS →', ws: 'rrhh', tab: 'Nómina y Libros MTESS' },
      secondary: { label: 'Asistencia y Reloj', ws: 'rrhh', tab: 'Asistencia y Clock' },
    },
    tasks: [
      { verb: 'Empleados', sub: 'Legajos y contratos', ws: 'rrhh', tab: 'Empleados y Selección' },
      { verb: 'Asistencia y reloj', sub: 'Marcaciones y permisos', ws: 'rrhh', tab: 'Asistencia y Clock' },
      { verb: 'Liquidar salarios', sub: 'Nómina e IPS/MTESS', ws: 'rrhh', tab: 'Nómina y Libros MTESS' },
    ],
  },
};

const BUSINESS_CYCLES = [
  {
    title: 'Ciclo Comercial · Vender y Cobrar',
    tag: 'Order-to-Cash',
    tagCls: '',
    steps: [
      { label: 'Catálogo', ws: 'catalogo', tab: 'Productos y Precios' },
      { label: 'Presupuesto', ws: 'ventas', tab: 'Pedidos y Presupuestos' },
      { label: 'Facturar / POS', ws: 'ventas', tab: 'Operación y Facturación' },
      { label: 'Cobrar', ws: 'finanzas', tab: 'Cobros y CxC' },
      { label: 'Libro IVA', ws: 'contabilidad', tab: 'IVA y Hechauka' },
    ],
  },
  {
    title: 'Ciclo Compras y Stock · Abastecer',
    tag: 'Procure-to-Pay',
    tagCls: 'cycle-tag--p2p',
    steps: [
      { label: 'Orden y Compra', ws: 'compras', tab: 'Operación de Compras' },
      { label: 'Recepción', ws: 'stock', tab: 'Logística y Despacho' },
      { label: 'Inventario CPP', ws: 'stock', tab: 'Inventario y Costos' },
      { label: 'Pagar Proveedor', ws: 'finanzas', tab: 'Pagos y CxP' },
      { label: 'Libro Compras', ws: 'contabilidad', tab: 'IVA y Hechauka' },
    ],
  },
  {
    title: 'Gestión, Rubro y Equipo · Controlar',
    tag: 'Dirección',
    tagCls: 'cycle-tag--ctrl',
    steps: [
      { label: 'Cajas y Bancos', ws: 'finanzas', tab: 'Tesorería y Bancos' },
      { label: 'Estados Fin.', ws: 'finanzas', tab: 'Tableros y Flujo' },
      { label: 'RRHH y Nómina', ws: 'rrhh', tab: 'Empleados y Selección' },
      { label: '16 Áreas ERP', action: 'launcher' },
      { label: 'Configuración', ws: 'configuracion', tab: 'Empresa, Usuarios y Permisos' },
    ],
  },
];

// Sub-bar unificado (Flujo numerado conciso + overflow limpio en "Más ▾" para 0 recorte a 1127px/1280px)
const MODULE_FLOW_TABS = {
  ventas: [
    { short: 'Cotizar y Pedir', tab: 'Pedidos y Presupuestos' },
    { short: 'Facturar', tab: 'Operación y Facturación' },
    { short: 'POS y Caja', tab: 'POS y Caja' },
    { short: 'Reportes', tab: 'Reportes de Ventas' },
  ],
  catalogo: [
    { short: 'Productos y Precios', tab: 'Productos y Precios' },
    { short: 'Contactos', tab: 'Contactos y Clientes' },
    { short: 'Sub-catálogos', tab: 'Sub-catálogos Producto' },
  ],
  compras: [
    { short: 'Operación', tab: 'Operación de Compras' },
    { short: 'Reportes (13)', tab: 'Centro de Reportes' },
  ],
  stock: [
    { short: 'Inventario y CPP', tab: 'Inventario y Costos' },
    { short: 'Logística', tab: 'Logística y Despacho' },
    { short: 'Reportes (10)', tab: 'Centro de Reportes' },
  ],
  finanzas: [
    { short: 'Tableros y Flujo', tab: 'Tableros y Flujo' },
    { short: 'Cobros y CxC', tab: 'Cobros y CxC' },
    { short: 'Pagos y CxP', tab: 'Pagos y CxP' },
    { short: 'Tesorería', tab: 'Tesorería y Bancos' },
  ],
  contabilidad: [
    { short: 'IVA y Hechauka', tab: 'IVA y Hechauka' },
    { short: 'Asientos y Balances', tab: 'Contabilidad General' },
    { short: 'Plan y Config', tab: 'Plan de Cuentas y Config' },
  ],
  rrhh: [
    { short: 'Personal', tab: 'Empleados y Selección' },
    { short: 'Asistencia', tab: 'Asistencia y Clock' },
    { short: 'Nómina y MTESS', tab: 'Nómina y Libros MTESS' },
  ],
};

const MODULE_BRIDGES = {
  ventas: [
    { label: 'Cobrar facturas a crédito', sub: 'Seguir cobros pendientes en Finanzas › CxC', ws: 'finanzas', tab: 'Cobros y CxC' },
    { label: 'Controlar stock descontado', sub: 'Verificar existencias y despacho en Stock', ws: 'stock', tab: 'Inventario y Costos' },
    { label: 'Ver impacto en Libro de Ventas', sub: 'Validar IVA y Hechauka en Contabilidad', ws: 'contabilidad', tab: 'IVA y Hechauka' },
  ],
  catalogo: [
    { label: 'Vender tus productos', sub: 'Ir a Facturación o Punto de venta', ws: 'ventas', tab: 'Operación y Facturación' },
    { label: 'Abastecer con una compra', sub: 'Crear orden a proveedores en Compras', ws: 'compras', tab: 'Operación de Compras' },
    { label: 'Ver existencias por depósito', sub: 'Revisar inventario y costos CPP en Stock', ws: 'stock', tab: 'Inventario y Costos' },
  ],
  compras: [
    { label: 'Ingresar mercadería al depósito', sub: 'Confirmar recepción física en Stock', ws: 'stock', tab: 'Logística y Despacho' },
    { label: 'Programar pago al proveedor', sub: 'Gestionar vencimientos en Finanzas › CxP', ws: 'finanzas', tab: 'Pagos y CxP' },
    { label: 'Revisar Libro de Compras (IVA)', sub: 'Verificar crédito fiscal en Contabilidad', ws: 'contabilidad', tab: 'IVA y Hechauka' },
  ],
  stock: [
    { label: 'Reponer artículos bajo mínimo', sub: 'Generar orden de compra a proveedores', ws: 'compras', tab: 'Operación de Compras' },
    { label: 'Actualizar catálogo o precios', sub: 'Editar ficha de producto en Catálogo', ws: 'catalogo', tab: 'Productos y Precios' },
    { label: 'Consultar ventas y despacho', sub: 'Ver pedidos pendientes en Ventas', ws: 'ventas', tab: 'Pedidos y Presupuestos' },
  ],
  finanzas: [
    { label: 'Ver ventas y cobranzas origen', sub: 'Revisar comprobantes emitidos en Ventas', ws: 'ventas', tab: 'Operación y Facturación' },
    { label: 'Ver facturas de proveedores', sub: 'Auditar compras y gastos en Compras', ws: 'compras', tab: 'Operación de Compras' },
    { label: 'Conciliar con Contabilidad', sub: 'Consultar asientos y balances automáticos', ws: 'contabilidad', tab: 'Contabilidad General' },
  ],
  contabilidad: [
    { label: 'Auditar Flujo y Liquidez', sub: 'Comparar balances contra Estados Financieros', ws: 'finanzas', tab: 'Tableros y Flujo' },
    { label: 'Revisar comprobantes de Ventas', sub: 'Ir al origen de facturación en Ventas', ws: 'ventas', tab: 'Operación y Facturación' },
    { label: 'Verificar nómina y aportes', sub: 'Cruzar salarios e IPS en RRHH y Nómina', ws: 'rrhh', tab: 'Nómina y Libros MTESS' },
  ],
  rrhh: [
    { label: 'Pagar salarios desde Tesorería', sub: 'Emitir egresos en Finanzas › Pagos y CxP', ws: 'finanzas', tab: 'Pagos y CxP' },
    { label: 'Revisar asientos de nómina', sub: 'Ver imputación contable en Contabilidad', ws: 'contabilidad', tab: 'Contabilidad General' },
    { label: 'Ajustar usuarios y roles', sub: 'Permisos de acceso en Configuración', ws: 'configuracion', tab: 'Empresa, Usuarios y Permisos' },
  ],
  gastronomia: [
    { label: 'Cobrar cuentas en POS', sub: 'Cerrar mesa y facturar en Punto de venta', ws: 'ventas', tab: 'POS y Caja' },
    { label: 'Controlar insumos de cocina', sub: 'Ver stock mínimo en Stock › Inventario', ws: 'stock', tab: 'Inventario y Costos' },
    { label: 'Ajustar carta y precios', sub: 'Editar platos y combos en Catálogo', ws: 'catalogo', tab: 'Productos y Precios' },
  ],
};

// Tablas ERP Full-Width (soporta clave por módulo o por módulo::pestaña + handoff OOUX)
const FULLWIDTH_TABLES = {
  'ventas::Operación y Facturación': {
    title: 'Comprobantes de Venta recientes — Clic en una fila para ver detalle y continuar el flujo',
    filterPlaceholder: 'Buscar cliente, RUC o factura...',
    statusOptions: ['Todos', 'Vencida', 'Cobrada', 'Emitida'],
    advNote: 'Filtros avanzados (11 controles): Timbrado, Rango de fechas, Vendedor, Canal de entrada, Punto de venta, Condición, Moneda, Tipo comprobante, Retención, Anuladas, Exportación SET.',
    cols: ['Comprobante', 'Fecha', 'Cliente / RUC', 'Condición', 'Sucursal', 'Total (Gs.)', 'Estado', 'Flujo'],
    rows: [
      {
        cells: ['001-001-0004821', '16/12/2026 15:40', 'Distribuidora del Este S.A. · 80045120-3', 'Crédito 30d', 'Casa Matriz', '3.450.000', ['Vencida', 'st-danger']],
        actionLabel: 'Cobrar →',
        inspect: {
          badge: 'Factura a Crédito · Vencida',
          title: 'Factura 001-001-0004821 — Distribuidora del Este S.A.',
          kv: [['Cliente / RUC', 'Distribuidora del Este S.A. (80045120-3)'], ['Saldo pendiente', 'Gs. 3.450.000'], ['Timbrado / Sucursal', '16842910 · Casa Matriz'], ['Impacto contable', 'Asiento automático #4821 generado']],
          nextText: 'Siguiente paso orgánico: arrastrá esta factura directamente a Cobros y CxC para registrar el pago sin buscarla de nuevo.',
          nextBtn: { label: 'Registrar Cobro en Finanzas →', ws: 'finanzas', tab: 'Cobros y CxC' },
          handoff: {
            kicker: 'Flujo activo desde Ventas · Registro pre-cargado',
            title: 'Cobrar Factura 001-001-0004821 — Distribuidora del Este S.A.',
            sub: 'Saldo pendiente: Gs. 3.450.000 · Casa Matriz · Crédito 30 días (vencida)',
            selectLabel: ['Transferencia Banco Itaú', 'Efectivo Caja Principal', 'QR / Tarjeta'],
            confirmLabel: 'Confirmar Cobro (Gs. 3.450.000)',
            doneMsg: 'Cobro de Factura 001-001-0004821 registrado y conciliado en Tesorería.',
          },
        },
      },
      {
        cells: ['001-001-0004820', '16/12/2026 15:12', 'María Elena Villalba · 4.218.930-1', 'Contado · QR', 'Casa Matriz', '485.000', ['Cobrada', 'st-ok']],
        actionLabel: 'Ver IVA →',
        inspect: {
          badge: 'Factura Contado · Cobrada',
          title: 'Factura 001-001-0004820 — María Elena Villalba',
          kv: [['Medio de cobro', 'Transferencia QR · Caja Principal'], ['Total cobrado', 'Gs. 485.000 (IVA 10 % incluido)'], ['Stock descontado', '2 ítems desde Casa Matriz'], ['Estado fiscal', 'Incluida en Libro de Ventas 12/2026']],
          nextText: 'Siguiente paso orgánico: la venta ya está cobrada. Verificá su impacto en el Libro de Ventas (IVA).',
          nextBtn: { label: 'Ver en Libro de Ventas (Contabilidad) →', ws: 'contabilidad', tab: 'IVA y Hechauka' },
          handoff: {
            kicker: 'Flujo activo desde Ventas · Auditoría fiscal',
            title: 'Factura 001-001-0004820 lista en Libro de Ventas 12/2026',
            sub: 'Gravada 10 %: Gs. 440.909 · IVA Débito: Gs. 44.091 · Incluida en borrador Hechauka',
            selectLabel: ['Exportar Hechauka Ventas TXT', 'Ver detalle asiento #4820'],
            confirmLabel: 'Validar en Libro IVA',
            doneMsg: 'Comprobante 001-001-0004820 verificado en Libro de Ventas.',
          },
        },
      },
      {
        cells: ['001-002-0001904', '16/12/2026 14:28', 'Ferretería San Lorenzo · 80091234-5', 'Contado · Transf.', 'Villa Morra', '1.920.000', ['Cobrada', 'st-ok']],
        actionLabel: 'Despacho →',
        inspect: {
          badge: 'Venta Sucursal · Lista para entrega',
          title: 'Factura 001-002-0001904 — Ferretería San Lorenzo',
          kv: [['Sucursal', 'Sucursal Villa Morra'], ['Total', 'Gs. 1.920.000'], ['Condición', 'Contado · Transferencia Banco Itaú'], ['Entrega', 'Pendiente de remisión / retiro']],
          nextText: 'Siguiente paso orgánico: coordinar salida o remisión de mercadería desde Logística y Despacho.',
          nextBtn: { label: 'Ir a Despacho en Stock →', ws: 'stock', tab: 'Logística y Despacho' },
          handoff: {
            kicker: 'Flujo activo desde Ventas · Despacho pendiente',
            title: 'Preparar entrega de Factura 001-002-0001904 — Ferretería San Lorenzo',
            sub: 'Sucursal Villa Morra · 4 bultos listos para emitir remisión o retiro en depósito',
            selectLabel: ['Retiro en mostrador', 'Envío con repartidor', 'Generar Nota de Remisión'],
            confirmLabel: 'Confirmar Despacho',
            doneMsg: 'Despacho de Factura 001-002-0001904 confirmado en Logística.',
          },
        },
      },
      {
        cells: ['001-001-0004819', '16/12/2026 13:05', 'Consumidor Final · 44444401-7', 'Contado · POS', 'Casa Matriz', '215.000', ['Emitida', 'st-info']],
        actionLabel: 'Ver Caja →',
        inspect: {
          badge: 'Ticket POS · Mostrador',
          title: 'Ticket 001-001-0004819 — Consumidor Final',
          kv: [['Terminal', 'Caja 01 · Casa Matriz'], ['Total', 'Gs. 215.000'], ['Pago', 'Efectivo PYG'], ['Estado', 'Emitida en jornada activa']],
          nextText: 'Siguiente paso orgánico: controlar recaudación acumulada en tu Jornada de Caja.',
          nextBtn: { label: 'Abrir POS y Caja →', ws: 'ventas', tab: 'POS y Caja' },
        },
      },
    ],
  },
  'finanzas::Cobros y CxC': {
    title: 'Cuentas a Cobrar activas — Seguimiento de facturas a crédito y vencimientos',
    filterPlaceholder: 'Buscar cliente, RUC o comprobante...',
    statusOptions: ['Todos', 'Vencida', 'Por vencer'],
    advNote: 'Filtros avanzados (8 controles): Vendedor, Sucursal, Rango de mora (1-30 / 31-60 / +60 días), Moneda, Agenda de cobros, Retenciones, Billeteras virtuales.',
    cols: ['Factura', 'Cliente / RUC', 'Vencimiento', 'Mora', 'Sucursal', 'Saldo (Gs.)', 'Estado', 'Flujo'],
    rows: [
      {
        cells: ['001-001-0004821', 'Distribuidora del Este S.A. · 80045120-3', '12/12/2026', '4 días', 'Casa Matriz', '3.450.000', ['Vencida', 'st-danger']],
        actionLabel: 'Cobrar →',
        inspect: {
          badge: 'Cuenta a Cobrar · Vencida',
          title: 'Factura 001-001-0004821 — Distribuidora del Este S.A.',
          kv: [['Saldo pendiente', 'Gs. 3.450.000'], ['Mora acumulada', '4 días'], ['Cuenta sugerida', 'Banco Itaú Cta. Cte. / Caja Principal'], ['Origen', 'Ventas · Casa Matriz']],
          nextText: 'Podés registrar el cobro en esta misma área o revisar el comprobante original en Ventas.',
          nextBtn: { label: 'Ver comprobante en Ventas →', ws: 'ventas', tab: 'Operación y Facturación' },
        },
      },
      {
        cells: ['001-001-0004789', 'Comercial Guaraní S.R.L. · 80077211-9', '10/12/2026', '6 días', 'Villa Morra', '8.850.000', ['Vencida', 'st-danger']],
        actionLabel: 'Cobrar →',
        inspect: {
          badge: 'Cuenta a Cobrar · Vencida',
          title: 'Factura 001-001-0004789 — Comercial Guaraní S.R.L.',
          kv: [['Saldo pendiente', 'Gs. 8.850.000'], ['Cuota', '2 de 3'], ['Mora acumulada', '6 días'], ['Sucursal', 'Villa Morra']],
          nextText: 'Siguiente paso orgánico: conciliar el depósito en Tesorería y Bancos.',
          nextBtn: { label: 'Ver Tesorería y Bancos →', ws: 'finanzas', tab: 'Tesorería y Bancos' },
        },
      },
      {
        cells: ['001-002-0001891', 'Taller Central S.A. · 80054120-1', '22/12/2026', 'Al día', 'Casa Matriz', '2.100.000', ['Por vencer', 'st-info']],
        actionLabel: 'Detalle →',
        inspect: {
          badge: 'Cuenta a Cobrar · Al día',
          title: 'Factura 001-002-0001891 — Taller Central S.A.',
          kv: [['Saldo pendiente', 'Gs. 2.100.000'], ['Vencimiento', '22/12/2026 (en 6 días)'], ['Sucursal', 'Casa Matriz'], ['Estado', 'Por vencer']],
          nextText: 'Ver proyección de ingresos en Tableros y Flujo mensual.',
          nextBtn: { label: 'Ver Flujo Mensual →', ws: 'finanzas', tab: 'Tableros y Flujo' },
        },
      },
    ],
  },
  'stock::Inventario y Costos': {
    title: 'Inventario valorizado (CPP) — Filtros en 2 niveles (vs. 27 controles en producción)',
    filterPlaceholder: 'Buscar SKU o producto...',
    statusOptions: ['Todos', 'Bajo mínimo', 'Crítico', 'Normal'],
    advNote: 'Filtros avanzados (14 controles colapsados): 8 métodos de valorización (CPP, FIFO, LIFO, Último costo…), Marca, Modelo, Catálogo, Sub-catálogo, Proveedor habitual, Solo stock 0, Inactivos, Lote/Vencimiento.',
    cols: ['SKU', 'Producto', 'Categoría', 'Casa Matriz', 'Dep. Luque', 'Mínimo', 'Costo CPP', 'Estado', 'Flujo'],
    rows: [
      {
        cells: ['BEB-0014', 'Yerba Mate Compuesta 500g', 'Almacén', '12 u.', '6 u.', '25 u.', 'Gs. 11.400', ['Bajo mínimo', 'st-warn']],
        actionLabel: 'Reponer →',
        inspect: {
          badge: 'Alerta de Reposición · Stock bajo mínimo',
          title: 'BEB-0014 · Yerba Mate Compuesta 500g',
          kv: [['Existencia total', '18 unidades (12 Matriz · 6 Luque)'], ['Umbral mínimo', '25 unidades'], ['Costo Promedio (CPP)', 'Gs. 11.400'], ['Proveedor habitual', 'Importadora Central S.R.L.']],
          nextText: 'Siguiente paso orgánico: pasá a Compras con el borrador de reposición ya pre-cargado para Importadora Central.',
          nextBtn: { label: 'Crear Orden de Compra en Compras →', ws: 'compras', tab: 'Operación de Compras' },
          handoff: {
            kicker: 'Flujo activo desde Stock · Borrador de reposición pre-cargado',
            title: 'Orden de Compra sugerida: BEB-0014 · Yerba Mate Compuesta 500g',
            sub: 'Proveedor habitual: Importadora Central S.R.L. · Sugerido: 25 u. (Gs. 285.000 est.) · Destino: Casa Matriz',
            selectLabel: ['25 unidades (cubrir mínimo)', '50 unidades (stock 30 días)', '100 unidades (mayorista)'],
            confirmLabel: 'Emitir Orden de Compra',
            doneMsg: 'Orden de Compra por BEB-0014 creada para Importadora Central S.R.L.',
          },
        },
      },
      {
        cells: ['TEC-0088', 'Rollo Térmico 80mm POS x10', 'Insumos', '3 u.', '0 u.', '15 u.', 'Gs. 58.000', ['Crítico', 'st-danger']],
        actionLabel: 'Urgente →',
        inspect: {
          badge: 'Stock Crítico · Riesgo en POS',
          title: 'TEC-0088 · Rollo Térmico 80mm POS x10',
          kv: [['Existencia total', '3 paquetes (0 en Depósito Luque)'], ['Umbral mínimo', '15 paquetes'], ['Costo CPP', 'Gs. 58.000'], ['Uso operativo', 'Insumo crítico para impresión en cajas']],
          nextText: 'Siguiente paso orgánico: emití una compra urgente pre-cargada para evitar quiebre en cajas.',
          nextBtn: { label: 'Registrar Compra urgente →', ws: 'compras', tab: 'Operación de Compras' },
          handoff: {
            kicker: 'Flujo activo desde Stock · Reposición crítica',
            title: 'Compra urgente: TEC-0088 · Rollo Térmico 80mm POS x10',
            sub: 'Proveedor: Papelería Asunción S.A. · Sugerido: 20 paquetes · Prioridad alta',
            selectLabel: ['20 paquetes (Gs. 1.160.000)', '30 paquetes (Gs. 1.740.000)'],
            confirmLabel: 'Confirmar Compra Urgente',
            doneMsg: 'Orden urgente por TEC-0088 enviada a Papelería Asunción S.A.',
          },
        },
      },
      {
        cells: ['FER-0209', 'Taladro Percutor 750W Pro', 'Herramientas', '9 u.', '24 u.', '5 u.', 'Gs. 342.000', ['Normal', 'st-ok']],
        actionLabel: 'Transferir →',
        inspect: {
          badge: 'Stock Saludable · Disponible en Luque',
          title: 'FER-0209 · Taladro Percutor 750W Pro',
          kv: [['Casa Matriz / Dep. Luque', '9 u. / 24 u. (Total: 33 u.)'], ['Valor inventario CPP', 'Gs. 11.286.000'], ['Categoría', 'Herramientas'], ['Rotación', 'Alta en Sucursal Villa Morra']],
          nextText: 'Siguiente paso orgánico: transferir unidades desde Depósito Luque a sucursales de venta.',
          nextBtn: { label: 'Ir a Transferencias (Logística) →', ws: 'stock', tab: 'Logística y Despacho' },
        },
      },
      {
        cells: ['LIM-0041', 'Detergente Industrial 5L', 'Limpieza', '42 u.', '80 u.', '20 u.', 'Gs. 24.500', ['Normal', 'st-ok']],
        actionLabel: 'Ver Ficha →',
        inspect: {
          badge: 'Stock Saludable',
          title: 'LIM-0041 · Detergente Industrial 5L',
          kv: [['Existencia total', '122 unidades'], ['Costo CPP', 'Gs. 24.500'], ['Valorización', 'Gs. 2.989.000'], ['Estado', 'Normal']],
          nextText: 'Siguiente paso orgánico: revisar márgenes y perfiles de precios en Catálogo.',
          nextBtn: { label: 'Abrir Productos y Precios en Catálogo →', ws: 'catalogo', tab: 'Productos y Precios' },
        },
      },
    ],
  },
  'compras::Operación de Compras': {
    title: 'Registro de Compras y Gastos recientes — Clic en fila para recibir o pagar',
    filterPlaceholder: 'Buscar proveedor, RUC o factura...',
    statusOptions: ['Todos', 'Recep. Pendiente', 'Pagada'],
    advNote: 'Filtros avanzados (9 controles): Cuenta de gastos, Centro de costos, Condición, Timbrado, Moneda, Depósito destino, Tipo de compra, Retención emitida, Período fiscal.',
    cols: ['Factura Proveedor', 'Fecha', 'Proveedor / RUC', 'Condición', 'Depósito', 'Total (Gs.)', 'Estado', 'Flujo'],
    rows: [
      {
        cells: ['002-001-0019482', '16/12/2026', 'Importadora Central S.R.L. · 80012890-4', 'Crédito 45d', 'Depósito Luque', '18.600.000', ['Recep. Pendiente', 'st-warn']],
        actionLabel: 'Recibir →',
        inspect: {
          badge: 'Compra Registrada · Falta ingreso a depósito',
          title: 'Compra 002-001-0019482 — Importadora Central S.R.L.',
          kv: [['Proveedor', 'Importadora Central S.R.L.'], ['Total factura', 'Gs. 18.600.000 (Crédito 45d)'], ['Depósito destino', 'Depósito Luque'], ['Estado físico', 'Aguardando confirmación de recepción']],
          nextText: 'Siguiente paso orgánico: confirmar recepción en Stock para actualizar existencias y recalcular el CPP.',
          nextBtn: { label: 'Confirmar Recepción en Stock →', ws: 'stock', tab: 'Logística y Despacho' },
          handoff: {
            kicker: 'Flujo activo desde Compras · Ingreso a depósito',
            title: 'Recibir Compra 002-001-0019482 — Importadora Central S.R.L.',
            sub: 'Destino: Depósito Luque · 12 ítems por verificar · Recalcula CPP automáticamente',
            selectLabel: ['Ingreso completo (12/12 ítems)', 'Ingreso parcial con observación'],
            confirmLabel: 'Confirmar Ingreso a Stock',
            doneMsg: 'Compra 002-001-0019482 ingresada a Depósito Luque y CPP actualizado.',
          },
        },
      },
      {
        cells: ['001-003-0007741', '15/12/2026', 'ANDE · Energía Eléctrica · 80009735-1', 'Contado', 'Casa Matriz', '1.420.000', ['Pagada', 'st-ok']],
        actionLabel: 'Ver IVA →',
        inspect: {
          badge: 'Gasto Fijo · Pagado',
          title: 'Gasto 001-003-0007741 — ANDE Energía Eléctrica',
          kv: [['Cuenta de gasto', 'Servicios Básicos · Casa Matriz'], ['Total', 'Gs. 1.420.000'], ['Pago', 'Banco Itaú Cta. Cte.'], ['Crédito fiscal', 'Imputado al Libro de Compras']],
          nextText: 'Siguiente paso orgánico: verificar el crédito fiscal en el Libro de Compras unificado.',
          nextBtn: { label: 'Ver Libro de Compras (Contabilidad) →', ws: 'contabilidad', tab: 'IVA y Hechauka' },
        },
      },
      {
        cells: ['001-001-0003319', '14/12/2026', 'Papelería Asunción S.A. · 80034912-8', 'Contado', 'Casa Matriz', '640.000', ['Pagada', 'st-ok']],
        actionLabel: 'Pagos →',
        inspect: {
          badge: 'Compra Contado · Cerrada',
          title: 'Compra 001-001-0003319 — Papelería Asunción S.A.',
          kv: [['Proveedor', 'Papelería Asunción S.A.'], ['Total', 'Gs. 640.000'], ['Origen fondos', 'Caja Chica Administración'], ['Estado', 'Pagada y contabilizada']],
          nextText: 'Siguiente paso orgánico: revisar movimientos y egresos en Finanzas.',
          nextBtn: { label: 'Ver Pagos y CxP en Finanzas →', ws: 'finanzas', tab: 'Pagos y CxP' },
        },
      },
    ],
  },
  'finanzas::Tesorería y Bancos': {
    title: 'Saldos de Cajas, Bancos y Flujo Multimoneda — Clic para auditar movimientos',
    filterPlaceholder: 'Buscar cuenta, banco o moneda...',
    statusOptions: ['Todos', 'Abierta', 'Conciliada', 'Activa'],
    advNote: 'Filtros avanzados (7 controles): Moneda (PYG/USD/BRL), Sucursal, Tipo de cuenta, Rango de conciliación, Cheques diferidos, Procesadoras de tarjetas, Centros de costos.',
    cols: ['Cuenta de Fondos', 'Tipo', 'Moneda', 'Sucursal', 'Último Mov.', 'Saldo Actual', 'Estado', 'Flujo'],
    rows: [
      {
        cells: ['Caja Principal Mostrador', 'Efectivo', 'PYG', 'Casa Matriz', '16/12/2026 15:12', 'Gs. 3.840.000', ['Abierta', 'st-ok']],
        actionLabel: 'POS →',
        inspect: {
          badge: 'Caja Operativa · Abierta',
          title: 'Caja Principal Mostrador — Casa Matriz',
          kv: [['Saldo actual', 'Gs. 3.840.000'], ['Moneda', 'Guaraníes (PYG)'], ['Responsable', 'Turno Tarde'], ['Último ingreso', 'Factura 001-001-0004820']],
          nextText: 'Siguiente paso orgánico: revisar arqueo o cerrar jornada desde POS y Caja.',
          nextBtn: { label: 'Ir a Jornadas de Caja (Ventas) →', ws: 'ventas', tab: 'POS y Caja' },
        },
      },
      {
        cells: ['Banco Itaú Cta. Cte. 7004821', 'Banco', 'PYG', 'Corporativo', '16/12/2026 14:28', 'Gs. 22.750.000', ['Conciliada', 'st-info']],
        actionLabel: 'Asientos →',
        inspect: {
          badge: 'Cuenta Bancaria · Conciliada',
          title: 'Banco Itaú Cta. Cte. 7004821',
          kv: [['Saldo actual', 'Gs. 22.750.000'], ['Última conciliación', 'Hoy 14:30'], ['Cuenta contable', '1.1.01.02 · Bancos PYG'], ['Cheques pendientes', '0']],
          nextText: 'Siguiente paso orgánico: verificar el libro mayor bancario en Contabilidad General.',
          nextBtn: { label: 'Abrir Asientos y Mayor (Contabilidad) →', ws: 'contabilidad', tab: 'Contabilidad General' },
        },
      },
      {
        cells: ['Banco Continental USD', 'Banco', 'USD', 'Corporativo', '15/12/2026 11:05', 'USD 4.280,00', ['Activa', 'st-ok']],
        actionLabel: 'Pagos →',
        inspect: {
          badge: 'Cuenta Multimoneda · USD',
          title: 'Banco Continental — Caja de Ahorro USD',
          kv: [['Saldo actual', 'USD 4.280,00'], ['Equivalente aprox.', 'Gs. 33.384.000'], ['Uso habitual', 'Pagos a proveedores importados'], ['Estado', 'Activa']],
          nextText: 'Siguiente paso orgánico: gestionar pagos a proveedores en dólares desde Pagos y CxP.',
          nextBtn: { label: 'Ir a Pagos y CxP →', ws: 'finanzas', tab: 'Pagos y CxP' },
        },
      },
    ],
  },
  'contabilidad::IVA y Hechauka': {
    title: 'Resumen Fiscal Mensual — IVA y Hechauka SET/DNIT (100 % ancho libre)',
    filterPlaceholder: 'Buscar período o exportación...',
    statusOptions: ['Todos', 'Borrador', 'Hechauka TXT OK'],
    advNote: 'Filtros avanzados (6 controles): Sucursal, Tipo de redondeo fiscal, Notas de crédito/débito, Retenciones, Período contable, Cola de sincronización.',
    cols: ['Período', 'Libro Ventas', 'Libro Compras', 'Débito Fiscal', 'Crédito Fiscal', 'Saldo IVA', 'Exportación', 'Flujo'],
    rows: [
      {
        cells: ['12/2026 (En curso)', 'Gs. 68.420.000', 'Gs. 44.190.000', 'Gs. 6.220.000', 'Gs. 4.017.272', 'Gs. 2.202.728', ['Borrador', 'st-warn']],
        actionLabel: 'Validar →',
        inspect: {
          badge: 'Período Fiscal Activo · Borrador',
          title: 'Liquidación IVA 12/2026 — SET / DNIT',
          kv: [['Débito Fiscal (Ventas)', 'Gs. 6.220.000'], ['Crédito Fiscal (Compras)', 'Gs. 4.017.272'], ['Saldo provisorio', 'Gs. 2.202.728'], ['Libro Compras', 'Unificado con LibrosFiscalesService']],
          nextText: 'Siguiente paso orgánico: revisar cuentas de tesorería para prever el pago del IVA mensual.',
          nextBtn: { label: 'Ver Flujo Mensual en Finanzas →', ws: 'finanzas', tab: 'Tableros y Flujo' },
        },
      },
      {
        cells: ['11/2026 (Cerrado)', 'Gs. 112.800.000', 'Gs. 78.400.000', 'Gs. 10.254.545', 'Gs. 7.127.272', 'Gs. 3.127.273', ['Hechauka TXT OK', 'st-ok']],
        actionLabel: 'Balances →',
        inspect: {
          badge: 'Período Cerrado · Presentado',
          title: 'Liquidación IVA 11/2026 — Exportada a Hechauka',
          kv: [['Estado', 'TXT Ventas y Compras generados'], ['Saldo IVA', 'Gs. 3.127.273 (Pagado)'], ['Asientos', '100 % sincronizados'], ['Auditoría', 'Sin divergencias']],
          nextText: 'Siguiente paso orgánico: consultar Balance General y Resultados en Contabilidad General.',
          nextBtn: { label: 'Ver Asientos y Balances →', ws: 'contabilidad', tab: 'Contabilidad General' },
        },
      },
    ],
  },
  'rrhh::Empleados y Selección': {
    title: 'Nómina Activa y Cumplimiento MTESS (100 % ancho libre)',
    filterPlaceholder: 'Buscar colaborador, legajo o sucursal...',
    statusOptions: ['Todos', 'Al día'],
    advNote: 'Filtros avanzados (6 controles): Departamento, Tipo de contrato, Aporte IPS, Bonificación familiar, Centro de costos, Vacaciones.',
    cols: ['Legajo', 'Colaborador', 'Cargo / Área', 'Sucursal', 'Ingreso', 'Salario Base', 'IPS / MTESS', 'Flujo'],
    rows: [
      {
        cells: ['EMP-001', 'Camila Benítez', 'Cajera Principal', 'Casa Matriz', '01/03/2024', 'Gs. 3.200.000', ['Al día', 'st-ok']],
        actionLabel: 'Asistencia →',
        inspect: {
          badge: 'Legajo Activo · IPS al día',
          title: 'EMP-001 · Camila Benítez (Cajera Principal)',
          kv: [['Sucursal', 'Casa Matriz'], ['Salario base', 'Gs. 3.200.000'], ['Aporte IPS', 'Activo · Sin atrasos'], ['Vacaciones', '12 días disponibles']],
          nextText: 'Siguiente paso orgánico: verificar sus marcaciones del reloj antes de liquidar el mes.',
          nextBtn: { label: 'Abrir Asistencia y Reloj →', ws: 'rrhh', tab: 'Asistencia y Clock' },
        },
      },
      {
        cells: ['EMP-002', 'Diego Acosta', 'Encargado Depósito', 'Depósito Luque', '15/06/2023', 'Gs. 3.650.000', ['Al día', 'st-ok']],
        actionLabel: 'Nómina →',
        inspect: {
          badge: 'Legajo Activo · IPS al día',
          title: 'EMP-002 · Diego Acosta (Encargado de Depósito)',
          kv: [['Sucursal', 'Depósito Luque'], ['Salario base', 'Gs. 3.650.000'], ['Aguinaldo est.', 'Gs. 3.650.000'], ['Libros MTESS', 'Incluido en Sueldos']],
          nextText: 'Siguiente paso orgánico: pasar a pre-liquidación de salarios y libros oficiales MTESS.',
          nextBtn: { label: 'Ir a Nómina y Libros MTESS →', ws: 'rrhh', tab: 'Nómina y Libros MTESS' },
        },
      },
      {
        cells: ['EMP-003', 'Lucas Giménez', 'Ejecutivo de Ventas', 'Villa Morra', '10/01/2025', 'Gs. 2.899.048 + Com.', ['Al día', 'st-ok']],
        actionLabel: 'Comisiones →',
        inspect: {
          badge: 'Legajo Activo · Esquema Comisiones',
          title: 'EMP-003 · Lucas Giménez (Ejecutivo de Ventas)',
          kv: [['Sucursal', 'Sucursal Villa Morra'], ['Salario base', 'Gs. 2.899.048 + Comisiones'], ['Cumplimiento mes', '84 % de meta'], ['IPS / MTESS', 'Al día']],
          nextText: 'Siguiente paso orgánico: revisar liquidación de comisiones comerciales en Ventas.',
          nextBtn: { label: 'Ver Comisiones y Metas (Ventas) →', ws: 'ventas', tab: 'Comisiones y Metas' },
        },
      },
    ],
  },
};

const ICON_MAP = {
  inicio: '<path d="M8.707 1.5a1 1 0 0 0-1.414 0L.646 8.146a.5.5 0 0 0 .708.708L2 8.207V13.5A1.5 1.5 0 0 0 3.5 15h9a1.5 1.5 0 0 0 1.5-1.5V8.207l.646.647a.5.5 0 0 0 .708-.708L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293L8.707 1.5Z"/>',
  ventas: '<path d="M0 2.5A.5.5 0 0 1 .5 2H2a.5.5 0 0 1 .485.379L2.89 4H14.5a.5.5 0 0 1 .485.621l-1.5 6A.5.5 0 0 1 13 11H4a.5.5 0 0 1-.485-.379L1.61 3H.5a.5.5 0 0 1-.5-.5ZM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z"/>',
  catalogo: '<path d="M2 2a1 1 0 0 1 1-1h4.586a1 1 0 0 1 .707.293l7 7a1 1 0 0 1 0 1.414l-4.586 4.586a1 1 0 0 1-1.414 0l-7-7A1 1 0 0 1 2 6.586V2Zm3.5 4a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/>',
  compras: '<path d="M8 1a2.5 2.5 0 0 1 2.5 2.5V4h-5v-.5A2.5 2.5 0 0 1 8 1Zm3.5 3v-.5a3.5 3.5 0 1 0-7 0V4H1v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4h-3.5Z"/>',
  stock: '<path d="M8.186 1.113a.5.5 0 0 0-.372 0L1.846 3.5 8 5.961 14.154 3.5 8.186 1.113ZM15 4.239l-6.5 2.6v7.922l6.5-2.6V4.24ZM7.5 14.762V6.838L1 4.239v7.923l6.5 2.6Z"/>',
  finanzas: '<path d="M1 3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v1H1V3Zm0 3v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6H1Zm3 2.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 0 1h-3a.5.5 0 0 1-.5-.5Z"/>',
  contabilidad: '<path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2Zm2.5 1a.5.5 0 0 0-.5.5v2a.5.5 0 0 0 .5.5h7a.5.5 0 0 0 .5-.5v-2a.5.5 0 0 0-.5-.5h-7Z"/>',
  default: '<path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5v-3Zm8 0A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5v-3Zm-8 8A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5v-3Zm8 0A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5v-3Z"/>',
};

const svgIcon = (id) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${ICON_MAP[id] || ICON_MAP.default}</svg>`;
const STAR_FILLED = '<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/></svg>';
const STAR_EMPTY = '<svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><path d="M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.565.565 0 0 0-.163-.505L1.71 6.745l4.052-.576a.525.525 0 0 0 .393-.288L8 2.223l1.847 3.658a.525.525 0 0 0 .393.288l4.052.575-2.906 2.77a.565.565 0 0 0-.163.506l.694 3.957-3.686-1.894a.503.503 0 0 0-.461 0z"/></svg>';

const ALL_ROUTES = window.N360_ROUTES || [];
const ROUTE_BY_URI = Object.fromEntries(ALL_ROUTES.map((r) => [r.route, r]));

const BRANCH_OPTIONS = [
  { full: 'Negocio360 Retail · Casa Matriz', compact: 'Casa Matriz · Retail' },
  { full: 'Negocio360 Retail · Sucursal Villa Morra', compact: 'Villa Morra · Retail' },
  { full: 'Negocio360 Retail · Depósito Luque', compact: 'Dep. Luque · Retail' },
  { full: 'Empresa REV-CONT · Matriz', compact: 'Matriz · REV-CONT' },
];

const state = {
  preset: 'pyme',
  role: 'dueno',
  experience: 'guiado',
  viewport: 'desktop',
  pinnedRubros: new Set(),
  activeWs: 'inicio',
  activeTab: null,
  wsSearch: '',
  tableSearch: '',
  tableStatus: 'Todos',
  showAdvFilters: false,
  expandMoreTools: false,
  showAllPendientes: false,
  onboardingOpen: false,    // colapsado en un pill limpio en Inicio (ahorra ~64px)
  viewMode: 'cliente',
  showAliases: false,
  favPopoverOpen: false,
  moreTabsOpen: false,
  pendingContext: null,     // contexto arrastrado desde Inspector OOUX
  activeInspect: null,      // último objeto inspeccionado para handoff
  companyBranch: 'Negocio360 Retail · Casa Matriz',
  favorites: ['/ventas/crear', '/stock/inventario', '/finanzas/estados-financieros'],
};

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('is-visible'), 2600);
}

function getAccessibleWorkspaces() {
  const roleCfg = ROLE_PRESETS[state.role];
  return WORKSPACES.filter((w) => roleCfg.allowed.has(w.id));
}

function getRoutesForWs(wsId) {
  return ALL_ROUTES.filter((r) => r.ws === wsId);
}

function getAccessibleRouteCount() {
  const visIds = new Set(getAccessibleWorkspaces().map((w) => w.id));
  return ALL_ROUTES.filter((r) => visIds.has(r.ws)).length;
}

function tabPriority(tabName) {
  const t = tabName.toLowerCase();
  if (t.startsWith('operaci') || t.includes('facturaci') || t.includes('tesorer') || t.includes('productos') || t.includes('inventario') || t.includes('iva y hechauka') || t.includes('salón') || t.includes('órdenes') || t.includes('empleados') || t.includes('personal') || t.includes('proyectos') || t.includes('suscripciones') || t.includes('préstamos') || t.includes('empresa y permisos')) return 1;
  if (t.includes('pos') || t.includes('pedidos') || t.includes('movimientos') || t.includes('contactos') || t.includes('cobros') || t.includes('asientos') || t.includes('asistencia') || t.includes('crm')) return 2;
  if (t.includes('comisiones') || t.includes('reportes') || t.includes('estados') || t.includes('libros') || t.includes('logística')) return 4;
  if (t.includes('configuraci') || t.includes('ajustes') || t.includes('sistema') || t.includes('alias')) return 5;
  return 3;
}

function getOrderedTabs(wsId) {
  const all = getRoutesForWs(wsId);
  const base = state.showAliases ? all : all.filter((r) => !r.isAlias);
  return [...new Set(base.map((r) => r.tab))].sort((a, b) => tabPriority(a) - tabPriority(b) || a.localeCompare(b, 'es'));
}

function humanSummary(r) {
  if (r.tab.toLowerCase().includes('reportes')) return `Consulta analítica y exportación dentro de ${r.tab}.`;
  if (r.tab.toLowerCase().includes('configuraci')) return `Parámetro operativo de ${r.ws} (${r.tab}).`;
  if (r.level === 'N1') return `Paso diario principal de ${r.tab}.`;
  if (r.level === 'N2') return `Herramienta complementaria en ${r.tab}.`;
  return `Opción avanzada y configuración en ${r.tab}.`;
}

function branchSelectHtml(compact = false) {
  return `
    <select class="branch-select ${compact ? 'branch-select--compact' : ''}" data-branch-select aria-label="Seleccionar empresa y sucursal">
      ${BRANCH_OPTIONS.map((opt) => `<option value="${opt.full}" ${state.companyBranch === opt.full ? 'selected' : ''}>${compact ? opt.compact : opt.full}</option>`).join('')}
    </select>`;
}

function resetContentScroll() {
  const main = document.getElementById('n360-content');
  if (main) main.scrollTop = 0;
}

function navigateTo(wsId, tab = null, handoff = null) {
  const roleCfg = ROLE_PRESETS[state.role];
  if (!roleCfg.allowed.has(wsId)) {
    showToast(`Tu rol (${roleCfg.title}) no tiene permiso para ${wsId}. Cambiá de rol arriba para probarlo.`);
    return;
  }
  state.activeWs = wsId;
  state.activeTab = tab;
  state.wsSearch = '';
  state.tableSearch = '';
  state.tableStatus = 'Todos';
  state.showAdvFilters = false;
  state.expandMoreTools = false;
  state.favPopoverOpen = false;
  state.moreTabsOpen = false;
  state.pendingContext = handoff ? { ...handoff, ws: wsId, tab } : null;
  renderAll();
  resetContentScroll();
}

/* --- CAPA 1: Barra Global Oscura ------------------------------------------ */
function renderHeader() {
  const roleCfg = ROLE_PRESETS[state.role];
  const accessibleWs = getAccessibleWorkspaces();
  const coreNav = accessibleWs.filter((w) => w.group === 'core' && w.id !== 'inicio');
  const accessibleRubros = accessibleWs.filter((w) => w.group === 'rubro');
  const pinnedRubroWs = accessibleRubros.filter((w) => state.pinnedRubros.has(w.id));
  const currentWsObj = WORKSPACES.find((w) => w.id === state.activeWs);

  const nav = document.getElementById('hdr-nav');
  let html = coreNav
    .map(
      (w) => `
      <button type="button" class="hdr-nav-item ${state.activeWs === w.id ? 'is-active' : ''}" data-ws="${w.id}">
        ${w.label}
      </button>`
    )
    .join('');

  if (accessibleRubros.length > 0) {
    html += `<span class="hdr-nav-divider" aria-hidden="true"></span>`;
    if (currentWsObj && currentWsObj.group === 'rubro') {
      html += `
        <button type="button" class="hdr-rubro-chip is-active" data-open-launcher title="Área actual: ${currentWsObj.label} · Clic para ver todas (Cmd+M)">
          ${currentWsObj.label} ▾
        </button>`;
    } else if (pinnedRubroWs.length === 1) {
      const only = pinnedRubroWs[0];
      html += `
        <button type="button" class="hdr-rubro-chip" data-ws="${only.id}" title="Abrir ${only.label} (fijado en barra diaria)">
          ${only.label}
        </button>`;
    } else if (pinnedRubroWs.length > 1) {
      html += `
        <button type="button" class="hdr-rubro-chip" data-open-launcher title="Ver tus ${pinnedRubroWs.length} áreas fijadas (Cmd+M)">
          +${pinnedRubroWs.length} Rubros ▾
        </button>`;
    } else {
      html += `
        <button type="button" class="hdr-rubro-chip" data-open-launcher title="Explorar las ${accessibleRubros.length} áreas siempre disponibles (Cmd+M)">
          +${accessibleRubros.length} Áreas ▾
        </button>`;
    }
  }
  nav.innerHTML = html;

  document.getElementById('hdr-pos-btn').style.display = roleCfg.showPos ? '' : 'none';
  document.getElementById('hdr-tienda-btn').style.display = roleCfg.allowed.has('tienda') ? '' : 'none';
  document.getElementById('hdr-config-btn').style.display = roleCfg.allowed.has('configuracion') ? '' : 'none';
  document.getElementById('hdr-tienda-btn').classList.toggle('is-active', state.activeWs === 'tienda');
  document.getElementById('hdr-config-btn').classList.toggle('is-active', state.activeWs === 'configuracion');
  document.getElementById('hdr-tienda-badge').textContent = `${state.pinnedRubros.size}/${RUBRO_IDS.length}`;
  document.getElementById('hdr-fav-badge').textContent = `${state.favorites.length}`;
  document.getElementById('hdr-fav-btn').classList.toggle('is-active', state.favPopoverOpen);
  document.getElementById('hdr-fav-btn').setAttribute('aria-expanded', String(state.favPopoverOpen));
  document.getElementById('hdr-avatar').textContent = roleCfg.initials;
  document.getElementById('hdr-user-name').textContent = roleCfg.name;
  document.getElementById('hdr-user-role').textContent = roleCfg.shortRole;

  renderFavPopover();
}

function renderFavPopover() {
  const pop = document.getElementById('fav-popover');
  pop.hidden = !state.favPopoverOpen;
  if (!state.favPopoverOpen) return;

  const items = state.favorites.map((u) => ROUTE_BY_URI[u]).filter(Boolean);
  pop.innerHTML = `
    <div class="fav-pop-head">
      <span>★ Favoritos Fijados (${items.length})</span>
      <span class="sec-note">Alt+F</span>
    </div>
    <div class="fav-pop-list">
      ${
        items.length > 0
          ? items
              .map(
                (r) => `
              <div class="fav-pop-item">
                <button type="button" class="fav-pop-go" data-jump-route="${r.route}">
                  <div class="fav-pop-title">${r.label}</div>
                  <div class="fav-pop-sub">${r.ws} › ${r.tab}</div>
                </button>
                <button type="button" class="fav-pop-del" data-pin-route="${r.route}" title="Quitar de favoritos" aria-label="Quitar ${r.label}">×</button>
              </div>`
              )
              .join('')
          : `<div style="padding:12px;font-size:12px;color:var(--n360-apagado);">Tocá la estrella ★ en cualquier pantalla para tenerla siempre a 1 clic.</div>`
      }
    </div>
    <div class="fav-pop-foot">Accesible desde cualquier pantalla sin volver a Inicio.</div>
  `;
}

/* --- CAPA 2: Franja Contextual Unificada (0 recorte · 0 doble stepper) ---- */
function renderSubbar() {
  const bar = document.getElementById('n360-subbar');
  const wsObj = WORKSPACES.find((w) => w.id === state.activeWs);

  if (state.activeWs === 'inicio') {
    const favChips = state.favorites
      .map((uri) => ROUTE_BY_URI[uri])
      .filter(Boolean)
      .map(
        (r) => `
        <button type="button" class="fav-chip" data-jump-route="${r.route}" title="Abrir ${r.ws} › ${r.tab} (${r.route})">
          ${STAR_FILLED}<span>${r.label}</span>
        </button>`
      )
      .join('');

    bar.innerHTML = `
      <div class="subbar-left">
        ${branchSelectHtml(false)}
        <span class="subbar-sep" aria-hidden="true"></span>
        <div class="fav-strip">
          <span class="fav-label">Favoritos:</span>
          ${favChips || '<span class="sec-note">Fijá pantallas con ★ para abrirlas en 1 clic</span>'}
        </div>
      </div>
      <div class="subbar-right">
        <button type="button" class="btn btn-outline" data-open-launcher style="padding:4px 10px;font-size:12px;">Todas las áreas (⌘M)</button>
      </div>
    `;
    return;
  }

  if (state.activeWs === 'tienda') {
    bar.innerHTML = `
      <div class="subbar-left">
        <div class="subbar-crumb">
          <button type="button" class="subbar-crumb-back" data-ws="inicio">Inicio</button>
          <span class="sec-note">/</span>
          <span>Organizar Enfoque y Tienda+</span>
        </div>
        <span class="subbar-sep"></span>
        <span class="sec-note">Ningún módulo se oculta: elegí cuáles fijar en tu barra diaria.</span>
      </div>
      <div class="subbar-right">
        ${branchSelectHtml(true)}
        <button type="button" class="btn btn-outline" data-preset="pyme" style="padding:4px 9px;font-size:12px;">Barra PyME</button>
        <button type="button" class="btn btn-primary" data-preset="mediana" style="padding:4px 9px;font-size:12px;">Fijar todos (16/16)</button>
      </div>
    `;
    return;
  }

  // Sub-bar unificado para módulos: Flujo numerado conciso + menú "Más ▾" para pestañas secundarias/Todas
  const allWsRoutes = getRoutesForWs(wsObj.id);
  const filteredBase = state.showAliases ? allWsRoutes : allWsRoutes.filter((r) => !r.isAlias);
  const allTabs = getOrderedTabs(wsObj.id);
  if (!state.activeTab || (state.activeTab !== '__ALL__' && !allTabs.includes(state.activeTab))) {
    state.activeTab = allTabs[0] || '__ALL__';
  }

  const flowDef = MODULE_FLOW_TABS[wsObj.id];
  const isGuided = state.experience === 'guiado' && Boolean(flowDef);
  let primaryTabs = [];
  let overflowTabs = [];

  if (flowDef) {
    const validFlow = flowDef.filter((f) => allTabs.includes(f.tab));
    primaryTabs = validFlow.map((f, idx) => ({ tab: f.tab, label: f.short, step: isGuided ? idx + 1 : null }));
    const inPrimary = new Set(primaryTabs.map((p) => p.tab));
    overflowTabs = allTabs.filter((t) => !inPrimary.has(t)).map((t) => ({ tab: t, label: t }));
  } else {
    primaryTabs = allTabs.slice(0, 3).map((t) => ({ tab: t, label: t, step: null }));
    overflowTabs = allTabs.slice(3).map((t) => ({ tab: t, label: t }));
  }
  overflowTabs.push({ tab: '__ALL__', label: 'Todas las pantallas' });

  const activeInOverflow = overflowTabs.some((o) => o.tab === state.activeTab);
  const moreLabel = activeInOverflow
    ? state.activeTab === '__ALL__'
      ? `Todas (${filteredBase.length}) ▾`
      : `${state.activeTab.split(' ')[0]} ▾`
    : `Más (${overflowTabs.length}) ▾`;

  bar.innerHTML = `
    <div class="subbar-left">
      <div class="subbar-crumb">
        <button type="button" class="subbar-crumb-back" data-ws="inicio">Inicio</button>
        <span class="sec-note">/</span>
        <span>${wsObj.label}</span>
      </div>
      <span class="subbar-sep"></span>
      <div class="subbar-tabs" role="tablist">
        ${primaryTabs
          .map((p, idx) => {
            const c = filteredBase.filter((r) => r.tab === p.tab).length;
            const arrow = isGuided && idx < primaryTabs.length - 1 ? '<span class="subbar-flow-arrow" aria-hidden="true">→</span>' : '';
            return `<button type="button" class="ws-tab ${state.activeTab === p.tab ? 'is-active' : ''}" data-tab="${p.tab}" title="${p.tab}">
              ${p.step ? `<span class="ws-tab-step">${p.step}</span>` : ''}
              <span>${p.label}</span>
              <span class="ws-tab-badge">${c}</span>
            </button>${arrow}`;
          })
          .join('')}
        <div class="subbar-more-wrap">
          <button type="button" class="ws-tab ws-tab--more ${activeInOverflow ? 'is-active' : ''}" data-toggle-more-tabs aria-expanded="${state.moreTabsOpen}">
            ${moreLabel}
          </button>
          <div class="more-tabs-popover" id="more-tabs-popover" ${state.moreTabsOpen ? '' : 'hidden'}>
            <div class="fav-pop-head"><span>Más vistas de ${wsObj.label}</span></div>
            <div class="fav-pop-list">
              ${overflowTabs
                .map((o) => {
                  const c = o.tab === '__ALL__' ? filteredBase.length : filteredBase.filter((r) => r.tab === o.tab).length;
                  return `<button type="button" class="more-tab-row ${state.activeTab === o.tab ? 'is-active' : ''}" data-tab="${o.tab}">
                    <span>${o.label}</span>
                    <span class="ws-tab-badge">${c}</span>
                  </button>`;
                })
                .join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="subbar-right">
      ${branchSelectHtml(true)}
      <button type="button" class="btn btn-primary" data-open-route="${wsObj.cta.route}" style="padding:5px 11px;font-size:12px;">${wsObj.cta.label}</button>
    </div>
  `;
}

/* --- CAPA 3A: Inicio (Desduplicado · KPIs visibles above the fold) -------- */
function renderInicio() {
  const roleCfg = ROLE_PRESETS[state.role];
  const isGuided = state.experience === 'guiado';
  const accessibleWs = getAccessibleWorkspaces();
  const coreCards = accessibleWs.filter((w) => w.group === 'core' && w.id !== 'inicio');
  const pinnedRubroCards = accessibleWs.filter((w) => w.group === 'rubro' && state.pinnedRubros.has(w.id));
  const otherRubrosCount = accessibleWs.filter((w) => w.group === 'rubro' && !state.pinnedRubros.has(w.id)).length;

  const pendientes = [
    { label: 'Sin caja abierta', sub: 'Abrir jornada en POS', count: '!', route: '/pos', tone: 'is-alert', active: true },
    { label: 'Cobros vencidos', sub: 'Facturas a crédito', count: '2', ws: 'finanzas', tab: 'Cobros y CxC', tone: 'is-danger', active: true },
    { label: 'Stock bajo mínimo', sub: 'Artículos a reponer', count: '4', ws: 'stock', tab: 'Inventario y Costos', tone: 'is-alert', active: true },
    { label: 'Recepciones pendientes', sub: 'Compras por ingresar', count: '0', ws: 'stock', tab: 'Logística y Despacho', tone: '', active: false },
    { label: 'Pedidos sin despachar', sub: 'Listos para entrega', count: '0', ws: 'ventas', tab: 'Pedidos y Presupuestos', tone: '', active: false },
    { label: 'Pagos vencidos', sub: 'Proveedores al día', count: '0', ws: 'finanzas', tab: 'Pagos y CxP', tone: '', active: false },
  ];
  const activePend = pendientes.filter((p) => p.active);
  const clearPend = pendientes.filter((p) => !p.active);
  const visiblePend = state.showAllPendientes ? pendientes : activePend;

  const cardTpl = (w) => {
    const cnt = getRoutesForWs(w.id).filter((r) => !r.isAlias).length;
    const isRubro = w.group === 'rubro';
    return `
      <div class="route-card ${isRubro ? 'is-rubro' : 'is-n1'}" style="cursor:pointer;" data-ws="${w.id}">
        <div class="route-card-top">
          <div style="display:flex;gap:10px;align-items:flex-start;min-width:0;">
            <span class="ws-icon-box ${isRubro ? 'ws-icon-box--rubro' : ''}">${svgIcon(w.id)}</span>
            <div style="min-width:0;">
              <div class="route-card-title">${w.label}</div>
              <div class="route-card-desc">${w.desc}</div>
            </div>
          </div>
          <span class="rtag ${isRubro ? 'rtag--alias' : 'rtag--n1'}" style="flex-shrink:0;">${cnt} pant.</span>
        </div>
        <div class="route-tags">
          <span class="rtag">${isRubro ? 'Rubro fijado' : 'Operación Core'}</span>
          <span class="rtag">Acción: ${w.cta.label}</span>
        </div>
      </div>`;
  };

  const nba = roleCfg.nba;
  const nbaPrimaryAttr = nba.primary.route ? `data-open-route="${nba.primary.route}"` : `data-go-ws="${nba.primary.ws}" data-go-tab="${nba.primary.tab}"`;
  const nbaSecAttr = nba.secondary.route ? `data-open-route="${nba.secondary.route}"` : `data-go-ws="${nba.secondary.ws}" data-go-tab="${nba.secondary.tab}"`;

  const kpisHtml = roleCfg.showKpis
    ? `<div class="sec-head" style="margin-top:10px;">
         <h2 class="sec-title">Indicadores de negocio</h2>
         <span class="sec-note">Moneda base: Guaraníes (PYG)</span>
       </div>
       <section class="kpi-grid">
         <article class="kpi-card">
           <div class="kpi-label">Ventas de hoy</div>
           <div class="kpi-value">Gs. 4.850.000</div>
           <div class="kpi-meta">14 comprobantes · mes: Gs. 68.420.000</div>
         </article>
         <article class="kpi-card">
           <div class="kpi-label">Cuentas a cobrar</div>
           <div class="kpi-value">Gs. 12.300.000</div>
           <div class="kpi-meta">Saldo pendiente de ventas a crédito</div>
         </article>
         <article class="kpi-card kpi-card--highlight">
           <div class="kpi-label">Saldo en cuentas</div>
           <div class="kpi-value">Gs. 26.590.000</div>
           <div class="kpi-meta">Cajas y cuentas bancarias activas</div>
         </article>
         <article class="kpi-card">
           <div class="kpi-label">Valor del inventario</div>
           <div class="kpi-value">Gs. 94.180.000</div>
           <div class="kpi-meta">A costo promedio ponderado (CPP)</div>
         </article>
       </section>`
    : '';

  return `
    <div class="content-inner">
      <section class="pantalla-cabecera">
        <div>
          <h1 class="pantalla-titulo">${roleCfg.greeting}</h1>
          <p class="pantalla-subtitulo">
            <span>Miércoles 16 de diciembre de 2026</span>
            <span class="context-chip">${state.companyBranch} · ${roleCfg.title}</span>
          </p>
        </div>
        <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
          ${
            isGuided && state.role === 'dueno'
              ? `<button type="button" class="ob-pill-btn" data-toggle-onboarding>
                   ✓ Primeros pasos: 3/4 ${state.onboardingOpen ? '▴' : '▾'}
                 </button>`
              : ''
          }
          <button type="button" class="btn btn-outline" data-open-route="/asistente-voz">Asistente</button>
          <button type="button" class="btn btn-primary" data-open-route="/analisis-inteligente">Análisis Inteligente</button>
        </div>
      </section>

      ${
        isGuided && state.role === 'dueno' && state.onboardingOpen
          ? `<section class="onboarding-strip" aria-label="Guía de puesta en marcha">
               <div class="ob-steps">
                 <button type="button" class="ob-step is-done" data-go-ws="configuracion" data-go-tab="Fiscal, Monedas y Maestros">✓ 1. Empresa y timbrado</button>
                 <button type="button" class="ob-step is-done" data-go-ws="catalogo" data-go-tab="Productos y Precios">✓ 2. Productos cargados</button>
                 <button type="button" class="ob-step is-done" data-go-ws="stock" data-go-tab="Inventario y Costos">✓ 3. Depósito inicial</button>
                 <button type="button" class="ob-step is-next" data-open-route="/pos">→ 4. Abrir caja y emitir venta</button>
               </div>
               <button type="button" class="btn btn-ghost" data-toggle-onboarding style="font-size:11.5px;">Cerrar ×</button>
             </section>`
          : ''
      }

      ${
        isGuided
          ? `
          <!-- 1. CENTRO DE PRIORIDADES UNIFICADO (NBA + Alertas activas sin duplicar bandas) -->
          <section class="priority-hub" aria-label="Prioridades y alertas de hoy">
            <div class="nba-banner">
              <div>
                <div class="nba-kicker">★ ${nba.kicker}</div>
                <h2 class="nba-title">${nba.title}</h2>
                <p class="nba-desc">${nba.desc}</p>
              </div>
              <div class="nba-actions">
                <button type="button" class="nba-btn-main" ${nbaPrimaryAttr}>${nba.primary.label}</button>
                <button type="button" class="nba-btn-sec" ${nbaSecAttr}>${nba.secondary.label}</button>
              </div>
            </div>

            <div class="alerts-panel">
              <div class="alerts-panel-head">
                <span class="alerts-panel-title">Pendientes activos (${activePend.length})</span>
                <button type="button" class="ok-summary-pill" data-toggle-all-pend>
                  ✓ ${clearPend.length} al día · ${state.showAllPendientes ? 'Menos' : 'Ver todos'}
                </button>
              </div>
              <div class="alerts-list">
                ${visiblePend
                  .map((p) => {
                    const attr = p.route ? `data-open-route="${p.route}"` : `data-go-ws="${p.ws}" data-go-tab="${p.tab}"`;
                    return `<button type="button" class="alert-mini-row ${p.tone}" ${attr}>
                      <span class="alert-mini-label">${p.label}</span>
                      <span class="alert-mini-cnt">${p.count}</span>
                    </button>`;
                  })
                  .join('')}
              </div>
            </div>
          </section>

          <!-- 2. ACCIONES RÁPIDAS COMPACTAS (1 fila · máx 5 verbos humanos) -->
          <section class="tasks-strip" aria-label="Acciones rápidas del puesto">
            ${roleCfg.tasks
              .map((t) => {
                const attr = t.route ? `data-open-route="${t.route}"` : `data-go-ws="${t.ws}" data-go-tab="${t.tab}"`;
                return `
                  <button type="button" class="task-pill-card" ${attr}>
                    <div style="min-width:0;">
                      <div class="task-verb">${t.verb}</div>
                      <div class="task-sub">${t.sub}</div>
                    </div>
                    <span class="task-arrow">→</span>
                  </button>`;
              })
              .join('')}
          </section>

          <!-- 3. KPIs ARRIBA DEL PLIEGUE (visibles sin scrollear a 1280x768) -->
          ${kpisHtml}

          <!-- 4. MAPA INTERACTIVO DE CICLOS DEL NEGOCIO (O2C / P2P / Control) -->
          <div class="sec-head">
            <h2 class="sec-title">Cómo fluye tu negocio en Negocio360 (clic paso a paso)</h2>
            <span class="sec-note">Cada eslabón te lleva directo a la pestaña exacta del módulo</span>
          </div>
          <section class="cycles-wrap">
            ${BUSINESS_CYCLES.map(
              (c) => `
              <article class="cycle-card">
                <div class="cycle-head">
                  <span class="cycle-title">${c.title}</span>
                  <span class="cycle-tag ${c.tagCls}">${c.tag}</span>
                </div>
                <div class="cycle-flow">
                  ${c.steps
                    .map((s, i) => {
                      const btnAttr = s.action === 'launcher' ? `data-open-launcher` : `data-go-ws="${s.ws}" data-go-tab="${s.tab}"`;
                      return `
                        <button type="button" class="cycle-node" ${btnAttr}>
                          <span class="cycle-node-num">${i + 1}</span>
                          <span>${s.label}</span>
                        </button>${i < c.steps.length - 1 ? '<span class="cycle-sep">→</span>' : ''}`;
                    })
                    .join('')}
                </div>
              </article>`
            ).join('')}
          </section>`
          : `
          <!-- MODO EXPERTO: directo a Pendientes + KPIs -->
          <div class="sec-head" style="margin-top:4px;">
            <h2 class="sec-title">Pendientes de hoy</h2>
            <span class="sec-note">Vista compacta para operadores habituales</span>
          </div>
          <section class="pendientes-grid">
            ${pendientes
              .map((p) => {
                const attr = p.route ? `data-open-route="${p.route}"` : `data-go-ws="${p.ws}" data-go-tab="${p.tab}"`;
                return `
                <button type="button" class="pendiente-card ${p.tone}" ${attr}>
                  <div>
                    <div class="pendiente-label">${p.label}</div>
                    <div class="pendiente-sub">${p.sub}</div>
                  </div>
                  <span class="pendiente-count">${p.count}</span>
                </button>`;
              })
              .join('')}
          </section>
          ${kpisHtml}`
      }

      <!-- 5. ÁREAS DE OPERACIÓN DIARIA + ACCESO TOTAL 16/16 -->
      <div class="sec-head">
        <h2 class="sec-title">Tus áreas de operación diaria (${coreCards.length + pinnedRubroCards.length})</h2>
        <span class="sec-note">Priorizadas sin ocultar el resto del ERP</span>
      </div>
      <section class="launchpad-grid">
        ${[...coreCards, ...pinnedRubroCards].map(cardTpl).join('')}
      </section>

      ${
        otherRubrosCount > 0
          ? `<section class="all-areas-strip">
               <div>
                 <strong style="color:var(--n360-tinta);font-size:13px;">+${otherRubrosCount} áreas especializadas siempre disponibles (0 ocultas, 0 candados)</strong>
                 <div class="sec-note">Gastronomía, Producción/Taller, Servicios Técnicos, Proyectos y CRM, Suscripciones, Créditos, RRHH y Régimen Turismo están a 1 clic.</div>
               </div>
               <div style="display:flex;gap:8px;flex-wrap:wrap;">
                 <button type="button" class="btn btn-outline" data-ws="tienda">Personalizar mi barra</button>
                 <button type="button" class="btn btn-primary" data-open-launcher>Explorar todas las áreas (⊞)</button>
               </div>
             </section>`
          : ''
      }
    </div>
  `;
}

/* --- CAPA 3B: Organizar Enfoque y Tienda+ --------------------------------- */
function renderTienda() {
  const rubroWorkspaces = WORKSPACES.filter((w) => w.group === 'rubro');
  return `
    <div class="content-inner">
      <section class="tienda-hero">
        <div>
          <h1>Enfoque de Barra y Tienda Negocio360<span class="tienda-hero-plus">+</span></h1>
          <p>En V5 <strong>ningún módulo desaparece ni se bloquea con candados</strong>. Elegí qué áreas especializadas querés fijadas en tu barra superior y en Inicio; las demás siguen accesibles en 1 clic desde <strong>⊞ Áreas</strong> o <strong>⌘K</strong>.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="nba-btn-sec" data-preset="pyme">Dejar barra PyME limpia</button>
          <button type="button" class="nba-btn-main" data-preset="mediana">Fijar todas (Mediana 16/16)</button>
        </div>
      </section>

      <section class="tienda-grid">
        ${rubroWorkspaces
          .map((w) => {
            const on = state.pinnedRubros.has(w.id);
            const allW = getRoutesForWs(w.id);
            const activeCnt = allW.filter((r) => !r.isAlias).length;
            const aliasCnt = allW.length - activeCnt;
            return `
              <article class="tienda-card ${on ? 'is-on' : ''}">
                <div>
                  <h3>${w.label} <span class="rtag ${on ? 'rtag--n1' : ''}">${activeCnt} pantallas${aliasCnt ? ` (+${aliasCnt} alias)` : ''}</span></h3>
                  <p>${w.desc}</p>
                </div>
                <div class="tienda-card-actions">
                  <button type="button" class="btn ${on ? 'btn-outline' : 'btn-primary'}" data-toggle-rubro="${w.id}" style="padding:6px 11px;font-size:12px;">
                    ${on ? '📌 Fijado en barra' : '+ Fijar en barra diaria'}
                  </button>
                  <button type="button" class="btn btn-ghost" data-ws="${w.id}" style="font-size:11.5px;">Abrir área ahora →</button>
                </div>
              </article>`;
          })
          .join('')}
      </section>
    </div>
  `;
}

/* --- CAPA 3C: Espacio de Módulo (0 doble stepper · Handoff OOUX · 80/20) -- */
function renderModuleWorkspace(wsObj) {
  const allWsRoutes = getRoutesForWs(wsObj.id);
  const filteredBase = state.showAliases ? allWsRoutes : allWsRoutes.filter((r) => !r.isAlias);
  const isGuided = state.experience === 'guiado' && state.viewMode === 'cliente';
  const levelRank = { N1: 1, N2: 2, N3: 3 };
  const term = state.wsSearch.trim().toLowerCase();

  const visibleRoutes = filteredBase
    .filter((r) => {
      const tabOk = state.activeTab === '__ALL__' || r.tab === state.activeTab;
      const qOk = !term || r.label.toLowerCase().includes(term) || r.route.toLowerCase().includes(term) || r.submod.toLowerCase().includes(term);
      return tabOk && qOk;
    })
    .sort((a, b) => (a.isAlias - b.isAlias) || (levelRank[a.level] || 9) - (levelRank[b.level] || 9));

  const aliasCount = allWsRoutes.filter((r) => r.isAlias).length;
  const tableKey = `${wsObj.id}::${state.activeTab}`;
  const demoTable = state.viewMode === 'cliente' && !term ? FULLWIDTH_TABLES[tableKey] || null : null;
  const bridges = (MODULE_BRIDGES[wsObj.id] || []).filter((b) => ROLE_PRESETS[state.role].allowed.has(b.ws));

  // Handoff contextual arrastrado desde Inspector OOUX (cierra el ciclo orgánico real)
  const handoff =
    state.pendingContext && state.pendingContext.ws === wsObj.id && (!state.pendingContext.tab || state.pendingContext.tab === state.activeTab)
      ? state.pendingContext
      : null;

  let primaryRoutes = visibleRoutes;
  let secondaryRoutes = [];
  if (isGuided && !term && visibleRoutes.length > 5) {
    const n1s = visibleRoutes.filter((r) => r.level === 'N1');
    if (n1s.length > 0 && n1s.length < visibleRoutes.length) {
      primaryRoutes = n1s;
      secondaryRoutes = visibleRoutes.filter((r) => r.level !== 'N1');
    } else {
      primaryRoutes = visibleRoutes.slice(0, 4);
      secondaryRoutes = visibleRoutes.slice(4);
    }
  }

  const routeCardHtml = (r) => {
    const pinned = state.favorites.includes(r.route);
    if (state.viewMode === 'cliente') {
      return `
        <article class="route-card ${r.level === 'N1' ? 'is-n1' : ''}">
          <div class="route-card-top">
            <a href="#${r.route}" data-open-route="${r.route}" style="flex:1;min-width:0;">
              <div class="route-card-title">${r.label}</div>
              <div class="route-card-desc">${humanSummary(r)}</div>
            </a>
            <button type="button" class="star-btn ${pinned ? 'is-pinned' : ''}" data-pin-route="${r.route}" title="${pinned ? 'Quitar de Favoritos' : 'Fijar en Favoritos ★'}">
              ${pinned ? STAR_FILLED : STAR_EMPTY}
            </button>
          </div>
        </article>`;
    }
    return `
      <article class="route-card ${r.level === 'N1' ? 'is-n1' : ''} ${r.isAlias ? 'is-alias' : ''}">
        <div class="route-card-top">
          <a href="#${r.route}" data-open-route="${r.route}" style="flex:1;min-width:0;">
            <div class="route-card-title">${r.label}</div>
            <div class="route-card-url">${r.route}</div>
          </a>
          <button type="button" class="star-btn ${pinned ? 'is-pinned' : ''}" data-pin-route="${r.route}" title="${pinned ? 'Quitar de Favoritos' : 'Fijar en Favoritos ★'}">
            ${pinned ? STAR_FILLED : STAR_EMPTY}
          </button>
        </div>
        <div class="route-tags">
          <span class="rtag ${r.level === 'N1' ? 'rtag--n1' : ''}">${r.level}</span>
          <span class="rtag">${r.submod}</span>
          ${r.perm ? `<span class="rtag">can:${r.perm}</span>` : ''}
          ${r.estado === 'parcial' ? `<span class="rtag rtag--parcial">parcial</span>` : ''}
          ${r.isAlias ? `<span class="rtag rtag--alias">Alias preservado</span>` : ''}
        </div>
      </article>`;
  };

  let tableHtml = '';
  if (demoTable) {
    const tq = state.tableSearch.trim().toLowerCase();
    const filteredRows = demoTable.rows
      .map((row, origIdx) => ({ row, origIdx }))
      .filter(({ row }) => {
        const text = row.cells.map((c) => (Array.isArray(c) ? c[0] : String(c))).join(' ').toLowerCase();
        const badgeText = row.cells.find((c) => Array.isArray(c))?.[0] || '';
        const qOk = !tq || text.includes(tq);
        const stOk = state.tableStatus === 'Todos' || badgeText === state.tableStatus;
        return qOk && stOk;
      });

    tableHtml = `
      <section class="erp-table-card">
        <div class="erp-table-bar">
          <span class="erp-table-title">${demoTable.title}</span>
          <button type="button" class="btn btn-outline" data-open-route="${wsObj.cta.route}" style="padding:4px 10px;font-size:11.5px;">Exportar Excel</button>
        </div>

        <div class="prog-filters">
          <div class="prog-filters-row">
            <input type="search" class="prog-input" id="table-search-input" value="${state.tableSearch}" placeholder="${demoTable.filterPlaceholder}" />
            <select class="prog-select" id="table-status-select" aria-label="Filtrar por estado">
              ${demoTable.statusOptions.map((st) => `<option value="${st}" ${state.tableStatus === st ? 'selected' : ''}>Estado: ${st}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-outline" data-toggle-adv-filters style="padding:5px 10px;font-size:11.5px;">
              ${state.showAdvFilters ? 'Ocultar filtros avanzados ▴' : 'Filtros avanzados ▾'}
            </button>
            <span class="sec-note" style="margin-left:auto;">${filteredRows.length} de ${demoTable.rows.length} registros · Clic en fila para abrir flujo</span>
          </div>
          ${
            state.showAdvFilters
              ? `<div class="prog-adv-panel">
                   <strong>Nivel 2 (Divulgación Progresiva):</strong>
                   <span>${demoTable.advNote}</span>
                 </div>`
              : ''
          }
        </div>

        <div class="erp-table-wrap">
          <table class="erp-table">
            <thead><tr>${demoTable.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
            <tbody>
              ${
                filteredRows
                  .map(
                    ({ row, origIdx }) => `
                    <tr data-inspect-key="${tableKey}" data-inspect-idx="${origIdx}" title="Clic para abrir inspector rápido y siguiente paso">
                      ${row.cells
                        .map((cell, idx) => {
                          if (Array.isArray(cell)) return `<td><span class="st-badge ${cell[1]}">${cell[0]}</span></td>`;
                          if (idx === row.cells.length - 2 && (String(cell).includes('.') || String(cell).includes('Gs') || String(cell).includes('USD'))) {
                            return `<td class="num">${cell}</td>`;
                          }
                          return `<td>${cell}</td>`;
                        })
                        .join('')}
                      <td><span class="row-action-hint">${row.actionLabel}</span></td>
                    </tr>`
                  )
                  .join('') || `<tr><td colspan="${demoTable.cols.length}" style="text-align:center;color:var(--n360-apagado);padding:16px;">Sin registros para ese filtro.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </section>`;
  }

  return `
    <div class="content-inner">
      <div class="ws-toolbar">
        <div>
          <h1 class="pantalla-titulo" style="font-size:19px;">${wsObj.label} — ${state.activeTab === '__ALL__' ? 'Todas las pantallas' : state.activeTab}</h1>
          <p class="pantalla-subtitulo">
            <span>${wsObj.desc}</span>
            <span class="context-chip">${filteredBase.length} pantallas accesibles${aliasCount ? ` · +${aliasCount} alias` : ''}</span>
          </p>
        </div>

        <div class="ws-filter-bar">
          <div class="mode-switch" role="group" aria-label="Modo de visualización">
            <button type="button" class="mode-btn ${state.viewMode === 'cliente' ? 'is-active' : ''}" data-view-mode="cliente">Vista Guiada</button>
            <button type="button" class="mode-btn ${state.viewMode === 'auditoria' ? 'is-active' : ''}" data-view-mode="auditoria">Mapa Completo (277)</button>
          </div>
          <input type="search" class="ws-filter-input" id="ws-filter-input" value="${state.wsSearch}" placeholder="Filtrar dentro de ${wsObj.label}..." />
          ${
            state.viewMode === 'auditoria' && aliasCount
              ? `<label class="ws-toggle-label">
                   <input type="checkbox" id="toggle-aliases" ${state.showAliases ? 'checked' : ''} />
                   Ver ${aliasCount} alias URL
                 </label>`
              : ''
          }
        </div>
      </div>

      ${
        handoff
          ? `<section class="handoff-card" aria-label="Acción pre-cargada desde flujo anterior">
               <div>
                 <div class="handoff-kicker">→ ${handoff.kicker}</div>
                 <div class="handoff-title">${handoff.title}</div>
                 <div class="handoff-sub">${handoff.sub}</div>
               </div>
               <div class="handoff-controls">
                 ${
                   handoff.selectLabel
                     ? `<select class="prog-select" aria-label="Opción de ejecución">
                          ${handoff.selectLabel.map((opt) => `<option>${opt}</option>`).join('')}
                        </select>`
                     : ''
                 }
                 <button type="button" class="btn btn-primary" data-confirm-handoff>${handoff.confirmLabel}</button>
                 <button type="button" class="btn btn-ghost" data-dismiss-handoff title="Descartar">×</button>
               </div>
             </section>`
          : ''
      }

      ${tableHtml}

      <div class="sec-head" style="margin-top:8px;">
        <h2 class="sec-title">
          ${secondaryRoutes.length > 0 ? `Lo esencial del día en ${state.activeTab === '__ALL__' ? wsObj.label : state.activeTab} (${primaryRoutes.length})` : `Pantallas y herramientas (${primaryRoutes.length})`}
        </h2>
        <span class="sec-note">Tocá ★ para fijar en Favoritos (disponibles en todo el ERP con Alt+F)</span>
      </div>

      <section class="routes-grid">
        ${primaryRoutes.map(routeCardHtml).join('') || `<p class="sec-note">Sin pantallas que coincidan con "${state.wsSearch}".</p>`}
      </section>

      ${
        secondaryRoutes.length > 0
          ? `<section class="more-tools-box">
               <button type="button" class="more-tools-toggle" data-toggle-more-tools aria-expanded="${state.expandMoreTools}">
                 <span>Más herramientas y opciones avanzadas de ${state.activeTab === '__ALL__' ? wsObj.label : state.activeTab} (${secondaryRoutes.length} pantallas · 100 % disponibles)</span>
                 <span>${state.expandMoreTools ? 'Ocultar ▴' : 'Desplegar ▾'}</span>
               </button>
               ${
                 state.expandMoreTools
                   ? `<div class="more-tools-body">
                        <section class="routes-grid">${secondaryRoutes.map(routeCardHtml).join('')}</section>
                      </div>`
                   : ''
               }
             </section>`
          : ''
      }

      ${
        isGuided && bridges.length > 0
          ? `<section class="bridges-box" aria-label="Siguiente paso orgánico">
               <div class="bridges-head">
                 <span class="bridges-title">¿Cómo seguís después de ${wsObj.label}? (Flujo continuo entre módulos)</span>
                 <span class="sec-note">Puentes directos sin volver a Inicio</span>
               </div>
               <div class="bridges-grid">
                 ${bridges
                   .map(
                     (b) => `
                     <button type="button" class="bridge-card" data-go-ws="${b.ws}" data-go-tab="${b.tab}">
                       <div>
                         <div class="bridge-label">${b.label}</div>
                         <div class="bridge-sub">${b.sub}</div>
                       </div>
                       <span class="task-arrow">→</span>
                     </button>`
                   )
                   .join('')}
               </div>
             </section>`
          : ''
      }
    </div>
  `;
}

/* --- Lanzador Total 16/16 (0 Módulos Ocultos · 0 Candados · Cmd+M) -------- */
function renderLauncher(q = '') {
  const term = q.trim().toLowerCase();
  const accessibleWs = getAccessibleWorkspaces();
  const match = (w) => !term || w.label.toLowerCase().includes(term) || w.desc.toLowerCase().includes(term);

  const coreWs = accessibleWs.filter((w) => w.group === 'core' && match(w));
  const pinnedRubroWs = accessibleWs.filter((w) => w.group === 'rubro' && state.pinnedRubros.has(w.id) && match(w));
  const otherRubroWs = accessibleWs.filter((w) => w.group === 'rubro' && !state.pinnedRubros.has(w.id) && match(w));
  const totalAreas = accessibleWs.filter((w) => w.group !== 'util').length;
  const activeCount = getAccessibleRouteCount();

  document.getElementById('launcher-sub').textContent = `${totalAreas} áreas accesibles para ${ROLE_PRESETS[state.role].title} · ${activeCount}/277 rutas · 0 módulos ocultos · 0 sidebar`;

  const favHtml =
    !term && state.favorites.length > 0
      ? `<div class="launcher-sec-title"><span>★ Tus Favoritos Fijados (${state.favorites.length})</span></div>
         <div class="fav-strip" style="flex-wrap:wrap;margin-bottom:8px;">
           ${state.favorites
             .map((u) => ROUTE_BY_URI[u])
             .filter(Boolean)
             .map((r) => `<button type="button" class="fav-chip" data-jump-route="${r.route}">${STAR_FILLED}<span>${r.label}</span></button>`)
             .join('')}
         </div>`
      : '';

  const tileTpl = (w, showPinToggle = false) => {
    const cnt = w.id === 'inicio' ? '' : `${getRoutesForWs(w.id).filter((r) => !r.isAlias).length}`;
    const isRubro = w.group === 'rubro';
    const isPinned = state.pinnedRubros.has(w.id);
    return `
      <div class="launcher-tile-wrap ${state.activeWs === w.id ? 'is-active' : ''}">
        <button type="button" class="launcher-tile-btn" data-launcher-go="${w.id}">
          <span class="ws-icon-box ${isRubro ? 'ws-icon-box--rubro' : ''}">${svgIcon(w.id)}</span>
          <div style="min-width:0;flex:1;">
            <div class="launcher-tile-name">${w.label} ${cnt ? `<span class="rtag">${cnt}</span>` : ''}</div>
            <div class="launcher-tile-desc">${w.desc}</div>
          </div>
        </button>
        ${
          showPinToggle
            ? `<div class="launcher-tile-foot">
                 <span class="sec-note">Acceso inmediato</span>
                 <button type="button" class="pin-bar-btn ${isPinned ? 'is-pinned' : ''}" data-toggle-rubro="${w.id}">
                   ${isPinned ? '📌 Fijado en barra' : '+ Fijar en barra'}
                 </button>
               </div>`
            : ''
        }
      </div>`;
  };

  document.getElementById('launcher-body').innerHTML = `
    ${favHtml}
    <div class="launcher-sec-title">
      <span>Operación Principal — Core (${coreWs.length})</span>
      <span class="sec-note">Siempre en tu barra diaria</span>
    </div>
    <div class="launcher-grid">${coreWs.map((w) => tileTpl(w, false)).join('') || '<p class="sec-note">Sin coincidencias.</p>'}</div>

    ${
      pinnedRubroWs.length > 0
        ? `<div class="launcher-sec-title">
             <span>Áreas del Rubro fijadas en tu barra (${pinnedRubroWs.length})</span>
             <span class="sec-note">Priorizadas para acceso directo</span>
           </div>
           <div class="launcher-grid">${pinnedRubroWs.map((w) => tileTpl(w, true)).join('')}</div>`
        : ''
    }

    ${
      otherRubroWs.length > 0
        ? `<div class="launcher-sec-title">
             <span>Otras áreas disponibles del ERP (${otherRubroWs.length}) — 100 % accesibles en 1 clic</span>
             <span class="sec-note">No se ocultan ni se bloquean · Fijalas si las usás a diario</span>
           </div>
           <div class="launcher-grid">${otherRubroWs.map((w) => tileTpl(w, true)).join('')}</div>`
        : ''
    }
  `;
}

/* --- Barra Móvil Adaptada por Rol ----------------------------------------- */
function renderMobileBar() {
  const roleCfg = ROLE_PRESETS[state.role];
  const slot3 = roleCfg.mobileSlot3;
  const slot3Attr = slot3.route ? `data-open-route="${slot3.route}"` : `data-ws="${slot3.ws}"`;
  const slot3Active = slot3.ws && state.activeWs === slot3.ws ? 'is-active' : '';

  document.getElementById('mobile-bottom-bar').innerHTML = `
    <button type="button" class="mobile-tab ${state.activeWs === 'inicio' ? 'is-active' : ''}" data-ws="inicio"><span>Inicio</span></button>
    <button type="button" class="mobile-tab" data-open-launcher><span>Áreas</span></button>
    <button type="button" class="mobile-tab ${slot3Active}" ${slot3Attr}><span>${slot3.label}</span></button>
    <button type="button" class="mobile-tab" data-open-cmd><span>Buscar 277</span></button>
  `;
}

/* --- Inspector Contextual Rápido OOUX ------------------------------------- */
function openInspector(tableKey, idx) {
  const table = FULLWIDTH_TABLES[tableKey];
  const row = table?.rows[idx];
  if (!row?.inspect) return;
  const info = row.inspect;
  state.activeInspect = info;

  document.getElementById('insp-badge').textContent = info.badge;
  document.getElementById('insp-title').textContent = info.title;
  document.getElementById('insp-body').innerHTML = `
    <div class="insp-kv-grid">
      ${info.kv.map(([k, v]) => `<div class="insp-kv"><div class="insp-k">${k}</div><div class="insp-v">${v}</div></div>`).join('')}
    </div>
    <div class="insp-next-box">
      <strong>Flujo orgánico sugerido:</strong> ${info.nextText}
    </div>
  `;
  document.getElementById('insp-foot').innerHTML = `
    <button type="button" class="btn btn-outline" id="insp-cancel">Seguir en esta tabla</button>
    <button type="button" class="btn btn-primary" data-insp-go-ws="${info.nextBtn.ws}" data-insp-go-tab="${info.nextBtn.tab}">${info.nextBtn.label}</button>
  `;
  document.getElementById('inspector-dialog').showModal();
}

function renderAll() {
  const shell = document.getElementById('app-shell');
  shell.classList.toggle('is-laptop-preview', state.viewport === 'laptop');
  shell.classList.toggle('is-mobile-preview', state.viewport === 'mobile');

  const accessibleIds = new Set(getAccessibleWorkspaces().map((w) => w.id));
  if (!accessibleIds.has(state.activeWs)) {
    state.activeWs = 'inicio';
    state.activeTab = null;
  }

  renderHeader();
  renderSubbar();
  renderMobileBar();

  const totalAreas = getAccessibleWorkspaces().filter((w) => w.group !== 'util').length;
  const accessibleRoutes = getAccessibleRouteCount();
  document.getElementById('sim-metric').textContent = `${totalAreas}/15 áreas + config · ${accessibleRoutes}/277 rutas · 0 ocultas`;

  const wsObj = WORKSPACES.find((w) => w.id === state.activeWs);
  const main = document.getElementById('n360-content');
  if (state.activeWs === 'inicio') main.innerHTML = renderInicio();
  else if (state.activeWs === 'tienda') main.innerHTML = renderTienda();
  else main.innerHTML = renderModuleWorkspace(wsObj);

  document.querySelectorAll('[data-branch-select]').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      state.companyBranch = e.target.value;
      renderAll();
      showToast(`Contexto activo: ${state.companyBranch}`);
    });
  });

  const inp = document.getElementById('ws-filter-input');
  if (inp) {
    inp.addEventListener('input', (e) => {
      state.wsSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderAll();
      const next = document.getElementById('ws-filter-input');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });
  }

  const tInp = document.getElementById('table-search-input');
  if (tInp) {
    tInp.addEventListener('input', (e) => {
      state.tableSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderAll();
      const next = document.getElementById('table-search-input');
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });
  }

  const tSel = document.getElementById('table-status-select');
  if (tSel) {
    tSel.addEventListener('change', (e) => {
      state.tableStatus = e.target.value;
      renderAll();
    });
  }

  const chk = document.getElementById('toggle-aliases');
  if (chk) {
    chk.addEventListener('change', (e) => {
      state.showAliases = e.target.checked;
      renderAll();
    });
  }

  const launcherDlg = document.getElementById('launcher-dialog');
  if (launcherDlg.open) {
    renderLauncher(document.getElementById('launcher-filter').value);
  }
}

function renderCmdResults(q = '') {
  const term = q.trim().toLowerCase();
  const includeAll = document.getElementById('cmd-all-277').checked;
  const visIds = new Set(getAccessibleWorkspaces().map((w) => w.id));
  const pool = includeAll ? ALL_ROUTES : ALL_ROUTES.filter((r) => visIds.has(r.ws));
  const hits = pool.filter(
    (r) => !term || r.label.toLowerCase().includes(term) || r.route.toLowerCase().includes(term) || r.submod.toLowerCase().includes(term) || r.tab.toLowerCase().includes(term)
  );
  document.getElementById('cmd-count').textContent = `${hits.length} de ${pool.length} rutas`;
  document.getElementById('cmd-results').innerHTML =
    hits
      .slice(0, 20)
      .map(
        (r) => `
        <button type="button" class="cmd-row" data-jump-route="${r.route}">
          <div>
            <div style="font-weight:700;color:var(--n360-tinta);font-size:13px;">${r.label}</div>
            <div style="font-size:11px;color:var(--n360-apagado);">${r.ws} › ${r.tab} · ${r.submod}</div>
          </div>
          <span style="font-family:ui-monospace,monospace;font-size:11px;color:var(--n360-primario);">${r.route}</span>
        </button>`
      )
      .join('') || `<div style="padding:12px;font-size:12.5px;color:var(--n360-apagado);">Sin resultados para "${q}"</div>`;
}

function openLauncher() {
  state.favPopoverOpen = false;
  state.moreTabsOpen = false;
  renderFavPopover();
  const dlg = document.getElementById('launcher-dialog');
  const inp = document.getElementById('launcher-filter');
  inp.value = '';
  renderLauncher('');
  dlg.showModal();
  setTimeout(() => inp.focus(), 20);
}

function openCmd() {
  state.favPopoverOpen = false;
  state.moreTabsOpen = false;
  renderFavPopover();
  const dlg = document.getElementById('cmd-dialog');
  const inp = document.getElementById('cmd-input');
  inp.value = '';
  renderCmdResults('');
  dlg.showModal();
  setTimeout(() => inp.focus(), 20);
}

function applyPreset(preset) {
  state.preset = preset;
  if (preset === 'pyme') state.pinnedRubros = new Set();
  else if (preset === 'gastro') state.pinnedRubros = new Set(['gastronomia']);
  else if (preset === 'mediana') state.pinnedRubros = new Set(RUBRO_IDS);
  document.querySelectorAll('[data-preset]').forEach((b) => b.classList.toggle('is-active', b.dataset.preset === preset));
  renderAll();
}

document.addEventListener('click', (e) => {
  if (state.favPopoverOpen && !e.target.closest('.hdr-popover-anchor')) {
    state.favPopoverOpen = false;
    renderHeader();
  }
  if (state.moreTabsOpen && !e.target.closest('.subbar-more-wrap')) {
    state.moreTabsOpen = false;
    renderSubbar();
  }

  if (e.target.closest('[data-toggle-fav-pop]')) {
    state.favPopoverOpen = !state.favPopoverOpen;
    state.moreTabsOpen = false;
    renderHeader();
    return;
  }

  if (e.target.closest('[data-toggle-more-tabs]')) {
    state.moreTabsOpen = !state.moreTabsOpen;
    state.favPopoverOpen = false;
    renderSubbar();
    return;
  }

  const presetBtn = e.target.closest('[data-preset]');
  if (presetBtn) { applyPreset(presetBtn.dataset.preset); return; }

  const roleBtn = e.target.closest('[data-role]');
  if (roleBtn) {
    state.role = roleBtn.dataset.role;
    if (state.role === 'rrhh') state.pinnedRubros.add('rrhh');
    document.querySelectorAll('[data-role]').forEach((b) => b.classList.toggle('is-active', b === roleBtn));
    renderAll();
    resetContentScroll();
    return;
  }

  const expBtn = e.target.closest('[data-exp]');
  if (expBtn) {
    state.experience = expBtn.dataset.exp;
    document.querySelectorAll('[data-exp]').forEach((b) => b.classList.toggle('is-active', b === expBtn));
    renderAll();
    showToast(state.experience === 'guiado' ? 'Modo Guiado: flujo numerado y 80/20 activos' : 'Modo Experto: máxima densidad operativa');
    return;
  }

  const vpBtn = e.target.closest('[data-viewport]');
  if (vpBtn) {
    state.viewport = vpBtn.dataset.viewport;
    document.querySelectorAll('[data-viewport]').forEach((b) => b.classList.toggle('is-active', b === vpBtn));
    renderAll();
    return;
  }

  const modeBtn = e.target.closest('[data-view-mode]');
  if (modeBtn) {
    state.viewMode = modeBtn.dataset.viewMode;
    renderAll();
    return;
  }

  if (e.target.closest('[data-toggle-onboarding]')) {
    state.onboardingOpen = !state.onboardingOpen;
    renderAll();
    return;
  }

  if (e.target.closest('[data-toggle-all-pend]')) {
    state.showAllPendientes = !state.showAllPendientes;
    renderAll();
    return;
  }

  if (e.target.closest('[data-toggle-adv-filters]')) {
    state.showAdvFilters = !state.showAdvFilters;
    renderAll();
    return;
  }

  if (e.target.closest('[data-toggle-more-tools]')) {
    state.expandMoreTools = !state.expandMoreTools;
    renderAll();
    return;
  }

  if (e.target.closest('[data-confirm-handoff]')) {
    const ctx = state.pendingContext;
    const msg = ctx?.doneMsg || 'Acción registrada correctamente.';
    // Actualizar estado vivo de la factura 001-001-0004821 si se confirmó su cobro
    if (ctx?.title?.includes('001-001-0004821')) {
      ['ventas::Operación y Facturación', 'finanzas::Cobros y CxC'].forEach((k) => {
        const row = FULLWIDTH_TABLES[k]?.rows.find((r) => r.cells[0] === '001-001-0004821');
        if (row) {
          row.cells[row.cells.length - 1] = ['Cobrada', 'st-ok'];
          row.actionLabel = 'Ver IVA →';
        }
      });
    }
    state.pendingContext = null;
    renderAll();
    showToast(`✓ ${msg}`);
    return;
  }

  if (e.target.closest('[data-dismiss-handoff]')) {
    state.pendingContext = null;
    renderAll();
    return;
  }

  if (e.target.closest('[data-open-launcher]')) { openLauncher(); return; }

  const launchGo = e.target.closest('[data-launcher-go]');
  if (launchGo) {
    document.getElementById('launcher-dialog').close();
    navigateTo(launchGo.dataset.launcherGo, null);
    return;
  }

  const goWsBtn = e.target.closest('[data-go-ws]');
  if (goWsBtn) {
    navigateTo(goWsBtn.dataset.goWs, goWsBtn.dataset.goTab || null);
    return;
  }

  const inspGoBtn = e.target.closest('[data-insp-go-ws]');
  if (inspGoBtn) {
    document.getElementById('inspector-dialog').close();
    const handoff = state.activeInspect?.handoff || null;
    navigateTo(inspGoBtn.dataset.inspGoWs, inspGoBtn.dataset.inspGoTab || null, handoff);
    showToast(`Flujo orgánico → ${inspGoBtn.dataset.inspGoWs} › ${inspGoBtn.dataset.inspGoTab}`);
    return;
  }

  if (e.target.closest('#insp-close') || e.target.closest('#insp-cancel')) {
    document.getElementById('inspector-dialog').close();
    return;
  }

  const inspRow = e.target.closest('[data-inspect-key]');
  if (inspRow) {
    openInspector(inspRow.dataset.inspectKey, Number(inspRow.dataset.inspectIdx));
    return;
  }

  const wsBtn = e.target.closest('[data-ws]');
  if (wsBtn) {
    navigateTo(wsBtn.dataset.ws, null);
    return;
  }

  const tabBtn = e.target.closest('[data-tab]');
  if (tabBtn) {
    state.activeTab = tabBtn.dataset.tab;
    state.expandMoreTools = false;
    state.moreTabsOpen = false;
    state.tableSearch = '';
    state.tableStatus = 'Todos';
    state.showAdvFilters = false;
    renderAll();
    resetContentScroll();
    return;
  }

  const pinBtn = e.target.closest('[data-pin-route]');
  if (pinBtn) {
    e.stopPropagation();
    const u = pinBtn.dataset.pinRoute;
    if (state.favorites.includes(u)) {
      state.favorites = state.favorites.filter((x) => x !== u);
      showToast(`Quitado de Favoritos: ${u}`);
    } else {
      state.favorites.push(u);
      showToast(`Fijado en Favoritos ★ (disponible en todo el ERP): ${u}`);
    }
    renderAll();
    return;
  }

  const toggleRubro = e.target.closest('[data-toggle-rubro]');
  if (toggleRubro) {
    e.stopPropagation();
    const id = toggleRubro.dataset.toggleRubro;
    if (state.pinnedRubros.has(id)) {
      state.pinnedRubros.delete(id);
      showToast(`Quitado de la barra diaria (sigue 100 % accesible en ⊞ Áreas)`);
    } else {
      state.pinnedRubros.add(id);
      showToast(`Fijado en tu barra diaria y en Inicio`);
    }
    document.querySelectorAll('[data-preset]').forEach((b) => b.classList.remove('is-active'));
    renderAll();
    return;
  }

  if (e.target.closest('[data-open-cmd]')) { openCmd(); return; }

  const jumpBtn = e.target.closest('[data-jump-route]');
  if (jumpBtn) {
    const u = jumpBtn.dataset.jumpRoute;
    const r = ROUTE_BY_URI[u];
    const cmdDlg = document.getElementById('cmd-dialog');
    const lDlg = document.getElementById('launcher-dialog');
    if (cmdDlg.open) cmdDlg.close();
    if (lDlg.open) lDlg.close();
    if (r) {
      navigateTo(r.ws, r.tab);
      showToast(`Abierto ${r.ws} › ${r.tab} (${r.route})`);
    }
    return;
  }

  const routeBtn = e.target.closest('[data-open-route]');
  if (routeBtn) {
    e.preventDefault();
    const u = routeBtn.dataset.openRoute;
    if (u === '#activar-todos') { applyPreset('mediana'); return; }
    showToast(`Ruta real preservada → ${u} (lista en routes/web.php)`);
  }
});

['launcher-dialog', 'cmd-dialog', 'inspector-dialog'].forEach((id) => {
  const dlg = document.getElementById(id);
  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });
});

document.getElementById('launcher-filter').addEventListener('input', (e) => renderLauncher(e.target.value));
document.getElementById('launcher-close').addEventListener('click', () => document.getElementById('launcher-dialog').close());
document.getElementById('cmd-input').addEventListener('input', (e) => renderCmdResults(e.target.value));
document.getElementById('cmd-all-277').addEventListener('change', () => renderCmdResults(document.getElementById('cmd-input').value));
document.getElementById('cmd-close').addEventListener('click', () => document.getElementById('cmd-dialog').close());

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    const dlg = document.getElementById('cmd-dialog');
    if (dlg.open) dlg.close(); else openCmd();
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'm') {
    e.preventDefault();
    const dlg = document.getElementById('launcher-dialog');
    if (dlg.open) dlg.close(); else openLauncher();
  }
  if (e.altKey && e.key.toLowerCase() === 'f') {
    e.preventDefault();
    state.favPopoverOpen = !state.favPopoverOpen;
    state.moreTabsOpen = false;
    renderHeader();
  }
  if (e.key === 'Escape') {
    if (state.favPopoverOpen) { state.favPopoverOpen = false; renderHeader(); }
    if (state.moreTabsOpen) { state.moreTabsOpen = false; renderSubbar(); }
  }
});

renderAll();
