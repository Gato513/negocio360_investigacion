# Diseño de Reestructuración UX y Arquitectura de Navegación para PyMEs (Paso 3)

> **Base verificada:** `01-catalogo-submodulos.md` (33 submódulos), `02-inventario-rutas-ux.csv` (277 rutas), `config/menu.php` (`272` opciones), `TiendaController.php` (`TIPOS_NEGOCIOS`, `Capacidad`, `TenantCapacidad`) y el sistema visual ya establecido en `docs/REDISENO_INTERFAZ_2026-12-02.md` (superficies claras, azul profundo para navegación, verde petróleo para acción principal, variables `--n360-*`, Bootstrap 5.3 y Bootstrap Icons sin emojis).
> **Regla de oro:** **0 módulos eliminados** y **0 URLs rotas** (`HumoRutasTest` en verde al 100 %). Toda reorganización separa la **URL técnica** (`routes/web.php`) de la **exposición visual** (`config/menu.php` + `capacidad:*` + permisos `can:`).

---

## 1. Diagnóstico Cuantitativo: Por qué hoy se agobia una PyME

Al analizar `config/menu.php` en el código real, la causa raíz del agobio quedó probada con números exactos:

| Megamenú actual | Opciones en `menu.php` | Con `capacidad:*` (ocultables hoy) | Sin `capacidad:*` (**siempre visibles**) | Problema UX principal |
| :--- | :-: | :-: | :-: | :--- |
| **Configuración** | 67 | 11 | **56** | Mezcla maestros diarios (`Productos`, `Contactos`) con IT (`Backups`, `Firewall`) y verticales (`Carta QR`, `RFID`) |
| **Ventas** | 51 | 16 | **35** | Mezcla caja/facturación diaria con `EDI`, `ProNET`, `Estaciones Remotas`, `Servidor de Comandas`, `Suscripciones`, `Alquileres` |
| **Producción** | 28 | 8 | **20** | Cajón de sastre con **5 productos distintos** (*Taller*, *Servicios Técnicos*, *Proyectos*, *Marketing/Ads*, *WhatsApp/Atención*) |
| **Compras** | 27 | 4 | **23** | Lista plana de 13 reportes ocupando el megamenú + duplicado de `Cuentas a Pagar` y `Libro de Compras` |
| **RRHH** | 27 | **0** | **27** | Micro-PyMEs sin módulo laboral ven 27 pantallas (*Ternas, Candidatos, Reloj, Libros MTESS*) siempre visibles |
| **Stock** | 26 | 8 | **18** | Lista plana de 15 reportes + mezcla de `Régimen Turismo` y `Comandas` |
| **Finanzas** | 22 | 4 | **18** | Duplica 5 entradas de Configuración/Ventas/Compras + expone 8 pantallas de financiera/préstamos |
| **Contabilidad** | 24 | 14 | **10** | Correctamente filtrable por capacidad/rol, pero visible en la barra principal para perfiles no contables |
| **TOTAL** | **272** *(+`/pos`)* | **65 (24 %)** | **207 (76 %)** | **Una PyME nueva ve 207+ pantallas sin filtro desde el Día 1** y la barra hace *wrap* a 2 líneas en `1127px` |

---

## 2. Arquitectura Objetivo: Regla `6 · 38 · 277`

La reestructuración reorganiza la exposición en **3 capas de divulgación progresiva (*Progressive Disclosure*)** apoyándose en infraestructura que Negocio360 **ya tiene construida** (`config/menu.php`, `Tienda Negocio360+`, `Tipos de Usuarios y Permisos` y `⌘ K`):

```mermaid
flowchart TD
    A["Estado actual: 9 botones en barra (wrap a 2 lineas), 207 opciones siempre visibles"] --> B["Capa 1 - Core PyME Dia 1: 6 pilares limpios + POS + Engranaje Config (~38 accesos diarios)"]
    B --> C["Capa 2 - Packs Verticales en Tienda+: Gastronomia, Taller, Servicios, RRHH, CRM, Suscripciones, Creditos"]
    B --> D["Capa 3 - Perfiles de Rol (RBAC) + Centro de Reportes + Buscador Cmd+K (277 rutas intactas)"]
```

