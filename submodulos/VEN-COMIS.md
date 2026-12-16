# VEN-COMIS — Comisiones y Metas Comerciales

| Campo | Valor |
| :--- | :--- |
| **ID** | `VEN-COMIS` |
| **Tipo** | Vertical / Add-on |
| **Cluster / Owner** | `Bloque Dev 1` |
| **Rol principal** | Gerente Comercial |
| **Nivel UX** | `N2` (liquidaciones y cumplimiento diario) / `N3` (reglas de comisión, categorías y metas) |
| **Rutas totales** | 7 (ruta principal: `/liquidaciones-comisiones`) |
| **Capacidades Tienda** | `metas_ventas_categorias` |
| **Estado** | Verificado en código — Downstream (Lectura analítica sobre `VEN-FACT`) |

---

## 1. Propósito de Negocio y Valor para PyMEs

`VEN-COMIS` permite estructurar incentivos comerciales mediante metas de venta (por vendedor, sucursal y categoría de producto), monitorear su cumplimiento diario y calcular liquidaciones periódicas de comisiones sobre ventas netas (aplicando la reversión proporcional de notas de crédito).

- **Para qué PyME / rubro aplica:** Empresas comerciales con fuerza de ventas comisionista, distribuidoras, concesionarias, retail multisucursal y equipos comerciales con objetivos mensuales o diarios.
- **Cuándo mostrarlo:** Cuando la PyME tiene vendedores con salario variable o supervisa cuotas comerciales por sucursal/categoría.
- **Cuándo ocultarlo o degradarlo:** Debe permanecer oculto en microempresas o negocios atendidos por el propio dueño sin esquema de comisiones ni metas por vendedor, activándose bajo demanda desde `Tienda Negocio360+`.

---

## 2. Flujo Operativo Principal

