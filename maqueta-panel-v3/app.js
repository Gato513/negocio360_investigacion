/* ==========================================================================
   Negocio360 — Maqueta UX V3 (100 % de las 277 rutas reales navegables)
   Sidebar Lateral Colapsable + Favoritos + 16 Workspaces + Tienda+ en vivo
   ========================================================================== */

const WORKSPACES = [
  // Core Operativo
  { id: 'inicio', label: 'Inicio', group: 'core', cta: { label: 'Análisis Inteligente', route: '/analisis-inteligente' }, desc: 'Centro de rol: pendientes accionables, KPIs clave y accesos directos del puesto.' },
  { id: 'ventas', label: 'Ventas', group: 'core', cta: { label: '+ Registrar Venta', route: '/ventas/crear' }, desc: 'Ciclo comercial completo: facturación legal (timbrado/IVA), POS, presupuestos, pedidos, remisiones y reportes.' },
  { id: 'catalogo', label: 'Catálogo', group: 'core', cta: { label: '+ Nuevo Producto', route: '/productos' }, desc: 'Maestros operativos diarios sacados fuera de Configuración: Productos, Contactos, Precios y Promociones.' },
  { id: 'compras', label: 'Compras', group: 'core', cta: { label: '+ Registrar Compra', route: '/compras/crear' }, desc: 'Abastecimiento, órdenes, importaciones y Centro de los 13 Reportes de Compras y Gastos.' },
  { id: 'stock', label: 'Stock', group: 'core', cta: { label: '+ Transferencia Stock', route: '/stock/transferencias' }, desc: 'Existencias por almacén, costo promedio ponderado (CPP), movimientos, logística y Centro de Reportes.' },
  { id: 'finanzas', label: 'Finanzas', group: 'core', cta: { label: '+ Registrar Cobro', route: '/cobros/crear' }, desc: 'Tablero ejecutivo, flujo multimoneda, Cuentas a Cobrar, Cuentas a Pagar, bancos, cajas y cheques.' },
  { id: 'contabilidad', label: 'Contabilidad', group: 'core', cta: { label: 'Libro de Ventas', route: '/contabilidad/libro-ventas' }, desc: 'Cumplimiento fiscal SET/DNIT (IVA, Libro Compras unificado, Hechauka), asientos automáticos y balances.' },

  // Módulos del Rubro / Mediana Empresa (activables en Tienda Negocio360+ sin candados)
  { id: 'gastronomia', label: 'Gastronomía', group: 'rubro', cta: { label: 'Servidor de Comandas', route: '/ventas/servidor-comandas' }, desc: 'Pack unificado de restaurantes y bares: Carta QR, mesas, comandas, menús y pantalla de pedidos listos.' },
  { id: 'produccion', label: 'Producción y Taller', group: 'rubro', cta: { label: '+ Orden de Producción', route: '/produccion/ordenes/crear' }, desc: 'Manufactura, consola de taller, consumo de insumos, líneas y centros de producción.' },
  { id: 'servicios', label: 'Servicios Técnicos', group: 'rubro', cta: { label: '+ Orden de Servicio', route: '/ordenes-servicio' }, desc: 'Órdenes de reparación, calendario técnico, guías, recursos y asistencia en campo.' },
  { id: 'proyectos_crm', label: 'Proyectos y CRM', group: 'rubro', cta: { label: 'Panel Atención Clientes', route: '/atencion-clientes' }, desc: 'Proyectos, pipelines Kanban, formularios dinámicos, campañas, anuncios y mensajería WhatsApp.' },
  { id: 'comercial_avz', label: 'Suscripciones y E-Com', group: 'rubro', cta: { label: 'Suscripciones', route: '/suscripciones' }, desc: 'Planes recurrentes, alquileres, órdenes E-Commerce, importación EDI, ProNET y plantillas RFID.' },
  { id: 'creditos', label: 'Créditos y Préstamos', group: 'rubro', cta: { label: '+ Solicitud Crédito', route: '/finanzas/solicitudes-credito' }, desc: 'Gestión crediticia, préstamos emitidos/recibidos, reglas de interés, gastos y garantías.' },
  { id: 'rrhh', label: 'RRHH y Nómina', group: 'rubro', cta: { label: 'Empleados', route: '/rrhh/empleados' }, desc: 'Legajos, selección, asistencia, reloj marcador, salarios, desvinculaciones y 4 libros oficiales MTESS.' },
  { id: 'turismo', label: 'Régimen Turismo', group: 'rubro', cta: { label: 'Inventario Turismo', route: '/stock/turismo-inventario' }, desc: 'Control fiscal diferenciado de inventario y movimientos bajo Régimen de Turismo.' },

  // Administración (pie fijo)
  { id: 'tienda', label: 'Tienda Negocio360+', group: 'foot', cta: { label: 'Activar Todos (277)', route: '#activar-todos' }, desc: 'Enfoque Lego real: enciende o apaga módulos del rubro sin llenar el menú diario de candados.' },
  { id: 'configuracion', label: 'Configuración', group: 'foot', cta: { label: 'Tipos de Usuario', route: '/tipos-usuario' }, desc: 'Panel Admin N3 ordenado en 3 pestañas: Empresa y Permisos, Fiscal/Maestros y Sistema/IT.' },
];

