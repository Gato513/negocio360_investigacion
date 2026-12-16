# STK-INV — Inventario, Almacenes, Movimientos y Costos

| Campo | Valor |
| :--- | :--- |
| **ID** | `STK-INV` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Bloque Dev 2` |
| **Rol principal** | Depósito / Dueño |
| **Nivel UX** | `N1` (operación diaria) / `N2` (reportes y mermas) / `N3` (costos y almacenes) |
| **Rutas totales** | 14 |
| **Capacidades Tienda** | `ordenes_uso_interno`, `razon_utilizacion_stock` |
| **Estado** | Verificado en código — **Encapsulado (Modelo Ejemplar)** |

---

## 1. Propósito de Negocio y Valor para PyMEs

`STK-INV` es el corazón de control de mercadería y valorización de existencias de Negocio360. Administra los depósitos (`Almacenes`), el inventario valorizado (8 métodos de valorización), el kardex de movimientos, alertas de reposición por stock mínimo, conteos/ajustes de inventario, registro de pérdidas/mermas, consumo interno y ajustes de costos.

- **Qué resuelve:**
  - Da visibilidad exacta en tiempo real de qué hay, en qué depósito está y cuánto vale el inventario.
  - Mantiene trazabilidad auditable (`kardex`) de cada entrada y salida con recálculo de costo promedio ponderado (CPP) y control de stock negativo.
  - Permite corregir diferencias de conteo físico (`/stock/ajustes`), registrar mermas (`/stock/perdidas`) y detectar productos próximos al mínimo (`/stock/proximos-minimo`) o sin rotación (`/stock/sin-movimiento`).
- **Para qué PyME / rubro aplica:**
  - **Core PyME (`N1`/`N2`):** Indispensable para todo comercio, ferretería, farmacia, distribuidora, gastronomía con insumos o industria.
  - **Empresas de servicios puros:** Pueden ocultar el módulo de Stock o limitarlo a consumo interno si no manejan inventario físico.
  - **Contable / Avanzado (`N3`):** `Ajustes de Costos` (`/stock/ajustes-costos`) es una operación sensible restringida a administración/contabilidad (`productos.ver_costos`).
- **Cuándo mostrarlo / ocultarlo:**
  - **Mostrar en `N1`:** `Inventario`, `Movimientos de Stock`, `Próximos al Stock Mínimo` (enlazado también desde Inicio) y `Ajustes de Inventario`.
  - **Agrupar en `N2`:** Los reportes secundarios (`Pivot`, `Resumen Movimientos`, `Items Ajustados`, `Items No Ajustados`, `Productos sin Movimiento`), `Registro de Pérdidas` y los add-ons de Tienda (`Órdenes de Uso Interno`, `Razón de Utilización`).
  - **Ocultar en `N3` / Configuración:** `Almacenes` en Configuración de Stock y `Ajustes de Costos` en sección Avanzado restringida por permiso.

---

## 2. Flujo Operativo Principal

1. **Configuración de depósitos (`N3`):** Se definen los almacenes y sus ubicaciones físicas (`/almacenes`, `Almacen` y `UbicacionAlmacen`) respetando los límites del tenant (`TenantLimite`).
2. **Movimientos automáticos y manuales:** Todas las entradas/salidas provenientes de Compras, Ventas, Producción, Transferencias, Ajustes, Pérdidas o Uso Interno pasan sin excepción por `StockService::registrarMovimiento`.
3. **Actualización atómica de kardex y costos:** `StockService` valida reglas de stock negativo, escribe en `MovimientoStock`, actualiza saldos en `Existencia` y registra la evolución de costos en `ProductoCostoHistorico`.
4. **Control operativo diario (`N1`):** El encargado de depósito consulta `/stock/inventario`, revisa alertas en `/stock/proximos-minimo` y audita trazas en `/stock/movimientos`.
5. **Correcciones y valorización (`N1`/`N2`/`N3`):** Se ejecutan conteos físicos en `/stock/ajustes`, bajas por rotura/vencimiento en `/stock/perdidas`, consumos propios en `/stock/uso-interno` o recalibraciones de CPP en `/stock/ajustes-costos` (`AjusteCostoService::registrar`), disparando contabilización cuando corresponde (`ContabilizadorDocumentos`).

```mermaid
flowchart TD
    A["Operaciones Externas: Compras, Ventas, Produccion, Transferencias"] --> B["StockService::registrarMovimiento"]
    C["Operaciones Internas: Ajustes, Perdidas, Uso Interno"] --> B
    B --> D["Validacion de Stock Negativo y Reglas"]
    D --> E["Escritura Unica en MovimientoStock"]
    E --> F["Actualizacion de Existencia y ProductoCostoHistorico"]
    F --> G["Consultas N1: Inventario, Movimientos, Proximos al Minimo"]
    F --> H["Reportes N2: Pivot, Resumen, Sin Movimiento, Razon Utilizacion"]
    I["Ajustes de Costos N3"] --> J["AjusteCostoService::registrar"]
    J --> F
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/stock/pivote` | Pivot de Stock | `Stock\ReporteStockController@__invoke` (`routes/web.php:450`) | `stock.pivot` | — | `N2` | Agrupar en Reportes Stock |
| `/stock/inventario` | Inventario | `Stock\ReporteStockController@__invoke` (`routes/web.php:443`) | `stock.inventario` | — | `N1` | Conservar (ocultar valorizaciones avanzadas por defecto) |
| `/stock/movimientos` | Movimientos de Stock | `Stock\ReporteStockController@__invoke` (`routes/web.php:461`) | `stock.traza` | — | `N1` | Conservar en Stock |
| `/stock/resumen-movimientos` | Resumen Movimientos | `Stock\ReporteStockController@__invoke` (`routes/web.php:553`) | `stock.resumen` | — | `N2` | Agrupar en Reportes Stock |
| `/stock/razon-utilizacion` | Razón de Utilización | `Stock\ComprasStockAmpliadoController@razonUtilizacion` (`routes/web.php:1369`) | `stock.utilizacion` | `razon_utilizacion_stock` | `N2` | Agrupar en Reportes Avanzados Stock |
| `/stock/items-ajustados` | Items Ajustados | `Stock\ReporteStockController@__invoke` (`routes/web.php:554`) | `stock.items_ajustados` | — | `N2` | Agrupar en Reportes Stock |
| `/stock/items-no-ajustados` | Items No Ajustados | `Stock\ReporteStockController@__invoke` (`routes/web.php:555`) | `stock.items_no_ajustados` | — | `N2` | Agrupar en Reportes Stock |
| `/stock/sin-movimiento` | Productos sin Movimiento | `Stock\ReporteStockController@__invoke` (`routes/web.php:558`) | `stock.inactividad` | — | `N2` | Agrupar en Reportes Stock |
| `/stock/proximos-minimo` | Próximos al Stock Mínimo | `Stock\ReporteStockController@__invoke` (`routes/web.php:455`) | `stock.alertas_remanencia` | — | `N1` | Conservar (enlazado desde Inicio) |
| `/stock/ajustes` | Ajustes de Inventario | `Stock\AjusteInventarioController@index` (`routes/web.php:575`) | `stock.ajustes` | — | `N1` | Conservar en Stock |
| `/stock/perdidas` | Registro de Pérdidas | `Stock\PerdidaStockController@index` (`routes/web.php:585`) | `stock.perdidas` | — | `N2` | Conservar en Stock |
| `/stock/uso-interno` | Órdenes de Uso Interno | `Stock\ComprasStockAmpliadoController@usoInterno` (`routes/web.php:1381`) | `stock.uso_interno` | `ordenes_uso_interno` | `N2` | Conservar en Stock |
| `/stock/ajustes-costos` | Ajustes de Costos | `Stock\AjusteCostoController@index` (`routes/web.php:865`) | `productos.ver_costos` | — | `N3` | Restringir por permiso y mover a Avanzado |
| `/almacenes` | Almacenes | `Configuracion\AlmacenController@index` (`routes/web.php:259`) | `almacenes.ver` | — | `N3` | Mantener en Config Stock |

*Verificación de código: `Verificado` y estado `Mantener URL exacta` en las 14 rutas.*

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Stock/ReporteStockController.php` (136 líneas) — método `__invoke` (resuelve 8 reportes de `STK-INV` sobre `Reportes/Stock/*`).
- `app/Http/Controllers/Stock/AjusteInventarioController.php` (298 líneas) — método `index` (y flujo create/show).
- `app/Http/Controllers/Stock/PerdidaStockController.php` (209 líneas) — método `index` (y flujo create/show).
- `app/Http/Controllers/Stock/AjusteCostoController.php` (73 líneas) — método `index` (y flujo create/show).
- `app/Http/Controllers/Configuracion/AlmacenController.php` (211 líneas) — método `index` (y CRUD completo).
- `app/Http/Controllers/Stock/ComprasStockAmpliadoController.php` (393 líneas) — compartido con `COM-OP` y `STK-LOG`; métodos usados en `STK-INV`: `razonUtilizacion`, `usoInterno`.

