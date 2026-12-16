# STK-LOG — Transferencias, Reposición, Despacho y Consignaciones

| Campo | Valor |
| :--- | :--- |
| **ID** | `STK-LOG` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Bloque Dev 2` |
| **Rol principal** | Depósito / Logística |
| **Nivel UX** | `N1` (transferencias y recepciones) / `N2` (logística avanzada y verticales) |
| **Rutas totales** | 8 |
| **Capacidades Tienda** | `alquileres`, `consignaciones`, `despacho_ventas`, `entregas_futuras`, `reposiciones_stock` |
| **Estado** | Verificado en código — Upstream/Downstream (respeta `StockService`) |

---

## 1. Propósito de Negocio y Valor para PyMEs

`STK-LOG` gestiona el movimiento logístico de la mercadería más allá del conteo interno del depósito: traslados entre almacenes con control de mercadería en tránsito y diferencias, consolidación de recepciones pendientes (compras y transferencias), solicitudes de reposición entre sucursales, consola de despacho de ventas, entregas futuras y seguimiento de ítems en consignación o alquiler.

- **Qué resuelve:**
  - Evita pérdidas durante traslados entre casa matriz y sucursales controlando envío, tránsito, recepción y diferencias (`/stock/transferencias`).
  - Centraliza en una sola bandeja todo lo que el depósito espera recibir (`/stock/recepciones-pendientes`), tanto de proveedores (`COM-OP`) como de otros depósitos.
  - Ordena la expedición de pedidos vendidos (`/stock/despacho-ventas`, `/stock/entregas-futuras`) y la reposición interna (`/stock/reposiciones`).
- **Para qué PyME / rubro aplica:**
  - **Multi-sucursal / Multi-depósito (`N1`):** Cualquier PyME con 2 o más depósitos o sucursales usa transferencias y recepciones pendientes a diario.
  - **PyME de 1 solo depósito:** Solo necesita `Recepciones Pendientes` (si compra con entrega diferida) y, opcionalmente, `Despacho de Ventas`.
  - **Verticales (`N2`):** Distribuidoras/mayoristas (`reposiciones_stock`, `despacho_ventas`, `entregas_futuras`), comercios en consignación (`consignaciones`) y empresas de renta de equipos/bienes (`alquileres`).
- **Cuándo mostrarlo / ocultarlo:**
  - **Mostrar en `N1`:** `Recepciones Pendientes` (enlazado desde Inicio) y `Transferencias de Stock`.
  - **Mostrar en `N2` según capacidad de Tienda:** `Consola Despacho Ventas`, `Entregas Pendientes Futuras`, `Solicitudes Reposición`, `Items en Consignación` e `Items Alquilados`.
  - **Agrupar en Reportes Stock (`N2`):** `Items Transferidos`.

---

## 2. Flujo Operativo Principal

1. **Solicitud de reposición (opcional):** Una sucursal o depósito solicita reposición de mercadería (`/stock/reposiciones`, `SolicitudReposicion`).
2. **Envío de transferencia:** Desde `/stock/transferencias` (`TransferenciaStockController`), el depósito origen emite una transferencia validada por `TransferenciaStockRequest`, generando el correlativo con `NumeradorDocumentoService` y registrando la salida mediante `StockService::registrarMovimiento`.
3. **Seguimiento en bandeja de recepciones:** El depósito destino visualiza tanto las transferencias en tránsito como las compras pendientes de recibir en `/stock/recepciones-pendientes` (`RecepcionPendienteController`).
4. **Recepción y conciliación de diferencias:** Al confirmar la llegada en destino, `StockService` acredita la existencia recibida y conserva trazabilidad exacta de eventuales diferencias en tránsito.
5. **Despacho al cliente y seguimiento especial:** Para salidas comprometidas con ventas (`VEN-PREPED` / `VEN-FACT`), el equipo opera `/stock/despacho-ventas` y `/stock/entregas-futuras`, además de monitorear mercadería de terceros o arrendada en `/stock/items-consignacion` y `/stock/items-alquilados`.

```mermaid
flowchart LR
    A["Solicitud de Reposicion o Compra Confirmada"] --> B["Transferencia entre Almacenes /stock/transferencias"]
    B --> C["StockService: Salida Origen y Stock en Transito"]
    C --> D["Recepciones Pendientes /stock/recepciones-pendientes"]
    D --> E["Confirmacion en Destino y Control de Diferencias"]
    E --> F["StockService: Alta en Almacen Destino"]
    F --> G["Despacho de Ventas y Entregas Futuras"]
    G --> H["Reportes: Items Transferidos, Consignacion y Alquilados"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/stock/recepciones-pendientes` | Recepciones Pendientes | `Stock\RecepcionPendienteController@index` (`routes/web.php:556`) | `stock.entregas_pendientes` | — | `N1` | Conservar (enlazado desde Inicio) |
| `/stock/entregas-futuras` | Entregas Pendientes Futuras | `Stock\ComprasStockAmpliadoController@entregasFuturas` (`routes/web.php:1370`) | `stock.entregas_pendientes` | `entregas_futuras` | `N2` | Agrupar en Logística/Despacho |
| `/stock/items-transferidos` | Items Transferidos | `Stock\ReporteStockController@__invoke` (`routes/web.php:562`) | `stock.transferir` | — | `N2` | Agrupar en Reportes Stock |
| `/stock/items-consignacion` | Items en Consignación | `Stock\ComprasStockAmpliadoController@itemsConsignacion` (`routes/web.php:1371`) | `stock.consignados` | `consignaciones` | `N2` | Ocultar salvo consignaciones activas |
| `/stock/items-alquilados` | Items Alquilados | `Stock\ComprasStockAmpliadoController@itemsAlquilados` (`routes/web.php:1372`) | `alquileres.listar_items` | `alquileres` | `N2` | Ocultar salvo alquileres activos |
| `/stock/transferencias` | Transferencias de Stock | `Stock\TransferenciaStockController@index` (`routes/web.php:563`) | `stock.transferir` | — | `N1` | Conservar en Stock |
| `/stock/reposiciones` | Solicitudes Reposición | `Stock\ComprasStockAmpliadoController@reposiciones` (`routes/web.php:1375`) | `stock.reposiciones` | `reposiciones_stock` | `N2` | Conservar en Stock |
| `/stock/despacho-ventas` | Consola Despacho Ventas | `Stock\ComprasStockAmpliadoController@despachoVentas` (`routes/web.php:1385`) | `stock.consolas_despacho` | `despacho_ventas` | `N2` | Conservar en Logística/Despacho |

*Verificación de código: `Verificado` y estado `Mantener URL exacta` en las 8 rutas.*

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Stock/TransferenciaStockController.php` (383 líneas) — método `index` (y flujo completo create/show/confirmación).
- `app/Http/Controllers/Stock/RecepcionPendienteController.php` (42 líneas) — método `index`.
- `app/Http/Controllers/Stock/ReporteStockController.php` (136 líneas) — método `__invoke` (sirve `/stock/items-transferidos`).
- `app/Http/Controllers/Stock/ComprasStockAmpliadoController.php` (393 líneas) — compartido con `COM-OP` y `STK-INV`; métodos usados en `STK-LOG`: `entregasFuturas`, `itemsConsignacion`, `itemsAlquilados`, `reposiciones`, `despachoVentas`.

### Vistas Blade
- **Propias de `STK-LOG`:**
  - `modulos.stock.transferencias.{index,create,show}`
  - `modulos.stock.recepciones_pendientes`
  - `modulos.stock.ampliados.despacho_ventas`
  - `modulos.stock.ampliados.entregas_futuras`
  - `modulos.stock.ampliados.items_alquilados`
  - `modulos.stock.ampliados.items_consignacion`
  - `modulos.stock.ampliados.reposiciones`
  - `modulos.compras.reportes.reporte` (vista compartida usada por `ReporteStockController`)
- **Otras vistas alojadas en `ComprasStockAmpliadoController`:**
  - `modulos.compras.ampliados.{canjes,consignaciones,importaciones,licitaciones}`
  - `modulos.stock.ampliados.{despacho_comandas,razon_utilizacion,uso_interno}`.

### Servicios y métodos públicos clave
- `app/Services/Stock/StockService.php` (269 líneas):
  - `registrarMovimiento(int|array $almacenId, ?int $productoId = null, ...)`
  - `calcularDiasRestantesStock(int $productoId, ?int $almacenId = null)`
- `app/Services/Numeracion/NumeradorDocumentoService.php` (43 líneas):
  - `proximo(int $tenantId, string $tipo)`
  - `siguiente(int $tenantId, string $tipo, string $prefijo, int $ancho = 6)`

### FormRequests
- `app/Http/Requests/Stock/TransferenciaStockRequest.php`: valida `accion`, `almacen_destino_id`, `almacen_origen_id`, `detalles`, `detalles.*.cantidad`, `detalles.*.producto_id`, `detalles.*.serial`, `detalles.*.unidad_medida`, `fecha`, `fecha_envio`, `numero_documento`, `observaciones`.

### Propiedad de datos (Tablas / Modelos)
- **Escritura (`C/U/D`):**
  - *Propias de `STK-LOG`:* `TransferenciaStock (transferencias_stock)`, `TransferenciaStockDetalle (transferencia_stock_detalles)`, `SolicitudReposicion (solicitudes_reposicion)`.
  - *Delegadas vía `StockService`:* `Existencia (existencias)`, `MovimientoStock (movimientos_stock)`, `ProductoCostoHistorico (producto_costos_historico)`.
  - *Otras escrituras listadas por compartir `ComprasStockAmpliadoController` (propiedad de `COM-OP`/`STK-INV`):* `Canje (canjes)`, `ConsignacionEntrante (consignaciones_entrantes)`, `Importacion (importaciones)`, `LicitacionCompra (licitaciones_compra)`, `OrdenUsoInterno (ordenes_uso_interno)`.
- **Lectura (`R`):**
  - `Almacen (almacenes)`, `Alquiler (alquileres)`, `Catalogo (catalogos)`, `CategoriaProducto (categorias_productos)`, `CentroCosto (centros_costos)`, `CentroProduccion (centros_produccion)`, `Comanda (comandas)`, `Compra (compras)`, `Contacto (contactos)`, `Empresa (empresas)`, `Marca (marcas)`, `Producto (productos)`, `Subcatalogo (subcatalogos)`, `Sucursal (sucursales)`, `Usuario (usuarios)`, `Venta (ventas)`.

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `STK-INV` (`StockService`), `VEN-PREPED` (ventas pendientes de despacho y entregas futuras), `COM-OP` (compras pendientes de recepción y consignaciones entrantes).
- **Quién lo consume (`Downstream`):** `PLAT-INICIO` (alertas/accesos directos de recepciones pendientes).
- **Alertas de acoplamiento y hotspots:**
  1. **Buen contrato con `StockService`:** `STK-LOG` respeta la encapsulación del inventario y nunca muta `MovimientoStock` directamente.
  2. **Hotspot organizativo `ComprasStockAmpliadoController` (393 líneas):** 5 de las 8 rutas de `STK-LOG` viven en este controlador monolítico junto a `COM-OP` y `STK-INV`. Es el principal foco de colisiones de código dentro del `Bloque Dev 2`.
  3. **Acoplamiento de lectura sobre `Venta`, `Compra` y `Alquiler`:** `despachoVentas`, `entregasFuturas`, `recepcionesPendientes` e `itemsAlquilados` leen estados documentales de otros submódulos; cualquier cambio de estados en Ventas o Compras requiere verificar estas pantallas.

### Reglas concretas para trabajo asistido por IA (3 Devs + IA)
- **SÍ puede tocar:** `TransferenciaStockController`, `TransferenciaStockRequest`, `RecepcionPendienteController` y los 5 métodos logísticos de `ComprasStockAmpliadoController`, cubiertos por `TransferenciasDiferenciasTest` y `TransferenciaFichaTest`.
- **SÍ puede desacoplar:** Extraer los 5 métodos de `STK-LOG` fuera de `ComprasStockAmpliadoController` hacia controladores específicos de logística sin alterar rutas ni permisos `can:`.
- **NO puede mutar existencias directamente:** Toda salida de origen, ingreso en destino o ajuste por diferencia de transferencia debe ejecutarse mediante `StockService::registrarMovimiento`.
- **NO puede modificar estados de `Venta`, `Compra` o `Alquiler` sin respetar sus servicios dueños:** Las vistas logísticas de consignación y alquiler son consultas/consolas operativas sobre datos de esos dominios.
- **NO puede debilitar el cálculo de stock en tránsito ni `calcularDiasRestantesStock`:** Validar siempre con `TransferenciasDiferenciasTest` y `DiasRestantesConsumoTest`.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
1. **Conservación de stock en tránsito:** La suma de mercadería enviada desde el almacén origen debe igualar exactamente lo recibido en el almacén destino más las diferencias formalmente registradas; nunca puede desaparecer ni duplicarse stock.
2. **Almacén origen distinto de destino y validación de seriales/unidades:** Aplicado en `TransferenciaStockRequest` y `TransferenciaStockController`.
3. **Correlativo atómico de transferencias:** Generado mediante `NumeradorDocumentoService` dentro de transacción.
4. **Coherencia de días restantes de consumo:** `StockService::calcularDiasRestantesStock` sustenta la reposición preventiva y debe mantenerse exacto.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Fase4/TransferenciasDiferenciasTest.php
php artisan test tests/Feature/Fase4/DiasRestantesConsumoTest.php
php artisan test tests/Feature/Stock/TransferenciaFichaTest.php
php artisan test tests/Feature/Stock/ComprasStockDesbloqueadoTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- Las rutas logísticas están fragmentadas entre los subgrupos `Reportes` y `Operaciones` del menú `Stock`, mezclando tareas de expedición diaria (`Consola Despacho Ventas`, `Recepciones Pendientes`) con reportes verticales (`Items Alquilados`, `Items en Consignación`).
- PyMEs sin consignaciones ni alquileres ven pantallas vacías o irrelevantes si no se gobiernan estrictamente por capacidades de `Tienda Negocio360+`.

### Plan concreto de ubicación, divulgación progresiva y Tienda Negocio360+
- **Nivel `N1` (menú principal `Stock`):**
  - `Recepciones Pendientes` (`/stock/recepciones-pendientes`), con acceso directo desde las tarjetas de alertas en Inicio.
  - `Transferencias de Stock` (`/stock/transferencias`), visible especialmente cuando el tenant tiene más de un almacén.
- **Nivel `N2` (subsección `Logística y Despacho` + `Reportes Stock`):**
  - En `Reportes Stock`: mover `Items Transferidos` (`/stock/items-transferidos`).
  - En `Logística y Despacho`, controlados por **`Tienda Negocio360+`**:
    - `despacho_ventas` → `/stock/despacho-ventas`.
    - `entregas_futuras` → `/stock/entregas-futuras`.
    - `reposiciones_stock` → `/stock/reposiciones`.
  - Verticales ocultos salvo activación en **`Tienda Negocio360+`**:
    - `consignaciones` → `/stock/items-consignacion`.
    - `alquileres` → `/stock/items-alquilados`.
- **Nivel `N3`:** No aplica para las rutas de `STK-LOG`.