const RUBRO_IDS = WORKSPACES.filter((w) => w.group === 'rubro').map((w) => w.id);

const ROLE_PRESETS = {
  dueno: {
    name: 'Administrador Demo',
    initials: 'AD',
    greeting: 'Buenas tardes, Administrador',
    title: 'Dueño / Administrador',
    allowed: new Set(['inicio', 'ventas', 'catalogo', 'compras', 'stock', 'finanzas', 'contabilidad', ...RUBRO_IDS, 'tienda', 'configuracion']),
    showPos: true,
    showKpis: true,
  },
  cajero: {
    name: 'Camila Benítez',
    initials: 'CB',
    greeting: 'Buenas tardes, Camila',
    title: 'Cajero / Mostrador',
    allowed: new Set(['inicio', 'ventas', 'finanzas', 'gastronomia']),
    showPos: true,
    showKpis: false,
  },
  vendedor: {
    name: 'Lucas Giménez',
    initials: 'LG',
    greeting: 'Buenas tardes, Lucas',
    title: 'Vendedor / Preventa',
    allowed: new Set(['inicio', 'ventas', 'catalogo', 'comercial_avz', 'proyectos_crm']),
    showPos: false,
    showKpis: false,
  },
  deposito: {
    name: 'Diego Acosta',
    initials: 'DA',
    greeting: 'Buenas tardes, Diego',
    title: 'Depósito / Logística',
    allowed: new Set(['inicio', 'stock', 'catalogo', 'compras', 'produccion', 'turismo']),
    showPos: false,
    showKpis: false,
  },
  contador: {
    name: 'Lic. Sofía Vera',
    initials: 'SV',
    greeting: 'Buenas tardes, Sofía',
    title: 'Contador / Estudio Contable',
    allowed: new Set(['inicio', 'contabilidad', 'finanzas', 'compras', 'ventas', 'rrhh', 'turismo']),
    showPos: false,
    showKpis: true,
  },
  rrhh: {
    name: 'Marcos Duarte',
    initials: 'MD',
    greeting: 'Buenas tardes, Marcos',
    title: 'Encargado de RRHH',
    allowed: new Set(['inicio', 'rrhh']),
    showPos: false,
    showKpis: false,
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
  tienda: '<path d="M2.97 1.35A1 1 0 0 1 3.73 1h8.54a1 1 0 0 1 .76.35l2.609 3.044A1.5 1.5 0 0 1 16 5.37v.255a2.375 2.375 0 0 1-4.25 1.458A2.37 2.37 0 0 1 9.875 8 2.37 2.37 0 0 1 8 7.083 2.37 2.37 0 0 1 6.125 8a2.37 2.37 0 0 1-1.875-.917A2.375 2.375 0 0 1 0 5.625V5.37a1.5 1.5 0 0 1 .361-.976l2.61-3.045ZM1.5 10.225V14a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-3.775a3.37 3.37 0 0 1-1.5.35 3.37 3.37 0 0 1-2-.655 3.37 3.37 0 0 1-2 .655 3.37 3.37 0 0 1-2-.655 3.37 3.37 0 0 1-2 .655 3.37 3.37 0 0 1-1.5-.35Z"/>',
  configuracion: '<path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492ZM5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0Z"/><path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52l-.094-.319Z"/>',
  default: '<path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5v-3Zm8 0A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5v-3Zm-8 8A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5v-3Zm8 0A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5v-3Z"/>',
};

const svgIcon = (id) => `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${ICON_MAP[id] || ICON_MAP.default}</svg>`;
const STAR_FILLED = '<svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor"><path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/></svg>';
const STAR_EMPTY = '<svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor"><path d="M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.523 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.565.565 0 0 0-.163-.505L1.71 6.745l4.052-.576a.525.525 0 0 0 .393-.288L8 2.223l1.847 3.658a.525.525 0 0 0 .393.288l4.052.575-2.906 2.77a.565.565 0 0 0-.163.506l.694 3.957-3.686-1.894a.503.503 0 0 0-.461 0z"/></svg>';

const ALL_ROUTES = window.N360_ROUTES || [];
const ROUTE_BY_URI = Object.fromEntries(ALL_ROUTES.map((r) => [r.route, r]));

const state = {
  preset: 'pyme',          // 'pyme' | 'gastro' | 'mediana'
  role: 'dueno',
  activeRubros: new Set(), // subset of RUBRO_IDS
  activeWs: 'inicio',
  activeTab: null,
  wsSearch: '',
  showAliases: false,
  collapsed: false,
  mobile: false,
  companyBranch: 'Negocio360 Retail · Casa Matriz',
  favorites: ['/ventas/crear', '/stock/inventario', '/finanzas/estados-financieros'],
};

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('is-visible'), 2500);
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

