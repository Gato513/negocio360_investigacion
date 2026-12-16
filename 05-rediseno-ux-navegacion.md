# Diseño de Reestructuración UX y Arquitectura de Navegación para PyMEs (Paso 3 — v2 Auditada)

> **Base verificada:** `01-catalogo-submodulos.md` (33 submódulos), `02-inventario-rutas-ux.csv` (277 rutas), `06-mapa-nuevo-menu-ux.csv` (mapeo 100 % determinístico con estado `implementado`/`parcial`), `config/menu.php`, `resources/views/components/menu-principal.blade.php`, `TiendaController.php` (`TIPOS_NEGOCIOS`, `Capacidad`, `TenantCapacidad`) y `docs/REDISENO_INTERFAZ_2026-12-02.md` (superficies claras, azul profundo, verde petróleo, `--n360-*`, Bootstrap 5.3 y Bootstrap Icons sin emojis).
> **Regla de oro:** **0 módulos eliminados**, **0 URLs rotas** (`HumoRutasTest` al 100 %) y **0 rutas Core Día 1 en estado `parcial`**.

---

## 1. Diagnóstico Cuantitativo: Por qué hoy se agobia una PyME

Al auditar `config/menu.php` y `resources/views/components/menu-principal.blade.php` en el código real:

| Megamenú actual | Opciones en `menu.php` | Con `capacidad:*` | Sin `capacidad:*` (**siempre visibles**) | Problema UX principal |
| :--- | :-: | :-: | :-: | :--- |
| **Configuración** | 67 | 11 | **56** | Mezcla maestros diarios (`Productos`, `Contactos`) con IT (`Backups`, `Firewall`) y verticales (`Carta QR`, `RFID`) |
| **Ventas** | 51 | 16 | **35** | Mezcla mostrador/facturación con `EDI`, `ProNET`, `Estaciones Remotas`, `Comandas`, `Suscripciones`, `Alquileres` |
| **Producción** | 28 | 8 | **20** | Cajón de sastre con **5 productos distintos** (*Taller*, *Servicios Técnicos*, *Proyectos*, *Marketing/Ads*, *WhatsApp*) |
| **Compras** | 27 | 4 | **23** | Lista plana de 13 reportes + duplicados de `Cuentas a Pagar` y `Libro de Compras` |
| **RRHH** | 27 | **0** | **27** | Micro-PyMEs sin nómina ven 27 pantallas (*Ternas, Candidatos, Reloj, Libros MTESS*) siempre visibles |
| **Stock** | 26 | 8 | **18** | Lista plana de 15 reportes + mezcla de `Régimen Turismo` y `Comandas` |
| **Finanzas** | 22 | 4 | **18** | Duplica 5 entradas de Config/Ventas/Compras + expone 8 pantallas de financiera/préstamos |
| **Contabilidad** | 24 | 14 | **10** | Visible en la barra principal para perfiles no contables |
| **TOTAL** | **272** *(+`/pos`)* | **65 (24 %)** | **207 (76 %)** | **207 opciones sin filtro + 65 con candado visible** y *wrap* de la barra a 2 líneas en `1127px` |

> **Hallazgo crítico de implementación (`menu-principal.blade.php:L25, L85-97`):** Hoy `menu-principal.blade.php` **NO oculta** las opciones cuya `capacidad` está inactiva: las renderiza **todas con un ícono de candado (`bi-lock`) apuntando a `/tienda`**. Si solo se añaden nuevas `capacidad:*` en `config/menu.php` sin cambiar esa vista Blade (y `BuscarController.php:L105`), la PyME pasaría a ver **130 candados bloqueados** en vez de una barra limpia. **El cambio en `menu-principal.blade.php` para ocultar capacidades inactivas es requisito obligatorio del Sprint UX-1.**

---

## 2. Arquitectura Objetivo: Regla `6 · 31 · 277`

La reestructuración aplica **3 niveles de divulgación progresiva (*Progressive Disclosure*)** con números 100 % sincronizados con [06-mapa-nuevo-menu-ux.csv](./06-mapa-nuevo-menu-ux.csv):

```mermaid
flowchart TD
    A["Estado actual: 9 botones (wrap a 2 lineas), 207 visibles + 65 candados"] --> B["Nivel 1 - Core PyME Dia 1: 6 pilares + POS + Engranaje Config (31 accesos N1, 0 en estado parcial)"]
    B --> C["Nivel 2 - Operacion Secundaria (26) + Centro Reportes (21) + Sub-pestanas (5) + Contabilidad Rol (10)"]
    B --> D["Nivel 3 - Panel Config Engranaje (43) + Packs Verticales OCULTOS hasta activar en Tienda+ (130) + 11 Alias URL vivas"]
```

