# Tabla 1 — Catálogo Maestro de Submódulos de Negocio360

> **Alcance:** 33 submódulos funcionales que agrupan las **272 rutas únicas de la barra de módulos** (273 ítems incluyendo el acceso directo a `/pos`) **+ 5 rutas globales de cabecera/cuenta = 277 rutas únicas** relevadas en `https://negocio360.tererecode.com/` (empresa `Negocio360 Retail`, `[Confirmado en UI]`).
> **Nota sobre relaciones:** Las dependencias y patrones de acoplamiento de esta versión están inferidos desde los flujos visibles y el dominio ERP (`[Inferido de UI/Dominio]`); deben confirmarse con análisis estático sobre `/Users/user02/Desktop/negocio360` en la Fase 2.

---

## Convenciones de lectura

- **Tipo (Odoo / DDD):**
  - `Núcleo Compartido`: infraestructura transversal de la que depende todo el sistema (zona de máximo riesgo de colisión).
  - `App Core PyME`: indispensable para la mayoría de PyMEs desde el Día 1.
  - `Vertical / Add-on`: útil solo para ciertos rubros o modelos de negocio (candidato a activarse desde `Tienda Negocio360+` o perfil de empresa).
  - `Conector`: integración con hardware, bancos o sistemas externos.
  - `Admin / IT`: configuración técnica o mantenimiento infrecuente.
- **Nivel UX (*Progressive Disclosure*):**
  - `N1 (Diario)`: visible por defecto en Inicio y menú principal del rol.
  - `N2 (Contextual)`: visible según rubro activo, rol específico o submenú secundario.
  - `N3 (Config/Admin)`: aislado en Configuración/Administración o accesible vía `⌘ K`.
- **Bloques propuestos (Clusters DSM preliminares para 3 desarrolladores):**
  - `Núcleo (Protegido)`: cambios solo con revisión cruzada obligatoria (nadie lo edita en solitario con IA sin PR dedicado).
  - `Bloque Dev 1 — Comercial, POS y Verticales de Atención`: Ventas, POS, Pedidos, Suscripciones, Alquileres, Gastronomía, E-Commerce, CRM/WhatsApp.
  - `Bloque Dev 2 — Operaciones, Stock, Compras y Producción`: Catálogo de Productos, Compras, Inventario/Costos, Logística, Manufactura, Servicios Técnicos, Proyectos.
  - `Bloque Dev 3 — Finanzas, Contabilidad y RRHH`: Cobranzas, Pagos, Tesorería, Estados Financieros, Créditos, Contabilidad/IVA/Hechauka, RRHH.

---

## Catálogo Maestro (33 Submódulos)

### A. Núcleo Compartido y Plataforma

