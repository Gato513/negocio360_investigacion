/* ==========================================================================
   Negocio360 — Maqueta UX V4 (Cero-Sidebar · PyME + Mediana · 277 Rutas)
   Arquitectura: Barra Global + App Switcher (Cmd+M) + Franja Contextual
   ========================================================================== */

const WORKSPACES = [
  { id: 'inicio', label: 'Inicio', group: 'core', cta: { label: 'Análisis Inteligente', route: '/analisis-inteligente' }, desc: 'Centro de rol: pendientes accionables, KPIs clave y accesos directos del puesto.' },
  { id: 'ventas', label: 'Ventas', group: 'core', cta: { label: '+ Registrar Venta', route: '/ventas/crear' }, desc: 'Facturación legal con timbrado/IVA, POS, presupuestos, pedidos, remisiones y comisiones.' },
  { id: 'catalogo', label: 'Catálogo', group: 'core', cta: { label: '+ Nuevo Producto', route: '/productos' }, desc: 'Productos, clientes, proveedores, listas de precios, códigos de barras y promociones.' },
  { id: 'compras', label: 'Compras', group: 'core', cta: { label: '+ Registrar Compra', route: '/compras/crear' }, desc: 'Compras fiscales, gastos, órdenes a proveedores, importaciones y 13 reportes.' },
  { id: 'stock', label: 'Stock', group: 'core', cta: { label: '+ Transferencia', route: '/stock/transferencias' }, desc: 'Existencias por almacén, costo promedio ponderado (CPP), movimientos y logística.' },
  { id: 'finanzas', label: 'Finanzas', group: 'core', cta: { label: '+ Registrar Cobro', route: '/cobros/crear' }, desc: 'Flujo de fondos multimoneda, cuentas a cobrar/pagar, bancos, cajas y cheques.' },
  { id: 'contabilidad', label: 'Contabilidad', group: 'core', cta: { label: 'Libro de Ventas', route: '/contabilidad/libro-ventas' }, desc: 'Libros IVA, Hechauka SET/DNIT, asientos automáticos, plan de cuentas y balances.' },

  // Módulos del Rubro / Mediana Empresa (activables en Tienda Negocio360+ sin candados)
  { id: 'gastronomia', label: 'Gastronomía', group: 'rubro', cta: { label: 'Servidor Comandas', route: '/ventas/servidor-comandas' }, desc: 'Restaurantes y bares: Carta QR, mesas, comandas de cocina, menús y entregas.' },
  { id: 'produccion', label: 'Producción y Taller', group: 'rubro', cta: { label: '+ Orden Producción', route: '/produccion/ordenes/crear' }, desc: 'Manufactura, consola de taller, consumo de insumos, líneas y centros productivos.' },
  { id: 'servicios', label: 'Servicios Técnicos', group: 'rubro', cta: { label: '+ Orden Servicio', route: '/ordenes-servicio' }, desc: 'Órdenes de reparación, calendario técnico, guías, recursos y asistencia en campo.' },
  { id: 'proyectos_crm', label: 'Proyectos y CRM', group: 'rubro', cta: { label: 'Atención Clientes', route: '/atencion-clientes' }, desc: 'Proyectos, pipelines Kanban, formularios dinámicos, campañas y WhatsApp.' },
  { id: 'comercial_avz', label: 'Suscripciones y E-Com', group: 'rubro', cta: { label: 'Suscripciones', route: '/suscripciones' }, desc: 'Planes recurrentes, alquileres, pedidos E-Commerce, EDI, ProNET y RFID.' },
  { id: 'creditos', label: 'Créditos y Préstamos', group: 'rubro', cta: { label: '+ Solicitud Crédito', route: '/finanzas/solicitudes-credito' }, desc: 'Gestión crediticia, préstamos emitidos/recibidos, reglas de interés y garantías.' },
  { id: 'rrhh', label: 'RRHH y Nómina', group: 'rubro', cta: { label: 'Empleados', route: '/rrhh/empleados' }, desc: 'Legajos, selección, asistencia, reloj marcador, salarios y 4 libros MTESS.' },
  { id: 'turismo', label: 'Régimen Turismo', group: 'rubro', cta: { label: 'Inventario Turismo', route: '/stock/turismo-inventario' }, desc: 'Control fiscal diferenciado de inventario y movimientos bajo Régimen de Turismo.' },

  // Utilidades del sistema (en barra superior y pie del lanzador)
  { id: 'tienda', label: 'Tienda Negocio360+', group: 'util', cta: { label: 'Activar Todos (277)', route: '#activar-todos' }, desc: 'Enfoque Lego real: enciende o apaga módulos del rubro sin candados en la interfaz.' },
  { id: 'configuracion', label: 'Configuración', group: 'util', cta: { label: 'Tipos de Usuario', route: '/tipos-usuario' }, desc: 'Empresa, sucursales, roles/permisos, parámetros fiscales y auditoría técnica.' },
];

const RUBRO_IDS = WORKSPACES.filter((w) => w.group === 'rubro').map((w) => w.id);

