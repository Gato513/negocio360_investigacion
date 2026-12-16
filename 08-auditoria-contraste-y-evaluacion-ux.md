# Auditoría de Contraste, Cobertura Real y Evaluación Crítica del Rediseño UX

> **Objetivo:** Verificar sin sesgos qué porcentaje real del sistema `/Users/user02/Desktop/negocio360` (commit `2a456d3`, `2026-12-11`) quedó cubierto por nuestra documentación, detectar falsos positivos/negativos en la Matriz CRUD, eliminar incoherencias entre documentos/diagramas y someter a crítica rigurosa el diseño UX del Paso 3.

---

## 1. Cobertura Real del Escaneo: Qué SÍ se cubrió y qué faltaba

### A. Cubierto al 100 %
- **Código fuente en `app/`:** `627` archivos PHP, `270` modelos Eloquent, `158` controladores, `77` servicios, `24` `FormRequest`, `28` definiciones `Maestros`, `119` migraciones y `181` Feature tests.
- **Menú principal de navegación:** `272 / 272` opciones de `config/menu.php` + `5` rutas de cabecera/cuenta = **277 rutas de navegación** (`276` verificadas en código local + `/seguridad/dos-pasos` solo presente en producción).

### B. Brechas reales descubiertas fuera del menú principal (documentadas aquí)

1. **API REST v1 (`routes/api.php` — 12 endpoints bajo Sanctum / `X-API-KEY`):** no figuraban en `02-inventario-rutas-ux.csv` por ser headless (sin enlace en menú):

| Verbo | Ruta API | Controlador real | Bloque dueño |
| :---: | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | `Api\V1\AuthController@login` | Núcleo |
| `GET` / `POST` | `/api/v1/auth/me`, `/api/v1/auth/logout` | `Api\V1\AuthController@{me,logout}` | Núcleo |
| `GET` | `/api/v1/productos`, `/api/v1/productos/{id}` | `Api\V1\ProductoApiController@{index,show}` | Núcleo / Dev 2 |
| `GET` | `/api/v1/stock` | `Api\V1\StockApiController@index` | Núcleo / Dev 2 |
| `GET` | `/api/v1/contactos`, `/api/v1/contactos/{id}` | `Api\V1\ContactoApiController@{index,show}` | Núcleo / Dev 2 |
| `GET` / `POST` | `/api/v1/ventas`, `/api/v1/ventas/{id}`, `POST /api/v1/ventas`, `/api/v1/ventas/{id}/enviar-email` | `Api\V1\VentaApiController` | Núcleo / Dev 1 |

2. **58 pantallas GET independientes fuera de `config/menu.php`** (más 161 sub-rutas CRUD `{id}`, `/crear`, `/editar`, `/pdf`, `/export`):
   - **Stock (4):** `/stock/dias-restantes` (y alias legacy `/availabilities/index_days_left`), `/stock/kardex`, `/stock/pivot`.
   - **RRHH (11):** `/rrhh/salarios/{aguinaldos,ips,vacaciones,pagos,generar}`, `/rrhh/permisos`, `/rrhh/asistencia/{entradas-salidas,importar,resumen-ausencias,sumario}`, `/rrhh/candidatos/indicadores`.
   - **Contabilidad (6):** `/contabilidad/{estado-resultados,variacion-patrimonio-fiscal,cortes-mensuales,puesta-en-marcha,resumen-gestion,diagnostico}`.
   - **Servicios Técnicos (8):** `/servicios/{auditoria,campos-personalizados,equipos-recibidos,guias/distribucion,horas-cliente,horas-recurso,ranking,transferencias}`.
   - **Ventas / POS / Cobros (11):** `/ventas/reportes/{auditoria,formas-pago,por-productos}`, `/pos/{cierre,clientes,configuracion-cobro,productos}`, `/caja/jornadas`, `/caja/jornadas/abrir`, `/cobros/importar`, `/ventas/create` (+ alias `/compras/create`, `/cobros/create`, `/pagos/create`, `/presupuestos/create`).
   - **Productos / Contactos / Finanzas / Otros (18):** `/productos/{consulta-rapida,consulta-rapida/ejecutar,importar,lista-precios}`, `/contactos/importar`, `/compras/reporte-listado`, `/produccion/ordenes/resumen`, `/finanzas/prestamos-emitidos/{facturar-vencidas,saldo-cartera}`, `/encuestas/llamadas-pendientes`, `/usuarios/generar-api-key`, `/login`, `/usuarios/recuperar`, `/dev/componentes`.
   - *Nota:* Son sub-pantallas accesibles desde botones internos de cada módulo; no alteran el menú superior, pero deben conservarse intactas en cualquier refactor de `routes/web.php`.

