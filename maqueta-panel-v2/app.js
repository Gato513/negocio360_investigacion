/* ==========================================================================
   Negocio360 — Lógica Interactiva de la Maqueta UX v2
   Simula los 5 roles RBAC, Packs Verticales sin candados, menú N1/N2 y Cmd+K
   ========================================================================== */

const PILARES = [
  {
    id: 'ventas',
    label: 'Ventas',
    roles: ['dueno', 'vendedor'],
    n1: [
      { label: 'Registrar Venta', route: '/ventas/crear' },
      { label: 'Reportes de Ventas', route: '/ventas' },
      { label: 'Devoluciones de Ventas (NC)', route: '/notas-credito-ventas' },
      { label: 'Crear Presupuesto', route: '/presupuestos/crear' },
      { label: 'Listar Presupuestos', route: '/presupuestos' },
      { label: 'Registrar Pedido', route: '/pedidos/crear' },
      { label: 'Listar Pedidos Pre-Venta', route: '/pedidos' },
    ],
    n2Title: 'Más operaciones de Ventas (N2)',
    n2: [
      { label: 'Facturación en Lote', route: '/ventas/facturacion-lote' },
      { label: 'Reportes de Recaudación', route: '/ventas/reporte-recaudacion' },
      { label: 'Notas de Débito', route: '/notas-debito-ventas' },
      { label: 'Registrar / Listar Remisiones', route: '/notas-remision' },
      { label: 'Órdenes de Distribución', route: '/ordenes-distribucion' },
      { label: 'Autorizaciones de Pago', route: '/autorizaciones-pago' },
    ],
  },
  {
    id: 'catalogo',
    label: 'Catálogo',
    roles: ['dueno', 'vendedor', 'deposito'],
    n1: [
      { label: 'Productos', route: '/productos' },
      { label: 'Contactos (Clientes y Prov.)', route: '/contactos' },
      { label: 'Categorías de Productos', route: '/categorias-productos' },
      { label: 'Perfiles de Precios', route: '/perfiles-precios' },
    ],
    n2Title: 'Sub-catálogos dentro de Productos (N2)',
    n2: [
      { label: 'Marcas y Modelos', route: '/marcas' },
      { label: 'Unidades Alternativas', route: '/unidades-medida-alt' },
      { label: 'Promociones', route: '/promociones' },
      { label: 'Grupos de Contactos', route: '/grupos-contactos' },
    ],
  },
  {
    id: 'compras',
    label: 'Compras',
    roles: ['dueno', 'contador'],
    n1: [
      { label: 'Registrar Compra', route: '/compras/crear' },
      { label: 'Órdenes de Compra', route: '/ordenes-compra' },
      { label: 'Centro de Reportes de Compras', route: '/compras' },
    ],
    n2Title: 'Reportes agrupados en Centro (11 rutas N2)',
    n2: [
      { label: 'Compras por Productos', route: '/compras/por-productos' },
      { label: 'Compras por Proveedores', route: '/compras/por-proveedores' },
      { label: 'Compras por Cuentas de Gastos', route: '/compras/por-gastos' },
      { label: 'Compras por Centros de Costos', route: '/compras/por-centros-costos' },
      { label: 'Reportes de Egresos', route: '/compras/egresos' },
    ],
  },
  {
    id: 'stock',
    label: 'Stock',
    roles: ['dueno', 'deposito'],
    n1: [
      { label: 'Inventario', route: '/stock/inventario' },
      { label: 'Movimientos de Stock', route: '/stock/movimientos' },
      { label: 'Transferencias de Stock', route: '/stock/transferencias' },
      { label: 'Ajustes de Inventario', route: '/stock/ajustes' },
      { label: 'Recepciones Pendientes', route: '/stock/recepciones-pendientes' },
      { label: 'Próximos al Stock Mínimo', route: '/stock/proximos-minimo' },
    ],
    n2Title: 'Centro de Reportes y Despacho (10 rutas N2)',
    n2: [
      { label: 'Pivot de Stock', route: '/stock/pivote' },
      { label: 'Resumen de Movimientos', route: '/stock/resumen-movimientos' },
      { label: 'Productos sin Movimiento', route: '/stock/sin-movimiento' },
      { label: 'Registro de Pérdidas', route: '/stock/perdidas' },
      { label: 'Consola Despacho Ventas', route: '/stock/despacho-ventas' },
    ],
  },
  {
    id: 'finanzas',
    label: 'Finanzas',
    roles: ['dueno', 'contador', 'cajero'],
    n1: [
      { label: 'Estados Financieros', route: '/finanzas/estados-financieros' },
      { label: 'Flujo Dinero Mes a Mes', route: '/finanzas/flujo-mensual' },
      { label: 'Cuentas a Cobrar', route: '/finanzas/cuentas-cobrar' },
      { label: 'Registrar Cobro', route: '/cobros/crear' },
      { label: 'Cuentas a Pagar', route: '/finanzas/cuentas-pagar' },
      { label: 'Registrar Pago', route: '/pagos/crear' },
      { label: 'Cuentas de Fondos y Transferencias', route: '/finanzas/cuentas-fondos' },
    ],
    n2Title: 'Más operaciones financieras (N2)',
    n2: [
      { label: 'Reportes de Cobros / Pagos', route: '/cobros' },
      { label: 'Anticipos a Proveedores', route: '/anticipos-proveedores' },
      { label: 'Notas de Retención (Ventas/Compras)', route: '/notas-retencion-clientes' },
      { label: 'Cheques Emitidos y Recibidos', route: '/finanzas/cheques-emitidos' },
      { label: 'Resultados Mes a Mes y Ratios', route: '/finanzas/ratios' },
      { label: 'Liquidaciones Procesadoras', route: '/liquidaciones-procesadoras' },
    ],
  },
  {
    id: 'contabilidad',
    label: 'Contabilidad',
    roles: ['dueno', 'contador'],
    n1: [
      { label: 'Libro de Ventas (IVA)', route: '/contabilidad/libro-ventas' },
      { label: 'Libro de Compras (Unificado)', route: '/contabilidad/libro-compras' },
      { label: 'Cálculo Mensual de IVA', route: '/contabilidad/liquidacion-iva' },
      { label: 'Hechauka (Ventas / Compras / Ret.)', route: '/contabilidad/hechauka-ventas' },
      { label: 'Asientos Contables', route: '/contabilidad/asientos' },
      { label: 'Balance General y Mayor', route: '/contabilidad/balance-general' },
      { label: 'Plan de Cuentas y Períodos', route: '/contabilidad/plan-cuentas' },
    ],
    n2Title: 'Informes Fiscales y Herramientas',
    n2: [
      { label: 'Balance / Resultados Fiscales', route: '/contabilidad/balance-fiscal' },
      { label: 'Cuadro de Activos y Revalúo', route: '/contabilidad/cuadro-revaluo' },
      { label: 'Asociaciones Pendientes', route: '/contabilidad/asociaciones-pendientes' },
      { label: 'Cola de Sincronización Contable', route: '/contabilidad/cola-sincronizacion' },
    ],
  },
];