const ROLE_PRESETS = {
  dueno: { name: 'Administrador Demo', initials: 'AD', greeting: 'Buenas tardes, Administrador', title: 'Dueño / Administrador', allowed: new Set(['inicio', 'ventas', 'catalogo', 'compras', 'stock', 'finanzas', 'contabilidad', ...RUBRO_IDS, 'tienda', 'configuracion']), showPos: true, showKpis: true },
  cajero: { name: 'Camila Benítez', initials: 'CB', greeting: 'Buenas tardes, Camila', title: 'Cajero / Mostrador', allowed: new Set(['inicio', 'ventas', 'finanzas', 'gastronomia']), showPos: true, showKpis: false },
  vendedor: { name: 'Lucas Giménez', initials: 'LG', greeting: 'Buenas tardes, Lucas', title: 'Vendedor / Preventa', allowed: new Set(['inicio', 'ventas', 'catalogo', 'comercial_avz', 'proyectos_crm']), showPos: false, showKpis: false },
  deposito: { name: 'Diego Acosta', initials: 'DA', greeting: 'Buenas tardes, Diego', title: 'Depósito / Logística', allowed: new Set(['inicio', 'stock', 'catalogo', 'compras', 'produccion', 'turismo']), showPos: false, showKpis: false },
  contador: { name: 'Lic. Sofía Vera', initials: 'SV', greeting: 'Buenas tardes, Sofía', title: 'Contador / Estudio Contable', allowed: new Set(['inicio', 'contabilidad', 'finanzas', 'compras', 'ventas', 'rrhh', 'turismo']), showPos: false, showKpis: true },
  rrhh: { name: 'Marcos Duarte', initials: 'MD', greeting: 'Buenas tardes, Marcos', title: 'Encargado de RRHH', allowed: new Set(['inicio', 'rrhh']), showPos: false, showKpis: false },
};

