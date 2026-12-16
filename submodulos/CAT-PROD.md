# CAT-PROD — Catálogo de Productos, Precios y Promociones

| Campo | Valor |
| :--- | :--- |
| **ID** | `CAT-PROD` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Bloque Dev 2` *(contrato protegido)* |
| **Rol principal** | Admin / Compras / Ventas |
| **Nivel UX** | `N1` (`N2` en Categorías/Precios/Promociones y `N3` en catálogos y avanzados) |
| **Rutas totales** | 10 (ruta principal: `/productos`) |
| **Capacidades Tienda** | `promociones`, `unidades_medida_alternativas` |
| **Estado** | 10/10 rutas verificadas en código local |

---

## 1. Propósito de Negocio y Valor para PyMEs

`CAT-PROD` es el maestro central de artículos, servicios, taxonomía comercial, precios y promociones de Negocio360. Soporta desde un almacén minorista con lista única de precios hasta comercios con variantes por modelo, unidades de medida alternativas (cajas/bultos/unidades), múltiples perfiles de precio, campañas promocionales y etiquetado RFID.

- **Qué resuelve:**
  - Centraliza el alta, consulta rápida, lista de precios e importación masiva de productos (`/productos`), incluyendo códigos de barras/alternativos, cuentas contables, recetas de producción y stocks iniciales por almacén.
  - Ordena el catálogo mediante `Categorías de Productos`, `Marcas`, `Modelos de Productos` (variantes), `Catálogos` y `Sub-Catálogos`.
  - Gestiona estrategias comerciales con `Perfiles de Precios`, `Promociones` y conversiones en `Unidades de Medida Alternativas`.
  - Habilita diseño de etiquetas especializadas mediante `Plantillas RFID`.
- **Para qué PyME aplica:**
  - **100 % de las PyMEs:** `Productos` (`/productos`) y `Categorías de Productos` (`/categorias-productos`).
  - **PyMEs comerciales/mayoristas:** `Perfiles de Precios`, `Promociones` (capacidad `promociones`), `Marcas`, `Modelos de Productos` y `Unidades de Medida Alternativas` (capacidad `unidades_medida_alternativas`).
  - **PyMEs retail especializado / catálogos complejos:** `Catálogos`, `Sub-Catálogos` y `Plantillas RFID`.
- **Cuándo mostrarlo / ocultarlo:**
  - **Promover a primer nivel (`N1`):** `/productos` debe salir de `Configuración` y ubicarse como sección operativa principal (**Productos**).
  - **Divulgación `N2` junto a Productos/Ventas:** `Categorías de Productos`, `Perfiles de Precios` y `Promociones` (esta última condicionada a la capacidad `promociones`).
  - **Ocultar en avanzado o por vertical (`N3`):** `Marcas` y `Modelos de Productos` como sub-configuración de Productos; `Catálogos`, `Sub-Catálogos` y `Unidades de Medida Alternativas` (capacidad `unidades_medida_alternativas`) bajo **Productos > Avanzado**; `Plantillas RFID` oculta por vertical Retail/RFID.

---

## 2. Flujo Operativo Principal

1. **Estructura de catálogo:** El administrador o encargado de compras configura `Categorías de Productos` (`/categorias-productos`) y, según necesidad, `Marcas` (`/marcas`), `Modelos de Productos` (`/modelos-productos`), `Catálogos` (`/catalogos`) y `Sub-Catálogos` (`/subcatalogos`).
2. **Política comercial y unidades:** Se definen `Perfiles de Precios` (`/perfiles-precios`), reglas de conversión en `/unidades-medida-alt` (si la capacidad `unidades_medida_alternativas` está activa) y campañas en `/promociones` (si la capacidad `promociones` está activa).
3. **Alta y mantenimiento de productos:** En `/productos` (`ProductoController`, validado por `ProductoRequest`), se cargan artículos individuales o masivamente (`Importacion/*`), registrando precios (`ProductoPrecio`), costo histórico (`ProductoCostoHistorico`), parámetros de stock por almacén (`ProductoStockAlmacen`) y recetas (`RecetaProduccion` / `RecetaInsumo`) cuando aplica.
4. **Cálculo fiscal y parametrización:** `CalculadoraIva` aplica las reglas de IVA paraguayo sin `float` y `ParametrosService` resuelve comportamientos heredados por empresa/sucursal/punto de venta.
5. **Etiquetado y operación:** Opcionalmente se administran etiquetas en `/plantillas-rfid`, y el catálogo queda listo para ser consumido por Ventas, Compras, Stock y Producción.

```mermaid
flowchart LR
    A["Admin / Compras / Ventas"] --> B["Taxonomia (/categorias-productos, /marcas, /modelos-productos)"]
    A --> C["Precios y Reglas (/perfiles-precios, /promociones, /unidades-medida-alt)"]
    B --> D["Catalogo de Productos (/productos)"]
    C --> D
    D --> E["ProductoController + ProductoRequest"]
    E --> F["Persistir Producto, ProductoPrecio, ProductoCostoHistorico y Recetas"]
    D --> G["CalculadoraIva y ParametrosService"]
    F --> H["Consumo en Ventas, Compras, Stock y Produccion"]
    A --> I["Avanzado / Vertical (/catalogos, /subcatalogos, /plantillas-rfid)"]
    I --> D
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/productos` | Productos | `Comercial\ProductoController@index` | `productos.ver` | — | `N1` | Reubicar fuera de Configuración |
| `/categorias-productos` | Categorías de Productos | `Comercial\CategoriaProductoController@index` | `productos.administrar` | — | `N2` | Mantener dentro de Productos |
| `/marcas` | Marcas | `Comercial\MarcaController@index` | `productos.administrar` | — | `N3` | Mantener dentro de Productos |
| `/modelos-productos` | Modelos de Productos | `Comercial\ModeloProductoController@index` | `productos.administrar` | — | `N3` | Mantener dentro de Productos |
| `/catalogos` | Catálogos | `Configuracion\CatalogoController@index` | `catalogos.ver` | — | `N3` | Ocultar en avanzado de Productos |
| `/subcatalogos` | Sub-Catálogos | `Configuracion\SubcatalogoController@index` | `subcatalogos.ver` | — | `N3` | Ocultar en avanzado de Productos |
| `/unidades-medida-alt` | Unidades de Medida Alternativas | `Configuracion\ConfiguracionAmpliadaController@unidadesMedida` | `productos.aums` | `unidades_medida_alternativas` | `N3` | Ocultar en avanzado de Productos |
| `/perfiles-precios` | Perfiles de Precios | `Comercial\PerfilPrecioController@index` | `productos.administrar` | — | `N2` | Reubicar junto a Productos/Precios |
| `/promociones` | Promociones | `Configuracion\ConfiguracionAmpliadaController@promociones` | `promociones.administrar` | `promociones` | `N2` | Reubicar junto a Ventas/Precios |
| `/plantillas-rfid` | Plantillas RFID | `Configuracion\PlantillaRfidController@index` | `productos.etiquetas` | — | `N3` | Ocultar por vertical Retail/RFID |

> **Referencias de enrutamiento verificadas:** Todas las rutas están en `routes/web.php` (`355`, `358`, `361`, `365`, `388`, `389`, `424`, `1198`, `1220`, `1232`) y mantienen su URL exacta.

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Comercial/CategoriaProductoController.php` — **71 líneas** (`index`).
- `app/Http/Controllers/Comercial/MarcaController.php` — **57 líneas** (`index`).
- `app/Http/Controllers/Comercial/ModeloProductoController.php` — **119 líneas** (`index`).
- `app/Http/Controllers/Comercial/PerfilPrecioController.php` — **71 líneas** (`index`).
- `app/Http/Controllers/Comercial/ProductoController.php` — **438 líneas** (`index`) — *controlador principal de productos*.
- `app/Http/Controllers/Configuracion/CatalogoController.php` — **72 líneas** (`index`).
- `app/Http/Controllers/Configuracion/ConfiguracionAmpliadaController.php` — **503 líneas** (controlador compartido multi-submódulo; aquí se usan `promociones` y `unidadesMedida`).
- `app/Http/Controllers/Configuracion/PlantillaRfidController.php` — **127 líneas** (`index`).
- `app/Http/Controllers/Configuracion/SubcatalogoController.php` — **90 líneas** (`index`).
- *Referencia de metadatos (`meta.codigo_real`):* utiliza también los importadores bajo `Importacion/*`.

### Vistas Blade
- **Productos y catálogos comerciales:** `modulos.comercial.productos.consulta_rapida`, `modulos.comercial.productos.create`, `modulos.comercial.productos.edit`, `modulos.comercial.productos.index`, `modulos.comercial.productos.lista_precios`, `modulos.comercial.productos.show`, `modulos.comercial.categorias.index`, `modulos.comercial.marcas.index`, `modulos.comercial.modelos.index`, `modulos.comercial.perfiles_precios.index`.
- **Catálogos, subcatálogos y RFID:** `modulos.configuracion.catalogos.form`, `modulos.configuracion.catalogos.index`, `modulos.configuracion.subcatalogos.form`, `modulos.configuracion.subcatalogos.index`, `modulos.configuracion.plantillas_rfid.form`, `modulos.configuracion.plantillas_rfid.index`.
- **Promociones y Unidades de Medida (vía `ConfiguracionAmpliadaController`):** `modulos.configuracion.ampliados.promociones`, `modulos.configuracion.ampliados.unidades_medida` *(el controlador compartido también contiene las vistas `carta_qr`, `carta_qr_vista`, `categorias_proyectos`, `metas_categorias`, `perfiles_financiamiento`, `plantillas_ddjj`, `presupuesto_gastos`, `terminos_pago` y `zonas_envio`, pertenecientes a otros submódulos)*.

### Servicios y métodos públicos clave
- `app/Services/Impuestos/CalculadoraIva.php` — **102 líneas** (sin escrituras en BD; implementa IVA paraguayo con precios IVA incluido: 10 % = total / 11, 5 % = total / 21, exento sin IVA; todo en `bcmath` sin `float`).
- `app/Services/Parametros/ParametrosService.php` — **78 líneas** (sin escrituras en BD):
  - `resolver(string $seccion, string $clave, ?PuntoVenta )`

### FormRequests
- `app/Http/Requests/Comercial/ProductoRequest.php`: valida `activo`, `base_imponible_produccion`, `cantidad_minima_distribucion`, `catalogo_id`, `categoria_id`, `codigo_barras`, `codigo_interno`, `codigos_alternativos_texto`, `color_reporte`, `compra_venta_unica`, `costo_extra_envio`, `costo_produccion_gravado`, `costo_produccion_neto`, `cotizacion_ultima_compra`, `cuenta_activo_extranjera_id`, `cuenta_activo_local_id`, `cuenta_costo_extranjera_id`, `cuenta_costo_local_id`, `cuenta_devolucion_compra_id`, `cuenta_devolucion_venta_id`.
- `app/Http/Requests/Configuracion/CatalogoRequest.php`: valida `nombre`.
- `app/Http/Requests/Configuracion/SubcatalogoRequest.php`: valida `catalogo_id`, `nombre`.

### Propiedad de datos (Modelos y Tablas)

| Escritura (C/U/D) | Lectura (R) |
| :--- | :--- |
| **Propios de `CAT-PROD`:** `Catalogo` (`catalogos`), `CategoriaProducto` (`categorias_productos`), `Impuesto` (`impuestos`, desde `ModeloProductoController`), `Marca` (`marcas`), `ModeloProducto` (`modelos_productos`), `Moneda` (`monedas`, desde `ModeloProductoController`), `PerfilPrecio` (`perfiles_precios`), `PlantillaRfid` (`plantillas_rfid`), `Producto` (`productos`), `ProductoCostoHistorico` (`producto_costos_historico`), `ProductoPrecio` (`producto_precios`), `ProductoStockAlmacen` (`producto_stock_almacenes`), `Promocion` (`promociones`), `RecetaInsumo` (`receta_insumos`), `RecetaProduccion` (`recetas_produccion`), `Subcatalogo` (`subcatalogos`), `UnidadMedidaAlternativa` (`unidades_medida_alternativas`) | `Almacen` (`almacenes`), `Barrio` (`barrios`), `CentroCosto` (`centros_costos`), `Ciudad` (`ciudades`), `CuentaContable` (`cuentas_contables`), `CuentaGasto` (`cuentas_gastos`), `Empresa` (`empresas`), `Sucursal` (`sucursales`) |
| **Otros modelos escritos en el archivo compartido `ConfiguracionAmpliadaController` (no corresponden a `promociones`/`unidadesMedida`):** `CartaQr` (`cartas_qr`), `CategoriaProyecto` (`categorias_proyectos`), `MetaVentaCategoria` (`metas_ventas_categorias`), `PerfilFinanciamiento` (`perfiles_financiamiento`), `PlantillaDdjj` (`plantillas_ddjj`), `PresupuestoGasto` (`presupuestos_gastos`), `TerminoPago` (`terminos_pago`), `ZonaEnvio` (`zonas_envio`) | *(Además de las auto-lecturas de catálogos escritos como `Producto`, `Marca`, `PerfilPrecio`, `Catalogo`, `Subcatalogo`, `Impuesto`, `Moneda`)* |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** Depende de `CORE-MULTI` (`Empresa`, `Sucursal`), `CORE-MAESTROS` (`Impuesto`, `Moneda`, `CalculadoraIva`), `ParametrosService` y lee `Almacen` y `CuentaContable` para vincular existencias y cuentas contables por producto.
- **Quién lo consume:** `VEN-*` (Ventas, POS, Facturación, Preventa), `COM-*` (Compras), `STK-*` (Stock y Transferencias) y `PRD-*` (Producción y Recetas).
- **Alertas de acoplamiento y hotspots:**
  - **Hotspot `ProductoCostoHistorico` (Acoplamiento Medio):** `ProductoController` escribe directamente en `ProductoCostoHistorico` junto con el módulo de **Stock** (`STK-*`). Cambios en la semántica del costo histórico pueden desincronizar valuaciones de inventario y márgenes.
  - **Escrituras cruzadas en `ModeloProductoController`:** Al generar variantes, `ModeloProductoController` registra escrituras sobre `CategoriaProducto`, `Impuesto`, `Moneda` y `Producto`. Las escrituras en `Impuesto` y `Moneda` tocan el `Shared Kernel` (`CORE-MAESTROS`).
  - **Escritura de recetas y stock por almacén en `ProductoController` (438 líneas):** Además de `Producto` y `ProductoPrecio`, escribe en `ProductoStockAlmacen`, `RecetaProduccion` y `RecetaInsumo` (interfaces directas con Stock y Producción).
  - **Hotspot de merge `ConfiguracionAmpliadaController` (503 líneas):** Compartido con `CORE-MAESTROS` y otros submódulos; cualquier edición en `/promociones` o `/unidades-medida-alt` debe tocar exclusivamente sus métodos (`promociones`, `unidadesMedida`) y sus vistas específicas.

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede una IA:** Trabajar con autonomía dentro de `Bloque Dev 2` sobre `CategoriaProductoController`, `MarcaController`, `PerfilPrecioController`, `CatalogoController`, `SubcatalogoController`, `PlantillaRfidController` y las vistas `modulos.comercial.productos.*`, manteniendo intactas las 10 URLs y permisos `can:`.
2. **SÍ puede una IA:** Reorganizar la ficha de producto (`create`/`edit`) en pestañas progresivas (Básico, Precios, Producción/Recetas, Contabilidad) sin alterar los nombres de campos validados por `ProductoRequest`.
3. **NO puede una IA:** Cambiar la estructura o reglas de escritura de `ProductoCostoHistorico` o `ProductoStockAlmacen` sin coordinar con el dueño de Stock (`STK-*`), ni modificar `RecetaProduccion`/`RecetaInsumo` sin verificar Producción (`PRD-*`).
4. **NO puede una IA:** Modificar `CalculadoraIva` (`bcmath`, IVA 10 % / 5 % / exento) ni introducir cálculos con `float` en listas de precios, promociones o conversiones de unidades alternativas.
5. **NO puede una IA:** Alterar métodos ajenos a `promociones` y `unidadesMedida` dentro de `ConfiguracionAmpliadaController`, ni cambiar las capacidades de tienda (`promociones`, `unidades_medida_alternativas`).

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Conversión exacta de unidades alternativas:** Los factores definidos en `UnidadMedidaAlternativa` deben mantener equivalencias consistentes hacia ventas, compras y stock.
- **Vigencia e integridad de listas de precios y promociones:** Los precios por `PerfilPrecio` (`ProductoPrecio`) y límites de precios deben respetar topes/reglas y las promociones solo aplican si la capacidad `promociones` está activa y dentro de vigencia.
- **Cálculo de IVA exacto:** Todo precio con IVA incluido debe calcularse con `CalculadoraIva` (`bcmath`, sin `float`).
- **Integridad de variantes por modelo e importación:** La generación de variantes desde `ModeloProducto` y el importador de productos deben producir artículos válidos con impuestos, moneda y categoría consistentes.

### Cobertura de pruebas (`feature_tests`)

```bash
php artisan test \
  tests/Feature/Configuracion/CatalogosYRestringidosTest.php \
  tests/Feature/Fase3/ImportadorProductosTest.php \
  tests/Feature/Fase3/PreciosLimitesTest.php \
  tests/Feature/Fase3/VariantesModeloTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- **Productos oculto dentro de `Configuración`:** Al igual que Contactos, `/productos` está en `Configuración > Productos y gastos` junto a `Cuentas de Gastos` y `Activos Fijos`, lo que contradice el flujo diario de compras y ventas de cualquier PyME.
- **Dispersión en 3 subgrupos de `Configuración`:** Las 10 rutas están partidas entre `Productos y gastos` (7 rutas), `Ventas` (`/perfiles-precios`, `/promociones`) y `Firewall backups y más` (`/plantillas-rfid`), obligando al usuario a adivinar dónde configurar precios, promociones o etiquetas.
- **Complejidad excesiva en la ficha de alta:** `ProductoRequest` mezcla campos esenciales (nombre, código, precio, IVA) con 6 cuentas contables distintas, costos de producción gravados/netos y parámetros de distribución, ralentizando el alta rápida de artículos en PyMEs pequeñas.

### Plan concreto de ubicación, divulgación progresiva y roles

| Grupo / Rutas | Nivel UX | Rol objetivo | Ubicación propuesta | Recomendación UX |
| :--- | :--- | :--- | :--- | :--- |
| `/productos` | `N1` | Admin / Compras / Ventas | Menú principal `Productos` | Sacar de `Configuración`. Crear alta rápida (Nombre, Código, Categoría, IVA, Precio, Costo) y pestañas colapsables para **Precios**, **Recetas/Producción** y **Contabilidad**. |
| `/categorias-productos` | `N2` | Admin / Compras | `Productos > Organización` | Mantener dentro de la sección Productos (también creable inline al cargar un producto). |
| `/perfiles-precios` | `N2` | Admin / Ventas | `Productos > Precios y Promociones` | Sacar de `Configuración > Ventas` y ubicar junto a Productos/Precios. |
| `/promociones` | `N2` | Admin / Ventas | `Ventas / Productos > Precios y Promociones` | Mostrar solo cuando la capacidad `promociones` esté activa en Tienda+. |
| `/marcas` y `/modelos-productos` | `N3` | Admin / Compras | `Productos > Configuración` | Mantener dentro de Productos para comercios que gestionan marcas o variantes. |
| `/catalogos`, `/subcatalogos` y `/unidades-medida-alt` | `N3` | Admin avanzado | `Productos > Avanzado` | Ocultar por defecto para PyMEs simples; `/unidades-medida-alt` visible únicamente con capacidad `unidades_medida_alternativas`. |
| `/plantillas-rfid` | `N3` | Admin / Retail | `Productos > Etiquetas / Vertical Retail` | Retirar de `Firewall backups y más` y mostrar solo en vertical Retail/RFID. |