- **Distribución exacta de las 277 rutas** (ver fila por fila en [06-mapa-nuevo-menu-ux.csv](./06-mapa-nuevo-menu-ux.csv)):
  - **31 rutas** en **Core PyME Día 1 (N1)** (**-85 % de ruido visual** frente a las 207 siempre visibles; **0 de 31 en estado `parcial`**).
  - **26 rutas** en **Operación Secundaria (N2)** (sección colapsable *"Más operaciones"* dentro de cada pilar + `⌘ K`).
  - **10 rutas** en **Core Contabilidad (Rol)** (visibles solo para roles *Contador* / *Admin*).
  - **21 rutas** en **Centro de Reportes (N2)** (agrupadas dentro de `/compras` y `/stock/inventario` + `⌘ K`).
  - **5 rutas** como **Sub-pestañas** dentro de `/productos` (`Marcas`, `Modelos`, `Catálogos`, `Sub-Catálogos`, `Unidades Alt.`).
  - **43 rutas** en **Panel Config Admin (N3)** (ícono engranaje a la derecha, fuera de la barra operativa diaria).
  - **11 rutas** retiradas del menú visual como **Alias ocultos** (corresponden a **10 conceptos duplicados**; URLs 100 % vivas en `routes/web.php`).
  - **130 rutas** en **Packs Verticales (`Tienda Negocio360+`)** (**ocultas sin candados** hasta activar el rubro).

---

## 3. Propuesta de Nuevo Menú Superior (`config/menu.php` v2)

### A. Barra Superior Rediseñada (1 sola fila limpia a `1127px` y `1366px`)

| Posición | Elemento | Accesos visibles **Core PyME Día 1 (N1)** | Ítems N1 | Ítems actuales | Cambio clave |
| :-: | :--- | :--- | :-: | :-: | :--- |
| 0 | **Cabecera / Inicio** | `Inicio` (`/`), `Análisis Inteligente` (`/analisis-inteligente`) | **2** | 5 | `Tienda+` y `Asistente de voz` quedan como utilidades N2 de cabecera/Inicio |
| 1 | **Ventas** | `Registrar Venta`, `Reportes de Ventas`, `Devoluciones (NC)`, `Crear/Listar Presupuestos`, `Registrar/Listar Pedidos` | **7** | 51 | -86 % ruido; `Facturación en Lote`, `Remisiones`, `ND` pasan a *"Más operaciones"* (N2) |
| 2 | **Catálogo** *(nuevo pilar)* | `Productos`, `Contactos`, `Categorías`, `Perfiles de Precios` *(+ Promociones por cap.)* | **4** | *(en Config)* | Saca maestros diarios fuera de Configuración; `Marcas`/`Modelos`/`Unidades` pasan a sub-pestañas de `/productos` |
| 3 | **Compras** | `Registrar Compra`, `Órdenes de Compra`, `Reportes de Compras` *(hub de 13 reportes)* | **3** | 27 | -89 % ruido; los 11 reportes secundarios se abren desde el Centro de Reportes + `⌘ K` |
| 4 | **Stock** | `Inventario`, `Movimientos`, `Transferencias`, `Ajustes`, `Recepciones Pendientes`, `Próximos al Mínimo` | **6** | 26 | -77 % ruido; 10 reportes analíticos van al Centro de Reportes Stock + `⌘ K` |
| 5 | **Finanzas** | `Estados Financieros`, `Flujo Mensual`, `Cuentas a Cobrar`, `Registrar Cobro`, `Cuentas a Pagar`, `Registrar Pago`, `Cuentas de Fondos` *(+ `Transferencias` en N1/N2)* | **7** | 22 | Unifica duplicados; `Anticipos`, `Retenciones`, `Cheques`, `Procesadoras` y `Ratios` pasan a *"Más operaciones"* (N2) |
| 6 | **Contabilidad** *(condicional por rol)* | `Libro Ventas`, `Libro Compras` *(único)*, `Hechauka` (3), `Asientos`, `Balances` *(10 rutas rol Contador)* | **0** *(10 si Contador)* | 24 | Oculto para cajeros/vendedores/depósito |
| CTA | **Punto de venta** (`/pos`) | `Punto de venta` (`/pos`) + `Jornadas de Caja` (`/caja/jornadas/seleccionar`) | **2** | 1 | Destacado en verde petróleo (`--n360-*`), terminal dedicado |
| Dinámico | **Verticales Activos** | Solo aparece si el tenant activa ≥1 Pack en `Tienda+` (*Gastronomía*, *Taller*, *Servicios*, *RRHH*, *CRM/WhatsApp*, *Proyectos*) | **0** *(Día 1)* | 55+ | Oculto sin candados si no aplica al rubro |
| Derecha | **Engranaje `Configuración`** | Ícono a la derecha del header (4 bloques: *Empresa y Roles*, *Fiscal y Timbrados*, *Operación Comercial*, *Sistema/IT*) | **43** *(fuera de barra)* | 67 | Saca 43 pantallas N3 del flujo diario |

