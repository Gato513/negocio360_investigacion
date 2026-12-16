# VEN-PREPED — Presupuestos, Pedidos, Remisiones y Reparto

| Campo | Valor |
| :--- | :--- |
| **ID** | `VEN-PREPED` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Bloque Dev 1` |
| **Rol principal** | Vendedor / Logística |
| **Nivel UX** | `N1` (presupuestos) / `N2` (pedidos, remisiones, distribución y repartidores) / `N3` (logos, zonas de envío y tiempos de procesamiento) |
| **Rutas totales** | 11 (ruta principal: `/pedidos`) |
| **Capacidades Tienda** | `jornadas_repartidores`, `zonas_envio` |
| **Estado** | Verificado en código — Controlador Ampliado (`VentasAmpliadasController` y `ConfiguracionAmpliadaController`) |

---

## 1. Propósito de Negocio y Valor para PyMEs

`VEN-PREPED` gobierna todo el ciclo comercial previo y logístico a la facturación definitiva: cotizaciones a clientes (`Presupuesto`), pedidos de preventa (`PedidoPreventa`), despacho físico mediante notas de remisión (`NotaRemision`), órdenes de distribución (`OrdenDistribucion`) y gestión de entregas/reparto (`JornadaRepartidor`, `ZonaEnvio`, `TiempoProcesamiento`).

- **Para qué PyME / rubro aplica:** Distribuidoras, mayoristas, ferreterías, empresas de servicios que cotizan antes de vender, comercios con reparto propio o delivery y negocios que despachan mercadería con remisión antes de facturar.
- **Cuándo mostrarlo:** Los presupuestos (`/presupuestos/crear`, `/presupuestos`) aplican como `N1` a la mayoría de las PyMEs comerciales y de servicios. Pedidos y remisiones (`/pedidos`, `/notas-remision`) se muestran en `N2` para empresas con despacho diferido.
- **Cuándo ocultarlo o degradarlo:** Las rutas de distribución y reparto (`/ordenes-distribucion`, `/jornadas-repartidores`, `/zonas-envio`, `/tiempos-procesamiento`) deben ocultarse a comercios de mostrador puro y activarse únicamente en perfiles de **Distribución / Delivery**.

---

## 2. Flujo Operativo Principal

1. **Cotización comercial (`N1`):** El vendedor emite un presupuesto en `/presupuestos/crear` (personalizable con logos desde `/presupuestos/logos`). Si el cliente aprueba una venta directa, `VentasService::convertirPresupuestoEnVenta()` lo transforma en factura sin duplicar descuentos.
2. **Pedido de preventa (`N2`):** En ventas con despacho posterior, se registra el pedido en `/pedidos/crear` mediante `PedidoVentaService::crear()`. Según regla de dominio (D-070), el pedido **no reserva ni descuenta stock**.
3. **Despacho con Nota de Remisión (`N2`):** Al despachar físicamente, `PedidoVentaService::despachar()` emite la `NotaRemision` (`/notas-remision/crear`) y recién en este punto egresa el stock del almacén. Si se anula la remisión (`anularRemision()`), el stock se restituye.
4. **Distribución y reparto (`N2`–`N3`):** Para operaciones con logística propia, se coordinan entregas con `/ordenes-distribucion`, `/jornadas-repartidores`, `/zonas-envio` y SLA de `/tiempos-procesamiento`.
5. **Facturación de la remisión (`N2`):** `PedidoVentaService::facturarRemision()` genera la factura en `VEN-FACT` sin volver a descontar existencias; la deuda del cliente nace recién al facturar a crédito. Si esa factura se anula, `liberarRemisionDeVentaAnulada()` devuelve la remisión a estado facturable.

```mermaid
flowchart LR
    A["Crear Presupuesto (/presupuestos/crear)"] --> B{"Venta directa o despacho?"}
    B -- "Directa" --> C["Convertir a Venta (VentasService::convertirPresupuestoEnVenta)"]
    B -- "Con despacho" --> D["Registrar Pedido Pre-Venta (/pedidos/crear, sin descontar stock)"]
    D --> E["Despachar Nota de Remision (/notas-remision/crear, egresa stock)"]
    E --> F["Reparto y Distribucion (/ordenes-distribucion, /jornadas-repartidores)"]
    E --> G["Facturar Remision (PedidoVentaService::facturarRemision, sin doble stock)"]
    G --> H["Factura y Cartera en VEN-FACT"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/zonas-envio` | Zonas de Envío | `Configuracion\ConfiguracionAmpliadaController@zonasEnvio` (`routes/web.php:1226`) | `delivery.zonas` | `zonas_envio` | `N3` | Agrupar en Logística/Pedidos |
| `/tiempos-procesamiento` | Tiempos de Procesamiento | `Configuracion\TiempoProcesamientoController@index` (`routes/web.php:408`) | `tiempos_maximos.configuracion` | — | `N3` | Agrupar en Logística/Pedidos |
| `/ordenes-distribucion` | Distribution Order | `Ventas\OrdenDistribucionController@index` (`routes/web.php:1504`) | `logistic.entrega` | — | `N2` | Traducir etiqueta y ocultar por rubro Distribución |
| `/pedidos/crear` | Registrar Pedido | `Ventas\PedidoVentaController@create` (`routes/web.php:521`) | `ventas.crear` | — | `N2` | Agrupar en Pedidos/Entregas |
| `/pedidos` | Listar Pedidos Pre-Venta | `Ventas\PedidoVentaController@index` (`routes/web.php:518`) | `ventas.ver` | — | `N2` | Agrupar en Pedidos/Entregas |
| `/notas-remision/crear` | Registrar Nota de Remisión | `Ventas\NotaRemisionController@create` (`routes/web.php:532`) | `notas_remision.crear` | — | `N2` | Agrupar con Pedidos/Entregas |
| `/notas-remision` | Listar Notas de Remisión | `Ventas\NotaRemisionController@index` (`routes/web.php:528`) | `notas_remision.ver` | — | `N2` | Agrupar con Pedidos/Entregas |
| `/presupuestos/crear` | Crear Presupuesto de Venta | `Ventas\PresupuestoController@create` (`routes/web.php:629`) | `presupuestos.crear` | — | `N1` | Conservar en Ventas |
| `/presupuestos` | Listar Presupuestos de Venta | `Ventas\PresupuestoController@index` (`routes/web.php:626`) | `presupuestos.ver` | — | `N1` | Conservar en Ventas |
| `/presupuestos/logos` | Logos de Presupuesto | `Ventas\LogoPresupuestoController@index` (`routes/web.php:1471`) | `presupuestos.utilidades` | — | `N3` | Mover a Config de Presupuestos |
| `/jornadas-repartidores` | Jornadas Repartidores | `Ventas\VentasAmpliadasController@jornadasRepartidores` (`routes/web.php:1343`) | `jornadas_repartidores.ver` | `jornadas_repartidores` | `N2` | Ocultar por vertical Distribución/Delivery |

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Ventas/PresupuestoController.php` (193 líneas) — métodos de ruta: `create`, `index`.
- `app/Http/Controllers/Ventas/NotaRemisionController.php` (150 líneas) — métodos de ruta: `create`, `index`.
- `app/Http/Controllers/Ventas/OrdenDistribucionController.php` (147 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Ventas/PedidoVentaController.php` (89 líneas) — métodos de ruta: `create`, `index`.
- `app/Http/Controllers/Ventas/LogoPresupuestoController.php` (68 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Configuracion/TiempoProcesamientoController.php` (67 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Ventas/VentasAmpliadasController.php` (551 líneas — controlador ampliado compartido) — método de ruta usado aquí: `jornadasRepartidores`.
- `app/Http/Controllers/Configuracion/ConfiguracionAmpliadaController.php` (503 líneas — controlador ampliado compartido) — método de ruta usado aquí: `zonasEnvio`.

### Vistas Blade
- Presupuestos, pedidos, remisiones y distribución: `modulos.ventas.presupuestos.create`, `modulos.ventas.presupuestos.logos`, `modulos.ventas.pedidos.create`, `modulos.ventas.pedidos.index`, `modulos.ventas.pedidos.show`, `modulos.ventas.remisiones.create`, `modulos.ventas.remisiones.facturar`, `modulos.ventas.remisiones.show`, `modulos.ventas.ordenes_distribucion.index`, `modulos.ventas.ordenes_distribucion.form`, `modulos.ventas.ampliados.jornadas_repartidores`, `modulos.configuracion.tiempos_procesamiento.index`, `modulos.configuracion.ampliados.zonas_envio`, `modulos.compras.reportes.reporte` *(plantilla compartida de listados/reportes)*.
- Vistas co-ubicadas en los controladores ampliados compartidos (`ConfiguracionAmpliadaController` / `VentasAmpliadasController`): `modulos.configuracion.ampliados.{carta_qr,carta_qr_vista,categorias_proyectos,metas_categorias,perfiles_financiamiento,plantillas_ddjj,presupuesto_gastos,promociones,terminos_pago,unidades_medida}` y `modulos.ventas.ampliados.{agendas_cobros,alquileres,billeteras_virtuales,campanas,canjes,categorias_planes,creditos_autorizados,menus_programados,ordenes_listas,planes_suscripcion,prospectos}`.

### Servicios y métodos públicos clave
- `app/Services/Ventas/PedidoVentaService.php` (248 líneas — ciclo D-070): `crear(array $datos, int $usuarioId, int $tenantId)`, `cancelar(PedidoPreventa $pedido, string $motivo)`, `cerrar(PedidoPreventa $pedido, string $motivo)`, `despachar(PedidoPreventa $pedido, array $cantidades, int $usuarioId, ?)`, `anularRemision(NotaRemision $nota, string $motivo, int $usuarioId)`, `facturarRemision(NotaRemision $nota, array $datos, int $usuarioId)`, `liberarRemisionDeVentaAnulada(int $ventaId)`.
- `app/Services/Ventas/VentasService.php` (852 líneas — compartido con `VEN-FACT`): `registrarVenta(array $datos)`, `anularVenta(int $ventaId, string $motivo, ?int $usuarioId = null)`, `convertirPresupuestoEnVenta(int $presupuestoId, array $parametrosVenta)`.
- `app/Services/Numeracion/NumeradorDocumentoService.php` (43 líneas): `proximo(int $tenantId, string $tipo)`, `siguiente(int $tenantId, string $tipo, string $prefijo, int $ancho = 6)`.
- `app/Services/Parametros/ParametrosService.php` (78 líneas): `resolver(string $seccion, string $clave, ?PuntoVenta)`.

### FormRequests
- No se registran clases `FormRequest` dedicadas en el perfil de `VEN-PREPED` (las validaciones residen en los controladores y servicios).

### Propiedad de Datos (Tablas y Modelos)

| Modo | Modelos y Tablas |
| :--- | :--- |
| **Escritura propia de `VEN-PREPED` (C/U/D)** | `Presupuesto` (`presupuestos`), `PresupuestoDetalle` (`presupuesto_detalles`), `LogoPresupuesto` (`logos_presupuesto`), `PedidoPreventa` (`pedidos_preventa`), `NotaRemision` (`notas_remision`), `OrdenDistribucion` (`ordenes_distribucion`), `JornadaRepartidor` (`jornadas_repartidores`), `ZonaEnvio` (`zonas_envio`), `TiempoProcesamiento` (`tiempos_procesamiento`) |
| **Escrituras compartidas / co-ubicadas en `VentasService` y controladores ampliados (C/U/D)** | `Venta` (`ventas`), `VentaDetalle` (`venta_detalles`), `VentaPago` (`venta_pagos`), `VentaCuota` (`venta_cuotas`), `TransaccionFondos` (`transacciones_fondos`), `CentroProduccion` (`centros_produccion`), más los modelos ajenos co-ubicados en `VentasAmpliadasController` y `ConfiguracionAmpliadaController`: `AgendaCobro` (`agendas_cobros`), `Alquiler` (`alquileres`), `BilleteraVirtual` (`billeteras_virtuales`), `CampanaComercial` (`campanas_comerciales`), `Canje` (`canjes`), `CartaQr` (`cartas_qr`), `CategoriaPlanSuscripcion` (`categorias_planes_suscripcion`), `CategoriaProyecto` (`categorias_proyectos`), `CreditoAutorizado` (`creditos_autorizados`), `CuotaSuscripcion` (`cuotas_suscripcion`), `MenuProgramado` (`menus_programados`), `MetaVentaCategoria` (`metas_ventas_categorias`), `PerfilFinanciamiento` (`perfiles_financiamiento`), `PlanSuscripcion` (`planes_suscripcion`), `PlantillaDdjj` (`plantillas_ddjj`), `PresupuestoGasto` (`presupuestos_gastos`), `Promocion` (`promociones`), `ProspectoPipeline` (`prospectos_pipeline`), `Suscripcion` (`suscripciones`), `TerminoPago` (`terminos_pago`), `UnidadMedidaAlternativa` (`unidades_medida_alternativas`) |
| **Lectura (R)** | `Almacen` (`almacenes`), `Barrio` (`barrios`), `CategoriaProducto` (`categorias_productos`), `CentroCosto` (`centros_costos`), `Ciudad` (`ciudades`), `Contacto` (`contactos`), `CuentaFondos` (`cuentas_fondos`), `CuentaGasto` (`cuentas_gastos`), `Empresa` (`empresas`), `Existencia` (`existencias`), `FormaPago` (`formas_pago`), `Moneda` (`monedas`), `MovimientoStock` (`movimientos_stock`), `OrdenProduccion` (`ordenes_produccion`), `OrdenServicio` (`ordenes_servicio`), `PerfilPrecio` (`perfiles_precios`), `PosSesion` (`pos_sesiones`), `Producto` (`productos`), `Proyecto` (`proyectos`), `PuntoVenta` (`puntos_venta`), `RecursoServicio` (`recursos_servicio`), `RestriccionVenta` (`restricciones_ventas`), `Sucursal` (`sucursales`), `Timbrado` (`timbrados`), `Usuario` (`usuarios`) |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `CAT-CONT` (`Contacto`), `CAT-PROD` (`Producto`, `CategoriaProducto`, `PerfilPrecio`), `VEN-FACT` (`VentasService`, `Timbrado`, `FormaPago`), `STK-LOG` (`Almacen`, `Existencia`, `MovimientoStock`).
- **Quién lo consume (`Downstream`):** `PLAT-INICIO` (resumen de pedidos y entregas pendientes), `VEN-POS` (lectura de `PedidoPreventa` para cobro en caja) y `VEN-FACT` (facturación de presupuestos y remisiones).
- **Alertas de acoplamiento y hotspots:**
  - **Controladores ampliados compartidos:** reparte rutas con `VentasAmpliadasController` (`jornadasRepartidores`) y `ConfiguracionAmpliadaController` (`zonasEnvio`).
  - **Acoplamiento de negocio con `VentasService`:** la conversión de presupuesto a venta y la facturación de remisiones cruzan hacia `VentasService` (que a su vez toca `TransaccionFondos` y `CentroProduccion`), exigiendo disciplina estricta para no duplicar egresos de stock.

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede tocar:** `PresupuestoController`, `LogoPresupuestoController`, `PedidoVentaController`, `NotaRemisionController`, `OrdenDistribucionController`, `TiempoProcesamientoController`, `PedidoVentaService` y sus vistas Blade propias.
2. **NO puede alterar la regla D-070 de stock en `PedidoVentaService`:** el pedido NO descuenta stock; el egreso ocurre en `despachar()` (remisión) y `facturarRemision()` NO vuelve a descontar stock.
3. **NO puede modificar lógica de otros verticales dentro de `VentasAmpliadasController` ni `ConfiguracionAmpliadaController`:** al intervenir `jornadasRepartidores` o `zonasEnvio`, no tocar suscripciones, alquileres, canjes ni carta QR.
4. **NO puede cambiar la firma de `VentasService::convertirPresupuestoEnVenta()` ni `PedidoVentaService::liberarRemisionDeVentaAnulada()`** sin sincronizar con el responsable de `VEN-FACT` y ejecutar la batería de tests de conversión y anulación.
5. **NO puede reescribir `modulos.compras.reportes.reporte` para ajustes específicos de presupuestos o remisiones:** esa vista es compartida por múltiples módulos; cualquier cambio específico debe aislarse en la definición de reporte o en una vista propia.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Cero doble descuento de stock:** convertir un presupuesto en venta (`PresupuestoConversionVentaTest`) o facturar una `NotaRemision` despachada jamás puede descontar existencias dos veces.
- **Ciclo de estados de remisión reversible:** anular una remisión devuelve el stock al almacén; anular una venta emitida desde remisión ejecuta `liberarRemisionDeVentaAnulada()` para que la remisión vuelva a quedar facturable.
- **Correlativo atómico de documentos internos:** los números de presupuesto, pedido y remisión se emiten con `NumeradorDocumentoService` usando bloqueo transaccional (`lockForUpdate`).

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Fase5/PresupuestoConversionVentaTest.php
php artisan test tests/Feature/FaseP2/FaseP2VentasOperativasTest.php
php artisan test tests/Feature/Ventas/NotaRemisionFichaTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- **Etiqueta en inglés en menú productivo:** `/ordenes-distribucion` aparece como *"Distribution Order"* en **Ventas → Ventas**, rompiendo la consistencia idiomática para usuarios PyME.
- **Mezcla ilógica de subgrupos:** `/notas-remision` y `/notas-remision/crear` comparten el subgrupo **"Alquileres y Remisiones"** con `VEN-ALQ`, cuando operativamente pertenecen al flujo de pedidos y entregas.
- **Configuración mezclada con operación diaria:** `/presupuestos/logos` está junto a Crear/Listar Presupuestos en lugar de vivir en configuración de presupuestos.
- **Capacidades incompletas:** solo `zonas_envio` y `jornadas_repartidores` están condicionadas por capacidad en `Tienda Negocio360+`, dejando `/ordenes-distribucion` y `/tiempos-procesamiento` visibles incluso en tiendas sin reparto.

### Plan concreto de UX y `Tienda Negocio360+`
- **Nivel `N1` (Ventas Core):** conservar `/presupuestos/crear` y `/presupuestos` directamente en el menú de Ventas.
- **Nivel `N2` (submenú Pedidos y Entregas):** agrupar `/pedidos/crear`, `/pedidos`, `/notas-remision/crear` y `/notas-remision` en un solo bloque **Pedidos y Entregas**. Traducir *"Distribution Order"* a **"Órdenes de Distribución"** y ocultarla junto a `/jornadas-repartidores` bajo el rubro **Distribución / Delivery**.
- **Nivel `N3` (Configuración):** mover `/presupuestos/logos` a **Configuración de Presupuestos**, y agrupar `/zonas-envio` y `/tiempos-procesamiento` dentro de **Configuración → Logística / Pedidos**.
- **Activación en `Tienda Negocio360+`:** mantener `zonas_envio` y `jornadas_repartidores` dentro del paquete **Distribución y Delivery** e incorporar `/ordenes-distribucion` y `/tiempos-procesamiento` a la misma activación para no contaminar a PyMEs de mostrador.
