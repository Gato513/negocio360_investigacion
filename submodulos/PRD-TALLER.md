# PRD-TALLER — Manufactura, Órdenes de Producción y Taller

| Campo | Valor |
| :--- | :--- |
| **ID** | `PRD-TALLER` |
| **Tipo** | Vertical / Add-on |
| **Cluster / Owner** | `Bloque Dev 2` |
| **Rol principal** | Jefe de Taller |
| **Nivel UX** | `N2` (operación de taller solo rubro) / `N3` (configuración manufactura) |
| **Rutas totales** | 8 |
| **Capacidades Tienda** | — *(candidato a capacidad)* |
| **Estado** | Verificado en código — Escritura Cruzada Menor + 1 Ruta Duplicada |

---

## 1. Propósito de Negocio y Valor para PyMEs

`PRD-TALLER` gestiona la manufactura liviana, ensamblaje y operación de taller de una PyME: permite parametrizar centros de producción, líneas con etapas y tipos de órdenes, emitir órdenes de producción basadas en recetas/composiciones, monitorear el avance en consolas de taller y pedidos, consumir insumos del inventario y dar de alta el producto terminado.

- **Qué resuelve:**
  - Controla qué insumos se consumen, cuánto se desperdicia (pérdidas de producción) y cuántas unidades terminadas ingresan al almacén destino.
  - Organiza el trabajo diario del taller mediante `Consola de Taller` (`/produccion/consola`) y `Consola Pedidos Producción` (`/produccion/consola-pedidos`).
  - Vincula pedidos/ventas con órdenes de manufactura y permite revertir órdenes terminadas con trazabilidad.
- **Para qué PyME / rubro aplica:**
  - **Aplica a:** Panaderías/pastelerías con producción por lote, carpinterías, metalúrgicas, talleres de confección, ensambladoras, imprentas, laboratorios y fábricas PyME.
  - **No aplica a:** Comercios puros de reventa (retail sin transformación) ni empresas de servicios administrativos/profesionales.
- **Cuándo mostrarlo / ocultarlo:**
  - **Ocultar completamente** en PyMEs no manufactureras (candidato prioritario a capacidad vertical `Manufactura / Taller` en `Tienda Negocio360+`).
  - **Mostrar en `N2` cuando el rubro esté activo:** `Consola de Taller`, `Consola Pedidos Producción`, `Registrar Orden Producción` y `Listar Órdenes Producción`.
  - **Agrupar en `N3` (`Configuración de Manufactura`):** `Centros de Producción` (fusionando el duplicado con Configuración), `Tipos de Órdenes` y `Líneas de Producción`.

---

## 2. Flujo Operativo Principal

1. **Parametrización de planta (`N3`):** Se configuran `Centros de Producción` (`/produccion/centros`), `Líneas de Producción` con sus etapas (`LineaProduccion`, `LineaProduccionEtapa` en `/produccion/lineas`) y `Tipos de Órdenes` (`/produccion/tipos-ordenes`), apoyándose en las recetas de productos (`RecetaProduccion`).
2. **Creación de Orden de Producción (`N2`):** Desde `/produccion/ordenes/crear`, validado por `OrdenProduccionRequest`, `ProduccionService::crearOrden` registra `OrdenProduccion`, sus insumos (`OrdenProduccionInsumo`), productos esperados (`OrdenProduccionProducto`) y estado inicial (`OrdenProduccionEstado`).
3. **Ejecución en Consola de Taller / Pedidos (`N2`):** El jefe de taller monitorea prioridades y tiempos (`TiempoProcesamiento`) en `/produccion/consola` y `/produccion/consola-pedidos`, avanzando estados vía `ProduccionService::iniciarOrden`.
4. **Finalización e impacto en stock:** `ProduccionService::terminarOrden` registra pérdidas (`OrdenProduccionPerdida`), descuenta insumos del almacén origen y da de alta el producto terminado en el almacén destino invocando `StockService`.
5. **Reversión o cancelación controlada:** Si hubo error de cierre, `ProduccionService::revertirOrdenTerminada` o `cancelarOrden` deshacen el estado y los movimientos de manera consistente.