const PACKS = {
  gastronomia: {
    label: 'Gastronomía',
    count: 8,
    items: [
      { label: 'Carta QR', route: '/carta-qr' },
      { label: 'Servidor de Comandas', route: '/ventas/servidor-comandas' },
      { label: 'Pasos de Servicio en Mesa', route: '/pasos-servicio' },
      { label: 'Consola Despacho Comandas', route: '/stock/despacho-comandas' },
      { label: 'Anuncio Órdenes Listas', route: '/pantalla-ordenes-listas' },
      { label: 'Menús Programados', route: '/menus-programados' },
    ],
    appCard: { name: 'Comandas y Carta QR', desc: 'Mesas, cocina y menú digital', route: '/carta-qr', tag: 'Pack Gastronomía' },
  },
  taller: {
    label: 'Taller / Producción',
    count: 8,
    items: [
      { label: 'Consola de Taller', route: '/produccion/consola' },
      { label: 'Registrar Orden de Producción', route: '/produccion/ordenes/crear' },
      { label: 'Listar Órdenes de Producción', route: '/produccion/ordenes' },
      { label: 'Consola Pedidos Producción', route: '/produccion/consola-pedidos' },
      { label: 'Centros y Líneas de Producción', route: '/produccion/centros' },
    ],
    appCard: { name: 'Consola de Taller', desc: 'Órdenes e insumos de producción', route: '/produccion/consola', tag: 'Pack Taller' },
  },
  servicios: {
    label: 'Servicios Técnicos',
    count: 10,
    items: [
      { label: 'Órdenes de Servicio', route: '/ordenes-servicio' },
      { label: 'Calendario de Servicios', route: '/servicios/calendario' },
      { label: 'Guías de Servicio', route: '/servicios/guias' },
      { label: 'Recursos de Servicio', route: '/servicios/recursos' },
      { label: 'Asistencia en Campo (Servicios)', route: '/servicios/asistencia' },
    ],
    appCard: { name: 'Órdenes de Servicio', desc: 'Reparaciones y agenda técnica', route: '/ordenes-servicio', tag: 'Pack Servicios' },
  },
  rrhh: {
    label: 'RRHH',
    count: 27,
    items: [
      { label: 'Empleados (Legajos)', route: '/rrhh/empleados' },
      { label: 'Registros de Asistencia', route: '/rrhh/asistencia' },
      { label: 'Reloj Marcador', route: '/rrhh/clock' },
      { label: 'Liquidación de Salarios', route: '/rrhh/salarios' },
      { label: 'Vacaciones y Reposos', route: '/rrhh/vacaciones' },
      { label: 'Libros Laborales MTESS', route: '/rrhh/libros/sueldos-jornales' },
    ],
    appCard: { name: 'Empleados y Nómina', desc: 'Asistencia, sueldos y libros MTESS', route: '/rrhh/empleados', tag: 'Pack RRHH' },
  },
};