- **6 pilares operativos** en la barra superior para una PyME comercial estándar (entra en **1 sola línea** a `1127px` y `1366px`, sin *wrap*).
- **Distribución exacta de las 277 rutas** (ver mapa determinístico fila por fila en [06-mapa-nuevo-menu-ux.csv](./06-mapa-nuevo-menu-ux.csv)):
  - **57 rutas** en **Core PyME Día 1 (N1/N2)** (Inicio + 5 pilares operativos + POS)
  - **10 rutas** en **Core Contabilidad** (visibles según rol Contador/Admin)
  - **43 rutas** en **Panel Config Admin (N3)** (engranaje derecha, fuera de la barra operativa)
  - **130 rutas** en **Packs Verticales (`Tienda Negocio360+`)** (ocultas hasta activar rubro)
  - **21 rutas** en **Centro de Reportes (N2)** (agrupadas en Compras/Stock + `⌘ K`)
  - **11 rutas** retiradas del menú visual como **Alias ocultos** (URLs 100 % vivas en `routes/web.php`)
  - **5 rutas** como **Sub-pestañas** dentro de `/productos`
- **277 rutas 100 % vivas** en `routes/web.php` y accesibles en 1 segundo vía `⌘ K`, activación de vertical en `/tienda` o perfil de rol.

---

## 3. Propuesta de Nuevo Menú Superior (`config/menu.php` v2)

### A. Barra Superior Rediseñada (1 sola fila limpia)

| Posición | Elemento | Contenido en modo **Core PyME Día 1** | Ítems Core | Ítems actuales | Reducción |
| :-: | :--- | :--- | :-: | :-: | :-: |
| 1 | **Ventas** | Registrar Venta, Jornadas de Caja, Presupuestos (Crear/Listar), Pedidos (Crear/Listar), Remisiones, Notas de Crédito/Débito, **Reportes de Ventas** *(hub)* | **9** | 51 | -82 % |
| 2 | **Catálogo** *(nuevo pilar sacado de Config)* | **Productos**, **Contactos**, Categorías, Perfiles de Precios, Promociones, Grupos de Contactos *(avanzados: Marcas/Modelos/Unidades en subpestaña de Productos)* | **6** | *(en Config)* | Saca operación diaria de Config |
| 3 | **Compras** | Registrar Compra, Órdenes de Compra, Notas de Crédito Recibidas, **Centro de Reportes de Compras** *(agrupa los 13 reportes)* | **4** | 27 | -85 % |
| 4 | **Stock** | Inventario, Movimientos, Transferencias, Ajustes, Recepciones Pendientes, Próximos al Mínimo, Despacho Ventas, **Centro de Reportes Stock** | **8** | 26 | -69 % |
| 5 | **Finanzas** | Estados Financieros, Flujo de Caja, Cuentas a Cobrar *(única)*, Registrar Cobro, Cuentas a Pagar *(única)*, Registrar Pago, Cuentas de Fondos *(única)*, Transferencias, Cheques | **9** | 22 | Unifica duplicados y oculta Préstamos |
| 6 | **Contabilidad** *(solo roles Contador/Admin)* | Libro de Ventas, Libro de Compras *(único)*, Liquidación IVA, Hechauka *(hub)*, Asientos, Balances, Plan de Cuentas | **7** | 24 | Oculta config rara en submenú |
| CTA | **Punto de venta** (`/pos`) | Enlace destacado en verde petróleo (`--n360-*`), terminal dedicado | **1** | 1 | Se mantiene |
| Dinámico | **Verticales Activos** *(condicional)* | Solo aparece si el tenant tiene ≥1 vertical encendido en `Tienda+` (*Gastronomía*, *Taller*, *Servicios*, *RRHH*, *CRM/WhatsApp*, *Proyectos*) | **0** *(Día 1)* | 55+ | -100 % si no aplica al rubro |
| Derecha | **Ícono Engranaje (`Configuración`)** | Sale de la barra operativa hacia la derecha del header (junto a `Notificaciones` y `Cuenta`), dividido en 4 bloques: *Empresa y Roles*, *Fiscal y Timbrados*, *Operación Comercial*, *Sistema/IT* | **14** *(en panel Admin)* | 67 | -79 % fuera del flujo diario |