3. **96 opciones de `config/menu.php` están marcadas `'estado' => 'parcial'`** (y 44 `'implementado (inferido)'` frente a 132 `'implementado'`). Ya se incorporó la columna `Estado_Menu_Actual` a [06-mapa-nuevo-menu-ux.csv](./06-mapa-nuevo-menu-ux.csv) y se verificó que **0 de las 31 rutas Core PyME Día 1 (N1)** está en estado `parcial`.

4. **Hooks de modelo y `DB::table(...)` ocultos:**
   - **`Venta::booted()` (`static::saved`, D-187):** recalcula `VentaCuota.saldo` automáticamente al cambiar `saldo_pendiente`. Una consulta masiva `Venta::where(...)->update(...)` salta este hook y desincroniza cuotas en silencio.
   - **5 escrituras `DB::table(...)` directas:** `operaciones_pos`, `compra_cuotas`, `whatsapp_saldos`, `whatsapp_movimientos_saldo`, `contadores_documentos`.

5. **Desfase local vs. producción:** el clon local `/Users/user02/Desktop/negocio360` está en commit `2a456d3` (`2026-12-11`) y no tiene `vendor/` instalado; por eso `/seguridad/dos-pasos` existe en producción pero aún no en local.

---

## 2. Correcciones Aplicadas a Falsos Negativos, Falsos Positivos e Incoherencias

| Hallazgo de auditoría | Qué decía antes nuestra documentación | Realidad verificada en código | Corrección aplicada |
| :--- | :--- | :--- | :--- |
| **Falso negativo crítico: `CuentaFondos`** | 2 escritores (`Configuracion`, `Comercial`) | **17 escritores reales en 7 dominios** mutando `saldo_actual` con `lockForUpdate()` | Actualizados `03-matriz-crud-aislamiento.md`, `01-catalogo`, `deptrac.yaml` y diagrama `matriz-crud-hotspots` |
| **Falso negativo alto: `Contacto`** | 5 escritores en 3 dominios | **12 escritores reales en 4 dominios** (`Ventas` 6, `Comercial` 3, `Compras` 2, `Rrhh` 1) mutando `saldo_deuda` y `puntos_fidelidad` | Actualizados `03-matriz-crud-aislamiento.md`, `01-catalogo` y diagrama `matriz-crud-hotspots` |
| **Falso negativo medio: `Venta`** | 4 escritores | **8 escritores reales en 3 dominios** (faltaban servicios que actualizan `saldo_pendiente` + hook `Venta::booted()`) | Actualizados `03-matriz-crud-aislamiento.md`, `AGENTS.md.template` y diagrama `matriz-crud-hotspots` |
| **Falso positivo menor: `AsientoContable`** | 2 escritores | **1 único escritor real** (`AsientoContableService`; `AsientoContableController:66` solo hace `new` para vista) | Corregido en `03-matriz-crud-aislamiento.md`, `01-catalogo` y diagrama `matriz-crud-hotspots` |
| **Bug en `deptrac.yaml`** | 4 capas sin entrada en `ruleset:` (`Nucleo` y 3 modelos críticos) | En Deptrac una capa omitida en `ruleset:` bloquea **toda** dependencia | Corregido `guardrails-propuestos/deptrac.yaml` añadiendo `ruleset:` completo y `ModeloFondosCritico` |
| **Cifras divergentes en `05-rediseno`** | Mezclaba `~38`, `44` y `57` accesos Core y `10` vs `11` alias | Desglose exacto del CSV v2: **31 Core N1 + 26 Operación N2 + 10 Contabilidad + 43 Config + 21 Hub Reportes + 5 Sub-pestañas + 11 Alias (10 conceptos) + 130 Verticales = 277** | Sincronizados al 100 % `05-rediseno-ux-navegacion.md`, `06-mapa-nuevo-menu-ux.csv` y diagrama `radiografia-menu-ux` |