### Vistas Blade
- **Propias de `STK-INV`:**
  - `modulos.configuracion.almacenes.{index,create,edit,show}`
  - `modulos.stock.ajustes.{index,create,show}`
  - `modulos.stock.ajustes_costo.{index,create,show}`
  - `modulos.stock.perdidas.{index,create,show}` *(el perfil lista `create`, `index` en vistas agregadas y `show` en `PerdidaStockController`)*
  - `modulos.stock.ampliados.razon_utilizacion`, `modulos.stock.ampliados.uso_interno`
  - `modulos.compras.reportes.reporte` (vista compartida usada por `ReporteStockController`)
- **Otras vistas alojadas en el controlador compartido `ComprasStockAmpliadoController`:**
  - `modulos.compras.ampliados.{canjes,consignaciones,importaciones,licitaciones}`
  - `modulos.stock.ampliados.{despacho_comandas,despacho_ventas,entregas_futuras,items_alquilados,items_consignacion,reposiciones}`.

### Servicios y métodos públicos clave
- `app/Services/Stock/StockService.php` (269 líneas):
  - `registrarMovimiento(int|array $almacenId, ?int $productoId = null, ...)` — **único escritor autorizado** de `MovimientoStock` y `Existencia`.
  - `calcularDiasRestantesStock(int $productoId, ?int $almacenId = null)`
