/* ==========================================================================
   Negocio360 — Maqueta V8 · Datos de demostración (ficticios)
   Persisten en localStorage (espacio aislado n360v8:* para convivir con V7).
   ========================================================================== */
(function () {
  'use strict';
  const KEY = 'n360v8:data';
  const TODAY = '2026-12-17';

  const productosRetail = () => [
    { sku: 'BEB-0014', nombre: 'Yerba mate compuesta 500 g', categoria: 'Bebidas', stock: { matriz: 6, villamorra: 14 }, minimo: 20, costo: 18500, precio: 27000 },
    { sku: 'TEC-0088', nombre: 'Rollo térmico 80 mm x10', categoria: 'Insumos', stock: { matriz: 12, villamorra: 20 }, minimo: 15, costo: 30000, precio: 45000 },
    { sku: 'ALM-0102', nombre: 'Azúcar 1 kg', categoria: 'Almacén', stock: { matriz: 140, villamorra: 60 }, minimo: 40, costo: 5600, precio: 8500 },
    { sku: 'LIM-0033', nombre: 'Detergente 750 ml', categoria: 'Limpieza', stock: { matriz: 9, villamorra: 30 }, minimo: 12, costo: 7800, precio: 12000 },
    { sku: 'BEB-0021', nombre: 'Agua mineral 2 L', categoria: 'Bebidas', stock: { matriz: 230, villamorra: 90 }, minimo: 60, costo: 4200, precio: 7000 },
    { sku: 'ALM-0150', nombre: 'Arroz 1 kg', categoria: 'Almacén', stock: { matriz: 3, villamorra: 45 }, minimo: 25, costo: 6100, precio: 9500 },
  ];

  const ev = (fecha, texto, quien) => ({ fecha, texto, quien });

  function initial() {
    return {
      version: 4,
      seq: { factura: 4842, cobro: 310, pago: 120, recepcion: 55, ticket: 1, pedido: 232 },
      companies: {
        retail: {
          rubrosActivos: ['gastronomia', 'rrhh'],
          cuentasFondos: [
            { id: 'caja-matriz', nombre: 'Caja Casa Matriz', branch: 'matriz', saldo: 3840000 },
            { id: 'itau-pyg', nombre: 'Banco Itaú · Cta. cte.', branch: 'matriz', saldo: 22750000 },
            { id: 'caja-vm', nombre: 'Caja Villa Morra', branch: 'villamorra', saldo: 4120000 },
          ],
          notificaciones: [
            { id: 'n1', titulo: 'Timbrado 15845123 vence en 18 días', detalle: 'Punto de expedición 001-001 · gestionar renovación ante DNIT.', leida: false },
            { id: 'n2', titulo: 'Respaldo nocturno completado', detalle: 'Hoy 03:00 · integridad verificada sin observaciones.', leida: false },
          ],
          cierres: { iva: null, nomina: null },
          productos: productosRetail(),
          facturas: [
            { id: 4821, branch: 'matriz', folio: '001-001-0004821', cliente: 'Distribuidora del Este S.A.', ruc: '80045120-3',
              fecha: '2026-11-12', vence: '2026-12-12', condicion: 'Crédito 30 días', pedido: 228,
              lineas: [{ sku: 'BEB-0014', cant: 100, precio: 27000 }, { sku: 'ALM-0102', cant: 88, precio: 8500 }],
              cobros: [], eventos: [ev('2026-11-12', 'Factura emitida desde el pedido PED-0228', 'Lucas Giménez')] },
            { id: 4789, branch: 'matriz', folio: '001-001-0004789', cliente: 'Comercial Guaraní S.R.L.', ruc: '80077211-9',
              fecha: '2026-11-10', vence: '2026-12-10', condicion: 'Crédito 30 días', pedido: null,
              lineas: [{ sku: 'TEC-0088', cant: 120, precio: 45000 }, { sku: 'LIM-0033', cant: 287, precio: 12000 }, { sku: 'BEB-0021', cant: 6, precio: 7000 }],
              cobros: [], eventos: [ev('2026-11-10', 'Factura emitida', 'Administrador Demo')] },
            { id: 4835, branch: 'matriz', folio: '001-001-0004835', cliente: 'Supermercado La Familia', ruc: '80011223-4',
              fecha: '2026-12-15', vence: '2027-01-14', condicion: 'Crédito 30 días', pedido: null,
              lineas: [{ sku: 'BEB-0021', cant: 300, precio: 7000 }, { sku: 'ALM-0150', cant: 70, precio: 9500 }, { sku: 'ALM-0102', cant: 3, precio: 8500 }],
              cobros: [], eventos: [ev('2026-12-15', 'Factura emitida', 'Lucas Giménez')] },
            { id: 4830, branch: 'matriz', folio: '001-001-0004830', cliente: 'Supermercado La Familia', ruc: '80011223-4',
              fecha: '2026-12-02', vence: '2026-12-02', condicion: 'Contado', pedido: null,
              lineas: [{ sku: 'ALM-0102', cant: 80, precio: 8500 }, { sku: 'BEB-0021', cant: 80, precio: 7000 }],
              cobros: [{ id: 301, fecha: '2026-12-02', monto: 1240000, medio: 'Efectivo', cuenta: 'Caja Casa Matriz' }],
              eventos: [ev('2026-12-02', 'Factura emitida', 'Camila Benítez'), ev('2026-12-02', 'Cobro de Gs. 1.240.000 en efectivo', 'Camila Benítez')] },
            { id: 1891, branch: 'villamorra', folio: '002-001-0001891', cliente: 'Taller Central S.A.', ruc: '80054120-1',
              fecha: '2026-11-22', vence: '2026-12-22', condicion: 'Crédito 30 días', pedido: null,
              lineas: [{ sku: 'TEC-0088', cant: 40, precio: 45000 }, { sku: 'LIM-0033', cant: 25, precio: 12000 }],
              cobros: [], eventos: [ev('2026-11-22', 'Factura emitida', 'Administrador Demo')] },
          ],
          pedidos: [
            { id: 231, branch: 'matriz', folio: 'PED-0231', cliente: 'Supermercado La Familia', ruc: '80011223-4', fecha: '2026-12-16',
              estado: 'aprobado', factura: null, lineas: [{ sku: 'BEB-0021', cant: 120, precio: 7000 }, { sku: 'ALM-0102', cant: 60, precio: 8500 }],
              eventos: [ev('2026-12-16', 'Pedido aprobado por el cliente', 'Lucas Giménez')] },
            { id: 228, branch: 'matriz', folio: 'PED-0228', cliente: 'Distribuidora del Este S.A.', ruc: '80045120-3', fecha: '2026-11-11',
              estado: 'facturado', factura: 4821, lineas: [{ sku: 'BEB-0014', cant: 100, precio: 27000 }, { sku: 'ALM-0102', cant: 88, precio: 8500 }],
              eventos: [ev('2026-11-11', 'Pedido aprobado', 'Lucas Giménez'), ev('2026-11-12', 'Facturado: 001-001-0004821', 'Lucas Giménez')] },
          ],
          ordenes: [
            { id: 87, branch: 'matriz', folio: 'OC-0087', proveedor: 'Importadora Central S.R.L.', ruc: '80033441-7', fecha: '2026-12-09',
              lineas: [{ sku: 'BEB-0014', cant: 100, precio: 18500, recibido: 0 }], recepciones: [], facturaProv: 19482,
              eventos: [ev('2026-12-09', 'Orden emitida al proveedor', 'Patricia Ortiz')] },
            { id: 81, branch: 'matriz', folio: 'OC-0081', proveedor: 'Papelera Asunción S.A.', ruc: '80021987-2', fecha: '2026-11-28',
              lineas: [{ sku: 'TEC-0088', cant: 40, precio: 30000, recibido: 40 }],
              recepciones: [{ id: 51, fecha: '2026-12-01', items: [{ sku: 'TEC-0088', cant: 40 }], quien: 'Diego Acosta' }], facturaProv: 19390,
              eventos: [ev('2026-11-28', 'Orden emitida al proveedor', 'Patricia Ortiz'), ev('2026-12-01', 'Recepción completa: 40 u.', 'Diego Acosta')] },
          ],
          fprov: [
            { id: 19482, branch: 'matriz', folio: '002-001-0019482', proveedor: 'Importadora Central S.R.L.', ruc: '80033441-7',
              orden: 87, sku: 'BEB-0014', cant: 100, precio: 18500, fecha: '2026-12-15', vence: '2027-01-14', politica: null, pagos: [],
              eventos: [ev('2026-12-15', 'Factura del proveedor registrada (100 u.)', 'Patricia Ortiz')] },
            { id: 19390, branch: 'matriz', folio: '001-003-0019390', proveedor: 'Papelera Asunción S.A.', ruc: '80021987-2',
              orden: 81, sku: 'TEC-0088', cant: 40, precio: 30000, fecha: '2026-12-01', vence: '2026-12-31', politica: null,
              pagos: [{ id: 101, fecha: '2026-12-05', monto: 1200000, cuenta: 'Banco Itaú · Cta. cte.' }],
              eventos: [ev('2026-12-01', 'Factura del proveedor registrada', 'Patricia Ortiz'), ev('2026-12-05', 'Pago de Gs. 1.200.000', 'Patricia Ortiz')] },
          ],
          cajas: {
            matriz: { estado: 'cerrada', fondo: 0, apertura: null, cajero: null, tickets: [], ultimoCierre: null },
            villamorra: { estado: 'cerrada', fondo: 0, apertura: null, cajero: null, tickets: [], ultimoCierre: null },
          },
        },
        dist: {
          rubrosActivos: ['gastronomia', 'produccion', 'servicios', 'proyectos_crm', 'comercial_avz', 'creditos', 'rrhh', 'turismo'],
          cuentasFondos: [
            { id: 'caja-dist', nombre: 'Caja Central', branch: 'matriz', saldo: 6250000 },
            { id: 'cont-pyg', nombre: 'Banco Continental · Cta. cte.', branch: 'matriz', saldo: 48900000 },
            { id: 'caja-luque', nombre: 'Caja Depósito Luque', branch: 'luque', saldo: 1950000 },
          ],
          notificaciones: [
            { id: 'nd1', titulo: 'Sincronización de depósitos al día', detalle: 'Casa Matriz y Depósito Luque conciliados.', leida: false },
          ],
          cierres: { iva: null, nomina: null },
          productos: [
            { sku: 'FER-0410', nombre: 'Tornillo autorroscante x100', categoria: 'Ferretería', stock: { matriz: 80, luque: 400 }, minimo: 50, costo: 21000, precio: 32000 },
            { sku: 'FER-0222', nombre: 'Cinta métrica 5 m', categoria: 'Ferretería', stock: { matriz: 12, luque: 6 }, minimo: 20, costo: 26000, precio: 39000 },
          ],
          facturas: [
            { id: 7710, branch: 'matriz', folio: '001-002-0007710', cliente: 'Ferretería Norte S.A.', ruc: '80066510-5',
              fecha: '2026-11-28', vence: '2026-12-28', condicion: 'Crédito 30 días', pedido: null,
              lineas: [{ sku: 'FER-0410', cant: 100, precio: 32000 }, { sku: 'FER-0222', cant: 56, precio: 39000 }],
              cobros: [], eventos: [ev('2026-11-28', 'Factura emitida', 'Administrador Demo')] },
          ],
          pedidos: [], ordenes: [], fprov: [],
          cajas: {
            matriz: { estado: 'cerrada', fondo: 0, apertura: null, cajero: null, tickets: [], ultimoCierre: null },
            luque: { estado: 'cerrada', fondo: 0, apertura: null, cajero: null, tickets: [], ultimoCierre: null },
          },
        },
      },
    };
  }

  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && d.version === initial().version) return d;
    } catch (e) { /* datos corruptos: se reinician */ }
    const d = initial();
    save(d);
    return d;
  }
  function save(d) { localStorage.setItem(KEY, JSON.stringify(d)); }
  function reset() { const d = initial(); save(d); return d; }

  window.N360_DEMO = { TODAY, load, save, reset };
})();