### B. Eliminación de los 10 Duplicados de Menú (sin romper ninguna URL)

Todas las URLs siguen respondiendo en `routes/web.php` (`HumoRutasTest` intacto), pero en `config/menu.php` cada pantalla aparece **en un único hogar canónico**:

| Pantalla | Hogar canónico en `menu.php` v2 | Entrada duplicada que se retira del menú *(URL sigue viva como alias)* |
| :--- | :--- | :--- |
| `Cuentas a Cobrar` | **Finanzas** (`/finanzas/cuentas-cobrar` o `/cuentas-cobrar`) | Retirar duplicado del megamenú *Ventas* (dejar acceso rápido contextual desde ficha cliente) |
| `Cuentas a Pagar` | **Finanzas** (`/finanzas/cuentas-pagar` o `/cuentas-pagar`) | Retirar duplicado del megamenú *Compras* |
| `Libro de Compras` | **Contabilidad › IVA** (`/contabilidad/libro-compras`) | Retirar de *Compras › Reportes* tras unificar motor con `LibrosFiscalesService` |
| `Cuentas de Fondos` | **Finanzas › Tesorería** (`/finanzas/cuentas-fondos`) | Retirar de *Configuración › Usuarios y Empresas* |
| `Bancos` | **Finanzas › Tesorería** (`/finanzas/bancos`) | Retirar de *Configuración › Usuarios y Empresas* |
| `Monedas` | **Configuración › Empresa y Fiscal** (`/monedas`) | Retirar de *Finanzas › Más* |
| `Centros de Producción` | **Pack Taller / Producción** (`/produccion/centros`) | Retirar de *Configuración › Usuarios y Empresas* |
| `Recursos y Tipos de Servicio` | **Pack Servicios Técnicos** (`/servicios/recursos`, `/servicios/tipos-recursos`) | Retirar de *Configuración › Firewall, backups y más* |
| `Servidor de Comandas` | **Pack Gastronomía** (`/ventas/servidor-comandas`) | Retirar de *Configuración › Firewall, backups y más* |
| `Asistente IA / Voz` | **Inicio + Cabecera / `⌘ K`** (`/asistente-voz`) | Retirar `Asistente: Reportes Infinitos` (`/asistente/ventas`) de *Ventas › Reportes* (es el mismo `AsistenteController@index`) |

---

## 4. Packs Verticales en `Tienda Negocio360+` y Onboarding por Rubro (`TIPOS_NEGOCIOS`)

`TiendaController.php` **ya maneja** `Capacidad` (con campo JSON `rubros` e `incluido_plan_base`), `TenantCapacidad` y los `TIPOS_NEGOCIOS`. Hoy existen **52 capacidades** cubriendo **65 opciones** de `config/menu.php`. Para cerrar la brecha de las **207 opciones siempre visibles**, se proponen **8 nuevas claves `capacidad:*`** (todas incluidas o opcionales según plan comercial, pero **apagables por rubro** para limpiar la interfaz):

| Nueva `capacidad` propuesta | Submódulos que controla | Rutas que oculta si no aplica al rubro | ¿Cuándo se activa automáticamente? |
| :--- | :--- | :-: | :--- |
| `modulo_rrhh` | `RRHH-BASE`, `RRHH-ASIST`, `RRHH-NOM` | **27** | PyMEs con nómina/marcación (>5 empleados o activado en Tienda+) |
| `vertical_taller_produccion` | `PRD-TALLER` | **8** | Rubros: *Talleres y Repuestos*, *Industria / Manufactura*, *Panaderías* |
| `vertical_servicios_tecnicos` | `PRD-SERV` | **10** | Rubros: *Servicios Profesionales*, *Electrónica e Informática*, *Talleres* |
| `vertical_gastronomia` *(agrupa `carta_qr`, `menus_programados`, `despacho_comandas`, `pantalla_ordenes_listas` + `pasos-servicio`, `servidor-comandas`, `stock/comandas`)* | `VERT-GASTRO` | **8** | Rubro: *Gastronomía (Restaurantes y Bares)* |
| `vertical_creditos_financiera` | `FIN-CRED` | **8** | Rubro: *Financieras / Casas de Crédito* (o ventas financiadas avanzadas) |
| `modulo_comisiones_metas` | `VEN-COMIS` | **7** | Rubros: *Distribuidoras y Mayoristas*, *Comercios con vendedores a comisión* |
| `conectores_avanzados` | `VEN-ECOM` + `plantillas-rfid` + `estaciones-remotas` | **5** | Empresas con E-Commerce, EDI, ProNET o etiquetas RFID |
| `regimen_turismo` | `STK-TUR` | **2** | Empresas paraguayas inscriptas en Régimen de Turismo |