- `app/Services/Stock/AjusteCostoService.php` (109 líneas):
  - `registrar(array $datos, int $usuarioId, int $tenantId)` — fija costo promedio ponderado (CON IVA, D-063) y registra histórico en `ProductoCostoHistorico`.
- `app/Services/Contabilidad/ContabilizadorDocumentos.php` (1081 líneas): `simular`, `ventaEmitida`, `facturacionLoteFactura`, `ventaAnulada`, `cobroRegistrado`, `cobroAnulado`, `notaCreditoVentaConfirmada`, `aplicacionCreditoCliente`, `remisionDespachada`, `remisionAnulada`, `compraConfirmada`, `recepcionCompraRegistrada`.
- `app/Services/Numeracion/NumeradorDocumentoService.php` (43 líneas): `proximo`, `siguiente`.

### FormRequests
- `app/Http/Requests/Stock/AjusteInventarioRequest.php`: valida `accion`, `almacen_id`, `autorizado_el`, `detalles`, `detalles.*.cantidad_conteo`, `detalles.*.producto_id`, `detalles.*.serial`, `detalles.*.unidad_medida`, `fecha`, `fecha_aplicacion`, `motivo`.
- `app/Http/Requests/Stock/PerdidaStockRequest.php`: valida `almacen_id`, `cantidad`, `detalles`, `detalles.*.cantidad`, `detalles.*.producto_id`, `fecha`, `fecha_hora`, `motivo_id`, `observaciones`, `producto_id`.

