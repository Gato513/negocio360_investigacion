# Fichas Detalladas por Submódulo — Negocio360 (33 Submódulos · 277 Rutas)

Cada ficha documenta en profundidad un submódulo funcional de **[Negocio360](https://negocio360.tererecode.com/)** con datos verificados contra `/Users/user02/Desktop/negocio360` (**Laravel 13 · PHP 8.3/8.4 · MariaDB 11.8**): propósito PyME, flujo paso a paso con diagrama Mermaid, inventario completo de rutas/permisos/capacidades, arquitectura técnica (`Controllers`, `Services`, `Models`/tablas BD), reglas de aislamiento para los 3 devs + IAs, pruebas PHPUnit reales y recomendaciones UX para el Paso 3.

---

## Índice por Dominio

### A. Núcleo Compartido y Plataforma (`Núcleo Protegido`)
- [CORE-MULTI.md](./CORE-MULTI.md) — Empresas, Sucursales, Usuarios y Permisos RBAC *(7 rutas)*
- [CORE-MAESTROS.md](./CORE-MAESTROS.md) — Maestros Base: Monedas, Impuestos, Geo y Costos *(11 rutas)*
- [CORE-INFRA.md](./CORE-INFRA.md) — Infraestructura, Impresión, Backups y Onboarding *(6 rutas)*
- [PLAT-INICIO.md](./PLAT-INICIO.md) — Inicio, Buscador `⌘ K`, Tienda Negocio360+ e IA *(5 rutas)*

### B. Maestros Comerciales
- [CAT-CONT.md](./CAT-CONT.md) — Contactos, Grupos, Referentes y Encuestas *(6 rutas)*
- [CAT-PROD.md](./CAT-PROD.md) — Catálogo de Productos, Precios y Promociones *(10 rutas)*

### C. Dominio Comercial, Ventas, POS y Gastronomía
- [VEN-POS.md](./VEN-POS.md) — Punto de Venta (POS) y Jornadas de Caja *(6 rutas)*
- [VEN-FACT.md](./VEN-FACT.md) — Facturación, Ventas, Timbrados y Comprobantes *(19 rutas)*
- [VEN-PREPED.md](./VEN-PREPED.md) — Presupuestos, Pedidos, Remisiones y Reparto *(11 rutas)*
- [VEN-COMIS.md](./VEN-COMIS.md) — Comisiones y Metas Comerciales *(7 rutas)*
- [VEN-SUSC.md](./VEN-SUSC.md) — Planes y Suscripciones Recurrentes *(5 rutas)*
- [VEN-ALQ.md](./VEN-ALQ.md) — Alquileres *(1 ruta)*
- [VEN-ECOM.md](./VEN-ECOM.md) — E-Commerce e Integraciones Comerciales (EDI / ProNET) *(3 rutas)*
- [VERT-GASTRO.md](./VERT-GASTRO.md) — Gastronomía: Carta QR, Mesas y Comandas *(8 rutas)*

### D. Dominio Compras y Stock
- [COM-OP.md](./COM-OP.md) — Compras, Órdenes, Licitaciones e Importaciones *(6 rutas)*
- [COM-REP.md](./COM-REP.md) — Reportes de Compras, Gastos y Centros de Costo *(13 rutas)*
- [STK-INV.md](./STK-INV.md) — Inventario, Almacenes, Movimientos y Costos *(14 rutas)*
- [STK-LOG.md](./STK-LOG.md) — Transferencias, Reposición, Despacho y Consignaciones *(8 rutas)*
- [STK-TUR.md](./STK-TUR.md) — Stock Régimen Turismo *(2 rutas)*

### E. Dominio Producción, Servicios Técnicos, Proyectos y CRM
- [PRD-TALLER.md](./PRD-TALLER.md) — Manufactura, Órdenes de Producción y Taller *(8 rutas)*
- [PRD-SERV.md](./PRD-SERV.md) — Servicios Técnicos, Órdenes, Agenda y Recursos *(10 rutas)*
- [PRD-PROY.md](./PRD-PROY.md) — Proyectos, Pipelines Kanban y Formularios Dinámicos *(8 rutas)*
- [CRM-MKT.md](./CRM-MKT.md) — Campañas, Anuncios, WhatsApp y Atención al Cliente *(9 rutas)*

### F. Dominio Finanzas y Tesorería
- [FIN-CXC.md](./FIN-CXC.md) — Cobranzas, Cuentas a Cobrar y Billeteras *(11 rutas)*
- [FIN-CXP.md](./FIN-CXP.md) — Pagos, Cuentas a Pagar y Anticipos a Proveedores *(9 rutas)*
- [FIN-TES.md](./FIN-TES.md) — Tesorería: Cuentas de Fondos, Bancos y Cheques *(10 rutas)*
- [FIN-EST.md](./FIN-EST.md) — Estados Financieros, Flujo de Caja y Ratios *(5 rutas)*
- [FIN-CRED.md](./FIN-CRED.md) — Préstamos y Gestión Crediticia *(8 rutas)*

### G. Dominio Contabilidad e Impuestos
- [CONT-IVA.md](./CONT-IVA.md) — Libros de IVA, Liquidación y Hechauka *(8 rutas)*
- [CONT-GEN.md](./CONT-GEN.md) — Contabilidad General, Asientos, Balances y Plan de Cuentas *(16 rutas)*

### H. Dominio Recursos Humanos
- [RRHH-BASE.md](./RRHH-BASE.md) — Empleados, Estructura y Selección de Personal *(8 rutas)*
- [RRHH-ASIST.md](./RRHH-ASIST.md) — Asistencia, Reloj Marcador, Vacaciones y Reposos *(7 rutas)*
- [RRHH-NOM.md](./RRHH-NOM.md) — Nómina, Salarios, Desvinculaciones y Libros Laborales *(12 rutas)*
