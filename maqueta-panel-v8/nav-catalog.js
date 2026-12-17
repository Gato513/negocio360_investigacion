/* ==========================================================================
   Negocio360 — Maqueta V7 · Catálogo de navegación (fuente única de verdad)
   Cada destino se declara UNA vez: nombre, área, sección, URL y permiso.
   Ningún componente escribe etiquetas ni rutas a mano: todos leen de aquí.
   Espejo de lo que en Laravel sería config/navegacion.php.
   ========================================================================== */
(function () {
  'use strict';
  const RAW = window.N360_ROUTES || [];

  /* --- Grupos del directorio «Áreas» ------------------------------------ */
  const GROUPS = [
    { id: 'vender', label: 'Vender' },
    { id: 'comprar', label: 'Comprar y abastecer' },
    { id: 'dinero', label: 'Dinero y contabilidad' },
    { id: 'rubros', label: 'Rubros de la empresa' },
    { id: 'admin', label: 'Administración' },
  ];

  /* --- Áreas y secciones (orden = orden del proceso) ---------------------
     `tab` es el nombre heredado del catálogo de rutas; `label` es el ÚNICO
     nombre visible de la sección. */
  const AREAS = [
    { id: 'catalogo', label: 'Catálogo', group: 'vender', core: true, sections: [
      { slug: 'productos', tab: 'Productos y Precios', label: 'Productos y precios' },
      { slug: 'contactos', tab: 'Contactos y Clientes', label: 'Clientes y proveedores' },
      { slug: 'clasificaciones', tab: 'Sub-catálogos Producto', label: 'Clasificaciones' },
    ] },
    { id: 'ventas', label: 'Ventas', group: 'vender', core: true, sections: [
      { slug: 'pedidos', tab: 'Pedidos y Presupuestos', label: 'Presupuestos y pedidos' },
      { slug: 'facturacion', tab: 'Operación y Facturación', label: 'Facturación' },
      { slug: 'caja', tab: 'POS y Caja', label: 'Caja' },
      { slug: 'comisiones', tab: 'Comisiones y Metas', label: 'Comisiones y metas' },
      { slug: 'informes', tab: 'Reportes de Ventas', label: 'Informes de ventas' },
      { slug: 'ajustes', tab: 'Configuración Ventas', label: 'Ajustes de ventas' },
    ] },
    { id: 'compras', label: 'Compras', group: 'comprar', core: true, sections: [
      { slug: 'ordenes', tab: 'Operación de Compras', label: 'Órdenes y compras' },
      { slug: 'informes', tab: 'Centro de Reportes', label: 'Informes de compras' },
    ] },
    { id: 'stock', label: 'Stock', group: 'comprar', core: true, sections: [
      { slug: 'recepciones', tab: 'Logística y Despacho', label: 'Recepciones y despachos' },
      { slug: 'inventario', tab: 'Inventario y Costos', label: 'Inventario y costos' },
      { slug: 'depositos', tab: 'Almacenes y Config', label: 'Depósitos' },
      { slug: 'informes', tab: 'Centro de Reportes', label: 'Informes de stock' },
    ] },
    { id: 'finanzas', label: 'Finanzas', group: 'dinero', core: true, sections: [
      { slug: 'cobros', tab: 'Cobros y CxC', label: 'Cobros' },
      { slug: 'pagos', tab: 'Pagos y CxP', label: 'Pagos' },
      { slug: 'bancos', tab: 'Tesorería y Bancos', label: 'Cajas y bancos' },
      { slug: 'flujo', tab: 'Tableros y Flujo', label: 'Flujo y resultados' },
    ] },
    { id: 'contabilidad', label: 'Contabilidad', group: 'dinero', core: true, sections: [
      { slug: 'iva', tab: 'IVA y Hechauka', label: 'IVA y Hechauka' },
      { slug: 'asientos', tab: 'Contabilidad General', label: 'Asientos y balances' },
      { slug: 'plan', tab: 'Plan de Cuentas y Config', label: 'Plan de cuentas y ajustes' },
    ] },
    { id: 'gastronomia', label: 'Gastronomía', group: 'rubros', sections: [
      { slug: 'salon', tab: 'Gastronomía y Comandas', label: 'Salón y comandas' },
    ] },
    { id: 'produccion', label: 'Producción y taller', group: 'rubros', sections: [
      { slug: 'taller', tab: 'Taller y Manufactura', label: 'Taller y producción' },
    ] },
    { id: 'servicios', label: 'Servicios técnicos', group: 'rubros', sections: [
      { slug: 'ordenes', tab: 'Servicios Técnicos', label: 'Gestión de servicios' },
    ] },
    { id: 'proyectos_crm', label: 'Proyectos y CRM', group: 'rubros', sections: [
      { slug: 'proyectos', tab: 'Proyectos, Kanban y Forms', label: 'Proyectos y formularios' },
      { slug: 'atencion', tab: 'WhatsApp, Atención y Campañas', label: 'Atención y campañas' },
    ] },
    { id: 'comercial_avz', label: 'Suscripciones y e-commerce', group: 'rubros', sections: [
      { slug: 'suscripciones', tab: 'Suscripciones', label: 'Planes y suscripciones' },
      { slug: 'alquileres', tab: 'Alquileres', label: 'Contratos de alquiler' },
      { slug: 'ecommerce', tab: 'E-Commerce / EDI / ProNET', label: 'Comercio electrónico' },
    ] },
    { id: 'creditos', label: 'Créditos y préstamos', group: 'rubros', sections: [
      { slug: 'prestamos', tab: 'Préstamos y Créditos', label: 'Préstamos y créditos' },
    ] },
    { id: 'rrhh', label: 'RRHH y nómina', group: 'rubros', sections: [
      { slug: 'personal', tab: 'Empleados y Selección', label: 'Personal y selección' },
      { slug: 'asistencia', tab: 'Asistencia y Clock', label: 'Asistencia' },
      { slug: 'nomina', tab: 'Nómina y Libros MTESS', label: 'Nómina y libros MTESS' },
    ] },
    { id: 'turismo', label: 'Turismo', group: 'rubros', sections: [
      { slug: 'regimen', tab: 'Régimen Turismo', label: 'Régimen de turismo' },
    ] },
    { id: 'configuracion', label: 'Configuración', group: 'admin', sections: [
      { slug: 'empresa', tab: 'Empresa, Usuarios y Permisos', label: 'Empresa y usuarios' },
      { slug: 'fiscal', tab: 'Fiscal, Monedas y Maestros', label: 'Fiscal y maestros' },
      { slug: 'sistema', tab: 'Sistema, Backups e Impresión', label: 'Sistema e impresión' },
    ] },
    { id: 'herramientas', ws: 'inicio', label: 'Herramientas', group: 'admin', sections: [
      { slug: 'asistentes', tab: 'Plataforma', label: 'Asistentes y tienda' },
    ] },
  ];
  const RUBROS = AREAS.filter((a) => a.group === 'rubros').map((a) => a.id);

  /* --- Correcciones de nombre (el catálogo heredado tenía nombres de menú,
     no de tarea). Se documentan en README §«Nombres». --------------------- */
  const LABEL_OVERRIDES = {
    '/ventas': 'Facturas de venta',
    '/pedidos': 'Pedidos de venta',
    '/presupuestos': 'Presupuestos de venta',
    '/presupuestos/crear': 'Crear presupuesto',
    '/canjes-ventas': 'Canjes de ventas',
    '/canjes-compras': 'Canjes de compras',
    '/caja/jornadas/seleccionar': 'Jornadas de caja',
  };
  /* Rutas que pertenecen a otra sección de la que indicaba el menú heredado */
  const SECTION_OVERRIDES = { '/ventas': ['ventas', 'facturacion'] };

  /* Rutas con pantalla interactiva en la maqueta (el resto abre una ficha de
     ubicación que representa la vista Blade real). */
  const PAGE_OVERRIDES = {
    '/': '#/',
    '/ventas': '#/facturas',
    '/pedidos': '#/pedidos',
    '/finanzas/cuentas-cobrar': '#/cuentas-cobrar',
    '/finanzas/cuentas-pagar': '#/cuentas-pagar',
    '/ordenes-compra': '#/ordenes-compra',
    '/stock/inventario': '#/inventario',
    '/stock/recepciones-pendientes': '#/recepciones',
    '/pos': '#/caja',
    '/cobros/crear': '#/cobros/nuevo',
    '/pagos/crear': '#/pagos/nuevo',
    '/tienda': '#/tienda',
    '/contabilidad/liquidacion-iva': '#/iva-cierre',
    '/rrhh/salarios': '#/nomina-cierre',
  };

  /* Sinónimos de búsqueda: amplían lo que encuentra «Buscar», sin cambiar
     el nombre visible. */
  const SYNONYMS = {
    '/ventas': 'factura comprobante timbrado venta',
    '/finanzas/cuentas-cobrar': 'cxc deudores cobranza saldo clientes vencidas',
    '/finanzas/cuentas-pagar': 'cxp proveedores deuda facturas proveedor',
    '/cobros/crear': 'cobrar recibo pago cliente',
    '/pagos/crear': 'pagar proveedor egreso',
    '/pos': 'pos caja ticket mostrador vender abrir caja cerrar caja arqueo',
    '/stock/inventario': 'existencias stock cpp minimo',
    '/stock/recepciones-pendientes': 'recibir mercaderia ingreso recepcion',
    '/ordenes-compra': 'oc orden compra proveedor',
    '/contabilidad/liquidacion-iva': 'iva impuesto mensual set dnit cierre',
    '/rrhh/salarios': 'sueldos nomina liquidacion aguinaldo',
    '/productos': 'articulos sku precio',
  };

  /* Permiso de operación que exige cada destino (además del acceso a su
     sección). Sin permiso, el destino no se ofrece en ninguna superficie. */
  const DEST_OPS = {
    '/pos': 'caja.operar',
    '/caja/jornadas/seleccionar': 'caja.operar',
    '/ventas/crear': 'venta.crear',
    '/pedidos/crear': 'venta.crear',
    '/presupuestos/crear': 'presupuesto.crear',
    '/cobros/crear': 'cobro.registrar',
    '/pagos/crear': 'pago.registrar',
    '/compras/crear': 'compra.crear',
    'act:recepcion': 'recepcion.registrar',
    'act:diferencia': 'fprov.aprobar',
    'act:facturar': 'venta.crear',
  };

  /* --- Roles: prioridad de trabajo, acceso por sección y operaciones ----- */
  const ROLES = {
    dueno: { label: 'Dueño', name: 'Administrador Demo', first: 'Administrador', initials: 'AD',
      access: '*', ops: '*', mobileAction: '/pos' },
    cajero: { label: 'Cajero', name: 'Camila Benítez', first: 'Camila', initials: 'CB',
      access: { ventas: ['facturacion', 'caja'], catalogo: ['productos'], gastronomia: '*' },
      ops: ['caja.operar', 'venta.crear'], mobileAction: '/pos' },
    vendedor: { label: 'Vendedor', name: 'Lucas Giménez', first: 'Lucas', initials: 'LG',
      access: { ventas: ['pedidos', 'facturacion', 'informes'], catalogo: '*', proyectos_crm: '*', comercial_avz: '*' },
      ops: ['venta.crear', 'presupuesto.crear'], mobileAction: '/presupuestos/crear' },
    deposito: { label: 'Depósito', name: 'Diego Acosta', first: 'Diego', initials: 'DA',
      access: { stock: '*', compras: ['ordenes'], catalogo: ['productos'], produccion: '*', turismo: '*' },
      ops: ['recepcion.registrar'], mobileAction: '/stock/recepciones-pendientes' },
    finanzas: { label: 'Administración y finanzas', name: 'Patricia Ortiz', first: 'Patricia', initials: 'PO',
      access: { finanzas: '*', compras: '*', ventas: ['facturacion'], contabilidad: ['iva'] },
      ops: ['cobro.registrar', 'pago.registrar', 'fprov.aprobar', 'compra.crear'], mobileAction: '/finanzas/cuentas-cobrar' },
    contador: { label: 'Contador', name: 'Lic. Sofía Vera', first: 'Sofía', initials: 'SV',
      access: { contabilidad: '*', finanzas: '*', compras: '*', ventas: ['facturacion', 'informes'], rrhh: ['nomina'] },
      ops: ['iva.cerrar', 'asiento.crear'], mobileAction: '/contabilidad/liquidacion-iva' },
    rrhh: { label: 'RRHH', name: 'Marcos Duarte', first: 'Marcos', initials: 'MD',
      access: { rrhh: '*' }, ops: ['nomina.liquidar'], mobileAction: '/rrhh/salarios' },
  };

  /* --- Empresas: capacidades (rubros activos) y sucursales -------------- */
  const COMPANIES = [
    { id: 'retail', name: 'Negocio360 Retail S.A.', short: 'Retail S.A.', rubros: ['gastronomia', 'rrhh'],
      branches: [{ id: 'matriz', name: 'Casa Matriz' }, { id: 'villamorra', name: 'Villa Morra' }] },
    { id: 'dist', name: 'Distribuidora Central S.R.L.', short: 'Distribuidora Central', rubros: RUBROS.slice(),
      branches: [{ id: 'matriz', name: 'Casa Matriz' }, { id: 'luque', name: 'Depósito Luque' }] },
  ];

  /* «+ Crear»: acciones de alta (se filtran por permiso). */
  const CREATE = ['/pos', '/ventas/crear', '/presupuestos/crear', '/cobros/crear', '/compras/crear', 'act:recepcion', '/pagos/crear'];

  /* --- Normalización de nombres a minúscula de oración ------------------ */
  const KEEP = new Set(['IVA', 'Hechauka', 'MTESS', 'POS', 'QR', 'RFID', 'EDI', 'ProNET', 'WhatsApp', 'DDJJ', 'NC', 'SET',
    'DNIT', 'RUC', 'CPP', 'IPS', 'Kanban', 'CxC', 'CxP', 'Negocio360', 'Negocio360+', 'Paraguay', 'Excel', 'Pivot']);
  function sentence(s) {
    return s.split(' ').map((w, i) => {
      if (i === 0) return w;
      const bare = w.replace(/[(),:.]/g, '');
      if (KEEP.has(bare) || /[A-Z].*[A-Z]/.test(bare) || /\d/.test(bare)) return w;
      return w.toLowerCase();
    }).join(' ');
  }

  /* --- Construcción del catálogo ---------------------------------------- */
  const AREA = Object.fromEntries(AREAS.map((a) => [a.id, a]));
  const SECTION_BY_TAB = {};
  AREAS.forEach((a) => a.sections.forEach((s) => { SECTION_BY_TAB[(a.ws || a.id) + '::' + s.tab] = { area: a.id, slug: s.slug }; }));

  const DEST = {};
  const aliases = [];
  DEST.home = { id: 'home', kind: 'home', label: 'Inicio', href: '#/' };
  DEST.areas = { id: 'areas', kind: 'directory', label: 'Áreas', href: '#/areas' };

  AREAS.forEach((a) => {
    DEST['area:' + a.id] = { id: 'area:' + a.id, kind: 'area', area: a.id, label: a.label, href: '#/a/' + a.id };
    a.sections.forEach((s, i) => {
      const id = 'sec:' + a.id + '/' + s.slug;
      DEST[id] = { id, kind: 'section', area: a.id, section: s.slug, order: i, label: s.label, href: '#/a/' + a.id + '/' + s.slug };
    });
  });

  RAW.forEach((r, idx) => {
    if (r.route === '/') return;
    const loc = SECTION_OVERRIDES[r.route] || (() => { const m = SECTION_BY_TAB[r.ws + '::' + r.tab]; return m && [m.area, m.slug]; })();
    if (!loc) { console.warn('Ruta sin sección', r.route); return; }
    if (r.isAlias) { aliases.push({ route: r.route, label: r.label, area: loc[0], section: loc[1] }); return; }
    const label = sentence(LABEL_OVERRIDES[r.route] || r.label.trim());
    DEST[r.route] = {
      id: r.route, kind: PAGE_OVERRIDES[r.route] ? 'work' : 'screen', route: r.route, area: loc[0], section: loc[1],
      label, level: r.level, order: idx, href: PAGE_OVERRIDES[r.route] || '#/pantalla' + r.route,
      synonyms: SYNONYMS[r.route] || '', raw: r,
    };
  });

  /* Pasos de proceso sin ruta propia en el inventario (formularios). No van
     en el directorio: se llega desde la ficha del documento o «+ Crear». */
  DEST['act:recepcion'] = { id: 'act:recepcion', kind: 'step', area: 'stock', section: 'recepciones', label: 'Registrar recepción', href: '#/recepciones/nueva', synonyms: 'recibir mercaderia ingreso' };
  DEST['act:diferencia'] = { id: 'act:diferencia', kind: 'step', area: 'finanzas', section: 'pagos', label: 'Revisar diferencia', href: '#/diferencias/revisar' };
  DEST['act:facturar'] = { id: 'act:facturar', kind: 'step', area: 'ventas', section: 'facturacion', label: 'Facturar pedido', href: '#/facturar' };
  DEST['/cobros/crear'].kind = 'step';
  DEST['/pagos/crear'].kind = 'step';
  /* Subconjuntos de una lista (variantes con filtro, no destinos nuevos) */
  DEST['sub:cxc-vencidas'] = { id: 'sub:cxc-vencidas', kind: 'subset', of: '/finanzas/cuentas-cobrar', area: 'finanzas', section: 'cobros', label: 'Facturas vencidas', href: '#/cuentas-cobrar?estado=vencida' };
  DEST['sub:inv-bajo'] = { id: 'sub:inv-bajo', kind: 'subset', of: '/stock/inventario', area: 'stock', section: 'inventario', label: 'Productos bajo el mínimo', href: '#/inventario?estado=bajo' };
  DEST['sub:ped-aprobados'] = { id: 'sub:ped-aprobados', kind: 'subset', of: '/pedidos', area: 'ventas', section: 'pedidos', label: 'Pedidos por facturar', href: '#/pedidos?estado=aprobado' };

  /* Nombre global: si dos destinos comparten nombre, fuera de su sección se
     muestran con el área para desambiguar. */
  const byLabel = {};
  Object.values(DEST).forEach((d) => { (byLabel[d.label.toLowerCase()] ??= []).push(d); });
  Object.values(DEST).forEach((d) => {
    const same = byLabel[d.label.toLowerCase()];
    d.fullLabel = same.length > 1 && d.area ? `${d.label} (${AREA[d.area].label})` : d.label;
  });

  /* Pantallas por sección (para hubs y directorio) */
  const SCREENS = {};
  Object.values(DEST).forEach((d) => {
    if ((d.kind === 'screen' || d.kind === 'work') || (d.kind === 'step' && d.route)) {
      (SCREENS[d.area + '/' + d.section] ??= []).push(d);
    }
  });
  Object.values(SCREENS).forEach((list) => list.sort((a, b) => (a.kind === 'work' ? 0 : 1) - (b.kind === 'work' ? 0 : 1) || a.order - b.order));

  window.N360_NAV = { GROUPS, AREAS, AREA, RUBROS, ROLES, COMPANIES, CREATE, DEST, DEST_OPS, SCREENS, ALIASES: aliases, RAW, sentence };
})();