### Propiedad de datos (Tablas / Modelos)
- **Escritura (`C/U/D`):**
  - *Propietario exclusivo `STK-INV`:* `Almacen (almacenes)`, `UbicacionAlmacen (ubicaciones_almacen)`, `Existencia (existencias)`, `MovimientoStock (movimientos_stock)`, `ProductoCostoHistorico (producto_costos_historico)`, `AjusteInventario (ajustes_inventario)`, `AjusteInventarioDetalle (ajuste_inventario_detalles)`, `AjusteCosto (ajustes_costo)`, `PerdidaStock (perdidas_stock)`, `PerdidaStockDetalle (perdida_stock_detalles)`, `MotivoPerdidaStock (motivos_perdidas_stock)`, `OrdenUsoInterno (ordenes_uso_interno)`.
  - *Otras escrituras listadas por coexistir en `ComprasStockAmpliadoController` (propiedad de `COM-OP`/`STK-LOG`):* `Canje (canjes)`, `ConsignacionEntrante (consignaciones_entrantes)`, `Importacion (importaciones)`, `LicitacionCompra (licitaciones_compra)`, `SolicitudReposicion (solicitudes_reposicion)`.
- **Lectura (`R`):**
  - `Alquiler (alquileres)`, `AsientoContable (asientos_contables)`, `Catalogo (catalogos)`, `CategoriaProducto (categorias_productos)`, `CentroCosto (centros_costos)`, `CentroProduccion (centros_produccion)`, `Comanda (comandas)`, `Compra (compras)`, `Contacto (contactos)`, `CuentaFondos (cuentas_fondos)`, `Empresa (empresas)`, `FormaPago (formas_pago)`, `Marca (marcas)`, `PeriodoContable (periodos_contables)`, `PrestamoEmitido (prestamos_emitidos)`, `PrestamoRecibido (prestamos_recibidos)`, `Producto (productos)`, `Subcatalogo (subcatalogos)`, `Sucursal (sucursales)`, `TenantLimite (tenant_limites)`, `Usuario (usuarios)`, `Venta (ventas)`.

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `CORE-MULTI` (empresas, sucursales, límites de tenant), `CAT-PROD` (productos, categorías, marcas, catálogos).
- **Quién lo consume (`Downstream`):** **13 callers en todo el sistema vía `StockService`** (`COM-OP`, `VEN-*`, `STK-LOG`, `STK-TUR`, `PRD-TALLER`, `PRD-SERV`, entre otros).
- **Alertas de acoplamiento y modelo ejemplar:**
  1. **Encapsulado (Modelo Ejemplar):** `MovimientoStock` tiene **1 único escritor en todo el repositorio: `StockService.php`**. Esta frontera arquitectónica es la referencia a preservar y replicar en otros dominios.
  2. **Alto radio de impacto de `StockService`:** Al tener 13 consumidores, cualquier cambio de firma o semántica en `registrarMovimiento` afecta a Compras, Ventas, Producción y Logística simultáneamente.
  3. **Controlador compartido `ComprasStockAmpliadoController`:** Aloja `usoInterno` y `razonUtilizacion` junto con pantallas de Compras y Logística.
  4. **Dependencia visual en `modulos.compras.reportes.reporte`:** `ReporteStockController` renderiza sus 8 reportes sobre la misma vista compartida con Compras.

