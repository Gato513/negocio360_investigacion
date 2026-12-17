/* ==========================================================================
   Negocio360 — Maqueta V7 · Verificador automático del contrato de diseño
   Uso (consola del navegador):  await N360_VERIFY()           → resumen
                                 await N360_VERIFY({detalle:true})
   Recorre cada rol × empresa × ancho y cada vista accesible, y mide:
   - destinos repetidos en una misma vista (R2)
   - enlaces hacia destinos sin permiso o no activados (R9)
   - texto de enlace distinto del nombre del catálogo (R1)
   - metadatos técnicos visibles (R7)
   - entrada a cada área por su primera sección permitida (R10)
   - alcance del directorio y de Buscar sobre los destinos autorizados
   No modifica datos: guarda y restaura el estado de la maqueta.
   ========================================================================== */
(function () {
  'use strict';
  const visible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[hidden]') && !el.closest('dialog:not([open])');
  const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();
  const META = /(?<![\d.])277(?![\d.])|\balias\b|\bN[123]\b|can:|Submodulo|isAlias/i;

  window.N360_VERIFY = async function (opts = {}) {
    const A = window.N360_APP;
    const NAV = A.NAV;
    const snapshot = Object.keys(localStorage).filter((k) => k.startsWith('n360v8:')).map((k) => [k, localStorage.getItem(k)]);
    const prevHash = location.hash;
    const frame = document.getElementById('frame');
    const prevWidth = frame.dataset.width;
    const report = { combinaciones: [], problemas: [] };
    const problem = (ctx, tipo, detalle) => report.problemas.push({ ...ctx, tipo, detalle });

    try {
      for (const width of opts.anchos || ['desktop', '390']) {
        frame.dataset.width = width;
        for (const role of Object.keys(NAV.ROLES)) {
          for (const company of NAV.COMPANIES) {
            A.setContext({ role, company: company.id, branch: 'matriz', empresaNueva: false });
            A.resetData();
            const ctx = { ancho: width, rol: role, empresa: company.id };
            const views = ['#/', '#/areas'];
            NAV.AREAS.filter((a) => A.canArea(a.id)).forEach((a) => a.sections.filter((s) => A.canSection(a.id, s.slug)).forEach((s) => views.push(`#/a/${a.id}/${s.slug}`)));
            ['/ventas', '/finanzas/cuentas-cobrar', '/pedidos', '/ordenes-compra', '/stock/recepciones-pendientes', '/stock/inventario', '/finanzas/cuentas-pagar', '/pos', '/tienda', '/contabilidad/liquidacion-iva', '/rrhh/salarios']
              .filter((d) => A.canDest(d)).forEach((d) => views.push(NAV.DEST[d].href));
            views.push(...A.docHashes());
            if (A.canDest('/cobros/crear')) views.push(`#/cobros/nuevo?factura=4821&empresa=${company.id}`);
            if (A.canDest('act:recepcion')) views.push(`#/recepciones/nueva?orden=87&empresa=${company.id}`);
            if (A.canDest('act:diferencia')) views.push(`#/diferencias/revisar?factura=19482&empresa=${company.id}`);
            if (A.canDest('act:facturar')) views.push(`#/facturar?pedido=231&empresa=${company.id}`);
            const s = { vistas: 0, duplicados: 0, sinPermiso: 0, nombreDistinto: 0, metadatos: 0, maxBarra: 0, inicioContenido: 0, inicioTotal: 0 };

            for (const v of views) {
              const at = A.renderAt(v);
              s.vistas++;
              const app = document.getElementById('app');
              const links = [...app.querySelectorAll('a[data-dest]')].filter(visible);
              const groups = {};
              links.forEach((a) => (groups[a.dataset.dest] ??= []).push(a));
              Object.entries(groups).filter(([, l]) => l.length > 1).forEach(([d, l]) => { s.duplicados++; problem({ ...ctx, vista: at }, 'destino repetido', `${d} ×${l.length}: ${l.map(text).join(' | ')}`); });
              links.forEach((a) => {
                const d = a.dataset.dest;
                if (d.startsWith('doc:')) { if (!A.canDoc(d.split(':')[1])) { s.sinPermiso++; problem({ ...ctx, vista: at }, 'documento sin permiso', d); } return; }
                const dest = NAV.DEST[d];
                if (!dest) return;
                if (!A.canDest(d)) { s.sinPermiso++; problem({ ...ctx, vista: at }, 'enlace sin permiso', `${d} «${text(a)}»`); }
                if (!a.hasAttribute('data-label-variant') && text(a) !== dest.label && text(a) !== dest.fullLabel) { s.nombreDistinto++; problem({ ...ctx, vista: at }, 'nombre distinto', `${d}: «${text(a)}» ≠ «${dest.label}»`); }
              });
              const m = app.innerText.match(META);
              if (m) { s.metadatos++; problem({ ...ctx, vista: at }, 'metadato técnico visible', m[0]); }
              const shell = [...document.querySelectorAll('#topbar a, #topbar button, #bottombar a, #bottombar button')].filter(visible).length;
              s.maxBarra = Math.max(s.maxBarra, shell);
              if (v === '#/') {
                s.inicioContenido = [...document.querySelectorAll('#main a, #main button')].filter(visible).length;
                s.inicioTotal = s.inicioContenido + shell;
              }
            }

            /* R10 · Entrada por la primera sección permitida */
            NAV.AREAS.filter((a) => A.canArea(a.id)).forEach((a) => {
              const got = A.renderAt('#/a/' + a.id);
              const want = '#/a/' + a.id + '/' + A.firstSection(a.id).slug;
              if (got !== want) problem(ctx, 'entrada de área', `${a.id}: ${got} ≠ ${want}`);
            });

            /* Directorio: todos los destinos autorizados, ninguno de más */
            A.renderAt('#/areas');
            document.querySelectorAll('#main details').forEach((d) => { d.open = true; });
            const inDir = new Set([...document.querySelectorAll('#main a[data-dest]')].map((a) => a.dataset.dest));
            const expected = A.accessibleDests().filter((d) => d.kind === 'section' || (d.route && ['screen', 'work', 'step'].includes(d.kind)));
            const faltan = expected.filter((d) => !inDir.has(d.id)).map((d) => d.id);
            const sobran = [...inDir].filter((id) => !A.canDest(id));
            if (faltan.length) problem(ctx, 'directorio incompleto', faltan.join(', '));
            if (sobran.length) problem(ctx, 'directorio con destinos sin permiso', sobran.join(', '));

            /* Buscar encuentra cada destino autorizado por su nombre */
            const noHallados = expected.filter((d) => d.kind !== 'section').filter((d) => {
              const r = A.searchAll(d.label);
              return ![...r.acts, ...r.screens].some((x) => x.id === d.id);
            }).map((d) => d.id);
            if (noHallados.length) problem(ctx, 'Buscar no encuentra', noHallados.join(', '));

            report.combinaciones.push({ ...ctx, ...s, destinosAutorizados: expected.length, enDirectorio: expected.length - faltan.length, buscarNoEncuentra: noHallados.length });
          }
        }
      }
    } finally {
      Object.keys(localStorage).filter((k) => k.startsWith('n360v8:')).forEach((k) => localStorage.removeItem(k));
      snapshot.forEach(([k, v]) => localStorage.setItem(k, v));
      frame.dataset.width = prevWidth;
      history.replaceState(null, '', prevHash || '#/');
      A.restore();
    }
    const tot = (k) => report.combinaciones.reduce((a, c) => a + c[k], 0);
    report.resumen = {
      combinaciones: report.combinaciones.length,
      vistasRecorridas: tot('vistas'),
      destinosRepetidos: tot('duplicados'),
      enlacesSinPermiso: tot('sinPermiso'),
      nombresDistintos: tot('nombreDistinto'),
      metadatosVisibles: tot('metadatos'),
      problemas: report.problemas.length,
    };
    if (!opts.detalle) delete report.combinaciones;
    window.N360_LAST_REPORT = report;
    return report;
  };
})();