---

## 3. Evaluación Crítica del Diseño de Reestructuración UI/UX (Paso 3)

### A. Lo que el diseño resuelve muy bien (alto impacto real para PyMEs)
1. **Sacar `Productos` y `Contactos` de `Configuración` hacia el pilar `Catálogo`:** corrige la fricción diaria más anti-intuitiva del ERP actual.
2. **Desarmar `Producción` (5 productos mezclados) y retirar 11 rutas alias duplicadas:** elimina la principal fuente de desorientación sin borrar ninguna funcionalidad ni romper marcadores.
3. **Comprimir 21 reportes secundarios de Compras y Stock en Centros de Reportes** manteniendo intactas sus URLs y `⌘ K`.
4. **Conectar `/asistente-inicial` con `TiendaController::TIPOS_NEGOCIOS`:** permite que una PyME de retail, gastronomía, servicios o taller arranque el Día 1 con solo las pantallas de su rubro.

### B. 4 Fallas críticas detectadas en nuestra primera versión del rediseño UX (ya corregidas en `05-rediseno` v2)
1. **Falla crítica — El efecto "Muro de Candados" en `menu-principal.blade.php`:**
   - **Problema:** el código actual (`resources/views/components/menu-principal.blade.php:L25, L85-97`) muestra las capacidades inactivas con un candado (`bi-lock`) en vez de ocultarlas. Agregar 8 packs verticales sin cambiar esa vista habría llenado el menú de **130 candados**, empeorando la percepción de agobio y *paywall*.
   - **Corrección incorporada:** Sprint UX-1 exige ocultar completamente las opciones con capacidad inactiva en `menu-principal.blade.php` y `BuscarController.php`, dejando el descubrimiento comercial exclusivamente en `/tienda`.
2. **Falla media — Sobrecarga residual en `Finanzas` (20) y `Ventas` (14) de la v1 del CSV:**
   - **Problema:** en la primera versión de `06-mapa-nuevo-menu-ux.csv`, `Finanzas` aún mostraba 20 enlaces en Core Día 1.
   - **Corrección incorporada:** se separó **Core Día 1 (N1: 31 rutas)** de **Operación Secundaria (N2: 26 rutas)**, dejando `Finanzas` en **7 ítems N1** y `Ventas` en **7 ítems N1**.
3. **Falla media — Riesgo de promover pantallas `parcial`:**
   - **Verificación:** al cruzar `config/menu.php` (`estado`), se confirmó que **0 de las 31 rutas Core N1** está en estado `parcial`. Las 96 rutas `parcial` quedaron confinadas en N2, Configuración N3 o Packs Verticales.
4. **Falla media — Experiencia móvil (`390px`) y cambio de sucursal:**
   - **Corrección incorporada:** se añadió la barra móvil inferior de 4 acciones (`Inicio`, `POS/Vender`, `Stock`, `⌘ K`) y la evaluación de un selector de sucursal predeterminada en cabecera.

### C. Veredicto final sobre el rediseño UX
Con las 4 correcciones aplicadas en [05-rediseno-ux-navegacion.md](./05-rediseno-ux-navegacion.md) v2 y [06-mapa-nuevo-menu-ux.csv](./06-mapa-nuevo-menu-ux.csv), el rediseño pasa de una propuesta conceptual a un **plano ejecutable, técnicamente fiel a Laravel/Blade y mediblemente superior para PyMEs**: reduce de **207 pantallas siempre visibles + 65 candados** a **31 accesos diarios Core (N1)** (**-85 % de carga cognitiva**), garantiza **0 pantallas `parcial` en el flujo Día 1**, preserva el **100 % de las 277 URLs** y se implementa de forma segura en 3 sprints incrementales.