const ROLES = {
  dueno: {
    userName: 'Administrador Demo',
    initials: 'AD',
    greeting: 'Buenas tardes, Administrador',
    roleTitle: 'Dueño / Administrador',
    showPos: true,
    showConfig: true,
    showTienda: true,
    showKpis: true,
    pendientes: [
      { label: 'Sin caja abierta', sub: 'Abrir jornada en POS para cobrar', count: '!', route: '/pos', tone: 'is-alert' },
      { label: 'Recepciones pendientes', sub: 'Compras aguardando ingreso a depósito', count: '0', route: '/stock/recepciones-pendientes', tone: '' },
      { label: 'Cobros vencidos', sub: 'Facturas a crédito fuera de fecha', count: '2', route: '/ventas?vencidas=1', tone: 'is-danger' },
      { label: 'Pedidos sin despachar', sub: 'Confirmados listos para entrega', count: '0', route: '/pedidos', tone: '' },
      { label: 'Pagos vencidos', sub: 'Compromisos con proveedores', count: '0', route: '/compras?vencidas=1', tone: '' },
      { label: 'Stock bajo el mínimo', sub: 'Artículos para reposición', count: '4', route: '/stock/proximos-minimo', tone: 'is-alert' },
    ],
    apps: [
      { name: 'Punto de venta', desc: 'Cobro rápido y apertura de caja', route: '/pos', tag: 'Core N1', cta: true },
      { name: 'Registrar Venta', desc: 'Facturación con timbrado e IVA', route: '/ventas/crear', tag: 'Core N1' },
      { name: 'Registrar Compra', desc: 'Ingreso de facturas y costos', route: '/compras/crear', tag: 'Core N1' },
      { name: 'Inventario', desc: 'Existencias y costo promedio (CPP)', route: '/stock/inventario', tag: 'Core N1' },
      { name: 'Productos y Precios', desc: 'Catálogo operativo fuera de Config', route: '/productos', tag: 'Catálogo' },
      { name: 'Estados Financieros', desc: 'Saldos, flujo y resultados', route: '/finanzas/estados-financieros', tag: 'Finanzas' },
      { name: 'Registrar Cobro', desc: 'Imputación a cuentas a cobrar', route: '/cobros/crear', tag: 'Finanzas' },
      { name: 'Registrar Pago', desc: 'Pagos a proveedores y vencimientos', route: '/pagos/crear', tag: 'Finanzas' },
    ],
  },
  cajero: {
    userName: 'Camila Benítez',
    initials: 'CB',
    greeting: 'Buenas tardes, Camila',
    roleTitle: 'Cajero / Mostrador',
    showPos: true,
    showConfig: false,
    showTienda: false,
    showKpis: false,
    pendientes: [
      { label: 'Sin caja abierta', sub: 'Abrir turno en Caja Principal', count: '!', route: '/pos', tone: 'is-alert' },
      { label: 'Jornadas abiertas hoy', sub: 'Control de arqueo multimoneda', count: '0', route: '/caja/jornadas/seleccionar', tone: '' },
    ],
    apps: [
      { name: 'Punto de venta', desc: 'Terminal de cobro pantalla completa', route: '/pos', tag: 'Mostrador', cta: true },
      { name: 'Jornadas de Caja', desc: 'Apertura, rendición y cierre', route: '/caja/jornadas/seleccionar', tag: 'Caja' },
      { name: 'Registrar Cobro', desc: 'Cobranza rápida de clientes', route: '/cobros/crear', tag: 'Cobros' },
      { name: 'Cuentas a Cobrar', desc: 'Consulta de saldos pendientes', route: '/finanzas/cuentas-cobrar', tag: 'Consulta' },
    ],
  },
  vendedor: {
    userName: 'Lucas Giménez',
    initials: 'LG',
    greeting: 'Buenas tardes, Lucas',
    roleTitle: 'Vendedor / Preventa',
    showPos: false,
    showConfig: false,
    showTienda: false,
    showKpis: false,
    pendientes: [
      { label: 'Pedidos sin despachar', sub: 'Pre-ventas confirmadas hoy', count: '3', route: '/pedidos', tone: 'is-alert' },
      { label: 'Cobros vencidos de cartera', sub: 'Clientes con saldo vencido', count: '2', route: '/ventas?vencidas=1', tone: 'is-danger' },
    ],
    apps: [
      { name: 'Registrar Venta', desc: 'Nueva factura o boleta legal', route: '/ventas/crear', tag: 'Ventas', cta: true },
      { name: 'Crear Presupuesto', desc: 'Cotización convertible a venta', route: '/presupuestos/crear', tag: 'Preventa' },
      { name: 'Registrar Pedido', desc: 'Toma de pedidos para entrega', route: '/pedidos/crear', tag: 'Preventa' },
      { name: 'Productos (Consulta)', desc: 'Precios y disponibilidad', route: '/productos', tag: 'Catálogo' },
      { name: 'Contactos', desc: 'Cartera de clientes', route: '/contactos', tag: 'Catálogo' },
    ],
  },
  deposito: {
    userName: 'Diego Acosta',
    initials: 'DA',
    greeting: 'Buenas tardes, Diego',
    roleTitle: 'Depósito / Logística',
    showPos: false,
    showConfig: false,
    showTienda: false,
    showKpis: false,
    pendientes: [
      { label: 'Recepciones pendientes', sub: 'Mercadería en tránsito por confirmar', count: '2', route: '/stock/recepciones-pendientes', tone: 'is-alert' },
      { label: 'Stock bajo el mínimo', sub: 'Ítems debajo del umbral definido', count: '4', route: '/stock/proximos-minimo', tone: 'is-danger' },
      { label: 'Pedidos sin despachar', sub: 'Consola de despacho de ventas', count: '3', route: '/stock/despacho-ventas', tone: 'is-alert' },
    ],
    apps: [
      { name: 'Inventario', desc: 'Stock real por almacén', route: '/stock/inventario', tag: 'Stock', cta: true },
      { name: 'Transferencias de Stock', desc: 'Traslados entre depósitos', route: '/stock/transferencias', tag: 'Logística' },
      { name: 'Movimientos de Stock', desc: 'Kardex de entradas y salidas', route: '/stock/movimientos', tag: 'Control' },
      { name: 'Ajustes de Inventario', desc: 'Conteos físicos y diferencias', route: '/stock/ajustes', tag: 'Stock' },
      { name: 'Productos', desc: 'Fichas y unidades de medida', route: '/productos', tag: 'Catálogo' },
    ],
  },
  contador: {
    userName: 'Lic. Sofía Vera',
    initials: 'SV',
    greeting: 'Buenas tardes, Sofía',
    roleTitle: 'Contador / Estudio Contable',
    showPos: false,
    showConfig: false,
    showTienda: false,
    showKpis: true,
    pendientes: [
      { label: 'Asociaciones contables pendientes', sub: 'Cuentas por mapear al plan contable', count: '1', route: '/contabilidad/asociaciones-pendientes', tone: 'is-alert' },
      { label: 'Cálculo mensual de IVA', sub: 'Período Diciembre 2026 abierto', count: '12', route: '/contabilidad/liquidacion-iva', tone: '' },
    ],
    apps: [
      { name: 'Libro de Ventas', desc: 'Registro fiscal IVA 10 %, 5 % y exento', route: '/contabilidad/libro-ventas', tag: 'Fiscal', cta: true },
      { name: 'Libro de Compras', desc: 'Motor fiscal unificado', route: '/contabilidad/libro-compras', tag: 'Fiscal' },
      { name: 'Exportación Hechauka', desc: 'Ventas, Compras y Retenciones SET/DNIT', route: '/contabilidad/hechauka-ventas', tag: 'SET/DNIT' },
      { name: 'Asientos Contables', desc: 'Partida doble y cola automática', route: '/contabilidad/asientos', tag: 'Contabilidad' },
      { name: 'Estados Financieros', desc: 'Tablero multimoneda PYG/USD', route: '/finanzas/estados-financieros', tag: 'Finanzas' },
      { name: 'Balance General', desc: 'Sumas, saldos y balance fiscal', route: '/contabilidad/balance-general', tag: 'Informes' },
    ],
  },
};