```mermaid
flowchart LR
    A["Configuracion N3: Centros, Lineas y Tipos de Orden"] --> B["Registrar Orden de Produccion /produccion/ordenes/crear"]
    B --> C["ProduccionService::crearOrden"]
    C --> D["Consola de Taller y Consola de Pedidos"]
    D --> E["ProduccionService::iniciarOrden"]
    E --> F["ProduccionService::terminarOrden"]
    F --> G["StockService: Consumo Insumos y Perdidas"]
    F --> H["StockService: Alta Producto Terminado"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/centros-produccion` | Centros de Producción | `Produccion\CentroProduccionController@index` (`routes/web.php:726`) | `centros_produccion.ver` | — *(candidato)* | `N3` | Fusionar duplicado con Producción (`/produccion/centros`) |
| `/produccion/ordenes/crear` | Registrar Orden Producción | `Produccion\OrdenProduccionController@create` (`routes/web.php:767`) | `ordenes_produccion.crear` | — *(candidato)* | `N2` | Activar solo en vertical Manufactura/Taller |
| `/produccion/ordenes` | Listar Órdenes Producción | `Produccion\OrdenProduccionController@index` (`routes/web.php:758`) | `produccion.actualizar_estado` | — *(candidato)* | `N2` | Activar solo en vertical Manufactura/Taller |
| `/produccion/consola` | Consola de Taller | `Produccion\ConsolaProduccionController@index` (`routes/web.php:778`) | `produccion.recetas_consola` | — *(candidato)* | `N2` | Activar solo en vertical Manufactura/Taller |
| `/produccion/consola-pedidos` | Consola Pedidos Producción | `Produccion\ConsolaPedidosController@index` (`routes/web.php:774`) | `produccion.actualizar_estado` | — *(candidato)* | `N2` | Activar solo en vertical Manufactura/Taller |
| `/produccion/centros` | Centros de Producción | `Produccion\CentroProduccionController@index` (`routes/web.php:725`) | `centros_produccion.ver` | — *(candidato)* | `N3` | Fusionar duplicado con Configuración (`/centros-produccion`) |
| `/produccion/tipos-ordenes` | Tipos de Órdenes | `Produccion\TipoOrdenProduccionController@index` (`routes/web.php:750`) | `centros_produccion.tipos_ordenes` | — *(candidato)* | `N3` | Ocultar en Config Manufactura |
| `/produccion/lineas` | Líneas de Producción | `Produccion\LineaProduccionController@index` (`routes/web.php:742`) | `centros_produccion.lineas` | — *(candidato)* | `N3` | Ocultar en Config Manufactura |