### Presets de Onboarding en `/asistente-inicial` (conectado a `TiendaController::TIPOS_NEGOCIOS`)

Al crear una empresa nueva en `/asistente-inicial`, el usuario elige su rubro y el sistema activa solo el conjunto pertinente:

| Perfil PyME en Onboarding | Pilares visibles en barra | Packs Verticales encendidos por defecto | Opciones visibles totales |
| :--- | :--- | :--- | :-: |
| **Comercio / Retail / Ferretería / Farmacia** | Ventas, Catálogo, Compras, Stock, Finanzas, POS | Ninguno (Core PyME puro) | **~38** |
| **Gastronomía (Restaurantes y Bares)** | Ventas, Catálogo, Compras, Stock, Finanzas, **Gastronomía**, POS | `vertical_gastronomia` | **~46** |
| **Servicios Profesionales / Estudio / Agencia** | Ventas, Catálogo, Compras, Finanzas, **Servicios**, **Proyectos** | `vertical_servicios_tecnicos`, `gestion_proyectos` *(oculta Stock pesado)* | **~42** |
| **Taller / Manufactura** | Ventas, Catálogo, Compras, Stock, **Taller**, Finanzas, POS | `vertical_taller_produccion` | **~46** |
| **Distribuidora / Mayorista** | Ventas, Catálogo, Compras, Stock, Finanzas, Contabilidad, POS | `modulo_comisiones_metas`, `zonas_envio`, `jornadas_repartidores`, `despacho_ventas` | **~52** |

---

## 5. Perfiles de Rol Predefinidos (`Tipos de Usuarios y Permisos` `/tipos-usuario`)

Además del filtro por rubro (`capacidad:*`), los **5 roles semilla** filtran automáticamente la barra vía permisos `can:` existentes:

| Rol predefinido | Pantallas que ve en su barra (N1) | Qué NO ve (cero ruido) |
| :--- | :--- | :--- |
| **Cajero / Mostrador** | `Inicio` (simplificado), `Punto de venta` (`/pos`), `Jornadas de Caja`, `Registrar Cobro` | Compras, Stock avanzado, Contabilidad, RRHH, Configuración |
| **Vendedor / Preventa** | `Inicio`, `Ventas` (Crear, Presupuestos, Pedidos, Remisiones), `Catálogo` (Productos/Contactos solo lectura) | Costos/ajustes de stock, Finanzas, Contabilidad, RRHH, Configuración |
| **Depósito / Logística** | `Inicio`, `Stock` (Inventario, Movimientos, Transferencias, Recepciones, Despacho), `Productos` | Ventas/caja, Finanzas, Contabilidad, RRHH, Configuración |
| **Contador / Estudio Contable** | `Inicio`, `Contabilidad` (IVA, Hechauka, Asientos, Balances, Plan), `Finanzas` (Estados Financieros), `Reportes Compras/Ventas` | POS, Gastronomía, Taller, CRM/WhatsApp, Configuración IT |
| **Dueño / Administrador** | `Inicio` (KPIs + Pendientes), `Finanzas`, todos los pilares Core activos + `Tienda Negocio360+` + Engranaje `Configuración` | Verticales no contratados/no aplicables al rubro |

---