const state = {
  role: 'dueno',
  packs: new Set(),
  mobile: false,
  branch: 'Casa Matriz · Asunción',
};

const CARET_SVG = `<svg class="nav-caret" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3.2 5.7a.75.75 0 0 1 1.06 0L8 9.44l3.74-3.74a.75.75 0 1 1 1.06 1.06l-4.27 4.27a.75.75 0 0 1-1.06 0L3.2 6.76a.75.75 0 0 1 0-1.06Z"/></svg>`;
const GRID_SVG = `<svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5v-3Zm8 0A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5v-3Zm-8 8A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5v-3Zm8 0A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5v-3Z"/></svg>`;

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('is-visible');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('is-visible'), 2600);
}

function closeAllDropdowns() {
  document.querySelectorAll('.nav-item.is-open').forEach((el) => el.classList.remove('is-open'));
}

function renderAll() {
  const roleCfg = ROLES[state.role];

  // Toggle mobile preview class
  document.getElementById('app-stage').classList.toggle('is-mobile-preview', state.mobile);

  // Build visible top-bar pillars (filtered by role!)
  const nav = document.getElementById('n360-nav');
  nav.innerHTML = '';

  let visibleN1Count = 2; // Inicio + Análisis Inteligente
  const visiblePillars = PILARES.filter((p) => {
    if (p.id === 'finanzas' && state.role === 'cajero') return true;
    return p.roles.includes(state.role);
  });

  visiblePillars.forEach((p) => {
    // For cajero in Finanzas, only show Cobros/CxC
    const n1Items =
      state.role === 'cajero' && p.id === 'finanzas'
        ? p.n1.filter((x) => x.route.includes('cobro'))
        : p.n1;

    visibleN1Count += n1Items.length;
    const li = document.createElement('div');
    li.className = 'nav-item';
    li.innerHTML = `
      <button type="button" class="nav-trigger" aria-expanded="false">
        <span>${p.label}</span>${CARET_SVG}
      </button>
      <div class="nav-dropdown" role="menu">
        <div class="dd-section-title">${p.label} · Operación diaria (N1)</div>
        ${n1Items
          .map(
            (i) =>
              `<a href="#${i.route}" class="dd-link" data-demo-route="${i.route}"><span>${i.label}</span><span class="dd-route">${i.route}</span></a>`
          )
          .join('')}
        ${
          state.role !== 'cajero'
            ? `<hr class="dd-divider" />
               <button type="button" class="dd-more-toggle" data-toggle-n2>
                 <span>${p.n2Title}</span><span>+</span>
               </button>
               <div class="dd-more-list">
                 ${p.n2
                   .map(
                     (i) =>
                       `<a href="#${i.route}" class="dd-link" data-demo-route="${i.route}"><span>${i.label}</span><span class="dd-route">${i.route}</span></a>`
                   )
                   .join('')}
               </div>`
            : ''
        }
      </div>
    `;
    nav.appendChild(li);
  });

  // Dynamic Verticals dropdown (ONLY rendered when >= 1 pack active — ZERO padlocks!)
  if (state.packs.size > 0 && (state.role === 'dueno' || state.role === 'vendedor' || state.role === 'deposito')) {
    const activePacks = [...state.packs].map((k) => PACKS[k]);
    const vCount = activePacks.reduce((acc, pk) => acc + pk.count, 0);
    visibleN1Count += vCount;
    const li = document.createElement('div');
    li.className = 'nav-item';
    li.innerHTML = `
      <button type="button" class="nav-trigger nav-trigger--vertical" aria-expanded="false">
        <span>Verticales (${activePacks.length})</span>${CARET_SVG}
      </button>
      <div class="nav-dropdown" role="menu">
        ${activePacks
          .map(
            (pk) => `
            <div class="dd-section-title">${pk.label} · Pack activo en Tienda+</div>
            ${pk.items
              .map(
                (i) =>
                  `<a href="#${i.route}" class="dd-link" data-demo-route="${i.route}"><span>${i.label}</span><span class="dd-route">${i.route}</span></a>`
              )
              .join('')}
            <hr class="dd-divider" />`
          )
          .join('')}
      </div>
    `;
    nav.appendChild(li);
  }

  // Direct POS CTA button
  if (roleCfg.showPos) {
    visibleN1Count += 2;
    const posBtn = document.createElement('button');
    posBtn.type = 'button';
    posBtn.className = 'nav-trigger nav-trigger--pos';
    posBtn.dataset.demoRoute = '/pos';
    posBtn.textContent = 'Punto de venta';
    nav.appendChild(posBtn);
  }

  // Toggle right utility icons based on role
  document.getElementById('config-nav-item').style.display = roleCfg.showConfig ? '' : 'none';
  document.getElementById('tienda-btn').style.display = roleCfg.showTienda ? '' : 'none';
  document.getElementById('avatar-initials').textContent = roleCfg.initials;
  document.getElementById('avatar-name').textContent = roleCfg.userName.split(' ')[0];
  document.getElementById('branch-label').textContent = state.branch.split(' · ')[0];

  // Update simulation badge count
  const badgeText =
    state.role === 'dueno' && state.packs.size === 0
      ? '31 accesos N1 · 0 candados · 0 parcial'
      : `${visibleN1Count} accesos activos (${roleCfg.roleTitle}) · 0 candados`;
  document.getElementById('sim-active-metric').textContent = badgeText;

  // Dashboard Header
  document.getElementById('dash-greeting').textContent = roleCfg.greeting;
  document.getElementById('dash-context').textContent = `Negocio360 Retail · ${state.branch} · Perfil: ${roleCfg.roleTitle}`;

  // Pendientes de hoy
  const pendientes = [...roleCfg.pendientes];
  if (state.packs.has('servicios') && state.role === 'dueno') {
    pendientes.push({
      label: 'Órdenes de servicio atrasadas',
      sub: 'Pack Servicios Técnicos activo',
      count: '1',
      route: '/ordenes-servicio?atrasadas=1',
      tone: 'is-alert',
    });
  }
  document.getElementById('pendientes-grid').innerHTML = pendientes
    .map(
      (p) => `
      <a href="#${p.route}" class="pendiente-card ${p.tone}" data-demo-route="${p.route}">
        <div>
          <div class="pendiente-label">${p.label}</div>
          <div class="pendiente-sub">${p.sub}</div>
        </div>
        <div class="pendiente-count">${p.count}</div>
      </a>`
    )
    .join('');

  // KPIs visibility
  document.getElementById('kpi-section').style.display = roleCfg.showKpis ? '' : 'none';

  // Accesos principales del rol (+ active vertical cards!)
  const apps = [...roleCfg.apps];
  if (state.role === 'dueno') {
    state.packs.forEach((k) => {
      apps.push({ ...PACKS[k].appCard, isPack: true });
    });
  }
  document.getElementById('apps-grid').innerHTML = apps
    .map(
      (a) => `
      <a href="#${a.route}" class="app-card ${a.cta ? 'app-card--cta' : ''} ${a.isPack ? 'app-card--pack' : ''}" data-demo-route="${a.route}">
        <div class="app-icon">${GRID_SVG}</div>
        <div>
          <div class="app-name">${a.name}</div>
          <div class="app-desc">${a.desc}</div>
          <span class="app-tag">${a.tag}</span>
        </div>
      </a>`
    )
    .join('');

  // Show Tienda+ discovery banner only to Dueño when packs remain inactive
  const remaining = Object.keys(PACKS).length - state.packs.size;
  const upsell = document.getElementById('upsell-strip');
  if (state.role === 'dueno' && remaining > 0) {
    upsell.style.display = '';
    document.getElementById('upsell-text').textContent =
      `Tienes ${remaining} packs verticales ocultos sin candados (Gastronomía, Taller, Servicios, RRHH). Actívalos solo si tu rubro los necesita.`;
  } else {
    upsell.style.display = 'none';
  }
}