*Verificación de código: `Verificado` en las 8 rutas. Estado: `Mantener URL exacta` en 6 rutas y `Mantener URL o alias` en el par duplicado `/centros-produccion` ↔ `/produccion/centros`.*

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Produccion/OrdenProduccionController.php` (300 líneas) — métodos usados: `create`, `index`.
- `app/Http/Controllers/Produccion/CentroProduccionController.php` (154 líneas) — método usado: `index` (compartido por `/produccion/centros` y `/centros-produccion`).
- `app/Http/Controllers/Produccion/LineaProduccionController.php` (135 líneas) — método usado: `index`.
- `app/Http/Controllers/Produccion/ConsolaProduccionController.php` (99 líneas) — método usado: `index`.
- `app/Http/Controllers/Produccion/ConsolaPedidosController.php` (91 líneas) — método usado: `index`.
- `app/Http/Controllers/Produccion/TipoOrdenProduccionController.php` (63 líneas) — método usado: `index`.

### Vistas Blade
- `modulos.produccion.ordenes.{create,index,show}`
- `modulos.produccion.consola.index`
- `modulos.produccion.consola.pedidos`
- `modulos.produccion.centros.{create,edit,index}`
- `modulos.produccion.lineas.index`
- `modulos.produccion.tipos_ordenes.index`
- `modulos.compras.reportes.reporte` (vista compartida usada por `OrdenProduccionController` para reportes)

### Servicios y métodos públicos clave
- `app/Services/Produccion/ProduccionService.php` (535 líneas):
  - `crearOrden(array $datos)`
  - `iniciarOrden(int|OrdenProduccion $orden)`
  - `terminarOrden(int|OrdenProduccion $orden, string|int|float|null $cantidadP)`
  - `revertirOrdenTerminada(int|OrdenProduccion $orden, string $motivo, ?int $usuarioId)`
  - `cancelarOrden(int|OrdenProduccion $orden)`
  - `aplicarFiltroIds(Builder $query, ?string $filtro)`

### FormRequests
- `app/Http/Requests/Produccion/OrdenProduccionRequest.php`: valida `almacen_destino_id`, `almacen_origen_id`, `cantidad_planificada`, `centro_produccion_id`, `composicion`, `contacto_id`, `empresa_id`, `estado`, `etapa_linea_id`, `fecha_entrega`, `fecha_inicio`, `insumos`, `insumos.*.almacen_id`, `insumos.*.cantidad`, `insumos.*.perdida`, `insumos.*.producto_id`, `insumos.*.saldo`, `linea_produccion_id`, `notas`, `numero_orden`.

### Propiedad de datos (Tablas / Modelos)
- **Escritura (`C/U/D`):**
  - `CentroProduccion (centros_produccion)`
  - `LineaProduccion (lineas_produccion)`
  - `LineaProduccionEtapa (linea_produccion_etapas)`
  - `OrdenProduccion (ordenes_produccion)`
  - `OrdenProduccionEstado (orden_produccion_estados)`
  - `OrdenProduccionInsumo (orden_produccion_insumos)`
  - `OrdenProduccionPerdida (orden_produccion_perdidas)`
  - `OrdenProduccionProducto (orden_produccion_productos)`
  - `TipoOrdenProduccion (tipos_ordenes_produccion)`
- **Lectura (`R`):**
  - `Almacen (almacenes)`, `CategoriaProducto (categorias_productos)`, `Contacto (contactos)`, `Empresa (empresas)`, `MovimientoStock (movimientos_stock)`, `Producto (productos)`, `RecetaProduccion (recetas_produccion)`, `Sucursal (sucursales)`, `TiempoProcesamiento (tiempos_procesamiento)`, `Usuario (usuarios)`, `Venta (ventas)`.

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `CAT-PROD` (productos y recetas `RecetaProduccion`), `StockService` (consumo de insumos y alta de producto terminado), `CORE-MULTI` (empresas, sucursales, almacenes).
- **Quién lo consume (`Downstream`):** `PLAT-INICIO` (indicadores/accesos de taller) y `STK-INV` (existencias resultantes de producción).
- **Alertas de acoplamiento y hotspots:**
  1. **Escritura Cruzada Menor sobre `CentroProduccion`:** `VentasService` escribe en `CentroProduccion`. Cualquier cambio de esquema, campos obligatorios o borrado en `centros_produccion` debe verificarse contra Ventas.
  2. **Ruta duplicada en menú:** `/centros-produccion` (`Configuración > Usuarios y Empresas`) y `/produccion/centros` (`Producción > Producción`) ya apuntan al mismo controlador `CentroProduccionController@index` (`routes/web.php:725-726`). Es un duplicado puramente de navegación fácil de consolidar sin riesgo funcional.
  3. **Frontera limpia con `StockService`:** `ProduccionService` no aparece escribiendo directamente en `MovimientoStock`, manteniendo intacta la encapsulación de inventario.
  4. **Vista compartida `modulos.compras.reportes.reporte`:** Usada también por `OrdenProduccionController`.

### Reglas concretas para trabajo asistido por IA (3 Devs + IA)
- **SÍ puede tocar:** Los 6 controladores de `Controllers/Produccion/`, `ProduccionService`, `OrdenProduccionRequest` y vistas `modulos.produccion.*`, validando con los 8 tests de Producción/Fase 7.
- **SÍ puede unificar en UI:** Ocultar el enlace duplicado `/centros-produccion` del menú `Configuración` y dejar una sola entrada en `Configuración de Manufactura`, manteniendo ambas rutas registradas como alias.
- **NO puede tocar sin coordinar con Ventas:** Columnas requeridas o semántica de `CentroProduccion` (por la escritura cruzada desde `VentasService`).
- **NO puede escribir directamente en `MovimientoStock` ni `Existencia`:** Todo consumo de insumos, pérdida o alta de producto terminado debe pasar por `StockService`.
- **NO puede romper la reversión de órdenes terminadas (`revertirOrdenTerminada`)** ni la relación entre insumos consumidos y producto terminado.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
1. **Conservación de insumos ↔ producto terminado:** Al terminar una orden, se descuentan exactamente los insumos y pérdidas declaradas del almacén origen y se acredita la cantidad producida en el almacén destino vía `StockService`.
2. **Reversión simétrica:** `revertirOrdenTerminada` debe revertir tanto el estado documental como los movimientos de stock asociados, dejando traza del motivo y usuario.
3. **Máquina de estados válida:** Las transiciones crear → iniciar → terminar / cancelar / revertir quedan registradas en `orden_produccion_estados` y no permiten doble consumo de insumos.
4. **Coherencia de recetas y etapas:** Las órdenes respetan la composición (`RecetaProduccion`) y las etapas definidas en `LineaProduccionEtapa`.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Fase7/ConsumoInsumosStockTest.php
php artisan test tests/Feature/Fase7/OrdenProduccionFlujoTest.php
php artisan test tests/Feature/Fase7/ConsolaProduccionTest.php
php artisan test tests/Feature/Brechas/ConsolaPedidosProduccionTest.php
php artisan test tests/Feature/Produccion/ComposicionProductoFichaTest.php
php artisan test tests/Feature/Produccion/LineasYCentrosFichaTest.php
php artisan test tests/Feature/Produccion/OrdenProduccionFichaTest.php
php artisan test tests/Feature/Produccion/ProduccionDesbloqueadaTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- El menú superior `Producción` hoy mezcla 3 rubros distintos: Manufactura (`PRD-TALLER`), Servicios Técnicos (`PRD-SERV`) y Proyectos/Formularios (`PRD-PROY`), haciendo que una PyME comercial o de servicios vea pantallas de fábrica que nunca usará.
- `Centros de Producción` aparece duplicado en `Configuración` (`/centros-produccion`) y en `Producción` (`/produccion/centros`).
- Las 3 pantallas de configuración de planta (`Centros`, `Tipos de Órdenes`, `Líneas`) conviven al mismo nivel que la operación diaria de las consolas de taller.

### Plan concreto de ubicación, divulgación progresiva y Tienda Negocio360+
- **Nivel `N1`:** Ninguna entrada por defecto (módulo vertical).
- **Nivel `N2` (módulo `Manufactura / Taller` cuando esté activo):**
  - Entrada principal: `Consola de Taller` (`/produccion/consola`).
  - Operación diaria: `Registrar Orden Producción` (`/produccion/ordenes/crear`), `Listar Órdenes Producción` (`/produccion/ordenes`) y `Consola Pedidos Producción` (`/produccion/consola-pedidos`).
- **Nivel `N3` (subsección `Configuración de Manufactura`):**
  - Consolidar `Centros de Producción` en `/produccion/centros` (manteniendo `/centros-produccion` como alias de compatibilidad), junto con `Tipos de Órdenes` (`/produccion/tipos-ordenes`) y `Líneas de Producción` (`/produccion/lineas`).
- **Tienda Negocio360+:** Crear la capacidad dedicada `manufactura_taller` (candidato marcado en perfil) para activar todo `PRD-TALLER` en un clic para PyMEs industriales, talleres y gastronomía con producción, manteniéndolo 100% oculto para comercios de reventa.