function renderSidebar() {
  const roleCfg = ROLE_PRESETS[state.role];
  const visibleWs = getVisibleWorkspaces();

  // POS button visibility
  document.getElementById('sb-pos-btn').style.display = roleCfg.showPos ? '' : 'none';

  const scroll = document.getElementById('sb-scroll');
  let html = '';

  // 1. Favoritos fijados por el usuario
  if (state.favorites.length > 0) {
    html += `<div class="sb-section-label">Favoritos (${state.favorites.length})</div>`;
    state.favorites.forEach((uri) => {
      const r = ROUTE_BY_URI[uri];
      if (!r) return;
      html += `
        <button type="button" class="sb-link sb-link--fav" data-open-route="${r.route}" title="${r.label} (${r.route})">
          <span class="sb-link-icon">${STAR_FILLED}</span>
          <span class="sb-link-text">${r.label}</span>
        </button>`;
    });
  }

  // 2. Operación Principal (Core)
  const coreWs = visibleWs.filter((w) => w.group === 'core');
  html += `<div class="sb-section-label">Operación</div>`;
  coreWs.forEach((w) => {
    const cnt = getRoutesForWs(w.id).filter((r) => !r.isAlias).length;
    html += `
      <button type="button" class="sb-link ${state.activeWs === w.id ? 'is-active' : ''}" data-ws="${w.id}" title="${w.label}">
        <span class="sb-link-icon">${svgIcon(w.id)}</span>
        <span class="sb-link-text">${w.label}</span>
        ${w.id !== 'inicio' ? `<span class="sb-count">${cnt}</span>` : ''}
      </button>`;
  });

  // 3. Módulos del Rubro (solo los activos — con su nombre propio y 0 candados!)
  const rubroWs = visibleWs.filter((w) => w.group === 'rubro');
  if (rubroWs.length > 0) {
    html += `<div class="sb-section-label">Módulos del rubro (${rubroWs.length})</div>`;
    rubroWs.forEach((w) => {
      const cnt = getRoutesForWs(w.id).filter((r) => !r.isAlias).length;
      html += `
        <button type="button" class="sb-link ${state.activeWs === w.id ? 'is-active' : ''}" data-ws="${w.id}" title="${w.label}">
          <span class="sb-link-icon">${svgIcon(w.id)}</span>
          <span class="sb-link-text">${w.label}</span>
          <span class="sb-count">${cnt}</span>
        </button>`;
    });
  }
  scroll.innerHTML = html;

  // 4. Pie fijo: Tienda+ y Configuración
  const foot = document.getElementById('sb-foot');
  const footWs = visibleWs.filter((w) => w.group === 'foot');
  foot.innerHTML = footWs
    .map((w) => {
      const badge =
        w.id === 'tienda'
          ? `${state.activeRubros.size}/${RUBRO_IDS.length}`
          : getRoutesForWs('configuracion').filter((r) => !r.isAlias).length;
      return `
        <button type="button" class="sb-link ${state.activeWs === w.id ? 'is-active' : ''}" data-ws="${w.id}" title="${w.label}">
          <span class="sb-link-icon">${svgIcon(w.id)}</span>
          <span class="sb-link-text">${w.label}</span>
          <span class="sb-count">${badge}</span>
        </button>`;
    })
    .join('');
}

