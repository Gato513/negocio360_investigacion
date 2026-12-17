/* ==========================================================================
   Negocio360 — Maqueta V7 · «El trabajo guía, el catálogo da acceso»
   - Sin menú lateral. Barra global + secciones del área + directorio «Áreas».
   - Cada destino tiene UNA URL (hash), UN nombre y UNA ubicación principal.
   - La guía vive en el estado del documento (ficha): puedo actuar, le toca a
     otro, hay una excepción o ya terminó. Las ayudas se muestran una vez.
   ========================================================================== */
(function () {
  'use strict';
  const NAV = window.N360_NAV;
  const DEMO = window.N360_DEMO;
  const TODAY = DEMO.TODAY;
  let data = DEMO.load();

  /* ---------------------------------------------------------------------- */
  /* Utilidades                                                              */
  /* ---------------------------------------------------------------------- */
  const byId = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const gs = (n) => 'Gs. ' + fmt(n);
  const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
  const fdate = (iso) => { const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; };
  const plural = (n, s, p) => (n === 1 ? s : p);
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const parseMoney = (v) => Number(String(v).replace(/[^\d]/g, '')) || 0;
  const nowTime = () => new Date().toTimeString().slice(0, 5);
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const save = () => DEMO.save(data);

  /* ---------------------------------------------------------------------- */
  /* Preferencias del simulador y datos personales del usuario              */
  /* ---------------------------------------------------------------------- */
  const PKEY = 'n360v8:prefs';
  let prefs = { role: 'dueno', company: 'retail', branch: 'matriz', empresaNueva: false, width: 'desktop' };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(PKEY) || '{}')); } catch (e) { /* ignorar */ }
  const savePrefs = () => localStorage.setItem(PKEY, JSON.stringify(prefs));
  const UKEY = (r) => 'n360v8:user:' + r;
  function userData() {
    try { return Object.assign({ recents: [], favs: [], tips: {} }, JSON.parse(localStorage.getItem(UKEY(prefs.role)) || '{}')); }
    catch (e) { return { recents: [], favs: [], tips: {} }; }
  }
  const saveUser = (u) => localStorage.setItem(UKEY(prefs.role), JSON.stringify(u));

  /* ---------------------------------------------------------------------- */
  /* Contexto: rol, empresa, sucursal, permisos                             */
  /* ---------------------------------------------------------------------- */
  const role = () => NAV.ROLES[prefs.role];
  const company = (id = prefs.company) => NAV.COMPANIES.find((c) => c.id === id);
  const branch = (cid = prefs.company, bid = prefs.branch) => company(cid).branches.find((b) => b.id === bid);
  const cdata = (id = prefs.company) => data.companies[id];
  const scopeText = (cid = prefs.company, bid = prefs.branch) => `${company(cid).name} · ${branch(cid, bid).name}`;
  const activeRubrosOf = (cid = prefs.company) => (cdata(cid)?.rubrosActivos || company(cid).rubros);

  const hasOp = (op) => { const r = role(); return r.ops === '*' || r.ops.includes(op); };
  const areaEnabled = (areaId) => NAV.AREA[areaId].group !== 'rubros' || activeRubrosOf().includes(areaId);
  function canSection(areaId, slug) {
    if (!areaEnabled(areaId)) return false;
    const acc = role().access;
    if (acc === '*') return true;
    const s = acc[areaId];
    return Boolean(s) && (s === '*' || s.includes(slug));
  }
  const canArea = (areaId) => NAV.AREA[areaId].sections.some((s) => canSection(areaId, s.slug));
  function canDest(id) {
    const d = NAV.DEST[id];
    if (!d) return false;
    if (d.kind === 'home' || d.kind === 'directory') return true;
    if (d.kind === 'area') return canArea(d.area);
    if (!canSection(d.area, d.section)) return false;
    const op = NAV.DEST_OPS[id];
    return !op || hasOp(op);
  }
  const whoHas = (op) => Object.values(NAV.ROLES).filter((r) => r.ops !== '*' && r.ops.includes(op)).map((r) => r.label).join(' o ');
  const firstSection = (areaId) => NAV.AREA[areaId].sections.find((s) => canSection(areaId, s.slug));
  const accessibleDests = () => Object.values(NAV.DEST).filter((d) => !['home', 'directory', 'subset'].includes(d.kind) && canDest(d.id));

  /* ---------------------------------------------------------------------- */
  /* Documentos y estados de negocio                                         */
  /* ---------------------------------------------------------------------- */
  const DOC_SECTIONS = { fv: [['ventas', 'facturacion'], ['finanzas', 'cobros']], ped: [['ventas', 'pedidos']],
    oc: [['compras', 'ordenes'], ['stock', 'recepciones']], fp: [['finanzas', 'pagos'], ['compras', 'ordenes']] };
  const DOC_TYPE = { fv: 'Factura de venta', ped: 'Pedido de venta', oc: 'Orden de compra', fp: 'Factura de proveedor' };
  const DOC_LIST = { fv: 'facturas', ped: 'pedidos', oc: 'ordenes', fp: 'fprov' };
  const canDoc = (kind) => DOC_SECTIONS[kind].some(([a, s]) => canSection(a, s));
  /* La ficha se ubica en la sección donde el rol trabaja ese documento */
  const DOC_PREF_OP = { fv: ['cobro.registrar', ['finanzas', 'cobros']], oc: ['recepcion.registrar', ['stock', 'recepciones']], fp: ['pago.registrar', ['finanzas', 'pagos']] };
  function docArea(kind) {
    const pref = DOC_PREF_OP[kind];
    if (pref && hasOp(pref[0]) && canSection(...pref[1])) return pref[1];
    return DOC_SECTIONS[kind].find(([a, s]) => canSection(a, s)) || DOC_SECTIONS[kind][0];
  }
  const findDoc = (kind, id, cid = prefs.company) => (cdata(cid) ? cdata(cid)[DOC_LIST[kind]].find((d) => d.id === Number(id)) : null);
  const docHref = (kind, doc, cid = prefs.company) => `#/doc/${kind}/${doc.id}?empresa=${cid}`;
  const docParty = (doc) => doc.cliente || doc.proveedor || '';
  function docLink(kind, doc, o = {}) {
    if (!canDoc(kind)) return esc(o.text ?? doc.folio);
    return `<a href="${esc(docHref(kind, doc))}" data-dest="doc:${kind}:${doc.id}"${o.cls ? ` class="${o.cls}"` : ''}${o.describedby ? ` aria-describedby="${o.describedby}"` : ''}>${o.html ?? esc(o.text ?? doc.folio)}</a>`;
  }
  const productName = (sku, cid = prefs.company) => (cdata(cid).productos.find((p) => p.sku === sku) || { nombre: sku }).nombre;
  const totalOf = (doc) => sum(doc.lineas, (l) => l.cant * l.precio);

  function fvState(f) {
    const total = totalOf(f);
    const cobrado = sum(f.cobros, (c) => c.monto);
    const saldo = total - cobrado;
    if (saldo <= 0) return { code: 'cobrada', tag: 'Cobrada', tone: 'ok', total, saldo: 0, cobrado };
    const vencida = f.vence < TODAY;
    return { code: vencida ? 'vencida' : 'pendiente', tag: vencida ? 'Vencida' : 'Pendiente de cobro', tone: vencida ? 'danger' : 'warn', total, saldo, cobrado };
  }
  function ocState(o) {
    const cant = sum(o.lineas, (l) => l.cant);
    const rec = sum(o.lineas, (l) => l.recibido);
    if (rec >= cant) return { code: 'recibida', tag: 'Recibida', tone: 'ok', cant, rec, pend: 0 };
    if (rec === 0) return { code: 'pendiente', tag: 'Pendiente de recepción', tone: 'warn', cant, rec, pend: cant };
    return { code: 'parcial', tag: `Recepción parcial · ${rec} de ${cant}`, tone: 'warn', cant, rec, pend: cant - rec };
  }
  function fpState(fp, cid = prefs.company) {
    const oc = cdata(cid).ordenes.find((o) => o.id === fp.orden);
    const recv = oc ? Math.min(sum(oc.lineas.filter((l) => l.sku === fp.sku), (l) => l.recibido), fp.cant) : fp.cant;
    const total = fp.cant * fp.precio;
    const paid = sum(fp.pagos, (p) => p.monto);
    const base = { total, paid, recv, cant: fp.cant, faltan: fp.cant - recv, oc };
    if (paid >= total) return { ...base, code: 'pagada', tag: 'Pagada', tone: 'ok', payable: 0 };
    if (recv >= fp.cant) return { ...base, code: 'por-pagar', tag: 'Pendiente de pago', tone: 'warn', payable: total - paid };
    if (fp.politica === 'recibido') {
      const approved = recv * fp.precio;
      const payable = Math.max(0, approved - paid);
      return payable > 0
        ? { ...base, code: 'por-pagar', tag: 'Pendiente de pago parcial', tone: 'warn', payable, approved, retenido: total - approved }
        : { ...base, code: 'retenida', tag: 'Retenida hasta recibir el resto', tone: 'neutral', payable: 0, approved, retenido: total - approved };
    }
    if (fp.politica === 'retener') return { ...base, code: 'retenida', tag: 'Retenida hasta recibir el resto', tone: 'neutral', payable: 0, retenido: total - paid };
    return { ...base, code: 'diferencia', tag: 'Diferencia con lo recibido', tone: 'danger', payable: 0 };
  }
  const cajaOf = () => cdata().cajas[prefs.branch];
  const statusBadge = { ok: 'exito', warn: 'aviso', danger: 'peligro', info: 'info', neutral: 'secundario' };
  const tag = (st) => `<strong class="tag badge badge-${statusBadge[st.tone]}">${esc(st.tag)}</strong>`;

  /* ---------------------------------------------------------------------- */
  /* Enlaces: siempre desde el catálogo (un destino, un nombre)             */
  /* ---------------------------------------------------------------------- */
  function hrefOf(id, params) {
    const d = NAV.DEST[id];
    if (!params) return d.href;
    return d.href + (d.href.includes('?') ? '&' : '?') + new URLSearchParams(params).toString();
  }
  function link(id, o = {}) {
    const d = NAV.DEST[id];
    if (!d) { console.warn('Destino inexistente', id); return ''; }
    const attrs = [`href="${esc(hrefOf(id, o.params))}"`, `data-dest="${esc(id)}"`];
    if (o.cls) attrs.push(`class="${o.cls}"`);
    if (o.variant) attrs.push('data-label-variant');
    if (o.current) attrs.push(`aria-current="${o.current}"`);
    if (o.describedby) attrs.push(`aria-describedby="${o.describedby}"`);
    return `<a ${attrs.join(' ')}>${o.html ?? esc(o.text ?? d.label)}</a>`;
  }
  /* Enlace dentro del contenido: si es la acción fija del rol en la barra
     inferior (móvil), en móvil se muestra como texto para no repetirlo. */
  function contentLink(id, o = {}) {
    if (id !== role().mobileAction) return link(id, o);
    return `<span class="only-wide">${link(id, o)}</span><span class="only-narrow cl-text">${esc(NAV.DEST[id].label)} <span class="cl-hint">(en la barra de abajo)</span></span>`;
  }
  const disclosure = (pid, html, cls = '', extra = '') => `<button type="button" class="${cls}" aria-expanded="false" aria-controls="${pid}" data-disclosure ${extra}>${html}</button>`;

  const icon = (name) => `<i class="bi bi-${name}" aria-hidden="true"></i>`;
  const AREA_ICON = {
    ventas: 'receipt', catalogo: 'tags', compras: 'cart3', stock: 'box-seam',
    finanzas: 'bank', contabilidad: 'journal-text', gastronomia: 'cup-hot',
    produccion: 'diagram-3', servicios: 'wrench-adjustable', proyectos_crm: 'kanban',
    comercial_avz: 'bag-check', creditos: 'cash-stack', rrhh: 'people',
    turismo: 'airplane', configuracion: 'gear', herramientas: 'stars', tienda: 'bag',
  };
  const AREA_TONE = {
    catalogo: 'verde', ventas: 'verde', compras: 'ambar', stock: 'ambar',
    finanzas: 'cian', contabilidad: 'cian', gastronomia: 'ambar', produccion: 'cian',
    servicios: 'cian', proyectos_crm: 'violeta', comercial_avz: 'violeta',
    creditos: 'verde', rrhh: 'violeta', turismo: 'cian', configuracion: '', herramientas: 'verde',
  };
  const AREA_DESC = {
    catalogo: 'Productos, precios, listas, clientes, proveedores y promociones.',
    ventas: 'Facturación con timbrado, pedidos, presupuestos, caja POS y comisiones.',
    compras: 'Órdenes a proveedores, facturas de compra, gastos e importaciones.',
    stock: 'Recepciones, existencias por depósito, costo promedio y transferencias.',
    finanzas: 'Cuentas a cobrar, pagos a proveedores, cajas, bancos y flujo de fondos.',
    contabilidad: 'Libros IVA, Hechauka SET/DNIT, asientos contables y balances.',
    gastronomia: 'Salón, mesas, carta QR, comandas de cocina y pedidos listos.',
    produccion: 'Órdenes de manufactura, consola de taller y consumo de insumos.',
    servicios: 'Órdenes técnicas, agenda de técnicos, guías y asistencia en campo.',
    proyectos_crm: 'Proyectos, tableros Kanban, campañas y atención por WhatsApp.',
    comercial_avz: 'Planes recurrentes, contratos de alquiler, e-commerce y EDI.',
    creditos: 'Solicitudes de crédito, préstamos, intereses y garantías.',
    rrhh: 'Legajos, asistencia, reloj marcador, liquidación de salarios y MTESS.',
    turismo: 'Control fiscal diferenciado de inventario y movimientos de turismo.',
    configuracion: 'Empresa, sucursales, usuarios, permisos, timbrados e impresión.',
    herramientas: 'Asistente inteligente, análisis del negocio y Tienda Negocio360+.',
  };
  const SCREEN_META = {
    '/ventas': ['receipt-cutoff', 'Consultá comprobantes emitidos, saldos y estado de cobro.'],
    '/ventas/crear': ['file-earmark-plus', 'Emití una factura contado o crédito con timbrado vigente.'],
    '/ventas/facturacion-lote': ['files', 'Generá múltiples comprobantes en una sola operación.'],
    '/notas-credito-ventas': ['arrow-return-left', 'Registrá devoluciones o anulaciones parciales de ventas.'],
    '/notas-debito-ventas': ['plus-slash-minus', 'Aplicá cargos adicionales sobre facturas emitidas.'],
    '/canjes-ventas': ['arrow-left-right', 'Gestioná cambios de mercadería vinculados a comprobantes.'],
    '/autorizaciones-pago': ['shield-check', 'Controlá aprobaciones de medios y límites de pago.'],
    '/pedidos': ['clipboard-check', 'Seguimiento de pedidos confirmados listos para facturar o entregar.'],
    '/pedidos/crear': ['clipboard-plus', 'Cargá un nuevo pedido comercial para despacho o facturación.'],
    '/presupuestos': ['file-text', 'Cotizaciones enviadas a clientes y estado de vigencia.'],
    '/presupuestos/crear': ['file-earmark-text', 'Armá una cotización con precios, descuentos y validez.'],
    '/pos': ['shop-window', 'Mostrador táctil para cobrar tickets, abrir y cerrar turnos.'],
    '/caja/jornadas/seleccionar': ['clock-history', 'Turnos abiertos, arqueos multimoneda y cierres diarios.'],
    '/ordenes-compra': ['cart-check', 'Órdenes enviadas a proveedores y estado de recepción.'],
    '/compras/crear': ['cart-plus', 'Cargá facturas de compra y gastos deducibles de proveedores.'],
    '/stock/recepciones-pendientes': ['box-arrow-in-down', 'Ingresá mercadería recibida contra órdenes de compra.'],
    '/stock/inventario': ['boxes', 'Existencias por depósito, mínimos y valuación a costo promedio.'],
    '/stock/transferencias': ['truck', 'Mové stock entre casa matriz, sucursales y depósitos.'],
    '/finanzas/cuentas-cobrar': ['cash-coin', 'Seguimiento de saldos de clientes y facturas vencidas.'],
    '/cobros/crear': ['wallet2', 'Imputá cobros totales o parciales a facturas pendientes.'],
    '/finanzas/cuentas-pagar': ['credit-card', 'Facturas de proveedores, diferencias y vencimientos de pago.'],
    '/pagos/crear': ['send-check', 'Registrá pagos a proveedores desde caja o banco.'],
    '/finanzas/estados-financieros': ['graph-up-arrow', 'Resumen ejecutivo de ingresos, egresos y resultados.'],
    '/finanzas/flujo-mensual': ['bar-chart-line', 'Proyección y seguimiento mensual de entradas y salidas.'],
    '/productos': ['tag', 'Alta y edición de artículos, códigos de barras y precios.'],
    '/contactos': ['person-vcard', 'Base unificada de clientes, proveedores y datos fiscales RUC.'],
    '/contabilidad/libro-ventas': ['journal-check', 'Registro fiscal de ventas gravadas 10 %, 5 % y exentas.'],
    '/contabilidad/libro-compras': ['journal-bookmark', 'Registro fiscal de compras y créditos de IVA.'],
    '/contabilidad/liquidacion-iva': ['calculator', 'Cálculo mensual del débito, crédito y saldo de IVA.'],
    '/rrhh/empleados': ['person-badge', 'Legajos de colaboradores, cargos, sucursales y altas IPS.'],
    '/rrhh/salarios': ['cash-stack', 'Liquidación mensual de sueldos, descuentos y aguinaldo.'],
    '/asistente-voz': ['mic', 'Consultas rápidas por voz o texto sobre la operación diaria.'],
    '/analisis-inteligente': ['bar-chart-steps', 'Indicadores inteligentes, tendencias y alertas del negocio.'],
    '/tienda': ['bag-plus', 'Activá o desactivá rubros y capacidades adicionales de tu empresa.'],
  };
  function screenMeta(d) {
    if (SCREEN_META[d.id]) return SCREEN_META[d.id];
    const lbl = d.label.toLowerCase();
    const secObj = NAV.AREA[d.area]?.sections.find((s) => s.slug === d.section);
    const secName = secObj ? secObj.label.toLowerCase() : NAV.AREA[d.area]?.label.toLowerCase() || '';
    if (d.level === 'N3') return ['sliders', `Configuración y parámetros de ${secName}.`];
    if (/reporte|informe|libro|hechauka|resumen|ranking|estad/.test(lbl)) return ['bar-chart', `Consulta y exportación de ${secName}.`];
    if (/crear|registrar|nuevo|nueva/.test(lbl)) return ['plus-circle', `Carga rápida dentro de ${secName}.`];
    if (/plantilla|logo|formato/.test(lbl)) return ['file-earmark-richtext', `Diseño y formato de documentos de ${secName}.`];
    return [areaIcon(d.area), `Gestión operativa dentro de ${secName}.`];
  }
  const areaIcon = (id) => AREA_ICON[id] || 'grid';
  const iconTile = (name, tone = '') => `<span class="n360-kpi__icono${tone ? ` n360-tono-${tone}` : ''}">${icon(name)}</span>`;

  /* ---------------------------------------------------------------------- */
  /* Router                                                                  */
  /* ---------------------------------------------------------------------- */
  let currentRoute = null;
  let currentPage = null;
  let lastHash = null;
  let firstRender = true;
  let navIntent = null;

  function parse() {
    const raw = location.hash.slice(1) || '/';
    const qi = raw.indexOf('?');
    return { path: (qi < 0 ? raw : raw.slice(0, qi)) || '/', params: new URLSearchParams(qi < 0 ? '' : raw.slice(qi + 1)), hash: location.hash || '#/' };
  }
  function go(hash) { navIntent = 'forward'; if (location.hash === hash) render(); else location.hash = hash; }

  const ROUTES = [
    [/^\/$/, () => pageInicio()],
    [/^\/areas$/, () => pageAreas()],
    [/^\/a\/([a-z_]+)$/, (m) => areaRedirect(m[1])],
    [/^\/a\/([a-z_]+)\/([a-z_-]+)$/, (m) => pageHub(m[1], m[2])],
    [/^\/pantalla(\/.+)$/, (m) => pageScreen(m[1])],
    [/^\/facturas$/, () => pageFacturas()],
    [/^\/cuentas-cobrar$/, () => pageCxC()],
    [/^\/pedidos$/, () => pagePedidos()],
    [/^\/ordenes-compra$/, () => pageOrdenes()],
    [/^\/recepciones$/, () => pageRecepciones()],
    [/^\/inventario$/, () => pageInventario()],
    [/^\/cuentas-pagar$/, () => pageCxP()],
    [/^\/doc\/([a-z]+)\/(\d+)$/, (m) => pageDoc(m[1], m[2])],
    [/^\/cobros\/nuevo$/, () => formCobro()],
    [/^\/pagos\/nuevo$/, () => formPago()],
    [/^\/recepciones\/nueva$/, () => formRecepcion()],
    [/^\/diferencias\/revisar$/, () => formDiferencia()],
    [/^\/facturar$/, () => formFacturar()],
    [/^\/caja$/, () => pageCaja()],
    [/^\/tienda$/, () => pageTienda()],
    [/^\/iva-cierre$/, () => pageIvaWizard()],
    [/^\/nomina-cierre$/, () => pageNominaWizard()],
    [/^\/mapa-tecnico$/, () => pageMapa()],
  ];
  function resolve(r) {
    for (const [re, fn] of ROUTES) {
      const m = r.path.match(re);
      if (m) return fn(m);
    }
    return pageMessage('No encontramos esta página', 'La dirección no corresponde a ninguna pantalla de Negocio360.');
  }

  const main = byId('main');
  const topbar = byId('topbar');
  const localSlot = byId('localnav-slot');
  const bottombar = byId('bottombar');

  function render() {
    currentRoute = parse();
    let page = resolve(currentRoute);
    let guard = 0;
    while (page.redirect && guard++ < 4) { // normaliza sin crear entradas de historial
      history.replaceState(null, '', page.redirect);
      currentRoute = parse();
      page = resolve(currentRoute);
    }
    closeAllPopovers();
    page.origin = lastHash;
    currentPage = page;
    topbar.classList.toggle('topbar--pos', Boolean(page.posMode));
    topbar.innerHTML = renderHeader(page);
    localSlot.innerHTML = renderLocalNav(page);
    bottombar.innerHTML = renderBottom(page);
    const flash = takeFlash();
    main.innerHTML = (flash ? `<div class="flash n360-aviso n360-aviso--exito" role="note">${icon('check-circle-fill')}<span>${esc(flash)}</span></div>` : '') + page.html;
    document.title = `${page.title} · Negocio360`;
    if (page.after) page.after();
    if (page.track) trackRecent(page.track);

    const hash = location.hash || '#/';
    if (firstRender) firstRender = false;
    else if (navIntent === 'forward') { window.scrollTo(0, 0); focusHeading(); }
    else if (!restoreReturn(hash)) { window.scrollTo(0, 0); focusHeading(); }
    if (flash) announce(flash);
    navIntent = null;
    lastHash = hash;
  }
  function focusHeading() { const h = main.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }

  /* Retorno: al volver con Atrás se restaura el foco y el desplazamiento */
  function saveReturn(a) {
    try { sessionStorage.setItem('ret:' + (location.hash || '#/'), JSON.stringify({ href: a.getAttribute('href'), y: window.scrollY })); } catch (e) { /* */ }
  }
  function restoreReturn(hash) {
    let s = null;
    try { s = JSON.parse(sessionStorage.getItem('ret:' + hash)); } catch (e) { /* */ }
    if (!s) return false;
    const el = [...main.querySelectorAll('a[href]')].find((a) => a.getAttribute('href') === s.href);
    if (!el) return false;
    window.scrollTo(0, s.y || 0);
    el.focus({ preventScroll: true });
    return true;
  }

  /* Mensajes de resultado (sobreviven a una navegación) */
  const setFlash = (t) => sessionStorage.setItem('n360v8:flash', t);
  function takeFlash() { const t = sessionStorage.getItem('n360v8:flash'); sessionStorage.removeItem('n360v8:flash'); return t; }
  function announce(text) { const l = byId('live'); l.textContent = ''; setTimeout(() => { l.textContent = text; }, 60); }
  function toast(text) {
    const t = byId('toast');
    t.textContent = text;
    t.classList.add('is-visible');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => t.classList.remove('is-visible'), 3000);
    announce(text);
  }

  /* Recientes (automático) y Favoritos (manual): un solo guardado manual */
  function trackRecent(item) {
    const u = userData();
    u.recents = [{ ...item, company: prefs.company }, ...u.recents.filter((x) => !(x.key === item.key && x.company === prefs.company))].slice(0, 10);
    saveUser(u);
  }
  function favButton(item) {
    const on = userData().favs.some((f) => f.key === item.key && f.company === prefs.company);
    return `<button type="button" class="btn btn-outline-secondary btn-sm fav-btn" aria-pressed="${on}" data-fav='${esc(JSON.stringify(item))}'>${icon('star')}${icon('star-fill')}<span>Favorito</span></button>`;
  }

  /* ---------------------------------------------------------------------- */
  /* Capa 1 · Barra global                                                   */
  /* ---------------------------------------------------------------------- */
  function renderHeader(page) {
    const r = role();
    const co = company();
    const brand = `<span class="n360-marca__logo">${icon('hexagon-fill')}</span><span class="brand-name">Negocio360</span>`;

    /* Modo inmersivo POS (heredado de Original layout.blade.php `modoPos`) */
    if (page.posMode) {
      const caja = cajaOf();
      const turnoTag = caja.estado === 'abierta' ? `Caja abierta · ${caja.apertura}` : 'Caja cerrada';
      return `
        <button type="button" class="skip" data-skip>Saltar al contenido</button>
        <div class="tb-left">
          ${link('home', { cls: 'tb-areas n360-navegacion__modulo', html: `${icon('arrow-left')}<span>Salir del mostrador</span>`, variant: true })}
          <span class="brand n360-marca">${brand}</span>
        </div>
        <div class="tb-pos-status">
          <span class="pos-pill ${caja.estado === 'abierta' ? 'is-open' : ''}">${icon('shop-window')}<span>${esc(turnoTag)}</span></span>
          <span class="pos-scope">${esc(co.short)} · ${esc(branch().name)}</span>
        </div>
        <div class="tb-tools">
          <button type="button" class="tb-search n360-buscador__entrada" data-open-palette aria-label="Buscar" aria-keyshortcuts="Control+K Meta+K">${icon('search')}<span class="tb-search-text">Buscar</span><kbd class="n360-kbd" aria-hidden="true">Ctrl K</kbd></button>
          <div class="dd">${disclosure('pnl-cuenta', `<span class="n360-avatar" aria-hidden="true">${esc(r.initials)}</span>`, 'tb-avatar n360-usuario', `aria-label="Cuenta de ${esc(r.name)}"`)}
            <div class="popover popover--right" id="pnl-cuenta" hidden>
              <p class="pop-strong">${esc(r.name)}</p><p class="pop-sub">${esc(r.label)} · ${esc(scopeText())}</p>
              <ul class="pop-list"><li><button type="button" class="pop-btn" data-toast="La maqueta no cierra sesión.">Cerrar sesión</button></li></ul>
            </div></div>
        </div>`;
    }

    const cores = NAV.AREAS.filter((a) => a.core && canArea(a.id));
    const rubros = NAV.AREAS.filter((a) => a.group === 'rubros' && canArea(a.id));
    const cur = (id) => (page.area === id ? 'true' : null);
    let rubrosHtml = '';
    const areaLink = (a) => link('area:' + a.id, {
      cls: 'tb-link n360-navegacion__modulo' + (cur(a.id) ? ' activo' : ''),
      current: cur(a.id), html: `${icon(areaIcon(a.id))}<span>${esc(a.label)}</span>`,
    });
    if (rubros.length === 1) rubrosHtml = `<li>${areaLink(rubros[0])}</li>`;
    else if (rubros.length > 1) {
      const active = rubros.some((a) => a.id === page.area);
      rubrosHtml = `<li class="dd">${disclosure('pnl-rubros', `${icon('layers')}<span>Rubros</span>${icon('chevron-down')}`, 'tb-link n360-navegacion__modulo' + (active ? ' activo' : ''))}
        <div class="popover" id="pnl-rubros" hidden><ul class="pop-list">${rubros.map((a) => `<li>${link('area:' + a.id, { current: cur(a.id) })}</li>`).join('')}</ul></div></li>`;
    }
    const creates = NAV.CREATE.filter(canDest);
    const favs = userData().favs.filter((f) => f.company === prefs.company);
    const notifs = cdata().notificaciones || [];
    const unread = notifs.filter((n) => !n.leida).length;

    return `
      <button type="button" class="skip" data-skip>Saltar al contenido</button>
      <div class="tb-left">
        ${link('areas', { cls: 'tb-areas n360-navegacion__modulo', html: `${icon('grid')}<span>Áreas</span>`, current: page.kind === 'directory' ? 'page' : null })}
        ${link('home', { cls: 'brand n360-marca', html: `${brand}<span class="sr-only"> · Inicio</span>`, current: page.kind === 'home' ? 'page' : null, variant: true })}
        <span class="brand brand--static n360-marca">${brand}</span>
      </div>
      <nav class="tb-nav" aria-label="Áreas frecuentes">
        <ul>${cores.map((a) => `<li>${areaLink(a)}</li>`).join('')}${rubrosHtml}</ul>
      </nav>
      <div class="tb-tools">
        <button type="button" class="tb-search n360-buscador__entrada" data-open-palette aria-label="Buscar" aria-keyshortcuts="Control+K Meta+K">${icon('search')}<span class="tb-search-text">Buscar</span><kbd class="n360-kbd" aria-hidden="true">Ctrl K</kbd></button>
        ${creates.length ? `<div class="dd">${disclosure('pnl-crear', `${icon('plus-lg')}<span>Crear</span>${icon('chevron-down')}`, 'tb-create btn btn-secondary', 'aria-label="Crear"')}
          <div class="popover popover--right" id="pnl-crear" hidden><ul class="pop-list">${creates.map((id) => `<li>${link(id, { text: NAV.DEST[id].fullLabel })}</li>`).join('')}</ul></div></div>` : ''}
        <div class="dd">${disclosure('pnl-favs', `${icon('star')}${favs.length ? `<span class="tb-count" aria-hidden="true">${favs.length}</span>` : ''}`, 'tb-icon n360-icono-btn', `aria-label="Favoritos${favs.length ? ` (${favs.length})` : ''}" title="Favoritos"`)}
          <div class="popover popover--right" id="pnl-favs" hidden>
            ${favs.length ? `<ul class="pop-list">${favs.map((f) => `<li><a href="${esc(f.href)}" data-dest="${esc(f.dest || f.key)}" data-label-variant>${esc(f.label)}</a><span class="pop-sub">${esc(f.sub || '')}</span></li>`).join('')}</ul>`
              : '<p class="pop-empty">Todavía no marcaste favoritos. Usá ☆ Favorito en cualquier pantalla o documento.</p>'}
          </div></div>
        <div class="dd">${disclosure('pnl-notifs', `${icon('bell')}${unread ? `<span class="tb-count tb-count--notif" aria-hidden="true">${unread}</span>` : ''}`, 'tb-icon n360-icono-btn', `aria-label="Notificaciones${unread ? ` (${unread} sin leer)` : ''}" title="Notificaciones del sistema"`)}
          <div class="popover popover--right" id="pnl-notifs" hidden>
            <div class="pop-notif-head"><span class="pop-group" style="margin:0;">Avisos del sistema</span>${unread ? '<button type="button" class="pop-mark-read" data-mark-notifs>Marcar leídos</button>' : ''}</div>
            ${notifs.length ? `<ul class="pop-notif-list">${notifs.map((n) => `<li class="${n.leida ? 'is-read' : ''}"><strong>${esc(n.titulo)}</strong><span>${esc(n.detalle)}</span></li>`).join('')}</ul>`
              : '<p class="pop-empty">No hay avisos nuevos.</p>'}
          </div></div>
        <div class="dd">${disclosure('pnl-ctx', `${icon('building')}<span class="tb-scope"><span class="sr-only">Empresa y sucursal: </span><strong class="ctx-co">${esc(co.short)}</strong><small class="ctx-br">${esc(branch().name)}</small></span>${icon('chevron-down')}`, 'tb-ctx')}
          <div class="popover popover--right" id="pnl-ctx" hidden>
            ${NAV.COMPANIES.map((c) => `<p class="pop-group">${esc(c.name)}</p><ul class="pop-list">${c.branches.map((b) => {
              const on = c.id === prefs.company && b.id === prefs.branch;
              return `<li><button type="button" class="pop-btn" data-set-context="${c.id}|${b.id}" aria-current="${on}">${esc(b.name)}${on ? ' <span class="pop-sub">(actual)</span>' : ''}</button></li>`;
            }).join('')}</ul>`).join('')}
          </div></div>
        <div class="dd">${disclosure('pnl-cuenta', `<span class="n360-avatar" aria-hidden="true">${esc(r.initials)}</span>`, 'tb-avatar n360-usuario', `aria-label="Cuenta de ${esc(r.name)}"`)}
          <div class="popover popover--right" id="pnl-cuenta" hidden>
            <p class="pop-strong">${esc(r.name)}</p><p class="pop-sub">${esc(r.label)} · ${esc(scopeText())}</p>
            <ul class="pop-list">${canArea('configuracion') ? `<li>${link('area:configuracion')}</li>` : ''}
            <li><button type="button" class="pop-btn" data-toast="La maqueta no cierra sesión.">Cerrar sesión</button></li></ul>
          </div></div>
      </div>`;
  }

  /* Capa 2 · Secciones del área activa (navegación local) */
  function renderLocalNav(page) {
    if (!page.area || page.posMode) return '';
    const a = NAV.AREA[page.area];
    const secs = a.sections.filter((s) => canSection(a.id, s.slug));
    const isHub = page.kind === 'hub';
    const item = (s) => link('sec:' + a.id + '/' + s.slug, { cls: 'ln-link tab-btn', current: page.section === s.slug ? (isHub ? 'page' : 'true') : null });
    const cur = secs.find((s) => s.slug === page.section);
    let body = '';
    if (secs.length > 1) {
      body = `<ul class="ln-list">${secs.map((s) => `<li>${item(s)}</li>`).join('')}</ul>
        <div class="dd ln-mobile">${disclosure('pnl-secciones', `<span>Sección: ${esc(cur ? cur.label : 'elegir')}</span>${icon('chevron-down')}`, 'ln-toggle btn btn-outline-secondary')}
          <div class="popover" id="pnl-secciones" hidden><ul class="pop-list">${secs.map((s) => `<li>${item(s)}</li>`).join('')}</ul></div></div>`;
    } else if (secs.length === 1 && !isHub) {
      body = `<ul class="ln-list ln-list--single"><li>${item(secs[0])}</li></ul>`;
    }
    return `<nav class="localnav" aria-label="Secciones de ${esc(a.label)}"><div class="ln-inner"><span class="ln-area">${icon(areaIcon(a.id))}${esc(a.label)}</span>${body}</div></nav>`;
  }

  /* Barra inferior (solo en anchos chicos): Inicio · Áreas · acción del rol · Buscar */
  function renderBottom(page) {
    const act = role().mobileAction;
    const ok = act && canDest(act);
    return `<ul>
      <li>${link('home', { cls: 'bb-item', html: `${icon('house')}<span>Inicio</span>`, current: page.kind === 'home' ? 'page' : null })}</li>
      <li>${link('areas', { cls: 'bb-item', html: `${icon('grid')}<span>Áreas</span>`, current: page.kind === 'directory' ? 'page' : null })}</li>
      ${ok ? `<li>${link(act, { cls: 'bb-item bb-item--role', html: `${icon(areaIcon(NAV.DEST[act].area))}<span>${esc(NAV.DEST[act].label)}</span>` })}</li>` : ''}
      <li><button type="button" class="bb-item" data-open-palette>${icon('search')}<span>Buscar</span></button></li>
    </ul>`;
  }

  /* ---------------------------------------------------------------------- */
  /* Páginas genéricas                                                       */
  /* ---------------------------------------------------------------------- */
  function pageMessage(title, text, extra = '') {
    return { title, html: `<div class="page"><header class="page-head"><h1 tabindex="-1">${esc(title)}</h1></header><p class="lead">${text}</p>${extra}</div>` };
  }
  function noAccess(areaId) {
    if (areaId && !areaEnabled(areaId)) {
      return pageMessage('Área no activada', `«${esc(NAV.AREA[areaId].label)}» no está activada en ${esc(company().name)}. Se activa desde Tienda Negocio360+.`);
    }
    return pageMessage('No disponible con tu acceso', `Tu rol (${esc(role().label)}) no incluye esta pantalla. Si la necesitás, pedí acceso a quien administra la empresa.`);
  }

  function areaRedirect(areaId) {
    if (!NAV.AREA[areaId]) return pageMessage('No encontramos esta página', 'El área no existe.');
    const s = firstSection(areaId);
    if (!s) return noAccess(areaId);
    return { redirect: `#/a/${areaId}/${s.slug}` };
  }

  /* ---------------------------------------------------------------------- */
  /* Capa 3 · Inicio por rol: Para hacer ahora · Cómo va · Retomar           */
  /* ---------------------------------------------------------------------- */
  function queueItems() {
    const c = cdata();
    const b = prefs.branch;
    const items = [];
    const add = (o) => items.push(o);

    if (hasOp('caja.operar') && canDest('/pos')) {
      const caja = cajaOf();
      if (caja.estado === 'cerrada') add({ id: 'caja', html: link('/pos', { text: 'Abrir caja', variant: true }), meta: `La caja de ${branch().name} está cerrada.`, tone: 'warn', rank: 1 });
      else add({ id: 'caja', html: link('/pos', { text: 'Continuar en punto de venta', variant: true }), meta: `Caja abierta desde las ${caja.apertura} · ${caja.tickets.length} ${plural(caja.tickets.length, 'ticket', 'tickets')}`, tone: 'info', rank: 1 });
    }
    if (hasOp('cobro.registrar') && canDest('/finanzas/cuentas-cobrar')) {
      const v = c.facturas.filter((f) => f.branch === b && fvState(f).code === 'vencida');
      if (v.length) add({ id: 'venc', html: link('sub:cxc-vencidas', { text: `${v.length} ${plural(v.length, 'factura vencida', 'facturas vencidas')}`, variant: true }), meta: `${gs(sum(v, (f) => fvState(f).saldo))} por cobrar`, tone: 'danger', rank: 0 });
    }
    if (hasOp('fprov.aprobar') && canDoc('fp')) {
      c.fprov.filter((fp) => fp.branch === b && fpState(fp).code === 'diferencia').forEach((fp) => {
        const st = fpState(fp);
        add({ id: 'dif' + fp.id, html: docLink('fp', fp, { text: `Revisar diferencia en ${fp.folio}` }), meta: `${fp.proveedor}: facturadas ${st.cant} u., recibidas ${st.recv}`, tone: 'danger', rank: 0 });
      });
    }
    if (hasOp('pago.registrar') && canDoc('fp')) {
      c.fprov.filter((fp) => fp.branch === b && fpState(fp).payable > 0).forEach((fp) => {
        add({ id: 'pago' + fp.id, html: docLink('fp', fp, { text: `Pagar ${fp.folio}` }), meta: `${fp.proveedor} · ${gs(fpState(fp).payable)} · vence el ${fdate(fp.vence)}`, tone: 'warn', rank: 2 });
      });
    }
    if (hasOp('venta.crear') && canDest('/pedidos')) {
      const ap = c.pedidos.filter((p) => p.branch === b && p.estado === 'aprobado');
      if (ap.length === 1) add({ id: 'ped', html: docLink('ped', ap[0], { text: `Facturar ${ap[0].folio}` }), meta: `${ap[0].cliente} · ${gs(totalOf(ap[0]))}`, tone: 'info', rank: 3 });
      else if (ap.length > 1) add({ id: 'ped', html: link('sub:ped-aprobados', { text: `${ap.length} pedidos por facturar`, variant: true }), meta: 'Aprobados por el cliente', tone: 'info', rank: 3 });
    }
    if (hasOp('recepcion.registrar') && canDest('/stock/recepciones-pendientes')) {
      const pend = c.ordenes.filter((o) => o.branch === b && ocState(o).pend > 0);
      if (pend.length === 1) { const st = ocState(pend[0]); add({ id: 'rec', html: docLink('oc', pend[0], { text: `Recibir ${pend[0].folio}` }), meta: `${st.pend} u. pendientes de ${pend[0].proveedor}`, tone: 'warn', rank: 2 }); }
      else if (pend.length > 1) add({ id: 'rec', html: link('/stock/recepciones-pendientes', { text: `${pend.length} órdenes por recibir`, variant: true }), meta: 'Mercadería en camino', tone: 'warn', rank: 2 });
    }
    if ((hasOp('recepcion.registrar') || prefs.role === 'dueno') && canDest('/stock/inventario')) {
      const bajo = c.productos.filter((p) => (p.stock[b] || 0) < p.minimo);
      if (bajo.length) add({ id: 'bajo', html: link('sub:inv-bajo', { text: `${bajo.length} ${plural(bajo.length, 'producto bajo el mínimo', 'productos bajo el mínimo')}`, variant: true }), meta: bajo.slice(0, 2).map((p) => p.nombre).join(', ') + (bajo.length > 2 ? '…' : ''), tone: 'warn', rank: 4 });
    }
    if (prefs.role === 'contador' && canDest('/contabilidad/liquidacion-iva') && !c.cierres?.iva) add({ id: 'iva', html: link('/contabilidad/liquidacion-iva', { text: 'Cerrar el IVA de diciembre', variant: true }), meta: 'Libros de ventas y compras en borrador', tone: 'info', rank: 3 });
    if (prefs.role === 'rrhh' && canDest('/rrhh/salarios') && !c.cierres?.nomina) add({ id: 'nom', html: link('/rrhh/salarios', { text: 'Revisar la liquidación de diciembre', variant: true }), meta: 'Incluye aguinaldo · 18 personas', tone: 'info', rank: 1 });
    if (prefs.role === 'vendedor' && canDest('/presupuestos')) add({ id: 'pres', html: link('/presupuestos', { text: '3 presupuestos vencen esta semana', variant: true }), meta: 'Seguimiento comercial', tone: 'info', rank: 4 });
    return items.sort((x, y) => x.rank - y.rank).slice(0, 5);
  }

  function kpisFor() {
    const c = cdata();
    const b = prefs.branch;
    const facturas = c.facturas.filter((f) => f.branch === b);
    const caja = cajaOf();
    const ticketsTotal = sum(caja.tickets, (t) => t.total);
    const ventasMes = sum(facturas.filter((f) => f.fecha >= '2026-12-01'), totalOf) + ticketsTotal;
    const porCobrar = sum(facturas, (f) => fvState(f).saldo);
    const vencido = sum(facturas.filter((f) => fvState(f).code === 'vencida'), (f) => fvState(f).saldo);
    const porPagar = sum(c.fprov.filter((fp) => fp.branch === b), (fp) => { const s = fpState(fp); return s.total - s.paid; });
    const inv = sum(c.productos, (p) => (p.stock[b] || 0) * p.costo);
    const saldoFondos = sum((c.cuentasFondos || []).filter((cf) => cf.branch === b), (cf) => cf.saldo) + ticketsTotal;
    const factMesCount = facturas.filter((f) => f.fecha >= '2026-12-01').length;
    const vencCount = facturas.filter((f) => fvState(f).code === 'vencida').length;
    const difCount = c.fprov.filter((fp) => fp.branch === b && fpState(fp).code === 'diferencia').length;
    const bajoCount = c.productos.filter((p) => (p.stock[b] || 0) < p.minimo).length;
    switch (prefs.role) {
      case 'dueno': return { list: [
        ['Ventas de diciembre', gs(ventasMes), 'receipt', 'verde', `${factMesCount} ${plural(factMesCount, 'factura', 'facturas')} + caja del turno`],
        ['Por cobrar', gs(porCobrar), 'cash-coin', 'ambar', vencCount ? `${vencCount} ${plural(vencCount, 'vencida', 'vencidas')} (${gs(vencido)})` : 'Sin facturas vencidas'],
        ['Saldo en cuentas', gs(saldoFondos), 'bank', 'cian', `Cajas y bancos · Por pagar: ${gs(porPagar)}`],
        ['Inventario a costo', gs(inv), 'box-seam', 'violeta', bajoCount ? `${bajoCount} ${plural(bajoCount, 'producto', 'productos')} bajo el mínimo` : 'Stock dentro del umbral'],
      ], foot: '/finanzas/estados-financieros' };
      case 'cajero': return { list: caja.estado === 'abierta'
        ? [['Ventas de tu turno', gs(ticketsTotal), 'cash-coin', 'verde', `Apertura ${caja.apertura}`], ['Tickets emitidos', String(caja.tickets.length), 'receipt', 'cian', 'Comprobantes del turno']]
        : [['Último cierre', caja.ultimoCierre ? `${gs(caja.ultimoCierre.total)} · ${caja.ultimoCierre.tickets} tickets` : 'Sin cierres hoy', 'door-closed', 'cian', 'Jornada de caja']] };
      case 'vendedor': return { list: [['Pedidos por facturar', String(c.pedidos.filter((p) => p.branch === b && p.estado === 'aprobado').length), 'clipboard-check', 'ambar', 'Aprobados por clientes'], ['Facturado en diciembre', gs(sum(facturas.filter((f) => f.fecha >= '2026-12-01'), totalOf)), 'receipt', 'verde', `${factMesCount} comprobantes emitidos`]] };
      case 'deposito': return { list: [['Unidades por recibir', String(sum(c.ordenes.filter((o) => o.branch === b), (o) => ocState(o).pend)), 'truck', 'ambar', 'Órdenes de compra abiertas'], ['Inventario a costo', gs(inv), 'box-seam', 'cian', bajoCount ? `${bajoCount} bajo el mínimo` : 'Stock saludable']] };
      case 'finanzas': return { list: [['Saldo en cuentas', gs(saldoFondos), 'bank', 'verde', 'Cajas y bancos de sucursal'], ['Por cobrar', gs(porCobrar), 'cash-coin', 'cian', 'Cartera activa'], ['Vencido', gs(vencido), 'hourglass-split', 'rojo', `${vencCount} ${plural(vencCount, 'factura vencida', 'facturas vencidas')}`], ['Por pagar', gs(porPagar), 'credit-card', 'ambar', difCount ? `${difCount} con diferencia` : 'Al día']], foot: '/finanzas/flujo-mensual' };
      case 'contador': return { list: [['IVA débito estimado', gs(Math.round(ventasMes / 11)), 'journal-minus', 'ambar', 'Base ventas del período'], ['IVA crédito estimado', gs(Math.round(sum(c.fprov.filter((fp) => fp.fecha >= '2026-12-01'), (fp) => fp.cant * fp.precio) / 11)), 'journal-plus', 'verde', 'Base compras registradas']], foot: '/contabilidad/libro-ventas' };
      case 'rrhh': return { list: [['Personal activo', '18', 'people', 'cian', 'Legajos vigentes IPS'], ['Horas extra del mes', '42 h', 'clock-history', 'ambar', 'Acumulado diciembre']] };
      default: return { list: [] };
    }
  }

  function firstTaskText(queue) {
    const t = {
      vendedor: { text: 'Para empezar, buscá un producto y su precio en', dest: '/productos' },
      rrhh: { text: 'Para empezar, revisá los legajos en', dest: '/rrhh/empleados' },
    }[prefs.role];
    if (t && canDest(t.dest) && !queue.some((q) => q.html.includes(`data-dest="${t.dest}"`))) return `${t.text} ${link(t.dest)}.`;
    if (queue.length) return 'Empezá por el primer pendiente de «Para hacer ahora». Todo lo demás está en «Áreas» o en «Buscar» (Ctrl K).';
    return 'Todas las funciones de tu puesto están en «Áreas». Si sabés el nombre, usá «Buscar» (Ctrl K).';
  }

  function pageInicio() {
    const r = role();
    const hour = new Date().getHours();
    const saludo = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches';
    const fecha = new Date(TODAY + 'T12:00:00').toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const setup = prefs.empresaNueva && prefs.role === 'dueno';
    const queue = setup ? [] : queueItems();
    const k = kpisFor();
    const u = userData();
    const heading = (id, name, glyph) => `<header class="tarjeta-cabecera"><h2 class="tarjeta-titulo" id="${id}">${icon(glyph)}${name}</h2></header>`;

    let block1;
    if (setup) {
      const t = (dest, label, status, cls = '') => `<li class="tl-item ${cls}">${dest && canDest(dest) ? link(dest, { text: label, variant: true, describedby: 'st-' + dest.replace(/\W/g, '') }) : `<span>${esc(label)}</span>`}<span class="tl-status ${cls}" id="st-${(dest || label).replace(/\W/g, '')}">${esc(status)}</span></li>`;
      block1 = `<section class="tarjeta card--queue" aria-labelledby="h-setup">${heading('h-setup', 'Puesta en marcha', 'list-check')}
        <div class="tarjeta-cuerpo"><p class="card-sub">2 de 5 completadas. Podés hacerlas en el orden que te convenga.</p>
        <ul class="tasklist">${t('/empresas', 'Datos de la empresa', 'Completada', 'is-done')}${t('/timbrados', 'Timbrado y numeración', 'Completada', 'is-done')}
        ${t('/productos', 'Cargar productos y precios', 'En curso')}${t('/puntos-venta', 'Configurar la caja de la sucursal', 'Sin empezar')}
        ${t(null, 'Registrar la primera venta', 'Se habilita al configurar la caja', 'is-blocked')}</ul></div></section>`;
    } else {
      const queueIcons = { danger: ['exclamation-circle', 'rojo'], warn: ['clock-history', 'ambar'], info: ['clipboard-check', 'cian'] };
      block1 = `<section class="tarjeta card--queue" aria-labelledby="h-queue">${heading('h-queue', 'Para hacer ahora', 'list-check')}
        ${queue.length ? `<ol class="queue">${queue.map((q, i) => {
          /* Si el pendiente lleva al mismo destino que la acción fija del rol en la
             barra inferior (móvil), en móvil se describe sin repetir el enlace. */
          const dest = (q.html.match(/data-dest="([^"]+)"/) || [])[1];
          const mob = role().mobileAction;
          const narrow = dest && dest === mob
            ? `<span class="q-main only-narrow"><span class="q-text">${q.html.replace(/<[^>]+>/g, '')}</span> <span class="q-hint">Abrilo con «${esc(NAV.DEST[mob].label)}», en la barra de abajo.</span></span>` : '';
          return `<li class="q-item${i === 0 ? ` q-item--priority q-item--${q.tone}` : ''}">${iconTile(...queueIcons[q.tone])}<div class="q-content">${i === 0 ? '<span class="q-flag">Prioridad</span>' : ''}<span class="q-main${narrow ? ' only-wide' : ''}">${q.html}</span>${narrow}<span class="q-meta">${esc(q.meta)}</span></div>${icon('chevron-right')}</li>`;
        }).join('')}</ol>`
          : `<p class="tarjeta-cuerpo empty mb-0">Estás al día en ${esc(branch().name)}. No hay pendientes para tu puesto.</p>`}
      </section>`;
    }

    const block2 = `<section class="home-metrics" aria-labelledby="h-kpi">
      <header class="home-section-head"><div><h2 class="n360-seccion-titulo" id="h-kpi">Cómo va el negocio</h2><p class="card-sub">Diciembre 2026 · ${esc(branch().name)}</p></div>
        ${!setup && k.foot && canDest(k.foot) ? link(k.foot, { cls: 'btn btn-outline-secondary btn-sm' }) : ''}</header>
      ${setup ? '<p class="tarjeta empty">Los indicadores aparecen cuando registres las primeras ventas.</p>'
        : `<dl class="n360-kpis">${k.list.map(([l, v, glyph, tone, note]) => `<div class="n360-kpi n360-kpi--${tone}"><dt class="metrica-etiqueta">${iconTile(glyph, tone)}${esc(l)}</dt><dd class="n360-kpi__valor">${esc(v)}</dd>${note ? `<dd class="n360-kpi__nota">${esc(note)}</dd>` : ''}</div>`).join('')}</dl>`}
      </section>`;

    const queueHrefs = queue.map((q) => (q.html.match(/href="([^"]+)"/) || [])[1]);
    const seen = new Set();
    const resume = [...u.favs.filter((f) => f.company === prefs.company).map((f) => ({ ...f, fav: true })), ...u.recents.filter((x) => x.company === prefs.company)]
      .filter((x) => { if (seen.has(x.key) || queueHrefs.includes(esc(x.href)) || (x.dest && x.dest === r.mobileAction)) return false; seen.add(x.key); return true; })
      .slice(0, 6);
    const block3 = `<section class="tarjeta" aria-labelledby="h-resume">${heading('h-resume', 'Retomar', 'clock-history')}
      <div class="tarjeta-cuerpo">${resume.length ? `<ul class="resume lista-elementos">${resume.map((x) => `<li><a href="${esc(x.href)}" data-dest="${esc(x.dest || x.key)}" data-label-variant>${esc(x.label)}</a><span class="r-meta">${esc(x.sub || '')}${x.fav ? ' · ★ favorito' : ''}</span></li>`).join('')}</ul>`
        : `<div class="resume-guide">${iconTile('compass', 'cian')}<p class="first-task mb-0">${firstTaskText(queue)}</p></div>`}</div>
      </section>`;

    const heroBtns = [];
    if (canDest('/asistente-voz')) heroBtns.push(link('/asistente-voz', { cls: 'btn btn-primary btn-sm', html: `${icon('mic-fill')}<span>${esc(NAV.DEST['/asistente-voz'].label)}</span>` }));
    if (canDest('/analisis-inteligente')) heroBtns.push(link('/analisis-inteligente', { cls: 'btn btn-outline-secondary btn-sm', html: `${icon('bar-chart-line')}<span>${esc(NAV.DEST['/analisis-inteligente'].label)}</span>` }));

    return {
      kind: 'home', title: 'Inicio',
      html: `<div class="page page--home">
        <header class="n360-inicio-portada">
          <div class="n360-inicio-portada__contenido">
            <h1 tabindex="-1">${saludo}, ${esc(r.first)}</h1>
            <p>${esc(fecha.charAt(0).toUpperCase() + fecha.slice(1))}</p>
            ${heroBtns.length ? `<div class="n360-inicio-portada__acciones">${heroBtns.join('')}</div>` : ''}
          </div>
          <div class="home-context">${iconTile('person-badge', 'cian')}<div><strong>${esc(r.label)}</strong><span>${esc(scopeText())}</span></div></div>
        </header>
        <div class="home-grid">${block1}${block2}${block3}</div></div>`,
    };
  }

  /* ---------------------------------------------------------------------- */
  /* Directorio «Áreas»: el mapa completo, una sola vez                     */
  /* ---------------------------------------------------------------------- */
  function pageAreas() {
    const open = currentRoute.params.get('abrir');
    const groups = NAV.GROUPS.map((g) => {
      const areas = NAV.AREAS.filter((a) => a.group === g.id && canArea(a.id));
      if (!areas.length) return '';
      return `<section class="dir-group" aria-labelledby="g-${g.id}"><h2 id="g-${g.id}">${esc(g.label)}</h2>
        ${areas.map((a) => {
          const secs = a.sections.filter((s) => canSection(a.id, s.slug));
          return `<details class="dir-area tarjeta" id="dir-${a.id}"${open === a.id ? ' open' : ''}>
            <summary>${iconTile(areaIcon(a.id), AREA_TONE[a.id] || 'cian')}<div class="dir-head-text"><span class="dir-name">${esc(a.label)}</span>${AREA_DESC[a.id] ? `<span class="dir-desc">${esc(AREA_DESC[a.id])}</span>` : ''}</div>${icon('chevron-down')}</summary>
            <div class="dir-body">${secs.map((s) => {
              const screens = (NAV.SCREENS[a.id + '/' + s.slug] || []).filter((d) => canDest(d.id));
              return `<div class="dir-sec"><h3>${link('sec:' + a.id + '/' + s.slug)}</h3>
                <ul class="dir-list">${screens.map((d) => `<li>${contentLink(d.id)}</li>`).join('')}</ul></div>`;
            }).join('')}</div></details>`;
        }).join('')}</section>`;
    }).join('');
    const off = NAV.AREAS.filter((a) => a.group === 'rubros' && !areaEnabled(a.id));
    const noRole = NAV.AREAS.filter((a) => areaEnabled(a.id) && !canArea(a.id));
    return {
      kind: 'directory', title: 'Áreas',
      html: `<div class="page page--dir">
        <header class="page-head"><div class="ph-row"><h1 tabindex="-1">Áreas</h1>
          <button type="button" class="btn btn-outline-secondary ph-cta" data-toggle-all>Abrir todas</button></div>
          <p class="page-sub">Todo lo que tu acceso permite usar en ${esc(company().name)}, ordenado por área y sección.</p></header>
        <div class="dir-grid">${groups}</div>
        ${off.length ? `<section class="dir-group dir-group--muted" aria-labelledby="g-off"><h2 id="g-off">Rubros no activados en esta empresa</h2>
          <p>${off.map((a) => esc(a.label)).join(', ')}. Se activan desde Tienda Negocio360+ (en Herramientas).</p></section>` : ''}
        ${noRole.length ? `<p class="dir-note">Tu rol no incluye: ${noRole.map((a) => esc(a.label)).join(', ')}. Si las necesitás, pedí acceso a quien administra la empresa.</p>` : ''}
      </div>`,
    };
  }

  /* Hub de sección: sus pantallas, con estado vivo en las listas de trabajo */
  function destStatus(id) {
    const c = cdata();
    const b = prefs.branch;
    switch (id) {
      case '/ventas': { const n = c.facturas.filter((f) => f.branch === b && fvState(f).code !== 'cobrada').length; return n ? `${n} pendientes de cobro` : ''; }
      case '/finanzas/cuentas-cobrar': { const n = c.facturas.filter((f) => f.branch === b && fvState(f).code === 'vencida').length; return n ? `${n} ${plural(n, 'vencida', 'vencidas')}` : 'Al día'; }
      case '/pedidos': { const n = c.pedidos.filter((p) => p.branch === b && p.estado === 'aprobado').length; return n ? `${n} por facturar` : ''; }
      case '/ordenes-compra':
      case '/stock/recepciones-pendientes': { const n = c.ordenes.filter((o) => o.branch === b && ocState(o).pend > 0).length; return n ? `${n} por recibir` : ''; }
      case '/stock/inventario': { const n = c.productos.filter((p) => (p.stock[b] || 0) < p.minimo).length; return n ? `${n} bajo el mínimo` : ''; }
      case '/finanzas/cuentas-pagar': { const s = c.fprov.filter((fp) => fp.branch === b).map((fp) => fpState(fp)); const d = s.filter((x) => x.code === 'diferencia').length; const p = s.filter((x) => x.payable > 0).length; return [d && `${d} con diferencia`, p && `${p} por pagar`].filter(Boolean).join(' · '); }
      case '/pos': return cajaOf().estado === 'abierta' ? 'Caja abierta' : 'Caja cerrada';
      default: return '';
    }
  }
  function hubSummaryMetrics(areaId, slug) {
    const c = cdata();
    const b = prefs.branch;
    const key = `${areaId}/${slug}`;
    if (key === 'ventas/facturacion') {
      const f = c.facturas.filter((x) => x.branch === b);
      const pend = f.filter((x) => fvState(x).code !== 'cobrada');
      const venc = f.filter((x) => fvState(x).code === 'vencida');
      return [
        ['Emitidas en sucursal', String(f.length), 'receipt', 'cian'],
        ['Pendientes de cobro', gs(sum(pend, (x) => fvState(x).saldo)), 'cash-coin', 'ambar'],
        ['Vencidas', `${venc.length} (${gs(sum(venc, (x) => fvState(x).saldo))})`, 'exclamation-circle', venc.length ? 'rojo' : 'verde'],
      ];
    }
    if (key === 'ventas/pedidos') {
      const p = c.pedidos.filter((x) => x.branch === b);
      const ap = p.filter((x) => x.estado === 'aprobado');
      return [
        ['Pedidos activos', String(p.length), 'clipboard-check', 'cian'],
        ['Listos para facturar', String(ap.length), 'file-earmark-check', ap.length ? 'ambar' : 'verde'],
        ['Monto pendiente', gs(sum(ap, totalOf)), 'cash-coin', 'verde'],
      ];
    }
    if (key === 'ventas/caja') {
      const cj = cajaOf();
      return [
        ['Estado del turno', cj.estado === 'abierta' ? `Abierta (${cj.apertura})` : 'Caja cerrada', 'shop-window', cj.estado === 'abierta' ? 'verde' : 'ambar'],
        ['Tickets del turno', String(cj.tickets.length), 'receipt', 'cian'],
        ['Cobrado en caja', gs(sum(cj.tickets, (t) => t.total)), 'cash-coin', 'verde'],
      ];
    }
    if (key === 'compras/ordenes') {
      const oc = c.ordenes.filter((x) => x.branch === b);
      const pend = oc.filter((x) => ocState(x).pend > 0);
      return [
        ['Órdenes activas', String(oc.length), 'cart3', 'cian'],
        ['Pendientes de recibir', String(pend.length), 'truck', pend.length ? 'ambar' : 'verde'],
        ['Unidades por ingresar', `${sum(oc, (x) => ocState(x).pend)} u.`, 'box-seam', 'cian'],
      ];
    }
    if (key === 'stock/inventario') {
      const inv = sum(c.productos, (p) => (p.stock[b] || 0) * p.costo);
      const bajo = c.productos.filter((p) => (p.stock[b] || 0) < p.minimo).length;
      return [
        ['Artículos en catálogo', String(c.productos.length), 'boxes', 'cian'],
        ['Bajo el mínimo', String(bajo), 'exclamation-triangle', bajo ? 'ambar' : 'verde'],
        ['Valoración a costo', gs(inv), 'cash-coin', 'verde'],
      ];
    }
    if (key === 'finanzas/cobros') {
      const f = c.facturas.filter((x) => x.branch === b);
      const saldo = sum(f, (x) => fvState(x).saldo);
      const venc = f.filter((x) => fvState(x).code === 'vencida');
      return [
        ['Saldo por cobrar', gs(saldo), 'cash-coin', 'cian'],
        ['Facturas vencidas', String(venc.length), 'exclamation-circle', venc.length ? 'rojo' : 'verde'],
        ['Monto vencido', gs(sum(venc, (x) => fvState(x).saldo)), 'hourglass-split', venc.length ? 'rojo' : 'verde'],
      ];
    }
    if (key === 'finanzas/pagos') {
      const fp = c.fprov.filter((x) => x.branch === b);
      const dif = fp.filter((x) => fpState(x).code === 'diferencia').length;
      const tot = sum(fp, (x) => { const s = fpState(x); return s.total - s.paid; });
      return [
        ['Comprobantes', String(fp.length), 'file-earmark-text', 'cian'],
        ['Con diferencia', String(dif), 'exclamation-circle', dif ? 'rojo' : 'verde'],
        ['Saldo a proveedores', gs(tot), 'credit-card', 'ambar'],
      ];
    }
    return [];
  }
  /* Vista rápida de registros vivos dentro de los hubs (herencia V4/V5 · 0 duplicados) */
  function hubQuickPreview(areaId, slug) {
    const c = cdata();
    const b = prefs.branch;
    const key = `${areaId}/${slug}`;
    let title = '', cols = [], rows = [];
    if (key === 'ventas/facturacion' && canDoc('fv')) {
      title = 'Comprobantes recientes';
      cols = ['Folio', 'Cliente', 'Fecha', 'Saldo', 'Estado'];
      rows = c.facturas.filter((f) => f.branch === b).slice(0, 3).map((f) => [docLink('fv', f), esc(f.cliente), fdate(f.fecha), `<span class="num">${fmt(fvState(f).saldo)}</span>`, tag(fvState(f))]);
    } else if (key === 'ventas/pedidos' && canDoc('ped')) {
      title = 'Pedidos recientes';
      cols = ['Pedido', 'Cliente', 'Fecha', 'Total', 'Estado'];
      rows = c.pedidos.filter((p) => p.branch === b).slice(0, 3).map((p) => [docLink('ped', p), esc(p.cliente), fdate(p.fecha), `<span class="num">${fmt(totalOf(p))}</span>`, tag(p.estado === 'aprobado' ? { tag: 'Por facturar', tone: 'warn' } : { tag: 'Facturado', tone: 'ok' })]);
    } else if ((key === 'compras/ordenes' || key === 'stock/recepciones') && canDoc('oc')) {
      title = key === 'stock/recepciones' ? 'Órdenes pendientes de ingreso' : 'Órdenes de compra recientes';
      cols = ['Orden', 'Proveedor', 'Fecha', 'Recibido', 'Estado'];
      const src = key === 'stock/recepciones' ? c.ordenes.filter((o) => o.branch === b && ocState(o).pend > 0) : c.ordenes.filter((o) => o.branch === b);
      rows = src.slice(0, 3).map((o) => [docLink('oc', o), esc(o.proveedor), fdate(o.fecha), `<span class="num">${ocState(o).rec} de ${ocState(o).cant}</span>`, tag(ocState(o))]);
    } else if (key === 'finanzas/cobros' && canDoc('fv')) {
      title = 'Saldos pendientes de cobro';
      cols = ['Folio', 'Cliente', 'Vence', 'Saldo', 'Estado'];
      rows = c.facturas.filter((f) => f.branch === b && fvState(f).saldo > 0).slice(0, 3).map((f) => [docLink('fv', f), esc(f.cliente), fdate(f.vence), `<span class="num">${fmt(fvState(f).saldo)}</span>`, tag(fvState(f))]);
    } else if (key === 'finanzas/pagos' && canDoc('fp')) {
      title = 'Facturas de proveedores';
      cols = ['Factura', 'Proveedor', 'Vence', 'Total', 'Estado'];
      rows = c.fprov.filter((fp) => fp.branch === b).slice(0, 3).map((fp) => [docLink('fp', fp), esc(fp.proveedor), fdate(fp.vence), `<span class="num">${fmt(fpState(fp).total)}</span>`, tag(fpState(fp))]);
    }
    if (!rows.length) return '';
    return `<section class="tarjeta hub-preview" aria-labelledby="hp-title">
      <header class="tarjeta-cabecera"><h2 class="tarjeta-titulo" id="hp-title">${icon('lightning-charge')} ${esc(title)}</h2><span class="card-sub">Tocá un folio para abrir su ficha directo</span></header>
      <div class="table-wrap" role="region" aria-labelledby="hp-title" tabindex="0">
        <table class="tbl tabla tabla-compacta"><thead><tr>${cols.map((col, idx) => `<th scope="col"${idx === 3 ? ' class="num"' : ''}>${col}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((r) => `<tr>${r.map((cell, idx) => `<td${idx === 3 ? ' class="num"' : ''}>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>
      </div></section>`;
  }

  function pageHub(areaId, slug) {
    const a = NAV.AREA[areaId];
    const s = a && a.sections.find((x) => x.slug === slug);
    if (!s) return pageMessage('No encontramos esta página', 'La sección no existe.');
    if (!canSection(areaId, slug)) return { ...noAccess(areaId) };
    const screens = (NAV.SCREENS[areaId + '/' + slug] || []).filter((d) => canDest(d.id));
    /* V2 hygiene: pantallas en desarrollo/secundarias separadas de Operación sin mostrar metadatos técnicos */
    const isSecondary = (d) => d.level === 'N3' || (d.kind !== 'work' && d.raw && d.raw.estado === 'parcial');
    const ops = screens.filter((d) => !isSecondary(d));
    const cfg = screens.filter((d) => isSecondary(d));
    const metrics = hubSummaryMetrics(areaId, slug);
    const preview = hubQuickPreview(areaId, slug);
    const li = (d, i, isCfg = false) => {
      const st = destStatus(d.id);
      const [glyph, desc] = screenMeta(d);
      const tone = isCfg ? '' : (d.kind === 'work' ? 'verde' : (AREA_TONE[areaId] || 'cian'));
      const sid = `hs-${i}-${d.id.replace(/\W/g, '')}`;
      return `<li class="n360-acceso hub-card${d.kind === 'work' ? ' hub-card--work' : ''}${isCfg ? ' hub-card--cfg' : ''}">
        <span class="n360-acceso__icono${tone ? ` n360-tono-${tone}` : ''}">${icon(glyph)}</span>
        <div class="hub-card__body">
          ${contentLink(d.id, { cls: 'hub-card__link', describedby: st ? sid : null })}
          <small class="hub-desc">${esc(desc)}</small>
          ${st ? `<span class="hub-status" id="${sid}">${esc(st)}</span>` : ''}
        </div>
        <span class="n360-acceso__flecha" aria-hidden="true">${icon('chevron-right')}</span>
      </li>`;
    };
    return {
      kind: 'hub', area: areaId, section: slug, title: s.label,
      html: `<div class="page">
        <header class="page-head page-head--hub">
          <div class="hub-head-id">${iconTile(areaIcon(areaId), AREA_TONE[areaId] || 'cian')}<div><h1 tabindex="-1">${esc(s.label)}</h1><p class="page-sub">${esc(a.label)}${AREA_DESC[areaId] ? ` · ${esc(AREA_DESC[areaId])}` : ''}</p></div></div>
        </header>
        ${metrics.length ? `<dl class="hub-summary">${metrics.map(([l, v, g, t]) => `<div class="hub-metric">${iconTile(g, t)}<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div></div>`).join('')}</dl>` : ''}
        ${preview}
        ${ops.length ? `<section aria-labelledby="hub-op"><h2 id="hub-op" class="h-sub">Operación</h2><ul class="hub-list">${ops.map((d, i) => li(d, i, false)).join('')}</ul></section>` : ''}
        ${cfg.length ? `<section aria-labelledby="hub-cfg"><h2 id="hub-cfg" class="h-sub">Ajustes y opciones avanzadas</h2><ul class="hub-list hub-list--cfg">${cfg.map((d, i) => li(d, i + 100, true)).join('')}</ul></section>` : ''}
        ${!screens.length ? '<p class="empty">No hay pantallas disponibles para tu acceso en esta sección.</p>' : ''}</div>`,
    };
  }

  /* Pantalla de producción representada (ubicación + nombre) */
  function pageScreen(route) {
    const alias = NAV.ALIASES.find((x) => x.route === route);
    if (alias) {
      const same = (d) => d.route && d.label.toLowerCase() === NAV.sentence(alias.label).toLowerCase();
      const target = Object.values(NAV.DEST).find((d) => same(d) && d.area === alias.area) || Object.values(NAV.DEST).find(same);
      if (target) return { redirect: target.href };
      return pageMessage('Dirección heredada', `«${esc(alias.label)}» es una dirección anterior que se conserva para no romper enlaces guardados. Su contenido está en ${esc(NAV.AREA[alias.area].label)}.`);
    }
    const d = NAV.DEST[route];
    if (!d) return pageMessage('No encontramos esta página', 'La dirección no corresponde a ninguna pantalla de Negocio360.');
    if (d.href !== '#/pantalla' + route) return { redirect: d.href };
    if (!canDest(route)) return noAccess(d.area);
    const sec = NAV.AREA[d.area].sections.find((s) => s.slug === d.section);
    return {
      kind: 'screen', area: d.area, section: d.section, title: d.label,
      track: { key: route, dest: route, href: d.href, label: d.fullLabel, sub: `${NAV.AREA[d.area].label} › ${sec.label}` },
      html: `<div class="page"><header class="page-head"><div class="ph-row"><h1 tabindex="-1">${esc(d.label)}</h1>${favButton({ key: route, dest: route, href: d.href, label: d.fullLabel, sub: `${NAV.AREA[d.area].label} › ${sec.label}` })}</div>
        <p class="page-sub">${esc(NAV.AREA[d.area].label)} › ${esc(sec.label)}</p></header>
        <div class="tarjeta n360-vacio" role="note"><span class="n360-vacio__icono">${icon(areaIcon(d.area))}</span><h2>Vista de referencia</h2>
          <p class="mb-0">Esta función está disponible en el ERP. En la maqueta podés explorar dónde se encuentra.</p></div></div>`,
    };
  }

  /* ---------------------------------------------------------------------- */
  /* Listas de trabajo (filtros en 2 niveles progresivos + URL/Atrás)       */
  /* ---------------------------------------------------------------------- */
  function listPage(cfg) {
    const d = NAV.DEST[cfg.dest];
    if (!canDest(cfg.dest)) return noAccess(d.area);
    const q = currentRoute.params.get('q') || '';
    const est = currentRoute.params.get('estado') || '';
    const advs = cfg.advFilters || [];
    const advInit = Object.fromEntries(advs.map((af) => [af.param, currentRoute.params.get(af.param) || '']));
    const advActiveInit = Object.values(advInit).filter(Boolean).length;
    const path = currentRoute.path;
    const fav = { key: cfg.dest, dest: cfg.dest, href: d.href, label: d.fullLabel, sub: NAV.AREA[d.area].label };
    return {
      kind: 'work', area: d.area, section: d.section, title: d.label,
      html: `<div class="page"><header class="page-head"><div class="ph-row"><h1 tabindex="-1">${esc(d.label)}</h1>${favButton(fav)}${cfg.cta && canDest(cfg.cta) ? link(cfg.cta, { cls: 'btn btn-primary ph-cta' }) : ''}</div>
        <p class="page-sub">${esc(branch().name)}</p></header>
        <div class="tarjeta list-panel">
        <div class="filters tarjeta-cabecera">
          <div class="field field--grow"><label class="form-label" for="f-q">${esc(cfg.filterLabel)}</label><input class="form-control" id="f-q" type="search" value="${esc(q)}" placeholder="${esc(cfg.placeholder)}" autocomplete="off"></div>
          ${cfg.estados ? `<div class="field"><label class="form-label" for="f-estado">Estado</label><select class="form-select" id="f-estado">${cfg.estados.map(([v, l]) => `<option value="${v}"${v === est ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></div>` : ''}
          <p class="f-count" id="f-count" aria-live="polite"></p>
          ${advs.length ? `<details class="adv-filters" id="adv-filters"${advActiveInit ? ' open' : ''}>
            <summary>${icon('funnel')}<span>Más filtros</span><span class="adv-badge" id="adv-badge"${advActiveInit ? '' : ' hidden'}>${advActiveInit}</span></summary>
            <div class="adv-filters__grid">
              ${advs.map((af) => `<div class="field"><label class="form-label" for="fa-${af.param}">${esc(af.label)}</label><select class="form-select" id="fa-${af.param}" data-adv="${af.param}">${af.options.map(([v, l]) => `<option value="${esc(v)}"${v === advInit[af.param] ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></div>`).join('')}
              <button type="button" class="btn btn-outline-secondary btn-sm adv-clear" id="adv-clear">Limpiar filtros</button>
            </div></details>` : ''}
        </div>
        <div class="table-wrap" role="region" aria-labelledby="tbl-cap" tabindex="0">
           <table class="tbl tabla"><caption id="tbl-cap" class="sr-only">${esc(d.label)}</caption>
          <thead><tr>${cfg.cols.map((c) => `<th scope="col"${c.num ? ' class="num"' : ''}>${c.h}</th>`).join('')}</tr></thead><tbody id="lst-body"></tbody></table>
         </div></div></div>`,
      after() {
        const qi = byId('f-q');
        const se = byId('f-estado');
        const advEls = advs.map((af) => ({ af, el: byId('fa-' + af.param) }));
        const badge = byId('adv-badge');
        const clr = byId('adv-clear');
        const fill = () => {
          const nq = norm(qi.value.trim());
          const ne = se ? se.value : '';
          let advCount = 0;
          const rows = cfg.rows.filter((row) => {
            if (nq && !norm(cfg.text(row)).includes(nq)) return false;
            if (ne && cfg.estado(row) !== ne) return false;
            for (const { af, el } of advEls) {
              if (el && el.value && !af.match(row, el.value)) return false;
            }
            return true;
          });
          advEls.forEach(({ el }) => { if (el && el.value) advCount++; });
          if (badge) { badge.textContent = String(advCount); badge.hidden = advCount === 0; }
          byId('lst-body').innerHTML = rows.map((row) => `<tr>${cfg.cols.map((c) => `<td${c.num ? ' class="num"' : ''}>${c.cell(row)}</td>`).join('')}</tr>`).join('')
            || `<tr><td colspan="${cfg.cols.length}" class="empty">${esc(cfg.empty || 'No hay registros con ese filtro.')}</td></tr>`;
          byId('f-count').textContent = `${rows.length} de ${cfg.rows.length}`;
          const p = new URLSearchParams();
          if (qi.value.trim()) p.set('q', qi.value.trim());
          if (ne) p.set('estado', ne);
          advEls.forEach(({ af, el }) => { if (el && el.value) p.set(af.param, el.value); });
          history.replaceState(null, '', '#' + path + (p.toString() ? '?' + p : ''));
        };
        qi.addEventListener('input', fill);
        if (se) se.addEventListener('change', fill);
        advEls.forEach(({ el }) => el && el.addEventListener('change', fill));
        if (clr) clr.addEventListener('click', () => { qi.value = ''; if (se) se.value = ''; advEls.forEach(({ el }) => { if (el) el.value = ''; }); fill(); });
        fill();
      },
    };
  }
  const inBranch = (list) => list.filter((x) => x.branch === prefs.branch);

  const pageFacturas = () => listPage({
    dest: '/ventas', cta: '/ventas/crear', filterLabel: 'Filtrar facturas', placeholder: 'Folio, cliente o RUC',
    estados: [['', 'Todas'], ['pendiente', 'Pendientes (al día)'], ['vencida', 'Vencidas'], ['cobrada', 'Cobradas']],
    advFilters: [
      { param: 'cond', label: 'Condición de venta', options: [['', 'Todas'], ['contado', 'Contado'], ['credito', 'Crédito']], match: (f, v) => v === 'contado' ? norm(f.condicion).includes('contado') : norm(f.condicion).includes('credito') },
      { param: 'min', label: 'Importe total', options: [['', 'Cualquier monto'], ['2000000', 'Más de Gs. 2.000.000'], ['5000000', 'Más de Gs. 5.000.000']], match: (f, v) => fvState(f).total >= Number(v) },
    ],
    rows: inBranch(cdata().facturas).sort((a, b) => b.fecha.localeCompare(a.fecha)), estado: (f) => fvState(f).code,
    text: (f) => `${f.folio} ${f.cliente} ${f.ruc}`,
    cols: [{ h: 'Folio', cell: (f) => docLink('fv', f) }, { h: 'Cliente', cell: (f) => esc(f.cliente) }, { h: 'Fecha', cell: (f) => fdate(f.fecha) },
      { h: 'Total', num: 1, cell: (f) => fmt(fvState(f).total) }, { h: 'Saldo', num: 1, cell: (f) => fmt(fvState(f).saldo) }, { h: 'Estado', cell: (f) => tag(fvState(f)) }],
  });
  const pageCxC = () => listPage({
    dest: '/finanzas/cuentas-cobrar', cta: '/cobros/crear', filterLabel: 'Filtrar cuentas a cobrar', placeholder: 'Folio o cliente',
    estados: [['', 'Todas'], ['vencida', 'Vencidas'], ['pendiente', 'Al día']],
    rows: inBranch(cdata().facturas).filter((f) => fvState(f).saldo > 0).sort((a, b) => a.vence.localeCompare(b.vence)), estado: (f) => fvState(f).code,
    text: (f) => `${f.folio} ${f.cliente} ${f.ruc}`, empty: 'No hay saldos pendientes con ese filtro.',
    cols: [{ h: 'Folio', cell: (f) => docLink('fv', f) }, { h: 'Cliente', cell: (f) => esc(f.cliente) }, { h: 'Vence', cell: (f) => fdate(f.vence) },
      { h: 'Saldo', num: 1, cell: (f) => fmt(fvState(f).saldo) }, { h: 'Estado', cell: (f) => tag(fvState(f)) }],
  });
  const pagePedidos = () => listPage({
    dest: '/pedidos', cta: '/pedidos/crear', filterLabel: 'Filtrar pedidos', placeholder: 'Folio o cliente',
    estados: [['', 'Todos'], ['aprobado', 'Por facturar'], ['facturado', 'Facturados']],
    rows: inBranch(cdata().pedidos), estado: (p) => p.estado, text: (p) => `${p.folio} ${p.cliente}`,
    cols: [{ h: 'Pedido', cell: (p) => docLink('ped', p) }, { h: 'Cliente', cell: (p) => esc(p.cliente) }, { h: 'Fecha', cell: (p) => fdate(p.fecha) },
      { h: 'Total', num: 1, cell: (p) => fmt(totalOf(p)) }, { h: 'Estado', cell: (p) => tag(p.estado === 'aprobado' ? { tag: 'Por facturar', tone: 'warn' } : { tag: 'Facturado', tone: 'ok' }) }],
  });
  const pageOrdenes = () => listPage({
    dest: '/ordenes-compra', cta: '/compras/crear', filterLabel: 'Filtrar órdenes de compra', placeholder: 'Folio o proveedor',
    estados: [['', 'Todas'], ['pendiente', 'Pendientes de recepción'], ['parcial', 'Recepción parcial'], ['recibida', 'Recibidas']],
    rows: inBranch(cdata().ordenes), estado: (o) => ocState(o).code, text: (o) => `${o.folio} ${o.proveedor}`,
    cols: [{ h: 'Orden', cell: (o) => docLink('oc', o) }, { h: 'Proveedor', cell: (o) => esc(o.proveedor) }, { h: 'Fecha', cell: (o) => fdate(o.fecha) },
      { h: 'Recibido', num: 1, cell: (o) => `${ocState(o).rec} de ${ocState(o).cant}` }, { h: 'Estado', cell: (o) => tag(ocState(o)) }],
  });
  const pageRecepciones = () => listPage({
    dest: '/stock/recepciones-pendientes', cta: 'act:recepcion', filterLabel: 'Filtrar recepciones', placeholder: 'Orden o proveedor',
    rows: inBranch(cdata().ordenes).filter((o) => ocState(o).pend > 0), estado: () => '', text: (o) => `${o.folio} ${o.proveedor}`,
    empty: 'No hay mercadería pendiente de recibir.',
    cols: [{ h: 'Orden', cell: (o) => docLink('oc', o) }, { h: 'Proveedor', cell: (o) => esc(o.proveedor) }, { h: 'Pendiente', num: 1, cell: (o) => `${ocState(o).pend} u.` }, { h: 'Estado', cell: (o) => tag(ocState(o)) }],
  });
  const pageInventario = () => {
    const cats = [...new Set(cdata().productos.map((p) => p.categoria).filter(Boolean))];
    return listPage({
      dest: '/stock/inventario', filterLabel: 'Filtrar productos', placeholder: 'SKU o nombre',
      estados: [['', 'Todos'], ['bajo', 'Bajo el mínimo'], ['ok', 'Con stock suficiente']],
      advFilters: [
        { param: 'cat', label: 'Categoría', options: [['', 'Todas las categorías'], ...cats.map((c) => [c, c])], match: (p, v) => p.categoria === v },
        { param: 'costo', label: 'Costo unitario', options: [['', 'Cualquier costo'], ['alto', 'Mayor o igual a Gs. 15.000'], ['bajo', 'Menor a Gs. 15.000']], match: (p, v) => v === 'alto' ? p.costo >= 15000 : p.costo < 15000 },
      ],
      rows: cdata().productos, estado: (p) => ((p.stock[prefs.branch] || 0) < p.minimo ? 'bajo' : 'ok'), text: (p) => `${p.sku} ${p.nombre} ${p.categoria || ''}`,
      cols: [{ h: 'SKU', cell: (p) => esc(p.sku) }, { h: 'Producto', cell: (p) => esc(p.nombre) }, { h: 'Categoría', cell: (p) => esc(p.categoria || 'General') }, { h: 'Existencia', num: 1, cell: (p) => fmt(p.stock[prefs.branch] || 0) },
        { h: 'Mínimo', num: 1, cell: (p) => fmt(p.minimo) }, { h: 'Estado', cell: (p) => tag((p.stock[prefs.branch] || 0) < p.minimo ? { tag: 'Bajo el mínimo', tone: 'warn' } : { tag: 'Suficiente', tone: 'ok' }) }],
    });
  };
  const pageCxP = () => listPage({
    dest: '/finanzas/cuentas-pagar', cta: '/pagos/crear', filterLabel: 'Filtrar facturas de proveedor', placeholder: 'Folio o proveedor',
    estados: [['', 'Todas'], ['diferencia', 'Con diferencia'], ['retenida', 'Retenidas'], ['por-pagar', 'Por pagar'], ['pagada', 'Pagadas']],
    rows: inBranch(cdata().fprov), estado: (fp) => fpState(fp).code, text: (fp) => `${fp.folio} ${fp.proveedor}`,
    cols: [{ h: 'Factura', cell: (fp) => docLink('fp', fp) }, { h: 'Proveedor', cell: (fp) => esc(fp.proveedor) }, { h: 'Total', num: 1, cell: (fp) => fmt(fpState(fp).total) },
      { h: 'Pagado', num: 1, cell: (fp) => fmt(fpState(fp).paid) }, { h: 'Estado', cell: (fp) => tag(fpState(fp)) }],
  });

  /* ---------------------------------------------------------------------- */
  /* Fichas de documento: la guía vive en el estado                          */
  /* ---------------------------------------------------------------------- */
  function pageDoc(kind, id) {
    if (!DOC_TYPE[kind]) return pageMessage('No encontramos esta página', 'Tipo de documento desconocido.');
    const empresa = currentRoute.params.get('empresa') || prefs.company;
    if (!company(empresa)) return pageMessage('No encontramos este documento', 'La empresa indicada no existe.');
    const doc = findDoc(kind, id, empresa);
    if (!doc) return pageMessage('No encontramos este documento', 'Puede que se haya eliminado o que la dirección esté incompleta.');
    if (!canDoc(kind)) return noAccess();
    if (empresa !== prefs.company) {
      return pageMessage('Este documento es de otra empresa', `${esc(DOC_TYPE[kind])} ${esc(doc.folio)} pertenece a <strong>${esc(scopeText(empresa, doc.branch))}</strong>. Estás trabajando en ${esc(scopeText())}.`,
        `<p><button type="button" class="btn btn-primary" data-set-context="${empresa}|${doc.branch}">Cambiar a ${esc(scopeText(empresa, doc.branch))} y abrir</button></p>`);
    }
    const [area, section] = docArea(kind);
    const v = DOC_VIEW[kind](doc);
    const item = { key: `doc:${kind}:${doc.id}`, dest: `doc:${kind}:${doc.id}`, href: docHref(kind, doc), label: `${DOC_TYPE[kind]} ${doc.folio}`, sub: docParty(doc) };
    const otherBranch = doc.branch !== prefs.branch;
    return {
      kind: 'doc', area, section, title: `${DOC_TYPE[kind]} ${doc.folio}`, track: item,
      html: `<div class="page page--doc">
        <header class="obj-head tarjeta">
          <div class="obj-top"><div class="obj-identity">
            ${iconTile(areaIcon(area), 'cian')}
            <div><p class="obj-kind">${esc(DOC_TYPE[kind])}</p><h1 tabindex="-1">${esc(doc.folio)}</h1>
              <p class="obj-party">${esc(docParty(doc))} · RUC ${esc(doc.ruc)}</p></div>
          </div>
          <div class="obj-actions">${v.primary || ''}${favButton(item)}${v.more.length ? `<div class="dd">${disclosure('pnl-mas', `Más acciones ${icon('chevron-down')}`, 'btn btn-outline-secondary')}
            <div class="popover popover--right" id="pnl-mas" hidden><ul class="pop-list">${v.more.map((m) => `<li>${m}</li>`).join('')}</ul></div></div>` : ''}</div></div>
          <div class="obj-status">${tag(v.st)}<span class="obj-fact">${v.fact}</span></div>
          ${v.exception ? `<p class="obj-note obj-note--exception n360-aviso n360-aviso--peligro">${icon('exclamation-circle-fill')}<span><span class="sr-only">Atención: </span>${v.exception}</span></p>` : ''}
          ${v.owner ? `<p class="obj-note n360-aviso n360-aviso--info">${icon('info-circle-fill')}<span>${v.owner}</span></p>` : ''}
          ${v.done ? `<p class="obj-note obj-note--done n360-aviso n360-aviso--exito">${icon('check-circle-fill')}<span>${v.done}</span></p>` : ''}
          <p class="obj-scope">${icon('building')} ${esc(scopeText(prefs.company, doc.branch))}${otherBranch ? ` · <span class="obj-scope-warn">documento de otra sucursal (estás en ${esc(branch().name)})</span>` : ''}</p>
        </header>
        <div class="obj-body">${v.body}${historial(doc)}</div></div>`,
    };
  }
  const kv = (rows) => `<dl class="kv">${rows.map(([k, val]) => `<div><dt>${esc(k)}</dt><dd>${val}</dd></div>`).join('')}</dl>`;
  const section = (title, html, id) => `<section class="obj-sec tarjeta" aria-labelledby="${id}"><header class="tarjeta-cabecera"><h2 class="tarjeta-titulo" id="${id}">${esc(title)}</h2></header>${html}</section>`;
  const historial = (doc) => section('Historial', `<ol class="timeline">${doc.eventos.slice().reverse().map((e) => `<li><span class="tl-date">${fdate(e.fecha)}</span> ${esc(e.texto)} <span class="tl-who">· ${esc(e.quien)}</span></li>`).join('')}</ol>`, 'h-hist');
  const linesTable = (doc, extra = null) => `<div class="table-wrap" role="region" aria-label="Líneas" tabindex="0"><table class="tbl tabla"><thead><tr><th scope="col">Producto</th><th scope="col" class="num">Cantidad</th><th scope="col" class="num">Precio</th><th scope="col" class="num">Subtotal</th>${extra ? extra.head : ''}</tr></thead>
    <tbody>${doc.lineas.map((l) => `<tr><td>${esc(productName(l.sku))}</td><td class="num">${fmt(l.cant)}</td><td class="num">${fmt(l.precio)}</td><td class="num">${fmt(l.cant * l.precio)}</td>${extra ? extra.cell(l) : ''}</tr>`).join('')}</tbody></table></div>`;
  const nextBy = (op, verb) => `<strong>Siguiente paso:</strong> ${verb}. Lo hace ${esc(whoHas(op))}.`;

  const DOC_VIEW = {
    fv(f) {
      const st = fvState(f);
      const can = canDest('/cobros/crear');
      const last = f.cobros[f.cobros.length - 1];
      const pedido = f.pedido && findDoc('ped', f.pedido);
      const more = [];
      if (canDest('/notas-credito-ventas') && st.code !== 'cobrada') more.push(link('/notas-credito-ventas', { params: { factura: f.id } }));
      more.push('<button type="button" class="pop-btn" data-toast="Imprimir no está disponible en la maqueta.">Imprimir</button>');
      return {
        st,
        fact: st.saldo > 0 ? (st.cobrado > 0 ? `Saldo ${gs(st.saldo)} de ${gs(st.total)}` : `Saldo ${gs(st.saldo)}`) + ` · ${st.code === 'vencida' ? 'venció' : 'vence'} el ${fdate(f.vence)}` : `Total ${gs(st.total)}`,
        primary: st.saldo > 0 && can ? link('/cobros/crear', { params: { factura: f.id, empresa: prefs.company }, cls: 'btn btn-primary' }) : '',
        owner: st.saldo > 0 && !can ? nextBy('cobro.registrar', 'registrar el cobro') : '',
        done: st.code === 'cobrada' ? `Cobrada${last ? ` el ${fdate(last.fecha)}` : ''}. No quedan pasos pendientes.` : '',
        more,
        body: section('Detalle', kv([['Cliente', esc(f.cliente)], ['RUC', esc(f.ruc)], ['Fecha', fdate(f.fecha)], ['Vencimiento', fdate(f.vence)], ['Condición', esc(f.condicion)], ['Sucursal', esc(branch(prefs.company, f.branch).name)]]), 'h-det')
          + section('Productos', linesTable(f), 'h-lin')
          + (f.cobros.length ? section('Cobros registrados', `<ul class="plain">${f.cobros.map((c) => `<li>${fdate(c.fecha)} · ${gs(c.monto)} · ${esc(c.medio)} · ${esc(c.cuenta)}</li>`).join('')}</ul>`, 'h-cob') : '')
          + (pedido ? section('Documentos vinculados', `<ul class="plain"><li>Pedido ${docLink('ped', pedido)} · Facturado</li></ul>`, 'h-vin') : ''),
      };
    },
    ped(p) {
      const can = canDest('act:facturar');
      const fac = p.factura && findDoc('fv', p.factura);
      const st = p.estado === 'aprobado' ? { tag: 'Por facturar', tone: 'warn' } : { tag: 'Facturado', tone: 'ok' };
      return {
        st, fact: `Total ${gs(totalOf(p))} · aprobado el ${fdate(p.fecha)}`,
        primary: p.estado === 'aprobado' && can ? link('act:facturar', { params: { pedido: p.id, empresa: prefs.company }, cls: 'btn btn-primary' }) : '',
        owner: p.estado === 'aprobado' && !can ? nextBy('venta.crear', 'facturar el pedido') : '',
        done: p.estado === 'facturado' ? 'Facturado. El cobro se sigue en la factura.' : '',
        more: [],
        body: section('Detalle', kv([['Cliente', esc(p.cliente)], ['RUC', esc(p.ruc)], ['Fecha', fdate(p.fecha)], ['Sucursal', esc(branch(prefs.company, p.branch).name)]]), 'h-det')
          + section('Productos', linesTable(p), 'h-lin')
          + (fac ? section('Documentos vinculados', `<ul class="plain"><li>Factura ${docLink('fv', fac)} · ${tag(fvState(fac))}</li></ul>`, 'h-vin') : ''),
      };
    },
    oc(o) {
      const st = ocState(o);
      const can = canDest('act:recepcion');
      const fp = o.facturaProv && findDoc('fp', o.facturaProv);
      return {
        st, fact: `${st.rec} de ${st.cant} u. recibidas · emitida el ${fdate(o.fecha)}`,
        primary: st.pend > 0 && can ? link('act:recepcion', { params: { orden: o.id, empresa: prefs.company }, cls: 'btn btn-primary' }) : '',
        owner: st.pend > 0 && !can ? nextBy('recepcion.registrar', `recibir ${st.pend} u.`) : '',
        done: st.pend === 0 ? 'Mercadería recibida completa.' : '',
        more: [],
        body: section('Detalle', kv([['Proveedor', esc(o.proveedor)], ['RUC', esc(o.ruc)], ['Fecha', fdate(o.fecha)], ['Depósito de destino', esc(branch(prefs.company, o.branch).name)]]), 'h-det')
          + section('Productos', linesTable(o, { head: '<th scope="col" class="num">Recibido</th><th scope="col" class="num">Pendiente</th>', cell: (l) => `<td class="num">${fmt(l.recibido)}</td><td class="num">${fmt(l.cant - l.recibido)}</td>` }), 'h-lin')
          + (o.recepciones.length ? section('Recepciones', `<ul class="plain">${o.recepciones.map((r) => `<li>${fdate(r.fecha)} · ${r.items.map((i) => `${fmt(i.cant)} u. de ${esc(productName(i.sku))}`).join(', ')} · ${esc(r.quien)}</li>`).join('')}</ul>`, 'h-rec') : '')
          + (fp ? section('Documentos vinculados', `<ul class="plain"><li>Factura del proveedor ${docLink('fp', fp)} · ${tag(fpState(fp))}</li></ul>`, 'h-vin') : ''),
      };
    },
    fp(fp) {
      const st = fpState(fp);
      const canPay = canDest('/pagos/crear');
      const canDif = canDest('act:diferencia');
      let primary = '';
      let owner = '';
      let exception = '';
      const more = [];
      if (st.code === 'diferencia') {
        exception = `Se facturaron ${st.cant} u. y se recibieron ${st.recv}. Hasta resolver la diferencia no se puede pagar.`;
        if (canDif) primary = link('act:diferencia', { params: { factura: fp.id, empresa: prefs.company }, cls: 'btn btn-primary' });
        else owner = nextBy('fprov.aprobar', 'revisar la diferencia');
      } else if (st.code === 'retenida') {
        owner = `<strong>Siguiente paso:</strong> recibir las ${st.faltan} u. restantes. Lo hace ${esc(whoHas('recepcion.registrar'))}. El pago retenido se libera solo.`;
        if (canDif && fp.politica === 'retener') more.push(link('act:diferencia', { params: { factura: fp.id, empresa: prefs.company } }));
      } else if (st.code === 'por-pagar') {
        if (canPay) primary = link('/pagos/crear', { params: { factura: fp.id, empresa: prefs.company }, cls: 'btn btn-primary' });
        else owner = nextBy('pago.registrar', `pagar ${gs(st.payable)}`);
        if (st.retenido) exception = `Aprobado ${gs(st.approved)} por ${st.recv} u. recibidas. ${gs(st.retenido)} quedan retenidos hasta recibir ${st.faltan} u.`;
      }
      const row = (k, u, m) => `<tr><th scope="row">${k}</th><td class="num">${fmt(u)} u.</td><td class="num">${fmt(m)}</td></tr>`;
      return {
        st, fact: `Total ${gs(st.total)} · Pagado ${gs(st.paid)}${st.payable > 0 ? ` · A pagar ahora ${gs(st.payable)}` : ''}`,
        primary, owner, exception, more,
        done: st.code === 'pagada' ? 'Pagada completa. No quedan pasos pendientes.' : '',
        body: section('Pedido, recibido y facturado', `<div class="table-wrap" role="region" aria-label="Comparación" tabindex="0"><table class="tbl tabla tbl--compare"><thead><tr><th scope="col">${esc(productName(fp.sku))}</th><th scope="col" class="num">Unidades</th><th scope="col" class="num">Monto (Gs.)</th></tr></thead><tbody>
            ${row('Pedido', st.oc ? sum(st.oc.lineas, (l) => l.cant) : st.cant, (st.oc ? sum(st.oc.lineas, (l) => l.cant) : st.cant) * fp.precio)}${row('Recibido', st.recv, st.recv * fp.precio)}${row('Facturado', st.cant, st.total)}</tbody></table></div>`, 'h-cmp')
          + section('Detalle', kv([['Proveedor', esc(fp.proveedor)], ['RUC', esc(fp.ruc)], ['Fecha', fdate(fp.fecha)], ['Vencimiento', fdate(fp.vence)], ['Precio unitario', gs(fp.precio)]]), 'h-det')
          + (fp.pagos.length ? section('Pagos', `<ul class="plain">${fp.pagos.map((p) => `<li>${fdate(p.fecha)} · ${gs(p.monto)} · ${esc(p.cuenta)}</li>`).join('')}</ul>`, 'h-pag') : '')
          + (st.oc ? section('Documentos vinculados', `<ul class="plain"><li>Orden de compra ${docLink('oc', st.oc)} · ${tag(ocState(st.oc))}</li></ul>`, 'h-vin') : ''),
      };
    },
  };

  /* ---------------------------------------------------------------------- */
  /* Formularios de paso (precargados desde la ficha)                        */
  /* ---------------------------------------------------------------------- */
  const usedTokens = new Set();
  const token = () => Math.random().toString(36).slice(2);
  function fieldHtml({ id, label, input, hint }) {
    return `<div class="field">${label ? `<label class="form-label" for="${id}">${label}</label>` : ''}${hint ? `<p class="hint" id="h-${id}">${hint}</p>` : ''}${input}<p class="form-error field-error" id="e-${id}" hidden></p></div>`;
  }
  const describedby = (id, hint) => `aria-describedby="${hint ? `h-${id} ` : ''}e-${id}"`;
  function tip(key, text, focusId) {
    if (userData().tips[key]) return '';
    return `<div class="tip n360-aviso n360-aviso--info" role="note" data-tip="${key}">${icon('info-circle-fill')}<p>${text}</p><button type="button" class="btn btn-sm btn-outline-secondary" data-tip-dismiss="${key}" data-tip-focus="${focusId}">Entendido</button></div>`;
  }
  function markTip(key) { const u = userData(); u.tips[key] = TODAY; saveUser(u); }
  function showErrors(form, errs) {
    form.querySelectorAll('.field-error').forEach((p) => { p.hidden = true; p.textContent = ''; });
    form.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
    const ids = Object.keys(errs);
    ids.forEach((id) => {
      const p = byId('e-' + id);
      if (p) { p.textContent = errs[id]; p.hidden = false; }
      const inp = byId(id);
      if (inp) inp.setAttribute('aria-invalid', 'true');
    });
    if (ids.length) { const f = byId(ids[0]); if (f) f.focus(); announce(errs[ids[0]]); return true; }
    return false;
  }
  function formHtml({ formId, body, submit, scope }) {
    return `<form class="form tarjeta" data-form="${formId}" novalidate><input type="hidden" name="token" value="${token()}">
          ${body}
          <p class="scope">Se registra en <strong>${esc(scope || scopeText())}</strong>.</p>
           <div class="formulario-acciones"><button type="button" class="btn btn-outline-secondary" data-cancel>Cancelar</button><button type="submit" class="btn btn-primary">${esc(submit)}</button></div>
        </form>`;
  }
  function formShell(o) {
    return {
      kind: 'form', area: o.area, section: o.sectionSlug, title: o.title,
      html: `<div class="page page--form"><header class="page-head">${o.kicker ? `<p class="obj-kind">${esc(o.kicker)}</p>` : ''}<h1 tabindex="-1">${esc(o.title)}</h1>${o.intro ? `<p class="page-sub">${o.intro}</p>` : ''}</header>${formHtml(o)}</div>`,
    };
  }
  const inArea = (page, area, sectionSlug) => ({ ...page, area, section: sectionSlug });
  /* Tras confirmar: si venías de la ficha, Atrás te devuelve a ella (sin
     duplicar entradas); si entraste directo, se reemplaza el formulario. */
  function finish(target, msg) {
    setFlash(msg);
    if (currentPage.origin && currentPage.origin === target) { navIntent = null; history.back(); }
    else { navIntent = 'forward'; location.replace(target); }
  }
  function useToken(form) {
    const t = form.elements.token.value;
    if (usedTokens.has(t)) return false;
    usedTokens.add(t);
    form.querySelector('[type=submit]').disabled = true;
    return true;
  }
  const docSummary = (kind, doc, extra) => `<div class="doc-summary">${DOC_TYPE[kind]} ${docLink(kind, doc)} · ${esc(docParty(doc))}${extra ? ` · ${extra}` : ''}</div>`;

  function paramDoc(kind, param) {
    const id = currentRoute.params.get(param);
    const empresa = currentRoute.params.get('empresa') || prefs.company;
    if (!id) return { none: true };
    if (empresa !== prefs.company) return { other: true, empresa };
    const doc = findDoc(kind, id);
    return doc ? { doc } : { missing: true };
  }
  const otherCompanyForm = (empresa) => pageMessage('Este paso es de otra empresa', `El documento pertenece a ${esc(company(empresa).name)}. Cambiá de empresa desde el selector de contexto para continuar.`);

  function formCobro() {
    if (!canDest('/cobros/crear')) return noAccess('finanzas');
    const p = paramDoc('fv', 'factura');
    if (p.other) return otherCompanyForm(p.empresa);
    const f = p.doc;
    let body = '';
    if (f) {
      const st = fvState(f);
      if (st.saldo <= 0) return inArea(pageMessage('Registrar cobro', `La factura ${docLink('fv', f)} ya está cobrada. No hay saldo pendiente.`), 'finanzas', 'cobros');
      body += docSummary('fv', f, `saldo ${gs(st.saldo)}`) + `<input type="hidden" name="factura" value="${f.id}">`;
      body += fieldHtml({ id: 'monto', label: 'Monto a cobrar (Gs.)', hint: `Hasta ${gs(st.saldo)}.`, input: `<input class="form-control" id="monto" name="monto" inputmode="numeric" autocomplete="off" value="${fmt(st.saldo)}" ${describedby('monto', true)} data-max="${st.saldo}" required>` });
    } else {
      const pend = inBranch(cdata().facturas).filter((x) => fvState(x).saldo > 0);
      body += fieldHtml({ id: 'factura', label: 'Factura', input: `<select class="form-select" id="factura" name="factura" ${describedby('factura')} required><option value="">Elegí una factura</option>${pend.map((x) => `<option value="${x.id}">${esc(x.folio)} · ${esc(x.cliente)} · saldo ${gs(fvState(x).saldo)}</option>`).join('')}</select>` });
      body += fieldHtml({ id: 'monto', label: 'Monto a cobrar (Gs.)', input: `<input class="form-control" id="monto" name="monto" inputmode="numeric" autocomplete="off" ${describedby('monto')} required>` });
    }
    body += tip('cobro-parcial', 'Podés cobrar solo una parte. El saldo que falte queda pendiente en la factura y la podés volver a cobrar después.', 'medio');
    body += fieldHtml({ id: 'medio', label: 'Medio de pago', input: `<select class="form-select" id="medio" name="medio"><option>Efectivo</option><option>Transferencia</option><option>Tarjeta</option><option>Cheque</option></select>` });
    body += fieldHtml({ id: 'cuenta', label: 'Cuenta de destino', input: `<select class="form-select" id="cuenta" name="cuenta"><option>Caja ${esc(branch().name)}</option><option>Banco Itaú · Cta. cte.</option></select>` });
    body += `<details class="help"><summary>Ayuda sobre cobros</summary><p>Un cobro reduce el saldo de la factura. Si cobrás menos que el saldo, la factura sigue en «Cuentas a cobrar» con lo que falte. Para devolver mercadería usá una nota de crédito, no un cobro negativo.</p></details>`;
    return formShell({ area: 'finanzas', sectionSlug: 'cobros', title: 'Registrar cobro', formId: 'cobro', body, submit: 'Registrar cobro', scope: f ? scopeText(prefs.company, f.branch) : null });
  }

  function formPago() {
    if (!canDest('/pagos/crear')) return noAccess('finanzas');
    const p = paramDoc('fp', 'factura');
    if (p.other) return otherCompanyForm(p.empresa);
    const fp = p.doc;
    let body = '';
    if (fp) {
      const st = fpState(fp);
      if (st.payable <= 0) return pageMessage('Registrar pago', `La factura ${docLink('fp', fp)} no tiene montos aprobados para pagar ahora (${esc(st.tag.toLowerCase())}).`);
      body += docSummary('fp', fp, `a pagar ${gs(st.payable)}`) + `<input type="hidden" name="factura" value="${fp.id}">`;
      body += fieldHtml({ id: 'monto', label: 'Monto a pagar (Gs.)', hint: `Hasta ${gs(st.payable)}.`, input: `<input class="form-control" id="monto" name="monto" inputmode="numeric" autocomplete="off" value="${fmt(st.payable)}" ${describedby('monto', true)} required>` });
    } else {
      const pend = inBranch(cdata().fprov).filter((x) => fpState(x).payable > 0);
      body += fieldHtml({ id: 'factura', label: 'Factura de proveedor', input: `<select class="form-select" id="factura" name="factura" ${describedby('factura')} required><option value="">Elegí una factura</option>${pend.map((x) => `<option value="${x.id}">${esc(x.folio)} · ${esc(x.proveedor)} · ${gs(fpState(x).payable)}</option>`).join('')}</select>` });
      body += fieldHtml({ id: 'monto', label: 'Monto a pagar (Gs.)', input: `<input class="form-control" id="monto" name="monto" inputmode="numeric" autocomplete="off" ${describedby('monto')} required>` });
    }
    body += fieldHtml({ id: 'cuenta', label: 'Cuenta de origen', input: `<select class="form-select" id="cuenta" name="cuenta"><option>Banco Itaú · Cta. cte.</option><option>Caja ${esc(branch().name)}</option></select>` });
    return formShell({ area: 'finanzas', sectionSlug: 'pagos', title: 'Registrar pago', formId: 'pago', body, submit: 'Registrar pago' });
  }

  function formRecepcion() {
    if (!canDest('act:recepcion')) return noAccess('stock');
    const p = paramDoc('oc', 'orden');
    if (p.other) return otherCompanyForm(p.empresa);
    const o = p.doc;
    if (!o) {
      const pend = inBranch(cdata().ordenes).filter((x) => ocState(x).pend > 0);
      return {
        kind: 'form', area: 'stock', section: 'recepciones', title: 'Registrar recepción',
        html: `<div class="page"><header class="page-head"><h1 tabindex="-1">Registrar recepción</h1><p class="page-sub">Elegí la orden que llegó.</p></header>
          ${pend.length ? `<ul class="hub-list">${pend.map((x) => `<li>${docLink('oc', x, { text: `${x.folio} · ${x.proveedor}` })}<span class="hub-status">${ocState(x).pend} u. pendientes</span></li>`).join('')}</ul>` : '<p class="empty">No hay órdenes pendientes de recibir.</p>'}</div>`,
      };
    }
    const st = ocState(o);
    if (st.pend <= 0) return pageMessage('Registrar recepción', `La orden ${docLink('oc', o)} ya está recibida completa.`);
    let body = docSummary('oc', o, `${st.pend} u. pendientes`) + `<input type="hidden" name="orden" value="${o.id}">`;
    body += `<fieldset class="fs"><legend>Cantidades recibidas hoy</legend>${o.lineas.map((l, i) => l.cant - l.recibido <= 0 ? '' : fieldHtml({
      id: 'q' + i, label: `${esc(productName(l.sku))}`, hint: `Pedido ${fmt(l.cant)} · ya recibido ${fmt(l.recibido)} · pendiente ${fmt(l.cant - l.recibido)}`,
      input: `<input class="form-control" id="q${i}" name="q${i}" inputmode="numeric" autocomplete="off" value="${l.cant - l.recibido}" ${describedby('q' + i, true)} data-max="${l.cant - l.recibido}">`,
    })).join('')}${tip('recepcion-parcial', 'Podés guardar solo lo que llegó hoy. Lo que falte seguirá pendiente en esta orden y la factura del proveedor lo va a mostrar.', 'q0')}</fieldset>`;
    body += `<details class="help"><summary>Ayuda sobre recepciones</summary><p>La recepción suma existencias en el depósito de la orden. Si llega menos de lo pedido, registrá lo recibido: la orden queda en «Recepción parcial» y el pago del proveedor se puede retener hasta que llegue el resto.</p></details>`;
    return formShell({ area: 'stock', sectionSlug: 'recepciones', title: 'Registrar recepción', formId: 'recepcion', body, submit: 'Registrar recepción', scope: scopeText(prefs.company, o.branch) });
  }

  function formDiferencia() {
    if (!canDest('act:diferencia')) return noAccess('finanzas');
    const p = paramDoc('fp', 'factura');
    if (p.other) return otherCompanyForm(p.empresa);
    if (!p.doc) return pageMessage('Revisar diferencia', 'Abrí la factura del proveedor que tiene la diferencia y elegí «Revisar diferencia».');
    const fp = p.doc;
    const st = fpState(fp);
    if (st.code === 'pagada' || st.recv >= st.cant) return pageMessage('Revisar diferencia', `La factura ${docLink('fp', fp)} ya no tiene diferencias con lo recibido.`);
    const body = docSummary('fp', fp, `facturadas ${st.cant} u., recibidas ${st.recv}`) + `<input type="hidden" name="factura" value="${fp.id}">
      <fieldset class="fs" aria-describedby="e-politica"><legend>¿Qué hacemos con el pago?</legend>
        <div class="radio"><input type="radio" id="pol-retener" name="politica" value="retener"${fp.politica === 'retener' ? ' checked' : ''}><label for="pol-retener">Retener todo el pago hasta recibir las ${st.faltan} u. que faltan</label></div>
        <div class="radio"><input type="radio" id="pol-recibido" name="politica" value="recibido"><label for="pol-recibido">Aprobar el pago de lo recibido: ${st.recv} u. · ${gs(st.recv * fp.precio)}. El resto se libera al recibir.</label></div>
        <p class="field-error" id="e-politica" hidden></p></fieldset>`;
    return formShell({ area: 'finanzas', sectionSlug: 'pagos', title: 'Revisar diferencia', formId: 'diferencia', body, submit: 'Confirmar decisión' });
  }

  function formFacturar() {
    if (!canDest('act:facturar')) return noAccess('ventas');
    const p = paramDoc('ped', 'pedido');
    if (p.other) return otherCompanyForm(p.empresa);
    if (!p.doc) return pageMessage('Facturar pedido', 'Abrí un pedido aprobado y elegí «Facturar pedido».');
    const ped = p.doc;
    if (ped.estado !== 'aprobado') return pageMessage('Facturar pedido', `El pedido ${docLink('ped', ped)} ya está facturado.`);
    const body = docSummary('ped', ped, gs(totalOf(ped))) + `<input type="hidden" name="pedido" value="${ped.id}">` + linesTable(ped)
      + fieldHtml({ id: 'condicion', label: 'Condición de venta', input: `<select class="form-select" id="condicion" name="condicion"><option>Crédito 30 días</option><option>Contado</option></select>` })
      + `<p class="hint">Timbrado 15845123 · punto de expedición 001-001.</p>`;
    return formShell({ area: 'ventas', sectionSlug: 'facturacion', title: 'Facturar pedido', formId: 'facturar', body, submit: 'Emitir factura' });
  }

  /* Manejadores de envío */
  const HANDLERS = {
    cobro(form) {
      const fid = Number(form.elements.factura.value);
      const f = findDoc('fv', fid);
      const monto = parseMoney(form.elements.monto.value);
      const errs = {};
      if (!f) errs.factura = 'Elegí la factura que vas a cobrar.';
      const saldo = f ? fvState(f).saldo : 0;
      if (!monto) errs.monto = 'Escribí el monto cobrado.';
      else if (f && monto > saldo) errs.monto = `El monto supera el saldo de la factura (${gs(saldo)}).`;
      if (showErrors(form, errs) || !useToken(form)) return;
      f.cobros.push({ id: data.seq.cobro++, fecha: TODAY, monto, medio: form.elements.medio.value, cuenta: form.elements.cuenta.value });
      f.eventos.push({ fecha: TODAY, texto: `Cobro de ${gs(monto)} en ${form.elements.medio.value.toLowerCase()}`, quien: role().name });
      const cfCobro = (cdata().cuentasFondos || []).find((cf) => cf.nombre === form.elements.cuenta.value) || (cdata().cuentasFondos || [])[0];
      if (cfCobro) cfCobro.saldo += monto;
      save();
      const rest = fvState(f).saldo;
      if (rest > 0) markTip('cobro-parcial');
      finish(docHref('fv', f), rest > 0 ? `Cobro registrado. Saldo pendiente: ${gs(rest)}.` : 'Cobro registrado. La factura quedó cobrada.');
    },
    pago(form) {
      const fp = findDoc('fp', form.elements.factura.value);
      const monto = parseMoney(form.elements.monto.value);
      const errs = {};
      if (!fp) errs.factura = 'Elegí la factura que vas a pagar.';
      const max = fp ? fpState(fp).payable : 0;
      if (!monto) errs.monto = 'Escribí el monto a pagar.';
      else if (fp && monto > max) errs.monto = `El monto supera lo aprobado para pagar (${gs(max)}).`;
      if (showErrors(form, errs) || !useToken(form)) return;
      fp.pagos.push({ id: data.seq.pago++, fecha: TODAY, monto, cuenta: form.elements.cuenta.value });
      fp.eventos.push({ fecha: TODAY, texto: `Pago de ${gs(monto)}`, quien: role().name });
      const cfPago = (cdata().cuentasFondos || []).find((cf) => cf.nombre === form.elements.cuenta.value) || (cdata().cuentasFondos || [])[0];
      if (cfPago) cfPago.saldo = Math.max(0, cfPago.saldo - monto);
      save();
      const st = fpState(fp);
      finish(docHref('fp', fp), st.code === 'pagada' ? 'Pago registrado. La factura quedó pagada.' : `Pago registrado. Queda ${gs(st.total - st.paid)} por pagar.`);
    },
    recepcion(form) {
      const o = findDoc('oc', form.elements.orden.value);
      const errs = {};
      let totalHoy = 0;
      o.lineas.forEach((l, i) => {
        const inp = form.elements['q' + i];
        if (!inp) return;
        const q = parseMoney(inp.value);
        if (q > l.cant - l.recibido) errs['q' + i] = `No podés recibir más de lo pendiente (${l.cant - l.recibido} u.).`;
        totalHoy += q;
      });
      if (!totalHoy && !Object.keys(errs).length) errs.q0 = 'Escribí cuántas unidades llegaron.';
      if (showErrors(form, errs) || !useToken(form)) return;
      const items = [];
      o.lineas.forEach((l, i) => {
        const inp = form.elements['q' + i];
        const q = inp ? parseMoney(inp.value) : 0;
        if (!q) return;
        l.recibido += q;
        items.push({ sku: l.sku, cant: q });
        const prod = cdata().productos.find((x) => x.sku === l.sku);
        if (prod) prod.stock[o.branch] = (prod.stock[o.branch] || 0) + q;
      });
      o.recepciones.push({ id: data.seq.recepcion++, fecha: TODAY, items, quien: role().name });
      const st = ocState(o);
      o.eventos.push({ fecha: TODAY, texto: `Recepción de ${totalHoy} u.${st.pend ? ` (quedan ${st.pend} pendientes)` : ' (completa)'}`, quien: role().name });
      const fp = o.facturaProv && findDoc('fp', o.facturaProv);
      if (fp) fp.eventos.push({ fecha: TODAY, texto: `Se recibieron ${totalHoy} u. en ${o.folio}`, quien: role().name });
      save();
      if (st.pend) markTip('recepcion-parcial');
      finish(docHref('oc', o), st.pend ? `Recepción registrada: ${st.rec} de ${st.cant} u. Quedan ${st.pend} pendientes en la orden.` : 'Recepción registrada. La orden quedó recibida completa.');
    },
    diferencia(form) {
      const fp = findDoc('fp', form.elements.factura.value);
      const pol = form.elements.politica.value;
      if (showErrors(form, pol ? {} : { politica: 'Elegí qué hacer con el pago.' })) { if (!pol) byId('pol-retener').focus(); return; }
      if (!useToken(form)) return;
      fp.politica = pol;
      const st = fpState(fp);
      fp.eventos.push({ fecha: TODAY, texto: pol === 'recibido' ? `Diferencia revisada: se aprueba pagar ${st.recv} u. (${gs(st.approved)})` : 'Diferencia revisada: se retiene el pago hasta recibir el resto', quien: role().name });
      save();
      finish(docHref('fp', fp), pol === 'recibido' ? `Decisión guardada. Se puede pagar ${gs(st.payable)}.` : 'Decisión guardada. El pago queda retenido hasta recibir el resto.');
    },
    facturar(form) {
      const ped = findDoc('ped', form.elements.pedido.value);
      if (!ped || ped.estado !== 'aprobado' || !useToken(form)) return;
      const id = data.seq.factura++;
      const cond = form.elements.condicion.value;
      const f = { id, branch: ped.branch, folio: `001-001-${String(id).padStart(7, '0')}`, cliente: ped.cliente, ruc: ped.ruc, fecha: TODAY,
        vence: cond === 'Contado' ? TODAY : addDays(TODAY, 30), condicion: cond, pedido: ped.id, lineas: ped.lineas.map((l) => ({ ...l })), cobros: [],
        eventos: [{ fecha: TODAY, texto: `Factura emitida desde el pedido ${ped.folio}`, quien: role().name }] };
      cdata().facturas.push(f);
      ped.estado = 'facturado';
      ped.factura = id;
      ped.eventos.push({ fecha: TODAY, texto: `Facturado: ${f.folio}`, quien: role().name });
      save();
      setFlash(`Factura ${f.folio} emitida. ${hasOp('cobro.registrar') ? 'Desde acá podés registrar el cobro.' : `El cobro lo registra ${whoHas('cobro.registrar')}.`}`);
      navIntent = 'forward';
      location.replace(docHref('fv', f));
    },
    'abrir-caja'(form) {
      const fondo = parseMoney(form.elements.fondo.value);
      if (!useToken(form)) return;
      Object.assign(cajaOf(), { estado: 'abierta', fondo, apertura: nowTime(), cajero: role().name, tickets: [] });
      save();
      setFlash(`Caja abierta con un fondo de ${gs(fondo)}. Ya podés cobrar.`);
      navIntent = 'forward';
      render();
    },
    'cerrar-caja'(form) {
      const caja = cajaOf();
      const contado = parseMoney(form.elements.contado.value);
      if (form.elements.contado.value.trim() === '') { showErrors(form, { contado: 'Escribí el efectivo que contaste.' }); return; }
      if (!useToken(form)) return;
      const esperado = caja.fondo + sum(caja.tickets.filter((t) => t.medio === 'Efectivo'), (t) => t.total);
      const dif = contado - esperado;
      caja.ultimoCierre = { fecha: TODAY, hora: nowTime(), esperado, contado, diferencia: dif, tickets: caja.tickets.length, total: sum(caja.tickets, (t) => t.total) };
      Object.assign(caja, { estado: 'cerrada', fondo: 0, apertura: null, cajero: null, tickets: [] });
      save();
      setFlash(dif === 0 ? 'Caja cerrada. El efectivo coincide.' : `Caja cerrada con una diferencia de ${gs(dif)}. Quedó registrada en el cierre.`);
      navIntent = 'forward';
      location.replace('#/caja');
    },
  };

  /* ---------------------------------------------------------------------- */
  /* Punto de venta: apertura · venta · cierre, según el estado del turno   */
  /* ---------------------------------------------------------------------- */
  let pos = {};
  function posTicketHtml() {
    const items = Object.entries(pos).filter(([, q]) => q > 0);
    const total = sum(items, ([sku, q]) => q * cdata().productos.find((p) => p.sku === sku).precio);
    return `<header class="pos-panel__cabecera"><h2 id="h-ticket">${icon('receipt')} Ticket</h2></header>
      <div class="pos-panel__cuerpo">
        ${items.length ? `<ul class="ticket pos-carrito">${items.map(([sku, q]) => { const p = cdata().productos.find((x) => x.sku === sku); return `<li class="pos-linea"><span class="pos-linea__articulo">${q} × ${esc(p.nombre)}</span><span class="num">${fmt(q * p.precio)}</span><button type="button" class="btn btn-sm btn-outline-secondary" data-pos-remove="${sku}">Quitar<span class="sr-only"> ${esc(p.nombre)}</span></button></li>`; }).join('')}</ul>`
          : '<p class="pos-carrito-vacio">Tocá un producto para agregarlo.</p>'}
      </div>
      <p class="ticket-total pos-total">Total <strong>${gs(total)}</strong></p>
      <div class="pos-panel__cuerpo pos-payment">
        <div class="field"><label class="form-label" for="pos-medio">Medio de pago</label><select class="form-select" id="pos-medio"><option>Efectivo</option><option>Tarjeta</option><option>QR</option></select></div>
        <button type="button" class="btn btn-primary w-100" data-pos-charge${items.length ? '' : ' disabled'}>${icon('credit-card')} Cobrar ${gs(total)}</button>
      </div>`;
  }
  function pageCaja() {
    if (!canDest('/pos')) return noAccess('ventas');
    const caja = cajaOf();
    const paso = currentRoute.params.get('paso');
    const base = { kind: 'work', area: 'ventas', section: 'caja', title: 'Punto de venta', posMode: true };
    const head = (sub) => `<header class="page-head"><h1 tabindex="-1">Punto de venta</h1><p class="page-sub">${sub}</p></header>`;
    if (caja.estado === 'cerrada') {
      const uc = caja.ultimoCierre;
      return { ...base, html: `<div class="page page--form">${head(`Caja cerrada · ${esc(branch().name)}`)}
        ${uc ? `<p class="lead">Último cierre hoy a las ${uc.hora}: ${uc.tickets} ${plural(uc.tickets, 'ticket', 'tickets')} · ${gs(uc.total)} · diferencia ${gs(uc.diferencia)}.</p>` : ''}
        <h2 class="h-sub">Abrir caja</h2>
        ${formHtml({ formId: 'abrir-caja', submit: 'Abrir caja', body: fieldHtml({ id: 'fondo', label: 'Fondo inicial en efectivo (Gs.)', input: `<input class="form-control" id="fondo" name="fondo" inputmode="numeric" autocomplete="off" value="500.000">` }) })}</div>` };
    }
    if (paso === 'cierre') {
      const esperado = caja.fondo + sum(caja.tickets.filter((t) => t.medio === 'Efectivo'), (t) => t.total);
      const f = formShell({ area: 'ventas', sectionSlug: 'caja', title: 'Cerrar caja', formId: 'cerrar-caja', submit: 'Cerrar caja',
        body: kv([['Fondo inicial', gs(caja.fondo)], ['Ventas en efectivo', gs(esperado - caja.fondo)], ['Efectivo esperado', `<strong>${gs(esperado)}</strong>`], ['Otros medios', gs(sum(caja.tickets.filter((t) => t.medio !== 'Efectivo'), (t) => t.total))]])
          + fieldHtml({ id: 'contado', label: 'Efectivo contado (Gs.)', input: `<input class="form-control" id="contado" name="contado" inputmode="numeric" autocomplete="off" ${describedby('contado')} data-esperado="${esperado}">` })
          + '<p class="hint" id="dif-live" aria-live="polite"></p>'
          + tip('caja-cierre', 'Si el conteo no coincide, igual podés cerrar: la diferencia queda registrada en el cierre para revisarla.', 'contado') });
      return { ...f, ...base, title: 'Cerrar caja', after() { const i = byId('contado'); i.addEventListener('input', () => { const d = parseMoney(i.value) - Number(i.dataset.esperado); byId('dif-live').textContent = i.value.trim() ? (d === 0 ? 'Coincide con lo esperado.' : `Diferencia: ${gs(d)}`) : ''; }); } };
    }
    const tot = sum(caja.tickets, (t) => t.total);
    return {
      ...base,
      html: `<div class="page page--pos pos-mostrador">${head(`Caja abierta desde las ${esc(caja.apertura)} · ${esc(caja.cajero)} · ${esc(branch().name)}`)}
        <div class="pos-grid pos-columnas">
          <section class="tarjeta pos-panel" aria-labelledby="h-prod"><header class="pos-panel__cabecera"><h2 id="h-prod">${icon('box-seam')} Productos</h2></header>
            <div class="pos-panel__cuerpo"><ul class="pos-productos">${cdata().productos.map((p) => `<li><button type="button" class="pos-prod pos-producto" data-pos-add="${p.sku}"><span><strong>${esc(p.nombre)}</strong><small>${esc(p.sku)}</small></span><span class="pos-precio">${gs(p.precio)}</span></button></li>`).join('')}</ul></div></section>
          <section class="tarjeta pos-panel pos-ticket" id="pos-ticket" aria-labelledby="h-ticket">${posTicketHtml()}</section>
        </div>
        <section class="turn-summary tarjeta" aria-labelledby="h-turno"><h2 class="tarjeta-titulo" id="h-turno">${icon('display')} Tu turno</h2><p id="pos-turno-text">${caja.tickets.length} ${plural(caja.tickets.length, 'ticket', 'tickets')} · ${gs(tot)}</p>
          ${link('/pos', { params: { paso: 'cierre' }, text: 'Cerrar caja', variant: true, cls: 'btn btn-outline-secondary' })}</section></div>`,
    };
  }

  /* ---------------------------------------------------------------------- */
  /* Tienda Negocio360+ (Lego vivo heredado de V3 · 0 candados)             */
  /* ---------------------------------------------------------------------- */
  function pageTienda() {
    if (!canDest('/tienda')) return noAccess('herramientas');
    const rubros = NAV.AREAS.filter((a) => a.group === 'rubros');
    const activos = activeRubrosOf();
    const fav = { key: '/tienda', dest: '/tienda', href: '#/tienda', label: NAV.DEST['/tienda'].fullLabel, sub: 'Herramientas' };
    return {
      kind: 'work', area: 'herramientas', section: 'asistentes', title: 'Tienda Negocio360+',
      html: `<div class="page">
        <header class="page-head"><div class="ph-row"><h1 tabindex="-1">Tienda Negocio360+</h1>${favButton(fav)}</div>
          <p class="page-sub">Activá solo los rubros que usa ${esc(company().name.replace(/\.$/, ''))}. Lo desactivado queda oculto sin candados en la barra ni en Áreas.</p></header>
        <div class="tienda-grid">
          ${rubros.map((a) => {
            const on = activos.includes(a.id);
            return `<article class="tarjeta tienda-card${on ? ' is-on' : ''}">
              <div class="tienda-card__head">
                ${iconTile(areaIcon(a.id), on ? (AREA_TONE[a.id] || 'verde') : '')}
                <div><h2>${esc(a.label)}</h2><p>${esc(AREA_DESC[a.id] || '')}</p></div>
              </div>
              <div class="tienda-card__foot">
                <span class="badge ${on ? 'badge-exito' : 'badge-secundario'}">${on ? 'Activo en esta empresa' : 'Desactivado'}</span>
                <button type="button" class="btn ${on ? 'btn-outline-secondary' : 'btn-primary'} btn-sm" data-toggle-rubro="${a.id}">${on ? 'Desactivar' : 'Activar rubro'}</button>
              </div>
            </article>`;
          }).join('')}
        </div></div>`,
    };
  }

  /* ---------------------------------------------------------------------- */
  /* Asistentes lineales fiscales (V6 §4.6: IVA/Hechauka y Nómina/MTESS)    */
  /* ---------------------------------------------------------------------- */
  function pageIvaWizard() {
    if (!canDest('/contabilidad/liquidacion-iva')) return noAccess('contabilidad');
    const c = cdata();
    const step = Number(currentRoute.params.get('paso') || 1);
    const closed = Boolean(c.cierres?.iva);
    const ventasMes = sum(c.facturas.filter((f) => f.fecha >= '2026-12-01'), totalOf);
    const comprasMes = sum(c.fprov.filter((fp) => fp.fecha >= '2026-12-01'), (fp) => fp.cant * fp.precio);
    const deb = Math.round(ventasMes / 11);
    const cred = Math.round(comprasMes / 11);
    const saldo = Math.max(0, deb - cred);
    const steps = ['1. Libros del período', '2. Cálculo de IVA', '3. Hechauka y cierre'];
    let body = '';
    if (closed) {
      body = `<div class="n360-aviso n360-aviso--exito">${icon('check-circle-fill')}<span>Cierre de IVA de diciembre completado el ${esc(fdate(c.cierres.iva.fecha))} · Saldo liquidado: <strong>${gs(c.cierres.iva.saldo)}</strong>.</span></div>
        <div class="mt-3"><button type="button" class="btn btn-outline-secondary btn-sm" data-wizard-reset="iva">Reabrir borrador de prueba</button></div>`;
    } else if (step === 1) {
      body = `<p class="lead">Verificá los comprobantes incluidos en el período diciembre 2026 antes de calcular el impuesto.</p>
        ${kv([['Base ventas gravadas 10 %', gs(ventasMes)], ['Base compras gravadas 10 %', gs(comprasMes)], ['Comprobantes revisados', `${c.facturas.length + c.fprov.length} registros`]])}
        <div class="wizard-actions"><button type="button" class="btn btn-primary" data-wizard-step="#/iva-cierre?paso=2">Continuar al cálculo ${icon('arrow-right')}</button></div>`;
    } else if (step === 2) {
      body = `<p class="lead">Resumen del débito y crédito fiscal calculado sobre los libros del período.</p>
        ${kv([['IVA débito fiscal', gs(deb)], ['IVA crédito fiscal', gs(cred)], ['Saldo a pagar DNIT', `<strong>${gs(saldo)}</strong>`]])}
        <div class="wizard-actions"><button type="button" class="btn btn-outline-secondary" data-wizard-step="#/iva-cierre?paso=1">Paso anterior</button>
          <button type="button" class="btn btn-primary" data-wizard-step="#/iva-cierre?paso=3">Preparar Hechauka ${icon('arrow-right')}</button></div>`;
    } else {
      body = `<p class="lead">Todo listo para generar los archivos Hechauka TXT y cerrar el período contable diciembre 2026.</p>
        ${kv([['Archivo Ventas', 'HECHAUKA_VENTAS_202612.TXT'], ['Archivo Compras', 'HECHAUKA_COMPRAS_202612.TXT'], ['Saldo a declarar', `<strong>${gs(saldo)}</strong>`]])}
        <div class="wizard-actions"><button type="button" class="btn btn-outline-secondary" data-wizard-step="#/iva-cierre?paso=2">Paso anterior</button>
          <button type="button" class="btn btn-primary" data-wizard-finish="iva" data-saldo="${saldo}">Confirmar cierre de IVA</button></div>`;
    }
    return {
      kind: 'work', area: 'contabilidad', section: 'iva', title: 'Cálculo mensual de IVA',
      html: `<div class="page">
        <header class="page-head"><div class="ph-row"><h1 tabindex="-1">${esc(NAV.DEST['/contabilidad/liquidacion-iva'].label)}</h1>${favButton({ key: '/contabilidad/liquidacion-iva', dest: '/contabilidad/liquidacion-iva', href: '#/iva-cierre', label: NAV.DEST['/contabilidad/liquidacion-iva'].fullLabel, sub: 'Contabilidad' })}</div>
          <p class="page-sub">Asistente fiscal paso a paso · Período diciembre 2026 · ${esc(company().name)}</p></header>
        <ol class="wizard-steps">${steps.map((st, idx) => `<li class="${closed || idx + 1 < step ? 'is-done' : idx + 1 === step ? 'is-current' : ''}">${esc(st)}</li>`).join('')}</ol>
        <section class="tarjeta wizard-panel"><div class="tarjeta-cuerpo">${body}</div></section></div>`,
    };
  }

  function pageNominaWizard() {
    if (!canDest('/rrhh/salarios')) return noAccess('rrhh');
    const c = cdata();
    const step = Number(currentRoute.params.get('paso') || 1);
    const closed = Boolean(c.cierres?.nomina);
    const steps = ['1. Asistencias y horas extra', '2. Liquidación y IPS', '3. Libros MTESS y confirmación'];
    let body = '';
    if (closed) {
      body = `<div class="n360-aviso n360-aviso--exito">${icon('check-circle-fill')}<span>Nómina de diciembre confirmada el ${esc(fdate(c.cierres.nomina.fecha))} · 18 legajos · Total neto: <strong>Gs. 64.820.000</strong>.</span></div>
        <div class="mt-3"><button type="button" class="btn btn-outline-secondary btn-sm" data-wizard-reset="nomina">Reabrir borrador de prueba</button></div>`;
    } else if (step === 1) {
      body = `<p class="lead">Controlá las marcaciones del reloj y las novedades del mes antes de liquidar haberes.</p>
        ${kv([['Legajos activos', '18 personas'], ['Horas extra aprobadas', '42 h'], ['Ausencias sin justificar', '0']])}
        <div class="wizard-actions"><button type="button" class="btn btn-primary" data-wizard-step="#/nomina-cierre?paso=2">Calcular salarios e IPS ${icon('arrow-right')}</button></div>`;
    } else if (step === 2) {
      body = `<p class="lead">Resumen de salarios base, aguinaldo proporcional y aportes obrero-patronales IPS.</p>
        ${kv([['Total haberes + aguinaldo', 'Gs. 71.230.000'], ['Aporte obrero IPS (9 %)', 'Gs. 6.410.000'], ['Neto a acreditar', '<strong>Gs. 64.820.000</strong>']])}
        <div class="wizard-actions"><button type="button" class="btn btn-outline-secondary" data-wizard-step="#/nomina-cierre?paso=1">Paso anterior</button>
          <button type="button" class="btn btn-primary" data-wizard-step="#/nomina-cierre?paso=3">Preparar libros MTESS ${icon('arrow-right')}</button></div>`;
    } else {
      body = `<p class="lead">Confirmá la liquidación para generar los recibos y dejar listos los 4 libros oficiales MTESS.</p>
        ${kv([['Planilla REI / IPS', 'Lista para exportar'], ['Libros MTESS', 'Sueldos, Vacaciones, Empleados, Menores'], ['Neto total', '<strong>Gs. 64.820.000</strong>']])}
        <div class="wizard-actions"><button type="button" class="btn btn-outline-secondary" data-wizard-step="#/nomina-cierre?paso=2">Paso anterior</button>
          <button type="button" class="btn btn-primary" data-wizard-finish="nomina">Confirmar liquidación</button></div>`;
    }
    return {
      kind: 'work', area: 'rrhh', section: 'nomina', title: 'Salarios',
      html: `<div class="page">
        <header class="page-head"><div class="ph-row"><h1 tabindex="-1">${esc(NAV.DEST['/rrhh/salarios'].label)}</h1>${favButton({ key: '/rrhh/salarios', dest: '/rrhh/salarios', href: '#/nomina-cierre', label: NAV.DEST['/rrhh/salarios'].fullLabel, sub: 'RRHH y nómina' })}</div>
          <p class="page-sub">Asistente mensual de nómina y MTESS · Diciembre 2026 · ${esc(company().name)}</p></header>
        <ol class="wizard-steps">${steps.map((st, idx) => `<li class="${closed || idx + 1 < step ? 'is-done' : idx + 1 === step ? 'is-current' : ''}">${esc(st)}</li>`).join('')}</ol>
        <section class="tarjeta wizard-panel"><div class="tarjeta-cuerpo">${body}</div></section></div>`,
    };
  }

  /* Mapa técnico (solo maqueta / auditoría): las 277 rutas y su destino V8 */
  function pageMapa() {
    const rows = NAV.RAW.map((r) => {
      const d = NAV.DEST[r.route];
      const alias = NAV.ALIASES.find((a) => a.route === r.route);
      const tipo = r.route === '/' ? 'Inicio' : alias ? 'Alias (redirige)' : d.kind === 'work' ? 'Lista interactiva' : d.kind === 'step' ? 'Paso de proceso' : 'Pantalla';
      const loc = d ? `${NAV.AREA[d.area].label} › ${NAV.AREA[d.area].sections.find((s) => s.slug === d.section).label}` : alias ? `${NAV.AREA[alias.area].label}` : 'Inicio';
      return `<tr><td><code>${esc(r.route)}</code></td><td>${esc(d ? d.label : r.label)}</td><td>${esc(loc)}</td><td>${tipo}</td><td>${esc(r.level)}</td><td>${esc(r.perm || '—')}</td><td>${esc(r.cap || '—')}</td></tr>`;
    }).join('');
    return {
      kind: 'tech', title: 'Mapa técnico de rutas',
      html: `<div class="page"><header class="page-head"><h1 tabindex="-1">Mapa técnico de rutas</h1><p class="page-sub">Vista de auditoría de la maqueta: no forma parte del producto. ${NAV.RAW.length} rutas del inventario y su ubicación en V7.</p></header>
        <div class="table-wrap tarjeta" role="region" aria-label="Rutas" tabindex="0"><table class="tbl tabla tabla-compacta"><thead><tr><th scope="col">Ruta</th><th scope="col">Nombre V7</th><th scope="col">Ubicación</th><th scope="col">Tipo</th><th scope="col">Nivel</th><th scope="col">Permiso</th><th scope="col">Capacidad</th></tr></thead><tbody>${rows}</tbody></table></div></div>`,
    };
  }

  /* ---------------------------------------------------------------------- */
  /* Buscar: un solo buscador para pantallas, acciones y documentos          */
  /* ---------------------------------------------------------------------- */
  const palette = byId('palette');
  const palQ = byId('pal-q');
  let palOpener = null;
  let palNavigating = false;
  function pathOf(d) {
    if (d.kind === 'area') return 'Área';
    const a = NAV.AREA[d.area];
    const s = a.sections.find((x) => x.slug === d.section);
    return d.kind === 'section' ? a.label : `${a.label} › ${s.label}`;
  }
  function searchAll(qRaw) {
    const n = norm(qRaw.trim());
    const tokens = n.split(/\s+/).filter(Boolean);
    const hit = (text) => tokens.every((t) => text.includes(t));
    const acts = NAV.CREATE.filter(canDest).map((id) => NAV.DEST[id]).filter((d) => !tokens.length || hit(norm(`${d.fullLabel} ${d.synonyms || ''}`)));
    const screens = !tokens.length ? [] : accessibleDests()
      .filter((d) => ['screen', 'work', 'section', 'area', 'step'].includes(d.kind) && !NAV.CREATE.includes(d.id))
      .map((d) => ({ d, text: norm(`${d.fullLabel} ${d.synonyms || ''} ${d.area ? NAV.AREA[d.area].label : ''} ${d.route || ''}`) }))
      .filter((x) => hit(x.text))
      .sort((a, b) => (norm(b.d.label).startsWith(tokens[0]) ? 1 : 0) - (norm(a.d.label).startsWith(tokens[0]) ? 1 : 0) || a.d.label.length - b.d.label.length)
      .slice(0, 8).map((x) => x.d);
    const docs = [];
    if (tokens.length) {
      Object.entries(DOC_LIST).forEach(([kind, list]) => {
        if (!canDoc(kind)) return;
        cdata()[list].forEach((doc) => { if (hit(norm(`${doc.folio} ${docParty(doc)} ${doc.ruc} ${DOC_TYPE[kind]}`))) docs.push({ kind, doc }); });
      });
    }
    const prods = tokens.length && canDest('/stock/inventario') ? cdata().productos.filter((p) => hit(norm(`${p.sku} ${p.nombre}`))).slice(0, 4) : [];
    return { acts, screens, docs: docs.slice(0, 6), prods, recents: tokens.length ? [] : userData().recents.filter((x) => x.company === prefs.company).slice(0, 5) };
  }
  function renderPalette() {
    const res = searchAll(palQ.value);
    const grp = (id, title, items) => (items.length ? `<div class="pal-group"><h3 id="${id}">${title}</h3><ul aria-labelledby="${id}">${items.join('')}</ul></div>` : '');
    const item = (href, dest, label, path, glyph) => `<li><a class="pal-item n360-buscador__item" href="${esc(href)}" data-dest="${esc(dest)}" data-label-variant>${icon(glyph)}<span><strong>${esc(label)}</strong>${path ? `<span class="sr-only"> — </span><small>${esc(path)}</small>` : ''}</span></a></li>`;
    const html = grp('pg-rec', 'Recientes', res.recents.map((x) => item(x.href, x.dest || x.key, x.label, x.sub, 'clock-history')))
      + grp('pg-acc', 'Acciones', res.acts.map((d) => item(d.href, d.id, d.fullLabel, pathOf(d), 'plus-lg')))
      + grp('pg-pan', 'Pantallas', res.screens.map((d) => item(d.href, d.id, d.fullLabel, pathOf(d), areaIcon(d.area))))
      + grp('pg-doc', 'Documentos', res.docs.map(({ kind, doc }) => item(docHref(kind, doc), `doc:${kind}:${doc.id}`, `${DOC_TYPE[kind]} ${doc.folio}`, `${docParty(doc)} · ${branch(prefs.company, doc.branch).name}`, 'file-earmark-text')))
      + grp('pg-pro', 'Productos', res.prods.map((p) => item(hrefOf('/stock/inventario', { q: p.sku }), '/stock/inventario', `${p.nombre} (${p.sku})`, 'Stock › Inventario', 'box-seam')));
    byId('pal-results').innerHTML = html || `<p class="pal-empty">Sin resultados para «${esc(palQ.value)}». Probá con otra palabra o explorá «Áreas».</p>`;
    const n = res.acts.length + res.screens.length + res.docs.length + res.prods.length;
    byId('pal-status').textContent = palQ.value.trim() ? (n ? `${n} ${plural(n, 'resultado', 'resultados')}` : 'Sin resultados') : '';
  }
  function openPalette(opener) {
    palOpener = opener || document.activeElement;
    closeAllPopovers();
    palQ.value = '';
    renderPalette();
    palette.showModal();
    palQ.focus();
  }
  palQ.addEventListener('input', renderPalette);
  palQ.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { const f = palette.querySelector('.pal-item'); if (f) { e.preventDefault(); f.focus(); } }
    if (e.key === 'Enter') { e.preventDefault(); const f = palette.querySelector('.pal-item'); if (f) f.click(); }
  });
  byId('pal-results').addEventListener('keydown', (e) => {
    const items = [...palette.querySelectorAll('.pal-item')];
    const i = items.indexOf(document.activeElement);
    if (i < 0) return;
    if (e.key === 'ArrowDown' && items[i + 1]) { e.preventDefault(); items[i + 1].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); (items[i - 1] || palQ).focus(); }
  });
  palette.addEventListener('close', () => {
    if (!palNavigating && palOpener && document.contains(palOpener)) palOpener.focus();
    palNavigating = false;
  });
  palette.addEventListener('click', (e) => { if (e.target === palette) palette.close(); });

  /* ---------------------------------------------------------------------- */
  /* Desplegables (patrón «disclosure» de APG)                               */
  /* ---------------------------------------------------------------------- */
  function closeAllPopovers(except) {
    document.querySelectorAll('[data-disclosure][aria-expanded="true"]').forEach((b) => {
      if (b === except) return;
      b.setAttribute('aria-expanded', 'false');
      const p = byId(b.getAttribute('aria-controls'));
      if (p) p.hidden = true;
    });
  }
  function toggleDisclosure(btn) {
    const open = btn.getAttribute('aria-expanded') === 'true';
    closeAllPopovers(btn);
    btn.setAttribute('aria-expanded', String(!open));
    byId(btn.getAttribute('aria-controls')).hidden = open;
  }

  /* ---------------------------------------------------------------------- */
  /* Cambio de contexto (empresa · sucursal) con diálogo modal accesible C2 */
  /* ---------------------------------------------------------------------- */
  let pendingContext = null;
  const confirmCtxDlg = byId('confirm-ctx');
  function applyContext(cid, bid) {
    prefs.company = cid;
    prefs.branch = bid;
    savePrefs();
    pos = {};
    render();
    announce(`Ahora trabajás en ${scopeText()}.`);
    toast(`Contexto: ${scopeText()}`);
  }
  function setContext(cid, bid) {
    if (main.querySelector('form[data-dirty]') && confirmCtxDlg) {
      pendingContext = [cid, bid];
      byId('ctx-msg').textContent = `Tenés cambios sin guardar en este formulario. ¿Querés descartarlos y cambiar a ${scopeText(cid, bid)}?`;
      confirmCtxDlg.showModal();
      byId('ctx-cancel').focus();
      return;
    }
    applyContext(cid, bid);
  }
  if (confirmCtxDlg) {
    byId('ctx-cancel').addEventListener('click', () => { pendingContext = null; confirmCtxDlg.close(); });
    byId('ctx-ok').addEventListener('click', () => { const p = pendingContext; pendingContext = null; confirmCtxDlg.close(); if (p) applyContext(p[0], p[1]); });
  }

  /* ---------------------------------------------------------------------- */
  /* Eventos globales                                                        */
  /* ---------------------------------------------------------------------- */
  document.addEventListener('click', (e) => {
    const t = e.target;
    const dbtn = t.closest('[data-disclosure]');
    if (dbtn) { toggleDisclosure(dbtn); return; }
    if (!t.closest('.popover')) closeAllPopovers();

    const a = t.closest('a[href^="#/"]');
    if (a) {
      if (a.closest('#main')) saveReturn(a);
      if (a.closest('#palette')) { palNavigating = true; palette.close(); }
      closeAllPopovers();
      navIntent = 'forward';
      return;
    }
    if (t.closest('[data-open-palette]')) { openPalette(t.closest('[data-open-palette]')); return; }
    if (t.closest('[data-skip]')) { main.focus(); return; }
    const ctx = t.closest('[data-set-context]');
    if (ctx) { const [c, b] = ctx.dataset.setContext.split('|'); setContext(c, b); return; }
    const fav = t.closest('[data-fav]');
    if (fav) {
      const item = JSON.parse(fav.dataset.fav);
      const u = userData();
      const on = u.favs.some((f) => f.key === item.key && f.company === prefs.company);
      u.favs = on ? u.favs.filter((f) => !(f.key === item.key && f.company === prefs.company)) : [...u.favs, { ...item, company: prefs.company }];
      saveUser(u);
      fav.setAttribute('aria-pressed', String(!on));
      topbar.innerHTML = renderHeader(currentPage);
      announce(on ? 'Quitado de favoritos.' : 'Agregado a favoritos.');
      return;
    }
    const td = t.closest('[data-tip-dismiss]');
    if (td) {
      markTip(td.dataset.tipDismiss);
      const next = byId(td.dataset.tipFocus);
      td.closest('.tip').remove();
      if (next) next.focus();
      return;
    }
    if (t.closest('[data-cancel]')) {
      if (currentPage.origin) history.back(); else go('#/');
      return;
    }
    const tt = t.closest('[data-toast]');
    if (tt) { toast(tt.dataset.toast); return; }
    if (t.closest('[data-toggle-all]')) {
      const ds = [...main.querySelectorAll('details.dir-area')];
      const openAll = ds.some((d) => !d.open);
      ds.forEach((d) => { d.open = openAll; });
      t.closest('[data-toggle-all]').textContent = openAll ? 'Cerrar todas' : 'Abrir todas';
      return;
    }
    if (t.closest('[data-mark-notifs]')) {
      (cdata().notificaciones || []).forEach((n) => { n.leida = true; });
      save();
      topbar.innerHTML = renderHeader(currentPage);
      toast('Avisos del sistema marcados como leídos.');
      return;
    }
    const trub = t.closest('[data-toggle-rubro]');
    if (trub) {
      const rid = trub.dataset.toggleRubro;
      const list = activeRubrosOf().slice();
      const idx = list.indexOf(rid);
      if (idx >= 0) list.splice(idx, 1); else list.push(rid);
      cdata().rubrosActivos = list;
      save();
      render();
      toast(idx >= 0 ? `Rubro «${NAV.AREA[rid].label}» desactivado.` : `Rubro «${NAV.AREA[rid].label}» activado en ${company().short}.`);
      return;
    }
    const ws = t.closest('[data-wizard-step]');
    if (ws) { go(ws.dataset.wizardStep); return; }
    const wf = t.closest('[data-wizard-finish]');
    if (wf) {
      const kind = wf.dataset.wizardFinish;
      cdata().cierres = cdata().cierres || {};
      cdata().cierres[kind] = { fecha: TODAY, saldo: Number(wf.dataset.saldo || 0) };
      save();
      setFlash(kind === 'iva' ? 'Cierre de IVA y archivos Hechauka confirmados.' : 'Liquidación de nómina y libros MTESS confirmados.');
      render();
      return;
    }
    const wr = t.closest('[data-wizard-reset]');
    if (wr) {
      if (cdata().cierres) cdata().cierres[wr.dataset.wizardReset] = null;
      save();
      go(wr.dataset.wizardReset === 'iva' ? '#/iva-cierre?paso=1' : '#/nomina-cierre?paso=1');
      return;
    }
    const add = t.closest('[data-pos-add]');
    if (add) {
      pos[add.dataset.posAdd] = (pos[add.dataset.posAdd] || 0) + 1;
      byId('pos-ticket').innerHTML = posTicketHtml();
      announce(`${productName(add.dataset.posAdd)}: ${pos[add.dataset.posAdd]}`);
      return;
    }
    const rem = t.closest('[data-pos-remove]');
    if (rem) {
      delete pos[rem.dataset.posRemove];
      byId('pos-ticket').innerHTML = posTicketHtml();
      const first = main.querySelector('.pos-prod');
      if (first) first.focus();
      announce('Producto quitado del ticket.');
      return;
    }
    if (t.closest('[data-pos-charge]')) {
      const items = Object.entries(pos).filter(([, q]) => q > 0);
      if (!items.length) return;
      const caja = cajaOf();
      const total = sum(items, ([sku, q]) => q * cdata().productos.find((p) => p.sku === sku).precio);
      const medio = byId('pos-medio').value;
      const n = data.seq.ticket++;
      caja.tickets.push({ id: n, hora: nowTime(), medio, total, items: items.map(([sku, q]) => ({ sku, cant: q })) });
      items.forEach(([sku, q]) => { const p = cdata().productos.find((x) => x.sku === sku); p.stock[prefs.branch] = Math.max(0, (p.stock[prefs.branch] || 0) - q); });
      const cfPos = (cdata().cuentasFondos || []).find((cf) => cf.branch === prefs.branch);
      if (cfPos) cfPos.saldo += total;
      save();
      pos = {};
      byId('pos-ticket').innerHTML = posTicketHtml();
      byId('pos-turno-text').textContent = `${caja.tickets.length} ${plural(caja.tickets.length, 'ticket', 'tickets')} · ${gs(sum(caja.tickets, (x) => x.total))}`;
      main.querySelector('.pos-prod').focus();
      toast(`Ticket ${String(n).padStart(4, '0')} emitido · ${gs(total)} en ${medio.toLowerCase()}.`);
    }
  });

  document.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    const h = HANDLERS[f.dataset.form];
    if (h) h(f);
  });
  main.addEventListener('input', (e) => { const f = e.target.closest('form[data-form]'); if (f) f.dataset.dirty = '1'; });

  /* Atajos seguros sin conflicto con macOS/navegador (g i, g a, g p, ?) */
  const shortcutsDlg = byId('shortcuts');
  const scOpen = byId('shortcuts-open');
  if (scOpen && shortcutsDlg) scOpen.addEventListener('click', () => shortcutsDlg.showModal());
  let gPrefix = false;
  let gTimer = null;
  const isTyping = (el) => el && (el.matches('input, textarea, select') || el.isContentEditable);

  document.addEventListener('keydown', (e) => {
    if (!byId('sim').open && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (palette.open) palette.close(); else openPalette(document.activeElement);
      return;
    }
    if (e.key === 'Escape') {
      const btn = document.querySelector('[data-disclosure][aria-expanded="true"]');
      if (btn) { const p = byId(btn.getAttribute('aria-controls')); if (p.contains(document.activeElement) || btn === document.activeElement) { closeAllPopovers(); btn.focus(); } else closeAllPopovers(); }
      return;
    }
    if (isTyping(document.activeElement) || e.ctrlKey || e.metaKey || e.altKey || palette.open || byId('sim').open) return;
    if (e.key === '?' && shortcutsDlg) { e.preventDefault(); if (shortcutsDlg.open) shortcutsDlg.close(); else shortcutsDlg.showModal(); return; }
    const k = e.key.toLowerCase();
    if (k === 'g' && !gPrefix) { gPrefix = true; clearTimeout(gTimer); gTimer = setTimeout(() => { gPrefix = false; }, 900); return; }
    if (gPrefix) {
      gPrefix = false; clearTimeout(gTimer);
      if (k === 'i') { e.preventDefault(); go('#/'); }
      else if (k === 'a') { e.preventDefault(); go('#/areas'); }
      else if (k === 'p' && canDest('/pos')) { e.preventDefault(); go('#/caja'); }
    }
  });
  window.addEventListener('hashchange', render);

  /* ---------------------------------------------------------------------- */
  /* Simulador (fuera del producto)                                          */
  /* ---------------------------------------------------------------------- */
  const sim = byId('sim');
  const simRole = byId('sim-role');
  const simFeedback = byId('sim-feedback');
  byId('sim-open').addEventListener('click', () => {
    simFeedback.textContent = '';
    sim.showModal();
  });
  byId('sim-map').addEventListener('click', () => sim.close());
  simRole.innerHTML = Object.entries(NAV.ROLES).map(([id, r]) => `<option value="${id}"${id === prefs.role ? ' selected' : ''}>${esc(r.label)} — ${esc(r.name)}</option>`).join('');
  simRole.addEventListener('change', () => {
    sim.close();
    prefs.role = simRole.value;
    savePrefs();
    pos = {};
    go('#/');
  });
  const simNueva = byId('sim-empresa-nueva');
  simNueva.checked = prefs.empresaNueva;
  simNueva.addEventListener('change', () => {
    sim.close();
    prefs.empresaNueva = simNueva.checked;
    savePrefs();
    render();
  });
  const simWidth = byId('sim-width');
  const applyWidth = () => { byId('frame').dataset.width = prefs.width; simWidth.value = prefs.width; };
  simWidth.addEventListener('change', () => {
    sim.close();
    prefs.width = simWidth.value;
    savePrefs();
    applyWidth();
    window.scrollTo(0, 0);
    focusHeading();
  });
  byId('sim-persona').addEventListener('click', () => {
    localStorage.removeItem(UKEY(prefs.role));
    render();
    simFeedback.textContent = `Persona nueva en el puesto: sin recientes, favoritos ni ayudas vistas (${role().label}).`;
  });
  byId('sim-reset').addEventListener('click', () => {
    data = DEMO.reset();
    Object.keys(NAV.ROLES).forEach((r) => localStorage.removeItem(UKEY(r)));
    Object.keys(sessionStorage).filter((k) => k.startsWith('ret:')).forEach((k) => sessionStorage.removeItem(k));
    pos = {};
    render();
    simFeedback.textContent = 'Datos de demostración reiniciados.';
  });
  applyWidth();

  /* API para el verificador automático (verificar.js) */
  window.N360_APP = {
    NAV, get prefs() { return prefs; }, get page() { return currentPage; },
    setContext(o) { Object.assign(prefs, o); savePrefs(); },
    renderAt(hash) { history.replaceState(null, '', hash); render(); return location.hash; },
    canDest, canSection, canArea, areaEnabled, accessibleDests, firstSection, searchAll, canDoc,
    docHashes() { const out = []; Object.entries(DOC_LIST).forEach(([kind, list]) => { if (canDoc(kind)) cdata()[list].forEach((d) => out.push(docHref(kind, d))); }); return out; },
    resetData() { data = DEMO.reset(); },
    restore() {
      data = DEMO.load();
      prefs = { role: 'dueno', company: 'retail', branch: 'matriz', empresaNueva: false, width: 'desktop' };
      try { Object.assign(prefs, JSON.parse(localStorage.getItem(PKEY) || '{}')); } catch (e) { /* */ }
      simRole.value = prefs.role;
      simNueva.checked = prefs.empresaNueva;
      applyWidth();
      render();
    },
  };

  render();
})();
