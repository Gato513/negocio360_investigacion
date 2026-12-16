# COM-REP — Reportes de Compras, Gastos y Centros de Costo

| Campo | Valor |
| :--- | :--- |
| **ID** | `COM-REP` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Bloque Dev 2` |
| **Rol principal** | Dueño / Contador |
| **Nivel UX** | `N1` (entrada principal) / `N2` (centro de reportes) / `N3` (campañas) |
| **Rutas totales** | 13 |
| **Capacidades Tienda** | — |
| **Estado** | Verificado en código — Divergencia Real en Libro de Compras |

---

## 1. Propósito de Negocio y Valor para PyMEs

`COM-REP` agrupa los 13 reportes operativos, analíticos y fiscales del ciclo de compras y egresos, permitiendo al dueño y al contador entender en qué se gasta el dinero de la PyME por producto, proveedor, marca, cuenta de gasto, centro de costo, cuenta de fondos y libro legal de compras.

- **Qué resuelve:**
  - Brinda una consulta diaria consolidada de compras registradas (`/compras`) y egresos (`/compras/egresos`).
  - Permite desglosar el gasto por dimensiones analíticas clave (productos, ítems comprados, cuentas de gasto, centros de costo, matriz pivote, marcas, proveedores, campañas y cuentas de fondos).
  - Expone el `Libro de Compras` (`/compras/libro-compras`) para conciliación fiscal e IVA.
- **Para qué PyME / rubro aplica:**
  - **Universal:** Toda PyME necesita controlar sus compras y gastos mensuales.
  - **Contable / Gerencial (`N2`):** Empresas que gestionan presupuestos por centro de costo, análisis matricial (`Pivote Gastos y Centros`) o reportes para contador.
  - **Vertical (`N3`):** `Compras por Campañas` solo aporta valor a empresas que ejecutan campañas comerciales/agrícolas/marketing activas.
- **Cuándo mostrarlo / ocultarlo:**
  - **Mostrar en `N1`:** Solo el acceso unificado `Reportes de Compras` (`/compras`) en el menú principal.
  - **Agrupar en `N2`:** Los 10 reportes analíticos restantes deben vivir dentro de un **Centro de Reportes de Compras** (pestañas o selector) en lugar de inflar el sidebar con 13 enlaces.
  - **Ocultar en `N3`:** `Compras por Campañas` salvo que la empresa use campañas activas.
  - **Unificar duplicado:** Consolidar el acceso a `Libro de Compras` con Contabilidad (`/contabilidad/libro-compras`) resolviendo primero la divergencia de controladores.

---

## 2. Flujo Operativo Principal

1. **Ingreso al centro de reportes:** El usuario (dueño, administrador o contador) accede a `/compras` (`CompraController@index`) o elige un reporte analítico específico gestionado por `ReporteCompraController@__invoke`.
2. **Selección de filtros transversales:** Se filtran compras por rango de fechas, empresa, sucursal, proveedor (`Contacto`), producto, categoría, marca, cuenta de gasto, centro de costo, moneda o cuenta de fondos.
3. **Ejecución del reporte especializado:** Cada ruta invoca su clase de reporte en `Reportes/Compras/*` (11 clases) o su controlador dedicado (`EgresoReporteController`, `CompraCampanaController`, `CompraController@libroCompras`).
4. **Visualización tabular o matricial:** Los resultados se renderizan en la vista estándar `modulos.compras.reportes.reporte`, en formato pivote (`modulos.compras.reportes.matriz`) o en la vista de campañas (`modulos.compras.reportes.por_campanas`).
5. **Control fiscal y toma de decisiones:** El contador contrasta `/compras/libro-compras` contra el módulo de Contabilidad (`CONT-IVA`), mientras la gerencia audita desvíos de gastos por proveedor y centro de costo.

```mermaid
flowchart LR
    A["Usuario Dueño o Contador"] --> B["Entrada Principal /compras"]
    B --> C["Filtros por Fecha, Sucursal, Proveedor y Centro de Costo"]
    C --> D{"Tipo de Reporte"}
    D -- "Analitico 9 rutas" --> E["ReporteCompraController y Reportes/Compras"]
    D -- "Egresos" --> F["EgresoReporteController"]
    D -- "Campanas N3" --> G["CompraCampanaController"]
    D -- "Fiscal" --> H["CompraController@libroCompras"]
    E --> I["Vista reporte o matriz pivote"]
    F --> I
    G --> J["Vista por_campanas"]
    H --> K["Conciliacion con /contabilidad/libro-compras"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/compras` | Reportes de Compras | `Compras\CompraController@index` (`routes/web.php:675`) | `compras.ver` | — | `N1` | Conservar como entrada principal de reportes |
| `/compras/por-productos` | Compras por Productos | `Compras\ReporteCompraController@__invoke` (`routes/web.php:655`) | `compras.lista_productos` | — | `N2` | Agrupar en centro de reportes Compras |
| `/compras/por-gastos` | Compras por Cuentas Gastos | `Compras\ReporteCompraController@__invoke` (`routes/web.php:657`) | `compras.gastos` | — | `N2` | Agrupar en centro de reportes Compras |
| `/compras/por-centros-costos` | Compras por Centros Costos | `Compras\ReporteCompraController@__invoke` (`routes/web.php:660`) | `compras.ver` | — | `N2` | Agrupar en centro de reportes Compras |
| `/compras/detalle-items` | Detalle de Ítems Comprados | `Compras\ReporteCompraController@__invoke` (`routes/web.php:661`) | `compras.items_comprados` | — | `N2` | Agrupar en centro de reportes Compras |
| `/compras/gastos-combinado` | Gastos Combinado | `Compras\ReporteCompraController@__invoke` (`routes/web.php:658`) | `compras.gastos` | — | `N2` | Agrupar en centro de reportes Compras |
| `/compras/pivote-centros-costos` | Pivote Gastos y Centros | `Compras\ReporteCompraController@__invoke` (`routes/web.php:662`) | `compras.pivot_gastos` | — | `N2` | Agrupar en centro de reportes Compras |
| `/compras/por-marcas` | Compras por Marcas | `Compras\ReporteCompraController@__invoke` (`routes/web.php:663`) | `compras.marcas` | — | `N2` | Agrupar en centro de reportes Compras |
| `/compras/por-proveedores` | Compras por Proveedores | `Compras\ReporteCompraController@__invoke` (`routes/web.php:664`) | `compras.proveedores` | — | `N2` | Agrupar en centro de reportes Compras |
| `/compras/por-campanas` | Compras por Campañas | `Compras\CompraCampanaController@index` (`routes/web.php:665`) | `compras.campanas` | — | `N3` | Ocultar salvo campañas activas |
| `/compras/por-cuentas-fondos` | Compras por Cuenta Fondos | `Compras\ReporteCompraController@__invoke` (`routes/web.php:666`) | `compras.cheques_emitidos` | — | `N2` | Agrupar en centro de reportes Compras |
| `/compras/egresos` | Reportes de Egresos | `Compras\EgresoReporteController@__invoke` (`routes/web.php:494`) | `compras.egresos` | — | `N2` | Agrupar en centro de reportes Compras |
| `/compras/libro-compras` | Libro de Compras | `Compras\CompraController@libroCompras` (`routes/web.php:671`) | `libros_iva.compras` | — | `N2` | Fusionar duplicado con Contabilidad (`/contabilidad/libro-compras`) |

*Verificación de código: `Verificado` en las 13 rutas. Estado: `Mantener URL exacta` en 12 rutas y `Mantener URL o alias` en `/compras/libro-compras`.*

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Compras/CompraController.php` (453 líneas) — métodos usados en `COM-REP`: `index`, `libroCompras` (controlador compartido con `COM-OP`).
- `app/Http/Controllers/Compras/ReporteCompraController.php` (125 líneas) — método `__invoke` (despacha 9 reportes de `Reportes/Compras/*`).
- `app/Http/Controllers/Compras/EgresoReporteController.php` (64 líneas) — método `__invoke`.
- `app/Http/Controllers/Compras/CompraCampanaController.php` (56 líneas) — método `index`.

### Vistas Blade
- `modulos.compras.reportes.reporte` (plantilla compartida de reportes tabulares)
- `modulos.compras.reportes.matriz` (reporte pivote de gastos y centros de costo)
- `modulos.compras.reportes.por_campanas`
- *Vistas adicionales del controlador compartido `CompraController`:* `modulos.compras.compras.create`, `modulos.compras.compras.show`.

### Servicios y métodos públicos clave
Los reportes de `COM-REP` son consultas de solo lectura apoyadas en `Reportes/Compras/*` (11 clases). Por compartir `CompraController`, el perfil enlaza los servicios del módulo de compras:
- `app/Services/Compras/ComprasService.php` (748 líneas): `registrarCompra`, `guardarCompra`, `confirmarCompra`, `confirmarRecepcion`, `anularRecepcion`, `anularCompra`, `convertirOrdenEnCompra`.
- `app/Services/Compras/CompraPendienteException.php` (17 líneas).
- `app/Services/Importacion/ImportadorPlanilla.php` (187 líneas): `definicion`, `guardarArchivo`, `ruta`, `descartar`, `leerFilas`, `importar`.
- `app/Services/Numeracion/NumeradorDocumentoService.php` (43 líneas): `proximo`, `siguiente`.

### FormRequests
- No existen clases `FormRequest` dedicadas en el perfil de `COM-REP` (filtros de consulta gestionados por request HTTP estándar).

### Propiedad de datos (Tablas / Modelos)
- **Escritura (`C/U/D`):**
  - *Los controladores de reporte (`ReporteCompraController`, `EgresoReporteController`, `CompraCampanaController`) tienen **0 escrituras**.*
  - *Tablas de escritura asociadas al servicio compartido `ComprasService` (propiedad operativa de `COM-OP`):* `Compra (compras)`, `CompraDetalle (compra_detalles)`, `CompraPago (compra_pagos)`, `RecepcionCompra (recepciones_compra)`, `RecepcionCompraDetalle (recepcion_compra_detalles)`, `TransaccionFondos (transacciones_fondos)`.
- **Lectura (`R`):**
  - `Almacen (almacenes)`, `AnticipoProveedor (anticipos_proveedores)`, `CategoriaProducto (categorias_productos)`, `CentroCosto (centros_costos)`, `Contacto (contactos)`, `CuentaFondos (cuentas_fondos)`, `CuentaGasto (cuentas_gastos)`, `Empresa (empresas)`, `FormaPago (formas_pago)`, `Marca (marcas)`, `Moneda (monedas)`, `NotaCreditoCompra (notas_credito_compra)`, `OrdenCompra (ordenes_compra)`, `Producto (productos)`, `Proyecto (proyectos)`, `Sucursal (sucursales)`, `TipoCampana (tipos_campana)`, `Usuario (usuarios)`.

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `COM-OP` (documentos, detalles y recepciones de compra), `CORE-MAESTROS` (empresas, sucursales, monedas, cuentas de gasto, centros de costo, formas de pago).
- **Quién lo consume (`Downstream`):** Dueño, Gerencia y Contabilidad (`CONT-IVA` para conciliación fiscal).
- **Alertas de acoplamiento y hotspots:**
  1. **Divergencia Real en Código (`Libro de Compras`):** `/compras/libro-compras` ejecuta `Compras\CompraController@libroCompras`, que es una implementación distinta a `LibroFiscalController@libroCompras` en `/contabilidad/libro-compras`. Esto crea riesgo crítico de discrepancias en bases imponibles, IVA crédito o notas de crédito entre ambos libros.
  2. **Plantilla transversal `modulos.compras.reportes.reporte`:** Esta misma vista Blade es reutilizada no solo por `COM-REP`, sino también por `STK-INV`, `STK-LOG`, `STK-TUR` (`ReporteStockController`) y `PRD-TALLER` (`OrdenProduccionController`). Un cambio no retrocompatible en esa vista rompe reportes en tres módulos distintos.
  3. **Acoplamiento de `CompraController`:** Mezcla operación (`COM-OP`) y reportes (`index`, `libroCompras`), acumulando 453 líneas.

### Reglas concretas para trabajo asistido por IA (3 Devs + IA)
- **SÍ puede tocar:** Clases de `Reportes/Compras/*`, filtros y columnas dentro de `ReporteCompraController`, `EgresoReporteController` y `CompraCampanaController`, siempre verificando `ReportesComprasContratoTest` y `ReportesComprasFiltrosTest`.
- **SÍ puede consolidar:** Unificar la fuente de cálculo de `CompraController@libroCompras` para delegar en la misma consulta/servicio que `LibroFiscalController@libroCompras`, manteniendo ambas URLs funcionales.
- **NO puede escribir datos:** Ninguna ruta de `COM-REP` puede mutar tablas de negocio ni ejecutar efectos secundarios al consultar un reporte.
- **NO puede romper `modulos.compras.reportes.reporte`:** Cualquier cambio en esa vista compartida exige pruebas de regresión en Compras, Stock y Producción.
- **NO puede eliminar permisos `can:` granulares ni URLs:** Mantener intactos los 11 permisos (`compras.ver`, `compras.gastos`, `compras.pivot_gastos`, `libros_iva.compras`, etc.) y las 13 rutas verificadas.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
1. **Paridad fiscal exacta entre Libros de Compras:** Los totales gravados, exentos, IVA crédito y documentos incluidos en `/compras/libro-compras` deben coincidir exactamente con `/contabilidad/libro-compras`.
2. **Consistencia de contratos y filtros de reportes:** Cada reporte de `COM-REP` debe respetar estrictamente el aislamiento multi-tenant, el rango de fechas, la sucursal y los filtros aplicados sin mezclar compras anuladas como vigentes.
3. **Solo lectura garantizada:** Las consultas analíticas nunca deben alterar estados ni saldos de compras, stock o tesorería.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Compras/ListaComprasFichaTest.php
php artisan test tests/Feature/Fase6/ReportesComprasContratoTest.php
php artisan test tests/Feature/Fase6/ReportesComprasFiltrosTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- Exponer 13 entradas planas en el subgrupo `Reportes` del menú `Compras` abruma a una PyME pequeña y diluye el acceso al listado operativo diario (`/compras`).
- El usuario encuentra `Libro de Compras` en dos lugares (`Compras` y `Contabilidad`) con implementaciones divergentes, generando desconfianza ante el contador.
- `Compras por Campañas` aparece visible incluso en empresas que no utilizan campañas.
- Permiso anómalo para la UX: `/compras/por-cuentas-fondos` depende del permiso `compras.cheques_emitidos`, lo que puede confundir al administrador al asignar roles.

### Plan concreto de ubicación, divulgación progresiva y Tienda Negocio360+
- **Nivel `N1` (menú `Compras`):** Mantener una única entrada visible `Reportes de Compras` (`/compras`), desde donde el usuario consulta sus compras diarias y accede al catálogo de reportes.
- **Nivel `N2` (Centro de Reportes de Compras):** Agrupar en pestañas/tarjetas las 10 vistas analíticas (`/compras/por-productos`, `/compras/por-gastos`, `/compras/por-centros-costos`, `/compras/detalle-items`, `/compras/gastos-combinado`, `/compras/pivote-centros-costos`, `/compras/por-marcas`, `/compras/por-proveedores`, `/compras/por-cuentas-fondos`, `/compras/egresos`).
- **Unificación fiscal (`N2`):** Fusionar en navegación `Libro de Compras` con Contabilidad (`/contabilidad/libro-compras`) manteniendo `/compras/libro-compras` como alias/acceso compatible una vez unificada la lógica de cálculo.
- **Nivel `N3` (divulgación condicional):** Ocultar `/compras/por-campanas` salvo cuando la empresa tenga campañas comerciales activas.
- **Tienda Negocio360+:** No requiere capacidad de pago para el bloque core; solo condicionar la visibilidad de `Compras por Campañas` a la activación de campañas.