function renderInicio() {
  const roleCfg = ROLE_PRESETS[state.role];
  const visibleWs = getVisibleWorkspaces().filter((w) => w.id !== 'inicio' && w.id !== 'tienda' && w.id !== 'configuracion');

  // Los 7 pendientes reales de Negocio360 (filtrados si el pack Servicios no está activo)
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

  return `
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
      <h2 class="sec-title">Espacios de trabajo activos (${visibleWs.length} módulos)</h2>
      <span class="sec-note">Haz clic en cualquier espacio para abrir sus pestañas internas sin megamenús</span>
    </div>
    <section class="routes-grid">
      ${visibleWs
        .map((w) => {
          const total = getRoutesForWs(w.id).filter((r) => !r.isAlias).length;
          return `
            <div class="route-card ${w.group === 'core' ? 'is-n1' : ''}" style="cursor:pointer;" data-ws="${w.id}">
              <div class="route-card-top">
                <div>
                  <div class="route-card-title">${w.label}</div>
                  <div class="pendiente-sub" style="margin-top:4px;">${w.desc}</div>
                </div>
                <span class="rtag ${w.group === 'core' ? 'rtag--n1' : ''}">${total} pant.</span>
              </div>
              <div class="route-tags">
                <span class="rtag">${w.group === 'core' ? 'Core Operativo' : 'Pack Rubro Activo'}</span>
                <span class="rtag">CTA: ${w.cta.label}</span>
              </div>
            </div>`;
        })
        .join('')}
    </section>
  `;
}

function tabPriority(tabName) {
  const t = tabName.toLowerCase();
  if (t.startsWith('operaci') || t.includes('facturaci') || t.includes('tesorer') || t.includes('productos') || t.includes('inventario') || t.includes('iva y hechauka') || t.includes('salón') || t.includes('órdenes') || t.includes('personal') || t.includes('proyectos') || t.includes('suscripciones') || t.includes('préstamos') || t.includes('empresa y permisos')) return 1;
  if (t.includes('pos') || t.includes('pedidos') || t.includes('movimientos') || t.includes('contactos') || t.includes('cobros') || t.includes('asientos') || t.includes('asistencia') || t.includes('crm')) return 2;
  if (t.includes('comisiones') || t.includes('reportes') || t.includes('estados') || t.includes('libros') || t.includes('logística')) return 4;
  if (t.includes('configuraci') || t.includes('ajustes') || t.includes('sistema') || t.includes('alias')) return 5;
  return 3;
}

function renderTienda() {
  const rubroWorkspaces = WORKSPACES.filter((w) => w.group === 'rubro');
  return `
    <section class="pantalla-cabecera">
      <div>
        <h1 class="pantalla-titulo">Tienda Negocio360+ (Modular tipo Lego)</h1>
        <p class="pantalla-subtitulo">Activa solo los módulos que tu empresa necesita hoy. Lo inactivo queda oculto sin candados en el menú lateral.</p>
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="btn btn-outline" data-preset="pyme">Dejar solo Core PyME</button>
        <button type="button" class="btn btn-primary" data-preset="mediana">Activar Todos (277 rutas)</button>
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
  `;
}