// Build flat command palette index
function getAllSearchableRoutes() {
  const list = [
    { label: 'Inicio', route: '/', group: 'Plataforma' },
    { label: 'Punto de venta (POS)', route: '/pos', group: 'Ventas' },
    { label: 'Jornadas de Caja', route: '/caja/jornadas/seleccionar', group: 'Ventas' },
    { label: 'Análisis Inteligente', route: '/analisis-inteligente', group: 'IA' },
    { label: 'Tienda Negocio360+', route: '/tienda', group: 'Plataforma' },
    { label: 'Timbrados', route: '/timbrados', group: 'Configuración Fiscal' },
    { label: 'Usuarios y Permisos', route: '/tipos-usuario', group: 'Configuración Admin' },
  ];
  PILARES.forEach((p) => {
    p.n1.forEach((i) => list.push({ ...i, group: `${p.label} (N1)` }));
    p.n2.forEach((i) => list.push({ ...i, group: `${p.label} (N2)` }));
  });
  state.packs.forEach((k) => {
    PACKS[k].items.forEach((i) => list.push({ ...i, group: `Pack ${PACKS[k].label}` }));
  });
  return list;
}

function renderCmdResults(q = '') {
  const term = q.trim().toLowerCase();
  const items = getAllSearchableRoutes().filter(
    (i) => !term || i.label.toLowerCase().includes(term) || i.route.toLowerCase().includes(term) || i.group.toLowerCase().includes(term)
  );
  const box = document.getElementById('cmd-results');
  box.innerHTML = items.slice(0, 14).map(
    (i) => `
    <a href="#${i.route}" class="cmd-row" data-demo-route="${i.route}">
      <div>
        <div class="cmd-row-title">${i.label}</div>
        <div class="cmd-row-meta">${i.group}</div>
      </div>
      <span class="dd-route">${i.route}</span>
    </a>`
  ).join('') || `<div class="cmd-row"><span class="cmd-row-meta">Sin coincidencias para "${q}"</span></div>`;
}