### Reglas concretas para trabajo asistido por IA (3 Devs + IA)
- **SÍ puede tocar:** Controladores dedicados de Stock (`AjusteInventarioController`, `PerdidaStockController`, `AjusteCostoController`, `AlmacenController`, `ReporteStockController`), sus `FormRequest` y `Reportes/Stock/*`, ejecutando siempre la batería completa de tests de Stock/Fase 4.
- **SÍ puede extender:** Nuevas columnas o reportes en `Reportes/Stock/*` siempre de solo lectura y respetando los contratos de `ReportesStockContratoTest`.
- **NO puede romper el principio de escritor único:** Jamás escribir directamente en `MovimientoStock` o `Existencia` desde un controlador u otro servicio fuera de `StockService::registrarMovimiento`.
- **NO puede alterar la firma pública ni el cálculo CPP de `StockService` ni `AjusteCostoService` (D-063, costo CON IVA)** sin validar contra todos los callers y correr `KardexMovimientosCppTest`, `ValidacionStockNegativoTest` y `AjustesCostoTest`.
- **NO puede mezclar lógica de Compras o Logística** dentro de `usoInterno` / `razonUtilizacion` al editar `ComprasStockAmpliadoController`.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
1. **Escritor único de kardex:** Toda variación de existencia debe generar su registro inmutable en `movimientos_stock` exclusivamente a través de `StockService`.
2. **Integridad de costo promedio ponderado (CPP):** El costo promedio se mantiene CON IVA (decisión D-063) y cada recalculación o ajuste manual deja traza en `producto_costos_historico`.
3. **Control estricto de stock negativo:** Cuando la configuración impide saldo negativo, `StockService` rechaza salidas sin disponibilidad suficiente.
4. **Límites de almacenes por tenant:** `AlmacenController` respeta `TenantLimite` al crear nuevos depósitos.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Fase4/KardexMovimientosCppTest.php
php artisan test tests/Feature/Fase4/ValidacionStockNegativoTest.php
php artisan test tests/Feature/Fase4/AjustesYPerdidasTest.php
php artisan test tests/Feature/Brechas/AjustesCostoTest.php
php artisan test tests/Feature/Stock/AjusteInventarioFichaTest.php
php artisan test tests/Feature/Stock/AlmacenYAjusteCostoFichaTest.php
php artisan test tests/Feature/Stock/PerdidaStockFichaTest.php
php artisan test tests/Feature/Stock/ReportesStockContratoTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- El menú `Stock` muestra 9 reportes y 4 operaciones al mismo nivel, haciendo que una PyME pequeña se pierda entre reportes avanzados (`Pivot de Stock`, `Items No Ajustados`, `Razón de Utilización`) y tareas cotidianas (`Inventario`, `Próximos al Stock Mínimo`).
- La pantalla `/stock/inventario` expone 8 métodos de valorización que resultan técnicos y confusos para un usuario de depósito si aparecen desplegados por defecto.
- `Ajustes de Costos` (`/stock/ajustes-costos`) figura junto a operaciones cotidianas de depósito pese a ser una acción contable de alto riesgo.

### Plan concreto de ubicación, divulgación progresiva y Tienda Negocio360+
- **Nivel `N1` (menú principal `Stock`):**
  - `Inventario` (`/stock/inventario`), ocultando valorizaciones avanzadas tras un toggle «Ver valorizaciones contables».
  - `Movimientos de Stock` (`/stock/movimientos`).
  - `Próximos al Stock Mínimo` (`/stock/proximos-minimo`), enlazado también como alerta accionable desde Inicio.
  - `Ajustes de Inventario` (`/stock/ajustes`).
- **Nivel `N2` (Centro de Reportes Stock + Operaciones secundarias):**
  - Agrupar `Pivot de Stock`, `Resumen Movimientos`, `Items Ajustados`, `Items No Ajustados` y `Productos sin Movimiento` dentro de un único hub de Reportes de Stock.
  - Conservar `Registro de Pérdidas` (`/stock/perdidas`) en operaciones secundarias.
  - Activar vía **`Tienda Negocio360+`**: `ordenes_uso_interno` (`/stock/uso-interno`) y `razon_utilizacion_stock` (`/stock/razon-utilizacion`, en Reportes Avanzados).
- **Nivel `N3` (Configuración / Avanzado):**
  - `Almacenes` (`/almacenes`) dentro de Configuración de Stock.
  - `Ajustes de Costos` (`/stock/ajustes-costos`) en sección Avanzado, visible únicamente con permiso `productos.ver_costos`.