// Vistas previas de Tablas ERP Full-Width (demuestra el 100 % de ancho ganado sin sidebar)
const FULLWIDTH_TABLES = {
  ventas: {
    title: 'Comprobantes de Venta recientes — Casa Matriz (100 % ancho libre sin menú lateral)',
    cols: ['Comprobante', 'Timbrado', 'Fecha', 'Cliente / RUC', 'Condición', 'Sucursal', 'Total (Gs.)', 'Estado'],
    rows: [
      ['001-001-0004821', '16842910', '16/12/2026 15:40', 'Distribuidora del Este S.A. · 80045120-3', 'Crédito 30d', 'Casa Matriz', '3.450.000', ['Vencida', 'st-danger']],
      ['001-001-0004820', '16842910', '16/12/2026 15:12', 'María Elena Villalba · 4.218.930-1', 'Contado · QR', 'Casa Matriz', '485.000', ['Cobrada', 'st-ok']],
      ['001-002-0001904', '16842910', '16/12/2026 14:28', 'Ferretería San Lorenzo · 80091234-5', 'Contado · Transf.', 'Villa Morra', '1.920.000', ['Cobrada', 'st-ok']],
      ['001-001-0004819', '16842910', '16/12/2026 13:05', 'Consumidor Final · 44444401-7', 'Contado · POS', 'Casa Matriz', '215.000', ['Emitida', 'st-info']],
    ],
  },
  compras: {
    title: 'Registro de Compras y Gastos recientes (100 % ancho libre sin menú lateral)',
    cols: ['Factura Proveedor', 'Timbrado', 'Fecha', 'Proveedor / RUC', 'Condición', 'Depósito', 'Total (Gs.)', 'Estado'],
    rows: [
      ['002-001-0019482', '15920311', '16/12/2026', 'Importadora Central S.R.L. · 80012890-4', 'Crédito 45d', 'Depósito Luque', '18.600.000', ['Recep. Pendiente', 'st-warn']],
      ['001-003-0007741', '16440922', '15/12/2026', 'ANDE · Energía Eléctrica · 80009735-1', 'Contado', 'Casa Matriz', '1.420.000', ['Pagada', 'st-ok']],
      ['001-001-0003319', '16711004', '14/12/2026', 'Papelería Asunción S.A. · 80034912-8', 'Contado', 'Casa Matriz', '640.000', ['Pagada', 'st-ok']],
    ],
  },
  stock: {
    title: 'Inventario valorizado a Costo Promedio Ponderado — CPP (100 % ancho libre)',
    cols: ['SKU', 'Producto', 'Categoría', 'Casa Matriz', 'Dep. Luque', 'Mínimo', 'Costo CPP', 'Estado'],
    rows: [
      ['BEB-0014', 'Yerba Mate Compuesta 500g', 'Almacén', '12 u.', '6 u.', '25 u.', 'Gs. 11.400', ['Bajo mínimo', 'st-warn']],
      ['FER-0209', 'Taladro Percutor 750W Pro', 'Herramientas', '9 u.', '24 u.', '5 u.', 'Gs. 342.000', ['Normal', 'st-ok']],
      ['TEC-0088', 'Rollo Térmico 80mm POS x10', 'Insumos', '3 u.', '0 u.', '15 u.', 'Gs. 58.000', ['Crítico', 'st-danger']],
      ['LIM-0041', 'Detergente Industrial 5L', 'Limpieza', '42 u.', '80 u.', '20 u.', 'Gs. 24.500', ['Normal', 'st-ok']],
    ],
  },
  finanzas: {
    title: 'Saldos de Cajas, Bancos y Flujo Multimoneda (100 % ancho libre)',
    cols: ['Cuenta de Fondos', 'Tipo', 'Moneda', 'Sucursal', 'Último Movimiento', 'Saldo Actual', 'Estado'],
    rows: [
      ['Caja Principal Mostrador', 'Efectivo', 'PYG', 'Casa Matriz', '16/12/2026 15:12', 'Gs. 3.840.000', ['Abierta', 'st-ok']],
      ['Banco Itaú Cta. Cte. 7004821', 'Banco', 'PYG', 'Corporativo', '16/12/2026 14:28', 'Gs. 22.750.000', ['Conciliada', 'st-info']],
      ['Banco Continental USD', 'Banco', 'USD', 'Corporativo', '15/12/2026 11:05', 'USD 4.280,00', ['Activa', 'st-ok']],
    ],
  },
  contabilidad: {
    title: 'Resumen Fiscal Mensual — IVA y Hechauka SET/DNIT (100 % ancho libre)',
    cols: ['Período', 'Libro Ventas (10 %)', 'Libro Compras (10 %)', 'Débito Fiscal', 'Crédito Fiscal', 'Saldo IVA', 'Exportación'],
    rows: [
      ['12/2026 (En curso)', 'Gs. 68.420.000', 'Gs. 44.190.000', 'Gs. 6.220.000', 'Gs. 4.017.272', 'Gs. 2.202.728', ['Borrador', 'st-warn']],
      ['11/2026 (Cerrado)', 'Gs. 112.800.000', 'Gs. 78.400.000', 'Gs. 10.254.545', 'Gs. 7.127.272', 'Gs. 3.127.273', ['Hechauka TXT OK', 'st-ok']],
    ],
  },
  rrhh: {
    title: 'Nómina Activa y Cumplimiento MTESS (100 % ancho libre)',
    cols: ['Legajo', 'Colaborador', 'Cargo / Área', 'Sucursal', 'Ingreso', 'Salario Base', 'IPS / MTESS'],
    rows: [
      ['EMP-001', 'Camila Benítez', 'Cajera Principal', 'Casa Matriz', '01/03/2024', 'Gs. 3.200.000', ['Al día', 'st-ok']],
      ['EMP-002', 'Diego Acosta', 'Encargado de Depósito', 'Depósito Luque', '15/06/2023', 'Gs. 3.650.000', ['Al día', 'st-ok']],
      ['EMP-003', 'Lucas Giménez', 'Ejecutivo de Ventas', 'Villa Morra', '10/01/2025', 'Gs. 2.899.048 + Com.', ['Al día', 'st-ok']],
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

const state = {
  preset: 'pyme',
  role: 'dueno',
  activeRubros: new Set(),
  activeWs: 'inicio',
  activeTab: null,
  wsSearch: '',
  viewMode: 'cliente', // 'cliente' | 'auditoria'
  showAliases: false,
  mobile: false,
  companyBranch: 'Negocio360 Retail · Casa Matriz',
  favorites: ['/ventas/crear', '/stock/inventario', '/finanzas/estados-financieros'],
};

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('is-visible'), 2400);
}

function getVisibleWorkspaces() {
  const roleCfg = ROLE_PRESETS[state.role];
  return WORKSPACES.filter((w) => {
    if (!roleCfg.allowed.has(w.id)) return false;
    if (w.group === 'rubro') return state.activeRubros.has(w.id);
    return true;
  });
}

function getRoutesForWs(wsId) {
  return ALL_ROUTES.filter((r) => r.ws === wsId);
}

function getActiveRouteCount() {
  const visIds = new Set(getVisibleWorkspaces().map((w) => w.id));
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
  if (r.tab.toLowerCase().includes('reportes')) return `Consulta analítica y exportación del área ${r.tab}.`;
  if (r.tab.toLowerCase().includes('configuraci')) return `Parámetro operativo de ${r.ws} (${r.tab}).`;
  if (r.level === 'N1') return `Operación diaria principal dentro de ${r.tab}.`;
  if (r.level === 'N2') return `Herramienta operativa complementaria de ${r.tab}.`;
  return `Gestión avanzada en ${r.tab}.`;
}

/* --- CAPA 1: Renderizar Barra Global Oscura ------------------------------- */
function renderHeader() {
  const roleCfg = ROLE_PRESETS[state.role];
  const visibleWs = getVisibleWorkspaces();
  const coreNav = visibleWs.filter((w) => w.group === 'core' && w.id !== 'inicio');
  const activeRubroWs = visibleWs.filter((w) => w.group === 'rubro');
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

  if (activeRubroWs.length > 0) {
    html += `<span class="hdr-nav-divider" aria-hidden="true"></span>`;
    if (currentWsObj && currentWsObj.group === 'rubro') {
      html += `
        <button type="button" class="hdr-rubro-chip is-active" data-open-launcher title="Cambiar módulo del rubro (Cmd+M)">
          ${currentWsObj.label} ▾
        </button>`;
    } else if (activeRubroWs.length === 1) {
      const only = activeRubroWs[0];
      html += `
        <button type="button" class="hdr-rubro-chip" data-ws="${only.id}">
          ${only.label}
        </button>`;
    } else {
      html += `
        <button type="button" class="hdr-rubro-chip" data-open-launcher title="Ver los ${activeRubroWs.length} módulos del rubro activos (Cmd+M)">
          +${activeRubroWs.length} Rubros ▾
        </button>`;
    }
  }
  nav.innerHTML = html;

  document.getElementById('hdr-pos-btn').style.display = roleCfg.showPos ? '' : 'none';
  document.getElementById('hdr-tienda-btn').style.display = roleCfg.allowed.has('tienda') ? '' : 'none';
  document.getElementById('hdr-config-btn').style.display = roleCfg.allowed.has('configuracion') ? '' : 'none';
  document.getElementById('hdr-tienda-btn').classList.toggle('is-active', state.activeWs === 'tienda');
  document.getElementById('hdr-config-btn').classList.toggle('is-active', state.activeWs === 'configuracion');
  document.getElementById('hdr-tienda-badge').textContent = `${state.activeRubros.size}/${RUBRO_IDS.length}`;
  document.getElementById('hdr-avatar').textContent = roleCfg.initials;
  document.getElementById('hdr-user-name').textContent = roleCfg.name;
}

/* --- CAPA 2: Renderizar Franja Contextual --------------------------------- */
function renderSubbar() {
  const bar = document.getElementById('n360-subbar');
  const wsObj = WORKSPACES.find((w) => w.id === state.activeWs);

  if (state.activeWs === 'inicio') {
    const favChips = state.favorites
      .map((uri) => ROUTE_BY_URI[uri])
      .filter(Boolean)
      .map(
        (r) => `
        <button type="button" class="fav-chip" data-open-route="${r.route}" title="Acceso fijado: ${r.route}">
          ${STAR_FILLED}<span>${r.label}</span>
        </button>`
      )
      .join('');

    bar.innerHTML = `
      <div class="subbar-left">
        <select class="branch-select" id="branch-select" aria-label="Seleccionar empresa y sucursal">
          <option value="Negocio360 Retail · Casa Matriz" ${state.companyBranch.includes('Casa Matriz') ? 'selected' : ''}>Negocio360 Retail · Casa Matriz</option>
          <option value="Negocio360 Retail · Sucursal Villa Morra" ${state.companyBranch.includes('Villa Morra') ? 'selected' : ''}>Negocio360 Retail · Villa Morra</option>
          <option value="Negocio360 Retail · Depósito Luque" ${state.companyBranch.includes('Luque') ? 'selected' : ''}>Negocio360 Retail · Depósito Luque</option>
          <option value="Empresa REV-CONT · Matriz" ${state.companyBranch.includes('REV-CONT') ? 'selected' : ''}>Empresa REV-CONT · Matriz</option>
        </select>
        <span class="subbar-sep" aria-hidden="true"></span>
        <div class="fav-strip">
          <span class="fav-label">Favoritos:</span>
          ${favChips || '<span class="sec-note">Marca la estrella en cualquier pantalla para fijarla aquí</span>'}
        </div>
      </div>
      <div class="subbar-right">
        <button type="button" class="btn btn-outline" data-open-launcher style="padding:4px 10px;font-size:12px;">Ver todos los módulos (⌘M)</button>
      </div>
    `;
    const sel = document.getElementById('branch-select');
    if (sel) {
      sel.addEventListener('change', (e) => {
        state.companyBranch = e.target.value;
        renderAll();
        showToast(`Contexto activo: ${state.companyBranch}`);
      });
    }
    return;
  }

  if (state.activeWs === 'tienda') {
    bar.innerHTML = `
      <div class="subbar-left">
        <div class="subbar-crumb">
          <button type="button" class="subbar-crumb-back" data-ws="inicio">Inicio</button>
          <span class="sec-note">/</span>
          <span>Tienda Negocio360+</span>
        </div>
        <span class="subbar-sep"></span>
        <span class="sec-note">Activa o apaga módulos del rubro en vivo · 0 candados en tu barra superior</span>
      </div>
      <div class="subbar-right">
        <button type="button" class="btn btn-outline" data-preset="pyme" style="padding:4px 10px;font-size:12px;">Solo Core PyME</button>
        <button type="button" class="btn btn-primary" data-preset="mediana" style="padding:4px 10px;font-size:12px;">Activar Todos (277 rutas)</button>
      </div>
    `;
    return;
  }

  // En cualquier Espacio de Trabajo: Breadcrumb + Pestañas Horizontales + CTA
  const allWsRoutes = getRoutesForWs(wsObj.id);
  const filteredBase = state.showAliases ? allWsRoutes : allWsRoutes.filter((r) => !r.isAlias);
  const tabs = getOrderedTabs(wsObj.id);
  if (!state.activeTab || (state.activeTab !== '__ALL__' && !tabs.includes(state.activeTab))) {
    state.activeTab = tabs[0] || '__ALL__';
  }

  bar.innerHTML = `
    <div class="subbar-left">
      <div class="subbar-crumb">
        <button type="button" class="subbar-crumb-back" data-ws="inicio">Inicio</button>
        <span class="sec-note">/</span>
        <span>${wsObj.label}</span>
      </div>
      <span class="subbar-sep"></span>
      <div class="subbar-tabs" role="tablist">
        ${tabs
          .map((t) => {
            const c = filteredBase.filter((r) => r.tab === t).length;
            return `<button type="button" class="ws-tab ${state.activeTab === t ? 'is-active' : ''}" data-tab="${t}">
              ${t} <span class="ws-tab-badge">${c}</span>
            </button>`;
          })
          .join('')}
        <button type="button" class="ws-tab ${state.activeTab === '__ALL__' ? 'is-active' : ''}" data-tab="__ALL__">
          Todas <span class="ws-tab-badge">${filteredBase.length}</span>
        </button>
      </div>
    </div>
    <div class="subbar-right">
      <button type="button" class="btn btn-primary" data-open-route="${wsObj.cta.route}" style="padding:5px 11px;font-size:12px;">${wsObj.cta.label}</button>
    </div>
  `;
}

/* --- CAPA 3: Vistas del Lienzo 100 % Full-Width --------------------------- */
function renderInicio() {
  const roleCfg = ROLE_PRESETS[state.role];
  const visibleWs = getVisibleWorkspaces();
  const coreCards = visibleWs.filter((w) => w.group === 'core' && w.id !== 'inicio');
  const rubroCards = visibleWs.filter((w) => w.group === 'rubro');

  const pendientes = [
    { label: 'Sin caja abierta', sub: 'Abrir jornada en POS para cobrar', count: '!', route: '/pos', tone: 'is-alert' },
    { label: 'Recepciones pendientes', sub: 'Compras aguardando ingreso a depósito', count: '0', route: '/stock/recepciones-pendientes', tone: '' },
    { label: 'Cobros vencidos', sub: 'Facturas a crédito fuera de fecha', count: '2', route: '/ventas?vencidas=1', tone: 'is-danger' },
    { label: 'Pedidos sin despachar', sub: 'Confirmados listos para entrega', count: '0', route: '/pedidos', tone: '' },
    { label: 'Pagos vencidos', sub: 'Compromisos con proveedores', count: '0', route: '/compras?vencidas=1', tone: '' },
    { label: 'Stock bajo el mínimo', sub: 'Artículos próximos al umbral', count: '4', route: '/stock/proximos-minimo', tone: 'is-alert' },
  ];
  if (state.activeRubros.has('servicios')) {
    pendientes.push({ label: 'Órdenes de servicio atrasadas', sub: 'Pack Servicios Técnicos activo', count: '1', route: '/ordenes-servicio?atrasadas=1', tone: 'is-alert' });
  }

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
          <span class="rtag">${isRubro ? 'Pack Rubro Activo' : 'Operación Core'}</span>
          <span class="rtag">Acción rápida: ${w.cta.label}</span>
        </div>
      </div>`;
  };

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
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-outline" data-open-route="/asistente-voz">Abrir asistente</button>
          <button type="button" class="btn btn-primary" data-open-route="/analisis-inteligente">Análisis Inteligente</button>
        </div>
      </section>

      <div class="sec-head">
        <h2 class="sec-title">Pendientes de hoy</h2>
        <span class="sec-note">Priorizados por acción inmediata</span>
      </div>
      <section class="pendientes-grid">
        ${pendientes
          .map(
            (p) => `
            <button type="button" class="pendiente-card ${p.tone}" data-open-route="${p.route}">
              <div>
                <div class="pendiente-label">${p.label}</div>
                <div class="pendiente-sub">${p.sub}</div>
              </div>
              <span class="pendiente-count">${p.count}</span>
            </button>`
          )
          .join('')}
      </section>

      ${
        roleCfg.showKpis
          ? `<div class="sec-head">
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
          : ''
      }

      <div class="sec-head">
        <h2 class="sec-title">Operación Principal (${coreCards.length} módulos)</h2>
        <span class="sec-note">También accesibles desde la barra superior o pulsando ⌘M</span>
      </div>
      <section class="launchpad-grid">
        ${coreCards.map(cardTpl).join('')}
      </section>

      ${
        rubroCards.length > 0
          ? `<div class="sec-head">
               <h2 class="sec-title">Módulos del Rubro Activos (${rubroCards.length})</h2>
               <span class="sec-note">Activados en Tienda Negocio360+ · Sin menús laterales ni candados</span>
             </div>
             <section class="launchpad-grid">
               ${rubroCards.map(cardTpl).join('')}
             </section>`
          : ''
      }
    </div>
  `;
}

function renderTienda() {
  const rubroWorkspaces = WORKSPACES.filter((w) => w.group === 'rubro');
  return `
    <div class="content-inner">
      <section class="pantalla-cabecera">
        <div>
          <h1 class="pantalla-titulo">Tienda Negocio360+ (Modular tipo Lego)</h1>
          <p class="pantalla-subtitulo">Activa solo los módulos que tu empresa necesita hoy. Aparecen inmediatamente en el Lanzador (⊞ Módulos) y en Inicio, sin llenar la barra superior de candados.</p>
        </div>
      </section>

      <section class="tienda-grid">
        ${rubroWorkspaces
          .map((w) => {
            const on = state.activeRubros.has(w.id);
            const allW = getRoutesForWs(w.id);
            const activeCnt = allW.filter((r) => !r.isAlias).length;
            const aliasCnt = allW.length - activeCnt;
            return `
              <article class="tienda-card ${on ? 'is-on' : ''}">
                <div>
                  <h3>${w.label} <span class="rtag ${on ? 'rtag--n1' : ''}">${activeCnt} pantallas${aliasCnt ? ` (+${aliasCnt} alias)` : ''}</span></h3>
                  <p>${w.desc}</p>
                </div>
                <button type="button" class="btn ${on ? 'btn-outline' : 'btn-primary'}" data-toggle-rubro="${w.id}">
                  ${on ? 'Activo · Ocultar' : 'Activar módulo'}
                </button>
              </article>`;
          })
          .join('')}
      </section>
    </div>
  `;
}

function renderModuleWorkspace(wsObj) {
  const allWsRoutes = getRoutesForWs(wsObj.id);
  const filteredBase = state.showAliases ? allWsRoutes : allWsRoutes.filter((r) => !r.isAlias);
  const tabs = getOrderedTabs(wsObj.id);
  const isPrimaryTab = state.activeTab === tabs[0];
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
  const demoTable = state.viewMode === 'cliente' && isPrimaryTab && !term ? FULLWIDTH_TABLES[wsObj.id] : null;

  return `
    <div class="content-inner">
      <div class="ws-toolbar">
        <div>
          <h1 class="pantalla-titulo" style="font-size:19px;">${wsObj.label} — ${state.activeTab === '__ALL__' ? 'Todas las pantallas' : state.activeTab}</h1>
          <p class="pantalla-subtitulo">
            <span>${wsObj.desc}</span>
            <span class="context-chip">${filteredBase.length} pantallas${aliasCount ? ` · +${aliasCount} alias preservados` : ''}</span>
          </p>
        </div>

        <div class="ws-filter-bar">
          <div class="mode-switch" role="group" aria-label="Modo de visualización">
            <button type="button" class="mode-btn ${state.viewMode === 'cliente' ? 'is-active' : ''}" data-view-mode="cliente">Vista Cliente</button>
            <button type="button" class="mode-btn ${state.viewMode === 'auditoria' ? 'is-active' : ''}" data-view-mode="auditoria">Modo Auditoría (277)</button>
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
        demoTable
          ? `<section class="erp-table-card">
               <div class="erp-table-bar">
                 <span class="erp-table-title">${demoTable.title}</span>
                 <div style="display:flex;gap:6px;">
                   <button type="button" class="btn btn-outline" data-open-route="${wsObj.cta.route}" style="padding:4px 9px;font-size:11.5px;">Exportar Excel</button>
                   <button type="button" class="btn btn-primary" data-open-route="${wsObj.cta.route}" style="padding:4px 9px;font-size:11.5px;">${wsObj.cta.label}</button>
                 </div>
               </div>
               <div class="erp-table-wrap">
                 <table class="erp-table">
                   <thead><tr>${demoTable.cols.map((c) => `<th>${c}</th>`).join('')}</tr></thead>
                   <tbody>
                     ${demoTable.rows
                       .map(
                         (row) => `
                         <tr>
                           ${row
                             .map((cell, idx) => {
                               if (Array.isArray(cell)) return `<td><span class="st-badge ${cell[1]}">${cell[0]}</span></td>`;
                               if (idx === row.length - 2 && (String(cell).includes('.') || String(cell).includes('Gs') || String(cell).includes('USD'))) {
                                 return `<td class="num">${cell}</td>`;
                               }
                               return `<td>${cell}</td>`;
                             })
                             .join('')}
                         </tr>`
                       )
                       .join('')}
                   </tbody>
                 </table>
               </div>
             </section>
             <div class="sec-head" style="margin-top:8px;">
               <h2 class="sec-title">Herramientas y pantallas de ${state.activeTab} (${visibleRoutes.length})</h2>
               <span class="sec-note">Haz clic en ★ para fijar cualquier pantalla a tu barra de Favoritos en Inicio</span>
             </div>`
          : ''
      }

      <section class="routes-grid">
        ${visibleRoutes
          .map((r) => {
            const pinned = state.favorites.includes(r.route);
            if (state.viewMode === 'cliente') {
              return `
                <article class="route-card ${r.level === 'N1' ? 'is-n1' : ''}">
                  <div class="route-card-top">
                    <a href="#${r.route}" data-open-route="${r.route}" style="flex:1;min-width:0;">
                      <div class="route-card-title">${r.label}</div>
                      <div class="route-card-desc">${humanSummary(r)}</div>
                    </a>
                    <button type="button" class="star-btn ${pinned ? 'is-pinned' : ''}" data-pin-route="${r.route}" title="${pinned ? 'Quitar de Favoritos' : 'Fijar en barra de Favoritos'}">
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
                  <button type="button" class="star-btn ${pinned ? 'is-pinned' : ''}" data-pin-route="${r.route}" title="${pinned ? 'Quitar de Favoritos' : 'Fijar en barra de Favoritos'}">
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
          })
          .join('') || `<p class="sec-note">Sin pantallas que coincidan con "${state.wsSearch}".</p>`}
      </section>
    </div>
  `;
}

/* --- Lanzador Visual de Módulos (App Switcher · Cmd+M) -------------------- */
function renderLauncher(q = '') {
  const term = q.trim().toLowerCase();
  const visibleWs = getVisibleWorkspaces();
  const coreWs = visibleWs.filter((w) => w.group === 'core' && (!term || w.label.toLowerCase().includes(term) || w.desc.toLowerCase().includes(term)));
  const rubroWs = visibleWs.filter((w) => w.group === 'rubro' && (!term || w.label.toLowerCase().includes(term) || w.desc.toLowerCase().includes(term)));
  const activeCount = getActiveRouteCount();

  document.getElementById('launcher-sub').textContent = `${visibleWs.filter((w) => w.group !== 'util').length} espacios activos · ${activeCount}/277 rutas · 0 menú lateral · 0 candados`;

  const favHtml =
    !term && state.favorites.length > 0
      ? `<div class="launcher-sec-title">Tus Favoritos Fijados (${state.favorites.length})</div>
         <div class="fav-strip" style="flex-wrap:wrap;margin-bottom:8px;">
           ${state.favorites
             .map((u) => ROUTE_BY_URI[u])
             .filter(Boolean)
             .map(
               (r) => `<button type="button" class="fav-chip" data-jump-route="${r.route}">${STAR_FILLED}<span>${r.label}</span></button>`
             )
             .join('')}
         </div>`
      : '';

  const tileTpl = (w) => {
    const cnt = w.id === 'inicio' ? '' : `${getRoutesForWs(w.id).filter((r) => !r.isAlias).length}`;
    const isRubro = w.group === 'rubro';
    return `
      <button type="button" class="launcher-tile ${state.activeWs === w.id ? 'is-active' : ''}" data-launcher-go="${w.id}">
        <span class="ws-icon-box ${isRubro ? 'ws-icon-box--rubro' : ''}">${svgIcon(w.id)}</span>
        <div style="min-width:0;">
          <div class="launcher-tile-name">${w.label} ${cnt ? `<span class="rtag">${cnt}</span>` : ''}</div>
          <div class="launcher-tile-desc">${w.desc}</div>
        </div>
      </button>`;
  };

  document.getElementById('launcher-body').innerHTML = `
    ${favHtml}
    <div class="launcher-sec-title">Operación Core (${coreWs.length})</div>
    <div class="launcher-grid">${coreWs.map(tileTpl).join('') || '<p class="sec-note">Sin coincidencias en Core.</p>'}</div>
    ${
      rubroWs.length > 0
        ? `<div class="launcher-sec-title">Módulos del Rubro Activos (${rubroWs.length})</div>
           <div class="launcher-grid">${rubroWs.map(tileTpl).join('')}</div>`
        : !term
        ? `<div class="launcher-sec-title">Módulos del Rubro</div>
           <p class="sec-note">Actualmente estás en modo PyME limpia (0 rubros extra). Activa Gastronomía, Producción, Servicios, CRM, Créditos, RRHH o Turismo desde <strong>Tienda Negocio360+</strong>.</p>`
        : ''
    }
  `;
}

function renderAll() {
  const shell = document.getElementById('app-shell');
  shell.classList.toggle('is-mobile-preview', state.mobile);

  const visibleIds = new Set(getVisibleWorkspaces().map((w) => w.id));
  if (!visibleIds.has(state.activeWs)) {
    state.activeWs = 'inicio';
    state.activeTab = null;
  }

  renderHeader();
  renderSubbar();

  const activeCount = getActiveRouteCount();
  const visibleModules = getVisibleWorkspaces().filter((w) => w.group === 'core' || w.group === 'rubro').length;
  document.getElementById('sim-metric').textContent = `${visibleModules} espacios · ${activeCount}/277 rutas · 0 sidebar`;

  const wsObj = WORKSPACES.find((w) => w.id === state.activeWs);
  const main = document.getElementById('n360-content');
  if (state.activeWs === 'inicio') main.innerHTML = renderInicio();
  else if (state.activeWs === 'tienda') main.innerHTML = renderTienda();
  else main.innerHTML = renderModuleWorkspace(wsObj);

  document.querySelectorAll('.mobile-tab[data-ws]').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.ws === state.activeWs);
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
  const chk = document.getElementById('toggle-aliases');
  if (chk) {
    chk.addEventListener('change', (e) => {
      state.showAliases = e.target.checked;
      renderAll();
    });
  }
}

function renderCmdResults(q = '') {
  const term = q.trim().toLowerCase();
  const includeAll = document.getElementById('cmd-all-277').checked;
  const visIds = new Set(getVisibleWorkspaces().map((w) => w.id));
  const pool = includeAll ? ALL_ROUTES : ALL_ROUTES.filter((r) => visIds.has(r.ws));
  const hits = pool.filter(
    (r) => !term || r.label.toLowerCase().includes(term) || r.route.toLowerCase().includes(term) || r.submod.toLowerCase().includes(term) || r.tab.toLowerCase().includes(term)
  );
  document.getElementById('cmd-count').textContent = `${hits.length} de ${pool.length} rutas`;
  document.getElementById('cmd-results').innerHTML = hits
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
  const dlg = document.getElementById('launcher-dialog');
  const inp = document.getElementById('launcher-filter');
  inp.value = '';
  renderLauncher('');
  dlg.showModal();
  setTimeout(() => inp.focus(), 20);
}

function openCmd() {
  const dlg = document.getElementById('cmd-dialog');
  const inp = document.getElementById('cmd-input');
  inp.value = '';
  renderCmdResults('');
  dlg.showModal();
  setTimeout(() => inp.focus(), 20);
}

function applyPreset(preset) {
  state.preset = preset;
  if (preset === 'pyme') state.activeRubros = new Set();
  else if (preset === 'gastro') state.activeRubros = new Set(['gastronomia']);
  else if (preset === 'mediana') state.activeRubros = new Set(RUBRO_IDS);
  document.querySelectorAll('[data-preset]').forEach((b) => b.classList.toggle('is-active', b.dataset.preset === preset));
  renderAll();
}

document.addEventListener('click', (e) => {
  const presetBtn = e.target.closest('[data-preset]');
  if (presetBtn) { applyPreset(presetBtn.dataset.preset); return; }

  const roleBtn = e.target.closest('[data-role]');
  if (roleBtn) {
    state.role = roleBtn.dataset.role;
    if (state.role === 'rrhh') state.activeRubros.add('rrhh');
    document.querySelectorAll('[data-role]').forEach((b) => b.classList.toggle('is-active', b === roleBtn));
    renderAll();
    return;
  }

  const vpBtn = e.target.closest('[data-viewport]');
  if (vpBtn) {
    state.mobile = vpBtn.dataset.viewport === 'mobile';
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

  if (e.target.closest('[data-open-launcher]')) { openLauncher(); return; }

  const launchGo = e.target.closest('[data-launcher-go]');
  if (launchGo) {
    document.getElementById('launcher-dialog').close();
    state.activeWs = launchGo.dataset.launcherGo;
    state.activeTab = null;
    state.wsSearch = '';
    renderAll();
    return;
  }

  const wsBtn = e.target.closest('[data-ws]');
  if (wsBtn) {
    state.activeWs = wsBtn.dataset.ws;
    state.activeTab = null;
    state.wsSearch = '';
    renderAll();
    return;
  }

  const tabBtn = e.target.closest('[data-tab]');
  if (tabBtn) {
    state.activeTab = tabBtn.dataset.tab;
    renderAll();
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
      showToast(`Fijado en la barra de Favoritos (Inicio): ${u}`);
    }
    renderAll();
    return;
  }

  const toggleRubro = e.target.closest('[data-toggle-rubro]');
  if (toggleRubro) {
    const id = toggleRubro.dataset.toggleRubro;
    if (state.activeRubros.has(id)) state.activeRubros.delete(id);
    else state.activeRubros.add(id);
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
      if (RUBRO_IDS.includes(r.ws)) state.activeRubros.add(r.ws);
      state.activeWs = r.ws;
      state.activeTab = r.tab;
      state.wsSearch = '';
      renderAll();
      showToast(`Abierto ${r.ws} › ${r.tab} (${r.route})`);
    }
    return;
  }

  const routeBtn = e.target.closest('[data-open-route]');
  if (routeBtn) {
    e.preventDefault();
    const u = routeBtn.dataset.openRoute;
    if (u === '#activar-todos') { applyPreset('mediana'); return; }
    showToast(`Ruta real preservada -> ${u} (lista en routes/web.php)`);
  }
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
});

renderAll();