1. **Definición de reglas y categorías (`N3`):** El gerente configura las categorías de comisionistas (`/categorias-comisionistas`) y las reglas de comisión (`/comisiones-config`) mediante `MaestroController`.
2. **Carga de metas comerciales (`N3`):** Se fijan objetivos por vendedor (`/metas-ventas-vendedor`), por sucursal (`/metas-ventas-sucursales`) y, si la capacidad está activa, por categoría de producto (`/metas-ventas-categorias`).
3. **Seguimiento operativo (`N2`):** Durante el mes, el responsable comercial revisa el avance en `/metas-cumplimiento-diario` (`MetaVentaController@cumplimientoDiario`), que cruza ventas vigentes contra metas configuradas.
4. **Cierre y liquidación (`N2`):** Al cierre del período, desde `/liquidaciones-comisiones`, `LiquidacionComisionService::generar()` lee ventas y notas de crédito del rango de fechas y sucursales, aplica `ReglaComision`, revierte proporcionalmente las devoluciones (Duda #33) y persiste la `LiquidacionComision` reproducible.

```mermaid
flowchart LR
    A["Configurar Reglas y Categorias (/comisiones-config, /categorias-comisionistas)"] --> B["Definir Metas (/metas-ventas-vendedor, /metas-ventas-sucursales, /metas-ventas-categorias)"]
    B --> C["Ventas y Notas de Credito en VEN-FACT"]
    C --> D["Monitorear Avance Diario (/metas-cumplimiento-diario)"]
    C --> E["Generar Liquidacion de Comisiones (/liquidaciones-comisiones)"]
    E --> F["Calcular Comision Neta menos NC (LiquidacionComisionService::generar)"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/comisiones-config` | Comisiones | `Configuracion\MaestroController@index (comisiones-config)` (`app/Maestros/Definiciones/ReglaComisionMaestro.php`) | `comisiones.administrar` | — | `N3` | Agrupar en Comisiones |
| `/metas-ventas-categorias` | Metas por Categorías | `Configuracion\ConfiguracionAmpliadaController@metasCategorias` (`routes/web.php:1250`) | `metas_sucursal.metas` | `metas_ventas_categorias` | `N3` | Agrupar en Metas/Comisiones |
| `/metas-ventas-vendedor` | Metas por Vendedor | `Configuracion\MetaVentaController@vendedores` (`routes/web.php:1460`) | `metas_sucursal.metas` | — | `N3` | Agrupar en Metas/Comisiones |
| `/metas-ventas-sucursales` | Metas por Sucursales | `Configuracion\MetaVentaController@sucursales` (`routes/web.php:1462`) | `metas_sucursal.metas` | — | `N3` | Agrupar en Metas/Comisiones |
| `/metas-cumplimiento-diario` | Cumplimiento Metas Diarias | `Configuracion\MetaVentaController@cumplimientoDiario` (`routes/web.php:1467`) | `metas_sucursal.cumplimiento_diario` | — | `N2` | Reubicar a Reportes Comerciales |
| `/categorias-comisionistas` | Categorías Comisionistas | `Configuracion\MaestroController@index (categorias-comisionistas)` (`app/Maestros/Definiciones/CategoriaComisionistaMaestro.php`) | `comisiones.administrar` | — | `N3` | Agrupar en Comisiones |
| `/liquidaciones-comisiones` | Liquidaciones de Comisiones | `Ventas\LiquidacionComisionController@index` (`routes/web.php:1517`) | `comisiones.administrar` | — | `N2` | Sacar de Presupuestos hacia Comisiones |

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Configuracion/MetaVentaController.php` (292 líneas) — métodos de ruta: `vendedores`, `sucursales`, `cumplimientoDiario`.
- `app/Http/Controllers/Ventas/LiquidacionComisionController.php` (88 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Configuracion/MaestroController.php` (176 líneas) — métodos de ruta: `index (categorias-comisionistas)`, `index (comisiones-config)`, respaldado por `app/Maestros/Definiciones/CategoriaComisionistaMaestro.php` y `app/Maestros/Definiciones/ReglaComisionMaestro.php`.
- `app/Http/Controllers/Configuracion/ConfiguracionAmpliadaController.php` (503 líneas — controlador ampliado compartido) — método de ruta usado aquí: `metasCategorias`.

### Vistas Blade
- Comisiones y metas: `modulos.ventas.liquidaciones_comisiones.index`, `modulos.ventas.liquidaciones_comisiones.form`, `modulos.ventas.liquidaciones_comisiones.show`, `modulos.configuracion.metas.vendedores`, `modulos.configuracion.metas.sucursales`, `modulos.configuracion.metas.cumplimiento_diario`, `modulos.configuracion.ampliados.metas_categorias`, `modulos.configuracion.maestros.index`, `modulos.configuracion.maestros.form`, `modulos.configuracion.maestros.show`.
- Vistas co-ubicadas en `ConfiguracionAmpliadaController`: `modulos.configuracion.ampliados.{carta_qr,carta_qr_vista,categorias_proyectos,perfiles_financiamiento,plantillas_ddjj,presupuesto_gastos,promociones,terminos_pago,unidades_medida,zonas_envio}`.

### Servicios y métodos públicos clave
- `app/Services/Ventas/LiquidacionComisionService.php` (155 líneas): `generar(string $fechaDesde, string $fechaCierre, array $sucursalIds)` — calcula comisiones sobre ventas y reversión proporcional de notas de crédito (Duda #33).

### FormRequests
- `app/Http/Requests/SolicitudCatalogo.php`: catálogo genérico de reglas de validación (`adjunto.max`, `after_or_equal`, `alpha`, `array`, `between`, `boolean`, `date`, `date_format`, `email`, `exists`, `file`, `gt`, `gte`, `in`, `integer`, `lt`, `max`, `mimes`, `min`, `numeric`).

### Propiedad de Datos (Tablas y Modelos)

| Modo | Modelos y Tablas |
| :--- | :--- |
| **Escritura propia de `VEN-COMIS` (C/U/D)** | `LiquidacionComision` (`liquidaciones_comisiones`), `MetaVentaCategoria` (`metas_ventas_categorias`), `MetaVentaSucursal` (`metas_ventas_sucursales`), `MetaVentaVendedor` (`metas_ventas_vendedor`) *(más los maestros configurados vía `ReglaComisionMaestro` y `CategoriaComisionistaMaestro`)* |
| **Escrituras co-ubicadas en `ConfiguracionAmpliadaController` (C/U/D)** | `CartaQr` (`cartas_qr`), `CategoriaProyecto` (`categorias_proyectos`), `PerfilFinanciamiento` (`perfiles_financiamiento`), `PlantillaDdjj` (`plantillas_ddjj`), `PresupuestoGasto` (`presupuestos_gastos`), `Promocion` (`promociones`), `TerminoPago` (`terminos_pago`), `UnidadMedidaAlternativa` (`unidades_medida_alternativas`), `ZonaEnvio` (`zonas_envio`) |
| **Lectura (R)** | `Barrio` (`barrios`), `Bitacora` (`bitacora`), `CategoriaProducto` (`categorias_productos`), `CentroCosto` (`centros_costos`), `Ciudad` (`ciudades`), `CuentaGasto` (`cuentas_gastos`), `Empresa` (`empresas`), `LiquidacionComisionDetalle` (`liquidacion_comision_detalles`), `NotaCreditoVenta` (`notas_credito_venta`), `Producto` (`productos`), `ReglaComision` (`reglas_comision`), `Sucursal` (`sucursales`), `Usuario` (`usuarios`), `Venta` (`ventas`) |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `VEN-FACT` (`Venta`, `NotaCreditoVenta`), `CORE-MULTI` (`Empresa`, `Sucursal`, `Usuario`) y `CAT-PROD` (`CategoriaProducto`, `Producto`).
- **Quién lo consume (`Downstream`):** Consumo estrictamente analítico y gerencial (reporte de cumplimiento y liquidación de comisiones). No bloquea flujos críticos de caja ni facturación.
- **Alertas de acoplamiento y hotspots:**
  - **Bajo acoplamiento transaccional (`Downstream (Lectura)`):** `VEN-COMIS` nunca escribe en `Venta`, `NotaCreditoVenta` ni `TransaccionFondos`.
  - **Único punto compartido:** el método `metasCategorias` reside en `ConfiguracionAmpliadaController` (503 líneas), compartido con otros submódulos de Ventas y Configuración.

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede tocar:** `LiquidacionComisionController`, `LiquidacionComisionService`, `MetaVentaController`, `ReglaComisionMaestro.php`, `CategoriaComisionistaMaestro.php` y las vistas de `modulos.ventas.liquidaciones_comisiones.*` y `modulos.configuracion.metas.*`.
2. **NO puede escribir en tablas de `VEN-FACT` ni `FIN-TES`:** `VEN-COMIS` debe mantenerse estrictamente como consumidor de lectura sobre `Venta` y `NotaCreditoVenta`.
3. **NO puede alterar la fórmula de reversión de Notas de Crédito sin regresión:** cualquier ajuste en `LiquidacionComisionService::generar()` debe preservar el descuento proporcional de `NotaCreditoVenta` (Duda #33).
4. **NO puede editar otros métodos de `ConfiguracionAmpliadaController`:** al intervenir `metasCategorias`, no modificar `cartaQr`, `promociones`, `terminosPago` ni `zonasEnvio`.
5. **NO puede romper `MaestroController` genérico:** cualquier campo adicional en `/comisiones-config` o `/categorias-comisionistas` se configura en sus definiciones `*Maestro.php`, nunca hardcodeando excepciones en `MaestroController`.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Reproducibilidad por período:** ejecutar `LiquidacionComisionService::generar()` para un mismo rango de fechas y conjunto de sucursales sobre el mismo estado de ventas y NC debe producir montos deterministas y auditables.
- **Reversión proporcional de devoluciones (Duda #33):** las notas de crédito emitidas en el período descuentan proporcionalmente la base comisionable del vendedor para impedir comisiones sobre ventas devueltas.
- **Separación de metas:** las metas por vendedor, sucursal y categoría se consolidan sin alterar datos transaccionales de ventas.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Bloque1/ComisionesTiemposLinksTest.php
php artisan test tests/Feature/FaseP1/FaseP1ConfiguracionPlantillasMetasTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- **Ubicación incoherente en el menú actual:** `/liquidaciones-comisiones` está metida dentro de **Ventas → Presupuestos**, lo cual desorienta completamente al gerente comercial.
- **Reporte escondido en Configuración:** `/metas-cumplimiento-diario` es un reporte diario (`N2`), pero aparece dentro de **Configuración → Ventas** mezclado con pantallas de setup.
- **Capacidad parcial en Tienda:** solo `/metas-ventas-categorias` tiene capacidad en `Tienda Negocio360+` (`metas_ventas_categorias`), mientras las otras 6 rutas quedan visibles incluso para comercios que no pagan comisiones.

### Plan concreto de UX y `Tienda Negocio360+`
- **Nivel `N2` (Operación y Reportes Comerciales):** sacar `/liquidaciones-comisiones` de Presupuestos y moverlo a un submenú dedicado **Comisiones y Metas**; reubicar `/metas-cumplimiento-diario` en **Reportes Comerciales**.
- **Nivel `N3` (Configuración de Comisiones y Metas):** agrupar las 5 pantallas de configuración (`/comisiones-config`, `/categorias-comisionistas`, `/metas-ventas-vendedor`, `/metas-ventas-sucursales`, `/metas-ventas-categorias`) en una sola sección ordenada dentro de Configuración Comercial.
- **Activación en `Tienda Negocio360+`:** unificar todo el submódulo `VEN-COMIS` (las 7 rutas) bajo un add-on activable **Comisiones y Metas Comerciales** (extendiendo o envolviendo la capacidad `metas_ventas_categorias`), oculto por defecto en el perfil PyME Básico.