## 6. Divulgación Progresiva Interna (Reducción de Fricción Pantalla por Pantalla)

1. **Centro de Reportes unificado (`Compras` y `Stock`):**
   - En lugar de listar 13 reportes en el megamenú de Compras y 15 en Stock, el menú muestra un único enlace **`Reportes de Compras`** (`/compras`) y **`Reportes de Stock`** (`/stock/inventario`) con un selector/tarjetas internas hacia cada uno de los reportes específicos (preservando el 100 % de sus URLs `/compras/por-*` y `/stock/*` para marcadores y `⌘ K`).
2. **Filtros en 2 niveles en `/stock/inventario` y `/ventas`:**
   - **Nivel 1 (visible por defecto):** `Buscar`, `Almacén / Sucursal`, `Rango de fechas` y `Estado`.
   - **Nivel 2 (botón `Filtros avanzados` colapsado):** los 8 métodos de valorización de inventario, `Marca`, `Catálogo`, `Sub-Catálogo`, `Proveedor`, `Centro de Costos`, y los 26 `<select>` de `/ventas` (que ya están dentro de `Opciones`, ordenar por grupos lógicos: *Comprobante*, *Cliente*, *Pago*, *Fiscal*).
3. **Limpieza inmediata de etiquetas confusas o en inglés:**
   - `Distribution Order` → **Órdenes de Distribución** (`/ordenes-distribucion`)
   - `Referers` (`/contactos/referentes`) vs `Referentes` (`/referentes`) → **Red de Referidos (Contactos)** vs **Catálogo de Referentes (Precios)**
   - `Notas Retención Impuestos` (`/retenciones-ventas`) vs `Notas de Retención` (`/notas-retencion-clientes`) → **Reporte de Retenciones (Ventas)** vs **Gestión de Notas de Retención**
   - `Control de Asistencia` (`/servicios/asistencia`) → **Asistencia en Campo (Servicios)** (para no confundir con `/rrhh/asistencia`)
   - `Clock (Reloj)` → **Reloj Marcador** (`/rrhh/clock`)
4. **Catálogos secundarios dentro de su pantalla padre:**
   - Sacar `Marcas`, `Modelos`, `Categorías`, `Catálogos`, `Sub-Catálogos` y `Unidades Alternativas` del menú global de Configuración y ofrecerlos como **pestañas/enlaces secundarios dentro de `/productos`** (manteniendo intactas sus URLs).

---

## 7. Plan de Implementación Incremental (3 Sprints sin Riesgo)

| Sprint | Archivos reales a tocar en `negocio360` | Cambio exacto | Validación obligatoria |
| :--- | :--- | :--- | :--- |
| **Sprint UX-1** *(bajo riesgo, 1–2 días)* | `config/menu.php` + vista del header (`layouts/`) | Quitar los 10 duplicados del menú, mover `Productos`/`Contactos` a pilar `Catálogo`, mover `Configuración` a ícono engranaje a la derecha, corregir las 5 etiquetas confusas, evitar *wrap* en `1127px`. | `php artisan test --filter=HumoRutasTest` + revisión visual a `1127px`, `1366px` y `390px` |
| **Sprint UX-2** *(alto impacto PyME, 3–4 días)* | `config/menu.php`, seeder de `Capacidad`, `TiendaController.php`, `AsistenteInicialController.php` | Agregar las 8 `capacidad:*` faltantes (RRHH, Taller, Servicios, Gastronomía, Créditos, Comisiones, Conectores, Turismo) y presets por `TIPOS_NEGOCIOS` en `/asistente-inicial`. | `TiendaNegocio360Test`, `CapacidadesYLimitesTest`, `HumoRutasTest` |
| **Sprint UX-3** *(pulido diario, 3–4 días)* | Vistas Blade de `/stock/inventario`, `/compras`, `/ventas` + seeder de `TipoUsuario` | Colapsar filtros avanzados N2 en Inventario, crear tarjetas de Centro de Reportes en Compras/Stock y precargar los 5 roles semilla en `/tipos-usuario`. | `ReportesComprasContratoTest`, `ReportesStockContratoTest`, `RbacPermisosTest` |