> **Total visible en barra Core PyME Día 1 (N1):** `2 + 7 + 4 + 3 + 6 + 7 + 2 = 31 accesos` (100 % en estado `implementado` en `config/menu.php`).

### B. Retiro de 10 Conceptos Duplicados (**11 rutas alias** en el menú, 0 URLs rotas)

| # | Concepto | Hogar canónico en `menu.php` v2 | Ruta(s) retirada(s) del menú *(siguen vivas como alias en `routes/web.php`)* |
| :-: | :--- | :--- | :--- |
| 1 | `Cuentas a Cobrar` | **Finanzas** (`/finanzas/cuentas-cobrar`) | `/cuentas-cobrar` *(Ventas)* |
| 2 | `Cuentas a Pagar` | **Finanzas** (`/finanzas/cuentas-pagar`) | `/cuentas-pagar` *(Compras)* |
| 3 | `Libro de Compras` | **Contabilidad › IVA** (`/contabilidad/libro-compras`) | `/compras/libro-compras` *(Compras — tras unificar con `LibrosFiscalesService`)* |
| 4 | `Cuentas de Fondos` | **Finanzas › Tesorería** (`/finanzas/cuentas-fondos`) | `/cuentas-fondos` *(Configuración)* |
| 5 | `Bancos` | **Finanzas › Tesorería** (`/finanzas/bancos`) | `/bancos` *(Configuración)* |
| 6 | `Monedas` | **Configuración › Empresa y Fiscal** (`/monedas`) | `/finanzas/monedas` *(Finanzas)* |
| 7 | `Centros de Producción` | **Pack Taller** (`/produccion/centros`) | `/centros-produccion` *(Configuración)* |
| 8 | `Recursos y Tipos de Servicio` *(2 rutas)* | **Pack Servicios Técnicos** (`/servicios/recursos`, `/servicios/tipos-recursos`) | `/recursos-servicio` y `/tipos-recursos-servicio` *(Configuración)* |
| 9 | `Servidor de Comandas` | **Pack Gastronomía** (`/ventas/servidor-comandas`) | `/servidor-comandas` *(Configuración)* |
| 10 | `Asistente IA / Voz` | **Inicio / Cabecera / `⌘ K`** (`/asistente-voz`) | `/asistente/ventas` *(Ventas — mismo `AsistenteController@index`)* |

---

## 4. Packs Verticales en `Tienda Negocio360+` y Onboarding por Rubro (`TIPOS_NEGOCIOS`)

Para ocultar limpiamente las **130 rutas de verticales** (sin candados en el menú), se agregan **8 nuevas claves `capacidad:*`** complementando las 52 existentes:

| Nueva `capacidad` propuesta | Submódulos que controla | Rutas | Rubros que la activan en `/asistente-inicial` |
| :--- | :--- | :-: | :--- |
| `modulo_rrhh` | `RRHH-BASE`, `RRHH-ASIST`, `RRHH-NOM` | **27** | Empresas con nómina/marcación |
| `vertical_taller_produccion` | `PRD-TALLER` | **8** | *Talleres y Repuestos*, *Industria / Manufactura* |
| `vertical_servicios_tecnicos` | `PRD-SERV` | **10** | *Servicios Profesionales*, *Electrónica*, *Talleres* |
| `vertical_gastronomia` | `VERT-GASTRO` *(unifica las 8 rutas dispersas)* | **8** | *Gastronomía (Restaurantes y Bares)* |
| `vertical_creditos_financiera` | `FIN-CRED` | **8** | *Financieras / Casas de Crédito* |
| `modulo_comisiones_metas` | `VEN-COMIS` | **7** | *Distribuidoras y Mayoristas*, equipos con comisión |
| `conectores_avanzados` | `VEN-ECOM` + `plantillas-rfid` + `estaciones-remotas` | **5** | E-Commerce, EDI, ProNET o RFID |
| `regimen_turismo` | `STK-TUR` | **2** | Comercio fronterizo bajo Régimen de Turismo |

### Presets de Onboarding en `/asistente-inicial`

| Perfil PyME en Onboarding | Pilares visibles | Packs Verticales encendidos | Accesos N1 + Vertical |
| :--- | :--- | :--- | :-: |
| **Comercio / Retail / Ferretería / Farmacia** | Ventas, Catálogo, Compras, Stock, Finanzas, POS | Ninguno (Core PyME puro) | **31 N1** |
| **Gastronomía (Restaurantes y Bares)** | Core + **Gastronomía** + POS | `vertical_gastronomia` | **39** |
| **Servicios Profesionales / Estudio / Agencia** | Ventas, Catálogo, Compras, Finanzas, **Servicios**, **Proyectos** | `vertical_servicios_tecnicos`, `gestion_proyectos` | **~37** |
| **Taller / Manufactura** | Core + **Taller** + POS | `vertical_taller_produccion` | **39** |
| **Distribuidora / Mayorista** | Core + Contabilidad + POS | `modulo_comisiones_metas`, `zonas_envio`, `jornadas_repartidores`, `despacho_ventas` | **~42** |