// Event delegation
document.addEventListener('click', (e) => {
  // Toggle dropdowns
  const trigger = e.target.closest('.nav-item > button');
  if (trigger && trigger.parentElement.querySelector('.nav-dropdown')) {
    const item = trigger.parentElement;
    const wasOpen = item.classList.contains('is-open');
    closeAllDropdowns();
    if (!wasOpen) item.classList.add('is-open');
    return;
  }

  // Toggle N2 section inside dropdown
  const n2Btn = e.target.closest('[data-toggle-n2]');
  if (n2Btn) {
    const list = n2Btn.nextElementSibling;
    const open = list.classList.toggle('is-expanded');
    n2Btn.lastElementChild.textContent = open ? '−' : '+';
    return;
  }

  // Role buttons in simulator bar
  const roleBtn = e.target.closest('[data-role]');
  if (roleBtn) {
    state.role = roleBtn.dataset.role;
    document.querySelectorAll('[data-role]').forEach((b) => b.classList.toggle('is-active', b === roleBtn));
    closeAllDropdowns();
    renderAll();
    return;
  }

  // Pack toggle buttons
  const packBtn = e.target.closest('[data-pack]');
  if (packBtn) {
    const k = packBtn.dataset.pack;
    if (state.packs.has(k)) state.packs.delete(k);
    else state.packs.add(k);
    packBtn.classList.toggle('is-active', state.packs.has(k));
    closeAllDropdowns();
    renderAll();
    return;
  }

  // Viewport toggle
  const vpBtn = e.target.closest('[data-viewport]');
  if (vpBtn) {
    state.mobile = vpBtn.dataset.viewport === 'mobile';
    document.querySelectorAll('[data-viewport]').forEach((b) => b.classList.toggle('is-active', b === vpBtn));
    closeAllDropdowns();
    renderAll();
    return;
  }

  // Branch selector option
  const brOpt = e.target.closest('[data-branch]');
  if (brOpt) {
    state.branch = brOpt.dataset.branch;
    closeAllDropdowns();
    renderAll();
    showToast(`Sucursal activa cambiada a: ${state.branch}`);
    return;
  }

  // Open Cmd+K dialog
  if (e.target.closest('[data-open-cmd]')) {
    const dlg = document.getElementById('cmd-dialog');
    dlg.showModal();
    const inp = document.getElementById('cmd-input');
    inp.value = '';
    renderCmdResults('');
    setTimeout(() => inp.focus(), 20);
    return;
  }

  // Simulated route navigation feedback
  const routeEl = e.target.closest('[data-demo-route]');
  if (routeEl) {
    e.preventDefault();
    const dlg = document.getElementById('cmd-dialog');
    if (dlg.open) dlg.close();
    closeAllDropdowns();
    showToast(`Navegación preservada -> ${routeEl.dataset.demoRoute} (URL intacta en routes/web.php)`);
    return;
  }

  if (!e.target.closest('.nav-item')) {
    closeAllDropdowns();
  }
});

document.getElementById('cmd-input').addEventListener('input', (e) => renderCmdResults(e.target.value));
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
  if (e.key === 'Escape') closeAllDropdowns();
});

renderAll();