function renderModuleWorkspace(wsObj) {
  const allWsRoutes = getRoutesForWs(wsObj.id);
  const filteredBase = state.showAliases ? allWsRoutes : allWsRoutes.filter((r) => !r.isAlias);
  const tabs = [...new Set(filteredBase.map((r) => r.tab))].sort((a, b) => tabPriority(a) - tabPriority(b) || a.localeCompare(b, 'es'));
  if (!state.activeTab || (state.activeTab !== '__ALL__' && !tabs.includes(state.activeTab))) {
    state.activeTab = tabs[0] || '__ALL__';
  }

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

  return `
    <section class="pantalla-cabecera">
      <div>
        <h1 class="pantalla-titulo">${wsObj.label}</h1>
        <p class="pantalla-subtitulo">
          <span>${wsObj.desc}</span>
          <span class="context-chip">${filteredBase.length} pantallas${aliasCount ? ` · +${aliasCount} alias preservados` : ''}</span>
        </p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-outline" data-collapse-sb>Colapsar menú (ancho tablas)</button>
        <button type="button" class="btn btn-primary" data-open-route="${wsObj.cta.route}">${wsObj.cta.label}</button>
      </div>
    </section>

    <div class="ws-tabs-bar">
      <div class="ws-tabs" role="tablist">
        <button type="button" class="ws-tab ${state.activeTab === '__ALL__' ? 'is-active' : ''}" data-tab="__ALL__">
          Todas <span class="ws-tab-badge">${filteredBase.length}</span>
        </button>
        ${tabs
          .map((t) => {
            const c = filteredBase.filter((r) => r.tab === t).length;
            return `<button type="button" class="ws-tab ${state.activeTab === t ? 'is-active' : ''}" data-tab="${t}">
              ${t} <span class="ws-tab-badge">${c}</span>
            </button>`;
          })
          .join('')}
      </div>
      <div class="ws-filter-bar">
        <input type="search" class="ws-filter-input" id="ws-filter-input" value="${state.wsSearch}" placeholder="Filtrar dentro de ${wsObj.label}..." />
        ${
          aliasCount
            ? `<label class="ws-toggle-label">
                 <input type="checkbox" id="toggle-aliases" ${state.showAliases ? 'checked' : ''} />
                 Ver ${aliasCount} alias URL
               </label>`
            : ''
        }
      </div>
    </div>

    <section class="routes-grid">
      ${visibleRoutes
        .map((r) => {
          const pinned = state.favorites.includes(r.route);
          return `
            <article class="route-card ${r.level === 'N1' ? 'is-n1' : ''} ${r.isAlias ? 'is-alias' : ''}">
              <div class="route-card-top">
                <a href="#${r.route}" data-open-route="${r.route}" style="flex:1;min-width:0;">
                  <div class="route-card-title">${r.label}</div>
                  <div class="route-card-url">${r.route}</div>
                </a>
                <button type="button" class="star-btn ${pinned ? 'is-pinned' : ''}" data-pin-route="${r.route}" title="${pinned ? 'Quitar de Favoritos' : 'Fijar en Favoritos del menú lateral'}">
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
  `;
}

function renderAll() {
  const shell = document.getElementById('app-shell');
  shell.classList.toggle('is-collapsed', state.collapsed);
  shell.classList.toggle('is-mobile-preview', state.mobile);

  // Ensure active workspace is still visible under current role/packs
  const visibleIds = new Set(getVisibleWorkspaces().map((w) => w.id));
  if (!visibleIds.has(state.activeWs)) {
    state.activeWs = 'inicio';
    state.activeTab = null;
  }

  renderSidebar();

  const roleCfg = ROLE_PRESETS[state.role];
  const wsObj = WORKSPACES.find((w) => w.id === state.activeWs);
  document.getElementById('tb-avatar').textContent = roleCfg.initials;
  document.getElementById('tb-user-name').textContent = roleCfg.name;
  document.getElementById('tb-breadcrumb').innerHTML =
    wsObj.id === 'inicio'
      ? `<span>Inicio</span><span class="tb-crumb-muted">/ Panel Principal</span>`
      : `<button type="button" style="border:0;background:transparent;padding:0;color:var(--n360-apagado);font-weight:500;" data-ws="inicio">Inicio</button><span class="tb-crumb-muted">/</span><span>${wsObj.label}</span>`;

  const activeCount = getActiveRouteCount();
  const visibleModules = getVisibleWorkspaces().filter((w) => w.group === 'core' || w.group === 'rubro').length;
  document.getElementById('sim-metric').textContent = `${visibleModules} espacios · ${activeCount}/277 rutas · 0 candados`;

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

  if (e.target.closest('[data-collapse-sb]')) {
    state.collapsed = !state.collapsed;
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
      showToast(`Fijado en Favoritos del sidebar: ${u}`);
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

  if (e.target.closest('[data-open-cmd]')) {
    const dlg = document.getElementById('cmd-dialog');
    dlg.showModal();
    const inp = document.getElementById('cmd-input');
    inp.value = '';
    renderCmdResults('');
    setTimeout(() => inp.focus(), 20);
    return;
  }

  const jumpBtn = e.target.closest('[data-jump-route]');
  if (jumpBtn) {
    const u = jumpBtn.dataset.jumpRoute;
    const r = ROUTE_BY_URI[u];
    document.getElementById('cmd-dialog').close();
    if (r) {
      if (RUBRO_IDS.includes(r.ws)) state.activeRubros.add(r.ws);
      state.activeWs = r.ws;
      state.activeTab = r.tab;
      state.wsSearch = '';
      renderAll();
      showToast(`Abierto espacio ${r.ws} › ${r.tab} (${r.route})`);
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

document.getElementById('sb-context-select').addEventListener('change', (e) => {
  state.companyBranch = e.target.value;
  renderAll();
  showToast(`Contexto activo: ${state.companyBranch}`);
});

document.getElementById('cmd-input').addEventListener('input', (e) => renderCmdResults(e.target.value));
document.getElementById('cmd-all-277').addEventListener('change', () => renderCmdResults(document.getElementById('cmd-input').value));
document.getElementById('cmd-close').addEventListener('click', () => document.getElementById('cmd-dialog').close());

document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    const dlg = document.getElementById('cmd-dialog');
    if (dlg.open) dlg.close();
    else {
      dlg.showModal();
      const inp = document.getElementById('cmd-input');
      inp.value = '';
      renderCmdResults('');
      setTimeout(() => inp.focus(), 20);
    }
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
    e.preventDefault();
    state.collapsed = !state.collapsed;
    renderAll();
  }
});

renderAll();
