# VERT-GASTRO — Gastronomía: Carta QR, Mesas y Comandas

| Campo | Valor |
| :--- | :--- |
| **ID** | `VERT-GASTRO` |
| **Tipo** | Vertical / Add-on |
| **Cluster / Owner** | `Bloque Dev 1` |
| **Rol principal** | Mozo / Cocina |
| **Nivel UX** | `N2` (solo rubro: carta QR, menús, despacho, órdenes listas y comandas) / `N3` (servidor de comandas y pasos de servicio) |
| **Rutas totales** | 8 (ruta principal: `/carta-qr`) |
| **Capacidades Tienda** | `carta_qr`, `despacho_comandas`, `menus_programados`, `pantalla_ordenes_listas` |
| **Estado** | Verificado en código — Disperso en 4 carpetas y 6 controladores + ruta duplicada (`/servidor-comandas` y `/ventas/servidor-comandas`) |

---

## 1. Propósito de Negocio y Valor para PyMEs

`VERT-GASTRO` provee el ecosistema operativo para locales gastronómicos sobre Negocio360: publicación de carta digital mediante código QR (`/carta-qr`), configuración de tiempos/pasos de servicio en mesa (`/pasos-servicio`), planificación de menús programados (`/menus-programados`), impresión y enrutamiento de comandas a cocina/barra (`/servidor-comandas`), consola de despacho de cocina (`/stock/despacho-comandas`), historial de comandas emitidas (`/stock/comandas`) y pantalla turnera de anuncio de órdenes listas (`/pantalla-ordenes-listas`).

- **Para qué PyME / rubro aplica:** Restaurantes, cafeterías, bares, lomiterías, pizzerías, patio de comidas, rotiserías y locales de comida rápida con cocina/despacho y atención en mesa o retiro en mostrador.
- **Cuándo mostrarlo:** Únicamente cuando el negocio selecciona el rubro **Gastronomía** o activa el paquete gastronómico en `Tienda Negocio360+`.
- **Cuándo ocultarlo:** Debe permanecer 100% oculto en ferreterías, farmacias, distribuidoras, estudios profesionales y retail general; hoy su dispersión en **Configuración**, **Ventas** y **Stock** contamina el menú de clientes no gastronómicos.

---

## 2. Flujo Operativo Principal

1. **Configuración del salón y cocina (`N3`–`N2`):** El administrador configura el servidor de comandas (`/servidor-comandas`), define los pasos de servicio en mesa (`/pasos-servicio`), arma la carta digital (`/carta-qr`) y programa menús del día o por franja horaria (`/menus-programados`).
2. **Toma de pedido y emisión de comanda (`N2`):** El cliente escanea la Carta QR o el mozo/cajero toma el pedido desde `VEN-POS` (con `modo_restaurante` activo). El sistema emite la `Comanda` hacia cocina/barra vía `ImpresionController@servidorComandas`.
3. **Preparación y despacho en cocina (`N2`):** El equipo de cocina procesa las comandas desde `/stock/despacho-comandas` (`ComprasStockAmpliadoController@despachoComandas`), disparando los movimientos de insumos/stock correspondientes a través de `StockService` y auditando las comandas emitidas en `/stock/comandas`.
4. **Entrega al cliente y cobro (`N2`–`N1`):** Cuando el pedido está listo, se anuncia en la pantalla turnera `/pantalla-ordenes-listas` (`VentasAmpliadasController@ordenesListas`) y se cierra el cobro de mesa/pedido en `VEN-POS`.

```mermaid
flowchart LR
    A["Configurar Carta QR, Pasos y Menus (/carta-qr, /pasos-servicio, /menus-programados)"] --> B["Toma de Pedido en Mesa o POS (VEN-POS modo_restaurante)"]
    B --> C["Enrutar Impresion de Comandas (/servidor-comandas)"]
    C --> D["Consola de Despacho de Cocina (/stock/despacho-comandas)"]
    D --> E["Descontar Insumos via StockService y Reportar (/stock/comandas)"]
    D --> F["Anunciar en Pantalla Ordenes Listas (/pantalla-ordenes-listas)"]
    F --> G["Cobro Final en POS (VEN-POS)"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/servidor-comandas` | Servidor de Comandas | `Infraestructura\ImpresionController@servidorComandas` (`routes/web.php:1691`) | `impresiones.servidor_comandas` | — | `N3` | Fusionar duplicado y ocultar por rubro *(duplica `/ventas/servidor-comandas`)* |