---

## 5. Perfiles de Rol, Experiencia Móvil (`390px`) y Divulgación Progresiva Interna

### A. 5 Workspaces por Rol Predefinidos (`/tipos-usuario`)
- **Cajero / Mostrador (~4 accesos):** Inicio (caja), `/pos`, Jornadas, Registrar Cobro.
- **Vendedor / Preventa (~9 accesos):** Inicio, Ventas (Crear, Presupuestos, Pedidos, Remisiones), Catálogo (solo lectura).
- **Depósito / Logística (~9 accesos):** Inicio, Stock (Inventario, Movimientos, Transferencias, Ajustes, Recepciones, Mínimo), Productos.
- **Contador / Fiscal (~18 accesos):** Inicio, Contabilidad (10 rutas), Estados Financieros, Flujo, Reportes Ventas/Compras.
- **Dueño / Administrador:** Inicio (KPIs + Pendientes), los 6 Pilares Core (31 N1), `Tienda+` y Engranaje `Configuración`.

### B. Experiencia Móvil (`390px`) y Contexto de Sucursal (Brecha detectada en Auditoría)
- En celulares (`<768px`, muy usado por dueños de PyME en Paraguay), reemplazar el megamenú por una **barra inferior fija de 4 botones** (`Inicio`, `Vender/POS`, `Stock`, `Buscar ⌘ K`) + drawer lateral solo con los pilares Core activos del rol.
- Agregar en la cabecera un **selector contextual opcional de Sucursal predeterminada** (hoy solo existe selector de Empresa en el menú de cuenta, obligando a elegir sucursal repetidamente en cada pantalla).

### C. Divulgación Progresiva en Pantallas Densas y Etiquetas
1. **Centro de Reportes** en `/compras` y `/stock/inventario` (tarjetas hacia los 21 reportes N2 preservando todas sus URLs).
2. **Filtros en 2 niveles en `/stock/inventario`**: mostrar por defecto solo `Buscar`, `Almacén` y `Categoría`; mover los 8 métodos de valorización y 8 `<select>` restantes a *"Filtros avanzados"*.
3. **7 correcciones de etiquetas:** `Distribution Order` → *Órdenes de Distribución*, `Referers` → *Red de Referidos (Contactos)*, `Referentes` → *Catálogo de Referentes (Precios)*, `Notas Retención Impuestos` → *Reporte de Retenciones (Ventas)*, `Notas de Retención` → *Gestión de Notas de Retención*, `Control de Asistencia` (`/servicios/asistencia`) → *Asistencia en Campo (Servicios)*, `Clock (Reloj)` → *Reloj Marcador*.

---

## 6. Plan de Implementación Incremental (3 Sprints sin Riesgo)

| Sprint | Archivos reales en `/Users/user02/Desktop/negocio360` | Cambio exacto | Validación obligatoria |
| :--- | :--- | :--- | :--- |
| **Sprint UX-1** *(1–2 días)* | `resources/views/components/menu-principal.blade.php`, `app/Http/Controllers/Plataforma/BuscarController.php`, `config/menu.php` | **Ocultar capacidades inactivas en vez de mostrar candados (`bi-lock`)**, retirar las 11 rutas alias del menú, crear pilar `Catálogo`, mover `Configuración` a engranaje derecha, corregir 7 etiquetas y evitar *wrap* en `1127px`. | `HumoRutasTest` + revisión visual `1127px`, `1366px`, `390px` |
| **Sprint UX-2** *(3–4 días)* | `config/menu.php`, seeder `Capacidad`, `TiendaController.php`, `AsistenteInicialController.php` | Agregar las 8 nuevas `capacidad:*` (RRHH, Taller, Servicios, Gastronomía, Créditos, Comisiones, Conectores, Turismo) y presets por `TIPOS_NEGOCIOS` en `/asistente-inicial`. | `TiendaNegocio360Test`, `CapacidadesYLimitesTest`, `HumoRutasTest` |
| **Sprint UX-3** *(3–4 días)* | Vistas Blade de `/stock/inventario`, `/compras`, `/ventas`, layout móvil y seeder `TipoUsuario` | Colapsar filtros N2 en Inventario, agregar tarjetas Centro de Reportes, barra móvil `390px` y precargar los 5 roles semilla. | `ReportesComprasContratoTest`, `ReportesStockContratoTest`, `RbacPermisosTest` |