| ID | Nombre | Tipo | Valor para la PyME | Rol principal | Frecuencia / Nivel UX | Ruta principal (# rutas) | Depende de (Saliente) | Consumido por (Entrante) | Patrón de acoplamiento | Invariantes críticas | Cluster / Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CORE-MULTI` | Empresas, Sucursales, Usuarios y Permisos | `Núcleo Compartido` | Permite operar varias empresas, sucursales y roles con control de acceso seguro | Admin / Dueño | Setup / `N3` | `/empresas` (7) | — | **Todos los submódulos** | `Shared Kernel` | Aislamiento estricto por `tenant`, sucursal y permisos RBAC; 2FA | `Núcleo (Protegido)` |
| `CORE-MAESTROS` | Maestros Base: Monedas, Impuestos, Geo y Costos | `Núcleo Compartido` | Centraliza tasas IVA, monedas, divisiones geográficas, centros de costo y activos fijos | Contador / Admin | Mensual-Setup / `N3` | `/monedas` (11) | `CORE-MULTI` | `VEN-*`, `COM-*`, `FIN-*`, `CONT-*` | `Shared Kernel` | Tasas de IVA (10 %, 5 %, exento) y cotizaciones/monedas consistentes | `Núcleo (Protegido)` |
| `CORE-INFRA` | Infraestructura, Impresión, Backups y Onboarding | `Admin / IT` | Respaldos de BD, impresión desatendida, plantillas, reportes por email y asistente inicial | Admin / IT | Rara / `N3` | `/respaldos` (6) | `CORE-MULTI` | `VEN-POS`, `VEN-FACT`, `VERT-GASTRO` | `Servicio Transversal` | Integridad de respaldos y formato de impresión fiscal/tickets | `Núcleo (Protegido)` |
| `PLAT-INICIO` | Inicio, Buscador `⌘ K`, Tienda+ e IA | `App Core PyME` | Resume pendientes del día, KPIs, accesos rápidos, tienda de módulos y asistentes IA/voz | Todos / Dueño | Diario / `N1` | `/` (5) | `CORE-MULTI`, `VEN-POS`, `STK-INV`, `FIN-EST` | — | `Agregador (Solo lectura)` | No degradar tiempo de carga de `/` ni romper permisos al listar accesos | `Núcleo (Protegido)` |

---

### B. Maestros Comerciales

| ID | Nombre | Tipo | Valor para la PyME | Rol principal | Frecuencia / Nivel UX | Ruta principal (# rutas) | Depende de (Saliente) | Consumido por (Entrante) | Patrón de acoplamiento | Invariantes críticas | Cluster / Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CAT-CONT` | Contactos, Grupos, Referentes y Encuestas | `App Core PyME` | Centraliza clientes, proveedores, grupos, referentes y captación/encuestas | Vendedor / Admin | Diario / `N1` | `/contactos` (6) | `CORE-MULTI`, `CORE-MAESTROS` | `VEN-*`, `COM-*`, `FIN-CXC`, `FIN-CXP`, `CRM-MKT`, `PRD-SERV` | `Shared Kernel (Maestro)` | Unicidad fiscal (RUC/CI) por empresa; consolidar duplicado `Referers`/`Referentes` | `Núcleo (Protegido)` |
| `CAT-PROD` | Catálogo de Productos, Precios y Promociones | `App Core PyME` | Gestiona artículos, categorías, marcas, listas de precios, unidades alternativas y promociones | Admin / Compras / Ventas | Diario / `N1` | `/productos` (10) | `CORE-MULTI`, `CORE-MAESTROS` | `VEN-*`, `COM-*`, `STK-*`, `PRD-TALLER`, `VERT-GASTRO` | `Shared Kernel (Maestro)` | Conversión de unidades alternativas y vigencia de perfiles de precio/IVA | `Bloque Dev 2` *(interfaz protegida)* |

---

### C. Dominio Comercial, Ventas y POS

| ID | Nombre | Tipo | Valor para la PyME | Rol principal | Frecuencia / Nivel UX | Ruta principal (# rutas) | Depende de (Saliente) | Consumido por (Entrante) | Patrón de acoplamiento | Invariantes críticas | Cluster / Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `VEN-POS` | Punto de Venta (POS) y Jornadas de Caja | `App Core PyME` | Cobro ágil en mostrador, apertura/cierre de caja multimoneda y sincronización offline | Cajero | Diario / `N1` | `/pos` (6) | `CORE-MULTI`, `CAT-PROD`, `CAT-CONT`, `VEN-FACT`, `STK-INV` | `FIN-TES`, `PLAT-INICIO` | `BD Compartida (Alto Riesgo)` | Cuadre de billetes/arqueo por jornada y no duplicar ventas en cola de sync | `Bloque Dev 1` |
| `VEN-FACT` | Facturación, Ventas, Timbrados y Comprobantes | `App Core PyME` | Emite facturas legales (timbrado, IVA, Res. 90/21), notas de crédito/débito y reportes | Vendedor / Facturador | Diario / `N1` | `/ventas/crear` (19) | `CORE-MULTI`, `CORE-MAESTROS`, `CAT-CONT`, `CAT-PROD`, `STK-INV` | `VEN-POS`, `VEN-SUSC`, `FIN-CXC`, `CONT-IVA`, `CONT-GEN` | `BD Compartida (Alto Riesgo)` | Numeración correlativa y vigencia de timbrado; cálculo exacto de IVA y retenciones | `Bloque Dev 1` |
| `VEN-PREPED` | Presupuestos, Pedidos, Remisiones y Reparto | `App Core PyME` | Cotiza, toma pedidos pre-venta, emite notas de remisión y coordina envíos/repartidores | Vendedor / Logística | Diario / `N2` | `/pedidos` (11) | `CAT-CONT`, `CAT-PROD`, `VEN-FACT`, `STK-LOG` | `PLAT-INICIO`, `STK-LOG` | `Upstream/Downstream` | Trazabilidad presupuesto → pedido → remisión → factura sin doble descuento de stock | `Bloque Dev 1` |
| `VEN-COMIS` | Comisiones y Metas Comerciales | `Vertical / Add-on` | Define metas por vendedor/sucursal/categoría y liquida comisiones de venta | Gerente Comercial | Mensual / `N2` | `/liquidaciones-comisiones` (7) | `VEN-FACT`, `CORE-MULTI` | `RRHH-NOM` *(posible)* | `Downstream (Lectura)` | Cálculo reproducible de comisión sobre ventas cobradas/facturadas | `Bloque Dev 1` |
| `VEN-SUSC` | Planes y Suscripciones Recurrentes | `Vertical / Add-on` | Administra membresías, cuotas periódicas y facturación recurrente pendiente | Admin / Ventas | Semanal / `N2` | `/suscripciones` (5) | `CAT-CONT`, `CAT-PROD`, `VEN-FACT` | `FIN-CXC` | `Upstream/Downstream` | No facturar dos veces la misma cuota/período de suscripción | `Bloque Dev 1` |
| `VEN-ALQ` | Alquileres | `Vertical / Add-on` | Controla bienes alquilados a clientes, plazos y retornos | Operaciones / Ventas | Semanal / `N2` | `/alquileres` (1) | `CAT-CONT`, `CAT-PROD`, `STK-LOG` | `VEN-FACT`, `STK-LOG` | `Upstream/Downstream` | Consistencia entre ítems alquilados y disponibilidad en stock | `Bloque Dev 1` |
| `VEN-ECOM` | E-Commerce e Integraciones Comerciales (EDI / ProNET) | `Conector` | Recibe órdenes online, importa pedidos EDI e integra redes de cobro/servicios (ProNET) | Operaciones / IT | Diario / `N2` | `/ordenes-ecommerce` (3) | `CAT-CONT`, `CAT-PROD`, `VEN-FACT` | `STK-LOG` | `Anti-Corruption Layer (Ideal)` | Idempotencia al importar órdenes EDI/E-Commerce (sin pedidos duplicados) | `Bloque Dev 1` |

---

### D. Vertical Gastronomía

| ID | Nombre | Tipo | Valor para la PyME | Rol principal | Frecuencia / Nivel UX | Ruta principal (# rutas) | Depende de (Saliente) | Consumido por (Entrante) | Patrón de acoplamiento | Invariantes críticas | Cluster / Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `VERT-GASTRO` | Gastronomía: Carta QR, Mesas y Comandas | `Vertical / Add-on` | Permite gestionar carta digital, pasos en mesa, servidor de comandas y pantalla de pedidos listos | Mozo / Cocina | Diario (solo rubro) / `N2` | `/carta-qr` (8) | `CAT-PROD`, `VEN-POS`, `STK-INV`, `CORE-INFRA` | `VEN-POS` | `Disperso en 4 menús (Alto Riesgo)` | Unificar `/servidor-comandas` y `/ventas/servidor-comandas`; sincronía cocina ↔ caja | `Bloque Dev 1` |

---

### E. Dominio Compras y Proveedores

| ID | Nombre | Tipo | Valor para la PyME | Rol principal | Frecuencia / Nivel UX | Ruta principal (# rutas) | Depende de (Saliente) | Consumido por (Entrante) | Patrón de acoplamiento | Invariantes críticas | Cluster / Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `COM-OP` | Compras, Órdenes, Licitaciones e Importaciones | `App Core PyME` | Registra facturas de compra, órdenes a proveedores, consignaciones entrantes e importaciones | Comprador / Admin | Diario / `N1` | `/compras/crear` (6) | `CORE-MULTI`, `CORE-MAESTROS`, `CAT-CONT`, `CAT-PROD`, `STK-INV` | `STK-INV`, `FIN-CXP`, `CONT-IVA`, `COM-REP` | `BD Compartida (Alto Riesgo)` | Actualización correcta del costo promedio ponderado al ingresar mercadería/importación | `Bloque Dev 2` |
| `COM-REP` | Reportes de Compras, Gastos y Centros de Costo | `App Core PyME` | Analiza egresos por producto, marca, proveedor, centro de costo, campaña y libro de compras | Dueño / Contador | Semanal / `N2` | `/compras` (13) | `COM-OP`, `CORE-MAESTROS` | `CONT-IVA` *(duplicado Libro Compras)* | `Downstream (Lectura)` | Coincidencia exacta entre Libro de Compras en Compras y Contabilidad | `Bloque Dev 2` |

---

### F. Dominio Stock e Inventario

| ID | Nombre | Tipo | Valor para la PyME | Rol principal | Frecuencia / Nivel UX | Ruta principal (# rutas) | Depende de (Saliente) | Consumido por (Entrante) | Patrón de acoplamiento | Invariantes críticas | Cluster / Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `STK-INV` | Inventario, Almacenes, Movimientos y Costos | `App Core PyME` | Controla stock por depósito, 8 métodos de valorización, ajustes, pérdidas y alertas de mínimo | Depósito / Dueño | Diario / `N1` | `/stock/inventario` (14) | `CORE-MULTI`, `CAT-PROD` | `VEN-POS`, `VEN-FACT`, `COM-OP`, `PRD-TALLER`, `FIN-EST`, `PLAT-INICIO` | `BD Compartida (Crítico)` | Exactitud de saldo físico y **costo promedio ponderado** por almacén/fecha | `Bloque Dev 2` |
| `STK-LOG` | Transferencias, Reposición, Despacho y Consignaciones | `App Core PyME` | Gestiona traslados entre almacenes, reposiciones, consola de despacho y recepciones futuras | Depósito / Logística | Diario / `N2` | `/stock/transferencias` (8) | `STK-INV`, `VEN-PREPED`, `COM-OP` | `PLAT-INICIO`, `VEN-ALQ` | `Upstream/Downstream` | Conservación de inventario en tránsito (salida almacén A = entrada almacén B) | `Bloque Dev 2` |
| `STK-TUR` | Stock Régimen Turismo | `Vertical / Add-on` | Lleva inventario y movimientos diferenciados para empresas bajo Régimen de Turismo | Contador / Comercio Fronterizo | Mensual (solo rubro) / `N2` | `/stock/turismo-inventario` (2) | `STK-INV`, `COM-OP`, `VEN-FACT` | `CONT-IVA` | `Downstream (Especializado)` | Trazabilidad fiscal separada de mercadería bajo Régimen Turismo | `Bloque Dev 2` |

---

### G. Dominio Producción, Servicios Técnicos, Proyectos y CRM (separando el megamenú Producción)

| ID | Nombre | Tipo | Valor para la PyME | Rol principal | Frecuencia / Nivel UX | Ruta principal (# rutas) | Depende de (Saliente) | Consumido por (Entrante) | Patrón de acoplamiento | Invariantes críticas | Cluster / Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `PRD-TALLER` | Manufactura, Órdenes de Producción y Taller | `Vertical / Add-on` | Transforma insumos en productos terminados con consola de taller, líneas y centros | Jefe de Taller | Diario (solo rubro) / `N2` | `/produccion/consola` (8) | `CAT-PROD`, `STK-INV`, `CORE-MULTI` | `STK-INV`, `PLAT-INICIO` | `BD Compartida` | Consumo de insumos ↔ alta de producto terminado y traspaso de costos; consolidar `/centros-produccion` | `Bloque Dev 2` |
| `PRD-SERV` | Servicios Técnicos, Órdenes, Agenda y Recursos | `Vertical / Add-on` | Gestiona reparaciones/mantenimiento, calendario técnico, guías, recursos y seguros | Técnico / Coordinador | Diario (solo rubro) / `N2` | `/ordenes-servicio` (10) | `CAT-CONT`, `CAT-PROD`, `STK-INV` | `VEN-FACT`, `PLAT-INICIO` | `Duplicado UI/Rutas` | Consolidar `/recursos-servicio` y `/tipos-recursos-servicio` duplicados en Configuración | `Bloque Dev 2` |
| `PRD-PROY` | Proyectos, Pipelines Kanban y Formularios Dinámicos | `Vertical / Add-on` | Organiza proyectos, tableros Kanban, feed interno y formularios/evaluaciones configurables | Equipo / Gerencia | Semanal / `N2` | `/proyectos` (8) | `CORE-MULTI`, `CAT-CONT` | `CRM-MKT` | `Independiente / Bajo` | Permisos por proyecto/pipeline y consistencia de prospectos con Contactos | `Bloque Dev 2` |
| `CRM-MKT` | Campañas, Anuncios, WhatsApp y Atención al Cliente | `Vertical / Add-on` | Gestiona campañas publicitarias, créditos/mensajes WhatsApp y bandeja de atención | Marketing / Soporte | Diario (solo rubro) / `N2` | `/atencion-clientes` (9) | `CORE-MULTI`, `CAT-CONT`, `PRD-PROY` | `COM-REP` *(campañas)* | `Conector Externo (WhatsApp)` | Control de saldo de créditos WhatsApp y entrega idempotente de alertas/plantillas | `Bloque Dev 1` |

---

### H. Dominio Finanzas y Tesorería

| ID | Nombre | Tipo | Valor para la PyME | Rol principal | Frecuencia / Nivel UX | Ruta principal (# rutas) | Depende de (Saliente) | Consumido por (Entrante) | Patrón de acoplamiento | Invariantes críticas | Cluster / Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `FIN-CXC` | Cobranzas, Cuentas a Cobrar y Billeteras | `App Core PyME` | Registra cobros, agendas, créditos autorizados, retenciones recibidas y saldo de clientes | Finanzas / Cobranzas | Diario / `N1` | `/cobros/crear` (11) | `VEN-FACT`, `CAT-CONT`, `FIN-TES` | `FIN-EST`, `CONT-GEN`, `PLAT-INICIO` | `Duplicado UI/Rutas` | Saldo pendiente exacto; unificar `/cuentas-cobrar` y `/finanzas/cuentas-cobrar` | `Bloque Dev 3` |
| `FIN-CXP` | Pagos, Cuentas a Pagar y Anticipos a Proveedores | `App Core PyME` | Controla vencimientos con proveedores, pagos, anticipos, retenciones y liquidaciones procesadoras | Finanzas / Tesorería | Diario / `N1` | `/pagos/crear` (9) | `COM-OP`, `CAT-CONT`, `FIN-TES` | `FIN-EST`, `CONT-GEN`, `PLAT-INICIO` | `Duplicado UI/Rutas` | Saldo por pagar exacto; unificar `/cuentas-pagar` y `/finanzas/cuentas-pagar` | `Bloque Dev 3` |
| `FIN-TES` | Tesorería: Cuentas de Fondos, Bancos y Cheques | `App Core PyME` | Administra cajas, bancos, conexión bancaria, transferencias, procesadoras y cheques | Tesorero / Dueño | Diario / `N1` | `/finanzas/cuentas-fondos` (10) | `CORE-MULTI`, `CORE-MAESTROS` | `VEN-POS`, `FIN-CXC`, `FIN-CXP`, `FIN-EST`, `CONT-GEN` | `Duplicado UI/Rutas` | Saldo en cuentas exacto; unificar `/bancos`, `/cuentas-fondos` y `/monedas` con `/finanzas/*` | `Bloque Dev 3` |
| `FIN-EST` | Estados Financieros, Flujo de Caja y Ratios | `App Core PyME` | Tablero gerencial con posición financiera, resultados mes a mes, flujo multimoneda y ratios | Dueño / Contador | Semanal-Mensual / `N1` | `/finanzas/estados-financieros` (5) | `FIN-TES`, `FIN-CXC`, `FIN-CXP`, `STK-INV`, `VEN-FACT`, `COM-OP` | `PLAT-INICIO` | `Agregador (Solo lectura)` | Consistencia multimoneda (`PYG`, `ARS`, `BRL`, `USD`) y trazabilidad hacia libros/saldos | `Bloque Dev 3` |
| `FIN-CRED` | Préstamos y Gestión Crediticia | `Vertical / Add-on` | Administra solicitudes, préstamos emitidos/recibidos, reglas de interés, gastos y garantías | Finanzas / Financiera | Semanal (solo rubro) / `N2` | `/finanzas/solicitudes-credito` (8) | `CAT-CONT`, `FIN-TES`, `CORE-MAESTROS` | `FIN-CXC`, `FIN-CXP`, `FIN-EST` | `Upstream/Downstream` | Cálculo exacto de cuotas, intereses y garantías | `Bloque Dev 3` |

---

### I. Dominio Contabilidad e Impuestos

| ID | Nombre | Tipo | Valor para la PyME | Rol principal | Frecuencia / Nivel UX | Ruta principal (# rutas) | Depende de (Saliente) | Consumido por (Entrante) | Patrón de acoplamiento | Invariantes críticas | Cluster / Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CONT-IVA` | Libros de IVA, Liquidación y Hechauka | `App Core PyME` | Genera Libro de Ventas/Compras, cálculo mensual de IVA y exportaciones fiscales Hechauka | Contador | Mensual / `N2` | `/contabilidad/libro-ventas` (8) | `VEN-FACT`, `COM-OP`, `FIN-CXC`, `FIN-CXP`, `CORE-MAESTROS` | `CONT-GEN`, `PLAT-INICIO` | `Downstream (Fiscal Crítico)` | Cumplimiento tributario SET/DNIT (Hechauka); unificar con `/compras/libro-compras` | `Bloque Dev 3` |
| `CONT-GEN` | Contabilidad General, Asientos, Balances y Plan de Cuentas | `App Core PyME` | Asientos automáticos/manuales, mayor, sumas y saldos, balances fiscales, revalúo y cierres | Contador | Mensual / `N2` | `/contabilidad/asientos` (16) | `CORE-MULTI`, `CORE-MAESTROS`, `VEN-FACT`, `COM-OP`, `FIN-TES`, `CONT-IVA` | — | `Downstream (Consumidor Final)` | Partida doble (debe = haber), bloqueo de períodos cerrados y cola de sincronización contable | `Bloque Dev 3` |

---

### J. Dominio Recursos Humanos

| ID | Nombre | Tipo | Valor para la PyME | Rol principal | Frecuencia / Nivel UX | Ruta principal (# rutas) | Depende de (Saliente) | Consumido por (Entrante) | Patrón de acoplamiento | Invariantes críticas | Cluster / Owner |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `RRHH-BASE` | Empleados, Estructura y Selección de Personal | `Vertical / Add-on` | Legajo de personal, departamentos, cargos, turnos y selección (candidatos/ternas) | RRHH / Dueño | Mensual / `N2` | `/rrhh/empleados` (8) | `CORE-MULTI` | `RRHH-ASIST`, `RRHH-NOM`, `PLAT-INICIO` | `Independiente / Limpio` | Consistencia de legajo activo y vínculo opcional con usuario del sistema | `Bloque Dev 3` |
| `RRHH-ASIST` | Asistencia, Reloj Marcador, Vacaciones y Reposos | `Vertical / Add-on` | Registra marcaciones (`Clock`), tardanzas, ausencias, vacaciones y reposos médicos | RRHH / Supervisor | Diario / `N2` | `/rrhh/asistencia` (7) | `RRHH-BASE` | `RRHH-NOM` | `Upstream/Downstream` | Exactitud de horas trabajadas, llegadas tardías y saldos de vacaciones | `Bloque Dev 3` |
| `RRHH-NOM` | Nómina, Salarios, Desvinculaciones y Libros Laborales | `Vertical / Add-on` | Calcula sueldos, horas extra, aportes sociales, liquidaciones y libros oficiales MTESS | RRHH / Contador | Mensual / `N2` | `/rrhh/salarios` (12) | `RRHH-BASE`, `RRHH-ASIST`, `CORE-MAESTROS` | `FIN-CXP`, `CONT-GEN` *(posible)* | `Upstream/Downstream` | Cálculo legal de aportes, horas extra y libros obligatorios (Sueldos y Jornales) | `Bloque Dev 3` |