| `/carta-qr` | Carta QR | `Configuracion\ConfiguracionAmpliadaController@cartaQr` (`routes/web.php:1273`) | `waiter.carta_virtual` | `carta_qr` | `N2` | Ocultar por vertical Gastronomía |
| `/pasos-servicio` | Pasos de Servicio en Mesa | `Configuracion\MaestroController@index (pasos-servicio)` (`app/Maestros/Definiciones/PasoServicioMaestro.php`) | `recursos_servicio.ver` | — | `N3` | Ocultar por vertical Gastronomía |
| `/menus-programados` | Menús Programados | `Ventas\VentasAmpliadasController@menusProgramados` (`routes/web.php:1315`) | `menus_programados.ver` | `menus_programados` | `N2` | Reubicar y ocultar en vertical Gastronomía |
| `/pantalla-ordenes-listas` | Anuncio Órdenes Listas | `Ventas\VentasAmpliadasController@ordenesListas` (`routes/web.php:1335`) | `logistic.entrega` | `pantalla_ordenes_listas` | `N2` | Ocultar por vertical Gastronomía |
| `/ventas/servidor-comandas` | Servidor de Comandas | `Infraestructura\ImpresionController@servidorComandas` (`routes/web.php:1692`) | `impresiones.servidor_comandas` | — | `N2` | Fusionar duplicado y ocultar por rubro *(duplica `/servidor-comandas`)* |
| `/stock/comandas` | Comandas Impresas Emitidas | `Stock\ReporteStockController@__invoke` (`routes/web.php:784`) | `comandas.ver` | — | `N2` | Reubicar y ocultar en vertical Gastronomía |
| `/stock/despacho-comandas` | Consola Despacho Comandas | `Stock\ComprasStockAmpliadoController@despachoComandas` (`routes/web.php:1386`) | `stock.consolas_despacho` | `despacho_comandas` | `N2` | Reubicar y ocultar en vertical Gastronomía |

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales (dispersos en 4 carpetas)
- `app/Http/Controllers/Configuracion/ConfiguracionAmpliadaController.php` (503 líneas — ampliado compartido) — método de ruta: `cartaQr`.
- `app/Http/Controllers/Configuracion/MaestroController.php` (176 líneas) — método de ruta: `index (pasos-servicio)`, respaldado por `app/Maestros/Definiciones/PasoServicioMaestro.php`.
- `app/Http/Controllers/Infraestructura/ImpresionController.php` (154 líneas — compartido con `VEN-POS` e impresión) — método de ruta: `servidorComandas` (atendido por dos rutas alias).
- `app/Http/Controllers/Ventas/VentasAmpliadasController.php` (551 líneas — ampliado compartido) — métodos de ruta: `menusProgramados`, `ordenesListas`.
- `app/Http/Controllers/Stock/ComprasStockAmpliadoController.php` (393 líneas — ampliado compartido) — método de ruta: `despachoComandas`.
- `app/Http/Controllers/Stock/ReporteStockController.php` (136 líneas) — método de ruta: `__invoke`.

### Vistas Blade
- Propias de `VERT-GASTRO`: `modulos.configuracion.ampliados.carta_qr`, `modulos.configuracion.ampliados.carta_qr_vista`, `modulos.infraestructura.servidor_comandas`, `modulos.ventas.ampliados.menus_programados`, `modulos.ventas.ampliados.ordenes_listas`, `modulos.stock.ampliados.despacho_comandas`, `modulos.configuracion.maestros.{index,form,show}`, `modulos.compras.reportes.reporte` *(reporte de comandas)*.
- Co-ubicadas en los controladores ampliados y compartidos: `modulos.compras.ampliados.{canjes,consignaciones,importaciones,licitaciones}`, `modulos.stock.ampliados.{despacho_ventas,entregas_futuras,items_alquilados,items_consignacion,razon_utilizacion,reposiciones,uso_interno}`, `modulos.configuracion.ampliados.{categorias_proyectos,metas_categorias,perfiles_financiamiento,plantillas_ddjj,presupuesto_gastos,promociones,terminos_pago,unidades_medida,zonas_envio}`, `modulos.infraestructura.{impresion_desatendida,pantalla_clientes,plantillas_comprobantes}` y demás vistas de `modulos.ventas.ampliados.*`.

### Servicios y métodos públicos clave
- `app/Services/Stock/StockService.php` (269 líneas — servicio central compartido de inventario): `registrarMovimiento(int|array $almacenId, ?int $productoId = null, ...)`, `calcularDiasRestantesStock(int $productoId, ?int $almacenId = null)`.

### FormRequests
- `app/Http/Requests/SolicitudCatalogo.php`: reglas base compartidas (`adjunto.max`, `after_or_equal`, `alpha`, `array`, `between`, `boolean`, `date`, `date_format`, `email`, `exists`, `file`, `gt`, `gte`, `in`, `integer`, `lt`, `max`, `mimes`, `min`, `numeric`).

### Propiedad de Datos (Tablas y Modelos)

| Modo | Modelos y Tablas |
| :--- | :--- |
| **Escritura propia / directa de `VERT-GASTRO` (C/U/D)** | `CartaQr` (`cartas_qr`), `MenuProgramado` (`menus_programados`), `ConfiguracionImpresion` (`configuraciones_impresion` — vía `ImpresionController`), `PlantillaComprobante` (`plantillas_comprobantes` — vía `ImpresionController`) |
| **Escrituras vía `StockService` y co-ubicadas en los 3 controladores ampliados (C/U/D)** | `Existencia` (`existencias`), `MovimientoStock` (`movimientos_stock`), `ProductoCostoHistorico` (`producto_costos_historico`) vía `StockService`, más los modelos ajenos co-ubicados en `ConfiguracionAmpliadaController`, `VentasAmpliadasController` y `ComprasStockAmpliadoController`: `AgendaCobro` (`agendas_cobros`), `Alquiler` (`alquileres`), `BilleteraVirtual` (`billeteras_virtuales`), `CampanaComercial` (`campanas_comerciales`), `Canje` (`canjes`), `CategoriaPlanSuscripcion` (`categorias_planes_suscripcion`), `CategoriaProyecto` (`categorias_proyectos`), `ConsignacionEntrante` (`consignaciones_entrantes`), `CreditoAutorizado` (`creditos_autorizados`), `CuotaSuscripcion` (`cuotas_suscripcion`), `Importacion` (`importaciones`), `JornadaRepartidor` (`jornadas_repartidores`), `LicitacionCompra` (`licitaciones_compra`), `MetaVentaCategoria` (`metas_ventas_categorias`), `OrdenUsoInterno` (`ordenes_uso_interno`), `PerfilFinanciamiento` (`perfiles_financiamiento`), `PlanSuscripcion` (`planes_suscripcion`), `PlantillaDdjj` (`plantillas_ddjj`), `PresupuestoGasto` (`presupuestos_gastos`), `Promocion` (`promociones`), `ProspectoPipeline` (`prospectos_pipeline`), `SolicitudReposicion` (`solicitudes_reposicion`), `Suscripcion` (`suscripciones`), `TerminoPago` (`terminos_pago`), `UnidadMedidaAlternativa` (`unidades_medida_alternativas`), `ZonaEnvio` (`zonas_envio`) |
| **Lectura (R)** | `Almacen` (`almacenes`), `Barrio` (`barrios`), `Bitacora` (`bitacora`), `Catalogo` (`catalogos`), `CategoriaProducto` (`categorias_productos`), `CentroCosto` (`centros_costos`), `CentroProduccion` (`centros_produccion`), `Ciudad` (`ciudades`), `Comanda` (`comandas`), `Contacto` (`contactos`), `CuentaGasto` (`cuentas_gastos`), `Empresa` (`empresas`), `Marca` (`marcas`), `OrdenServicio` (`ordenes_servicio`), `PedidoPreventa` (`pedidos_preventa`), `Producto` (`productos`), `Subcatalogo` (`subcatalogos`), `Sucursal` (`sucursales`), `Usuario` (`usuarios`), `Venta` (`ventas`) |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `CAT-PROD` (`Producto`, `Catalogo`, `Subcatalogo`, `CategoriaProducto`), `VEN-POS` (terminal en modo restaurante), `STK-INV` (`StockService`, `Almacen`, `Comanda`), `CORE-INFRA` (`ImpresionController`, `ConfiguracionImpresion`).
- **Quién lo consume (`Downstream`):** `VEN-POS` (cierra y cobra las comandas/mesas despachadas).
- **Alertas de acoplamiento y hotspots:**
  - **Dispersión extrema en 4 carpetas y 6 controladores:** `VERT-GASTRO` toca simultáneamente `Configuracion\`, `Infraestructura\`, `Ventas\` y `Stock\`, incluyendo los 3 mega-controladores ampliados (`ConfiguracionAmpliadaController`, `VentasAmpliadasController`, `ComprasStockAmpliadoController`).
  - **Hotspot compartido en `StockService`:** cualquier alteración en el despacho de comandas impacta `Existencia`, `MovimientoStock` y `ProductoCostoHistorico`.
  - **Ruta duplicada exacta:** `/servidor-comandas` (`routes/web.php:1691`) y `/ventas/servidor-comandas` (`routes/web.php:1692`) apuntan ambas a `Infraestructura\ImpresionController@servidorComandas`.

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede tocar:** `cartaQr`, `menusProgramados`, `ordenesListas`, `despachoComandas`, `servidorComandas`, `PasoServicioMaestro.php` y las vistas exclusivas de gastronomía (`carta_qr*`, `menus_programados`, `ordenes_listas`, `despacho_comandas`, `servidor_comandas`).
2. **NO puede modificar lógica ajena en los 3 controladores ampliados ni en `ImpresionController`:** prohibido alterar `/pantalla-clientes` (`VEN-POS`), importaciones/consignaciones (`ComprasStockAmpliadoController`), suscripciones/alquileres (`VentasAmpliadasController`) ni perfiles/promociones (`ConfiguracionAmpliadaController`).
3. **NO puede modificar la firma ni la lógica de costeo de `StockService`:** `VERT-GASTRO` consume `StockService::registrarMovimiento()` como contrato; nunca debe escribir directamente en `existencias` o `producto_costos_historico`.
4. **NO puede romper el alias de `/servidor-comandas` ↔ `/ventas/servidor-comandas`:** si se consolida la navegación en el menú, ambas URLs deben mantenerse funcionales (o redirigir limpiamente como alias) para no romper bookmarks ni clientes configurados.
5. **NO puede alterar reportes ajenos en `ReporteStockController`:** al ajustar `/stock/comandas`, mantener aislado el reporte de comandas sin afectar otros reportes de stock.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Sincronía cocina ↔ despacho ↔ cobro en POS:** el estado de una `Comanda` debe progresar de manera consistente entre emisión en servidor de comandas, despacho en consola de cocina, anuncio en `/pantalla-ordenes-listas` y cobro final en `VEN-POS`.
- **Integridad de stock al despachar:** toda descarga de stock desde `/stock/despacho-comandas` pasa exclusivamente por `StockService` manteniendo el histórico de costos.
- **Aislamiento de capacidades:** las pantallas con capacidad (`carta_qr`, `despacho_comandas`, `menus_programados`, `pantalla_ordenes_listas`) respetan la activación por tenant.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Configuracion/Bloque2EfectosRealesTest.php
php artisan test tests/Feature/Ventas/Bloque3EfectosTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- **Fragmentación severa en 3 menús distintos:** el dueño de un restaurante debe saltar entre **Configuración → Firewall backups y más** (¡donde están escondidos `/servidor-comandas`, `/carta-qr` y `/pasos-servicio`!), **Ventas → Clientes / Más** (`/menus-programados`, `/pantalla-ordenes-listas`, `/ventas/servidor-comandas`) y **Stock → Operaciones / Reportes** (`/stock/despacho-comandas`, `/stock/comandas`).
- **Entrada duplicada visible:** "Servidor de Comandas" aparece dos veces en la navegación (`/servidor-comandas` en Configuración y `/ventas/servidor-comandas` en Ventas).
- **Cobertura incompleta en `Tienda Negocio360+`:** 4 rutas ya tienen capacidad (`carta_qr`, `despacho_comandas`, `menus_programados`, `pantalla_ordenes_listas`), pero las otras 4 (`/servidor-comandas`, `/ventas/servidor-comandas`, `/pasos-servicio`, `/stock/comandas`) carecen de capacidad y se filtran en menús de rubros no gastronómicos.

### Plan concreto de UX y `Tienda Negocio360+`
- **Crear un vertical único "Gastronomía" en la navegación (`N2`):** al activarse, agrupar en un solo lugar operativo **Carta QR** (`/carta-qr`), **Menús Programados** (`/menus-programados`), **Consola Despacho Comandas** (`/stock/despacho-comandas`), **Anuncio Órdenes Listas** (`/pantalla-ordenes-listas`) y **Comandas Emitidas** (`/stock/comandas`).
- **Eliminar duplicidad visual y limpiar Configuración (`N3`):** sacar `/carta-qr`, `/pasos-servicio` y `/servidor-comandas` del subgrupo técnico *"Firewall backups y más"*; unificar las dos entradas de **Servidor de Comandas** en una sola opción en **Configuración de Gastronomía** (manteniendo la otra URL como alias) junto a **Pasos de Servicio en Mesa** (`/pasos-servicio`).
- **Activación en `Tienda Negocio360+`:** empaquetar las 4 capacidades existentes (`carta_qr`, `despacho_comandas`, `menus_programados`, `pantalla_ordenes_listas`) y extender el gate del paquete **Gastronomía** a las 4 rutas faltantes (`/servidor-comandas`, `/ventas/servidor-comandas`, `/pasos-servicio`, `/stock/comandas`), dejándolo apagado por defecto salvo al elegir el rubro Gastronomía en el onboarding.
