# FIN-CXP — Pagos, Cuentas a Pagar y Anticipos a Proveedores

| Campo | Valor |
| :--- | :--- |
| **ID** | `FIN-CXP` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Bloque Dev 2` *(por código real en `Compras/`)* o migrar a `Dev 3` |
| **Rol principal** | Finanzas / Tesorería (`N1`) |
| **Nivel UX** | `N1` (Operación diaria) con pantallas de control `N2` |
| **Rutas totales** | `9` (principal: `/pagos/crear`) |
| **Capacidades Tienda** | Ninguna (incluido en Core PyME) |
| **Estado** | Verificado en código — Hotspot de acoplamiento y carpeta alojada en `Compras/` |

## 1. Propósito de Negocio y Valor para PyMEs

`FIN-CXP` controla las obligaciones financieras con proveedores y acreedores: agenda de vencimientos de cuentas a pagar, emisión y confirmación de órdenes de pago, anticipos a proveedores y su aplicación posterior a compras, notas de crédito recibidas por devoluciones o descuentos, reporte de retenciones en compras y liquidaciones de procesadoras de tarjetas/medios de pago.

- **Qué resuelve:** evita atrasos y duplicación de pagos a proveedores, controla con precisión cuándo un anticipo ya salió de caja pero aún no redujo una factura específica, y reconcilia comisiones, IVA y retenciones cobradas por procesadoras de pagos.
- **Para qué PyME / rubro aplica:** aplica de forma transversal a **toda PyME** que compra mercaderías, insumos o servicios a crédito, paga anticipos o cobra con tarjetas (comercios, distribuidoras, gastronomía, servicios e industrias).
- **Cuándo mostrarlo / ocultarlo:**
  - **Mostrar por defecto (`N1`):** `/pagos/crear` y `/cuentas-pagar` (unificado sin duplicar menú).
  - **Mostrar en segundo nivel (`N2`):** `/pagos`, `/anticipos-proveedores`, `/anticipos-proveedores/crear`, `/notas-credito-proveedores`, `/retenciones-compras` y `/liquidaciones-procesadoras` (reubicable a Tesorería/Finanzas para PyMEs que operan con POS/tarjetas).

## 2. Flujo Operativo Principal

1. **Generación de obligación:** una compra a crédito en `COM-OP` (o pasivos laborales de `RRHH-NOM` visibles en cuentas a pagar) crea cuotas y saldos pendientes en `Compra` / `CompraCuota`.
2. **Anticipos opcionales:** si se entrega dinero antes de facturar, en `/anticipos-proveedores/crear` `AnticipoProveedorService::crear()` saca fondos vía `TransaccionFondos` sin rebajar aún una factura, y luego `aplicar()` imputa el saldo contra una compra a crédito.
3. **Ajustes por devolución o procesadora:** las notas de crédito recibidas se registran en `/notas-credito-proveedores` (`DevolucionCompraService`) reduciendo deuda, IVA crédito y stock si corresponde; las comisiones de tarjetas se registran en `/liquidaciones-procesadoras` (`LiquidacionProcesadoraService`).
4. **Emisión y confirmación del pago:** desde `/cuentas-pagar` o `/pagos/crear`, `PagosService::registrarPago()` y `confirmarPago()` ejecutan las transiciones de estado del pago, imputan `PagoProveedorDetalle`, registran `PagoProveedorForma` y descuentan fondos en `TransaccionFondos`.
5. **Contabilización y reporting:** los eventos disparan asientos en `ContabilizadorDocumentos`, las retenciones practicadas se consultan en `/retenciones-compras` y la posición de deuda alimenta `FIN-EST`.

```mermaid
flowchart LR
    A["Compra a credito (COM-OP)"] --> B["Vencimientos (/cuentas-pagar)"]
    C["Anticipo (/anticipos-proveedores/crear)"] --> D["Aplicacion a compra"]
    D --> B
    E["NC recibida (/notas-credito-proveedores)"] --> B
    B --> F["Registrar y confirmar pago (/pagos/crear)"]
    F --> G["PagosService: transiciones y saldos"]
    G --> H["Salida en TransaccionFondos (FIN-TES)"]
    G --> I["Asiento via ContabilizadorDocumentos (CONT-GEN)"]
    J["Liquidaciones procesadoras (/liquidaciones-procesadoras)"] --> A
    H --> K["Estados financieros y flujo (FIN-EST)"]
```

## 3. Pantallas y Rutas del Submódulo

Todas las 9 rutas verificadas en `routes/web.php` para `FIN-CXP`:

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/pagos/crear` | Registrar Pago | `Compras\PagoProveedorController@create` (`routes/web.php:710`) | `pagos.crear` | — | `N1` | Conservar acceso rápido en Compras y Finanzas |
| `/pagos` | Listar Pagos | `Compras\PagoProveedorController@index` (`routes/web.php:706`) | `pagos.ver` | — | `N2` | Conservar en Pagos |
| `/cuentas-pagar` | Cuentas a Pagar | `Compras\PagoProveedorController@cuentasPagar` (`routes/web.php:718`) | `cuentas_pagar.ver` | — | `N1` | Fusionar duplicado con Finanzas (solape con `/finanzas/cuentas-pagar`) |
| `/anticipos-proveedores/crear` | Registrar Anticipo | `Compras\AnticipoProveedorController@create` (`routes/web.php:480`) | `anticipos_pago.crear` | — | `N2` | Agrupar en Proveedores/Pagos |
| `/anticipos-proveedores` | Listar Anticipos | `Compras\AnticipoProveedorController@index` (`routes/web.php:476`) | `anticipos_pago.ver` | — | `N2` | Agrupar en Proveedores/Pagos |
| `/notas-credito-proveedores` | Notas de Crédito Recibidas | `Compras\NotaCreditoCompraController@index` (`routes/web.php:489`) | `compras.notas_credito` | — | `N2` | Conservar en Compras/Proveedores |
| `/retenciones-compras` | Notas Retención Impuestos | `Ventas\NotaRetencionVentaController@reporteCompras` (`routes/web.php:1553`) | `retenciones_empresa.ver` | — | `N2` | Conservar en Compras/Fiscal |
| `/liquidaciones-procesadoras` | Liquidaciones Procesadoras | `Compras\LiquidacionProcesadoraController@index` (`routes/web.php:1570`) | `liquidaciones_procesadoras.administrar` | — | `N2` | Evaluar reubicación a Tesorería/Finanzas |
| `/finanzas/cuentas-pagar` | Cuentas a Pagar | `Compras\PagoProveedorController@cuentasPagar` (`routes/web.php:670`) | `cuentas_pagar.ver` | — | `N1` | Fusionar duplicado con Compras (solape con `/cuentas-pagar`) |

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales y líneas
- `app/Http/Controllers/Compras/PagoProveedorController.php` (**643 líneas**) — métodos usados: `create`, `cuentasPagar`, `index`.
- `app/Http/Controllers/Compras/AnticipoProveedorController.php` (**125 líneas**) — métodos usados: `create`, `index`.
- `app/Http/Controllers/Compras/NotaCreditoCompraController.php` (**133 líneas**) — métodos usados: `index`.
- `app/Http/Controllers/Compras/LiquidacionProcesadoraController.php` (**83 líneas**) — métodos usados: `index`.
- `app/Http/Controllers/Ventas/NotaRetencionVentaController.php` (**217 líneas**, compartido con `FIN-CXC`) — método usado: `reporteCompras`.

### Servicios y métodos públicos clave
- `app/Services/Compras/PagosService.php` (**334 líneas**):
  - `registrarPago(array $datos)`
  - `confirmarPago(int $pagoId, string $estadoDestino = 'confirmado')`
  - `anularPago(int $pagoId, string $motivo)`
- `app/Services/Compras/AnticipoProveedorService.php` (**154 líneas**):
  - `crear(array $datos, int $usuarioId, int $tenantId)`
  - `aplicar(AnticipoProveedor $anticipo, int $compraId, string $monto, ...)`
  - `revertirAplicacion(AnticipoAplicacion $aplicacion)`
  - `anular(AnticipoProveedor $anticipo, int $usuarioId)`
- `app/Services/Compras/DevolucionCompraService.php` (**339 líneas**):
  - `registrar(Compra $compra, array $datos, int $usuarioId)`
  - `registrarIndependiente(array $datos, int $usuarioId)`
- `app/Services/Compras/LiquidacionProcesadoraService.php` (**140 líneas**):
  - `calcular(ProcesadoraPago $procesadora, string $montoTransacciones, ...)`
  - `registrar(array $datos, int $usuarioId)`
- `app/Services/Numeracion/NumeradorDocumentoService.php` (**43 líneas**):
  - `proximo(int $tenantId, string $tipo)`
  - `siguiente(int $tenantId, string $tipo, string $prefijo, int $ancho = 6)`

### FormRequests
- No existen `FormRequest` dedicados registrados para `FIN-CXP` (`requests: {}`).

### Vistas Blade
- **Pagos:** `modulos.compras.pagos.create`, `modulos.compras.pagos.cuentas_pagar`, `modulos.compras.pagos.index`, `modulos.compras.pagos.show`.
- **Anticipos:** `modulos.compras.anticipos.create`, `modulos.compras.anticipos.index`, `modulos.compras.anticipos.show`.
- **Notas de crédito recibidas:** `modulos.compras.notas_credito.create`, `modulos.compras.notas_credito.index`, `modulos.compras.notas_credito.show`.
- **Liquidaciones de procesadoras:** `modulos.compras.liquidaciones_procesadoras.form`, `modulos.compras.liquidaciones_procesadoras.index`.
- **Retenciones:** `modulos.compras.retenciones.index` *(además del resto de vistas del controlador compartido `NotaRetencionVentaController`: `modulos.ventas.notas_retencion.form`, `index`, `reporte_ventas`)*.

### Propiedad de Datos (Escritura vs. Lectura)
- **Escritura (`C/U/D`):**
  - `PagoProveedor` (`pagos_proveedores`), `PagoProveedorDetalle` (`pago_proveedor_detalles`), `PagoProveedorForma` (`pago_proveedor_formas`)
  - `AnticipoProveedor` (`anticipos_proveedores`), `AnticipoAplicacion` (`anticipo_aplicaciones`)
  - `NotaCreditoCompra` (`notas_credito_compra`), `NotaCreditoCompraAplicacion` (`nota_credito_compra_aplicaciones`)
  - `LiquidacionProcesadora` (`liquidaciones_procesadoras`)
  - `Compra` (`compras`) *(escrita por `LiquidacionProcesadoraService::registrar()`)*
  - `TransaccionFondos` (`transacciones_fondos`) *(escritura directa desde `PagosService`, `AnticipoProveedorService` y `DevolucionCompraService`)*
  - `NotaRetencionVenta` (`notas_retencion_venta`) *(presente en el controlador compartido `NotaRetencionVentaController`)*
- **Lectura (`R`):**
  - `Compra` (`compras`), `CompraCuota` (`compra_cuotas`), `Contacto` (`contactos`), `GrupoContacto` (`grupos_contactos`)
  - `CuentaFondos` (`cuentas_fondos`), `FormaPago` (`formas_pago`), `Moneda` (`monedas`), `ProcesadoraPago` (`procesadoras_pagos`)
  - `Almacen` (`almacenes`), `Producto` (`productos`), `CentroCosto` (`centros_costos`), `Empresa` (`empresas`), `Proyecto` (`proyectos`), `Sucursal` (`sucursales`), `Usuario` (`usuarios`)
  - `LiquidacionSalario` (`liquidaciones_salarios`), `DesvinculacionEmpleado` (`desvinculaciones_empleados`) *(leídas desde `PagoProveedorController`)*, `Venta` (`ventas`).

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** `COM-OP` (`Compra`, `CompraCuota`), `CAT-CONT` (`Contacto`), `FIN-TES` (`CuentaFondos`, `ProcesadoraPago`, `TransaccionFondos`), `RRHH-NOM` (lectura de `LiquidacionSalario` y `DesvinculacionEmpleado` en `PagoProveedorController`), `ContabilizadorDocumentos` (`CONT-GEN`).
- **Quién lo consume:** `FIN-EST` (lee saldos y egresos), `FIN-TES` (`ChequeEmitidoController` lee `PagoProveedorForma` y `AnticipoProveedor`), `CONT-GEN` (asientos de pagos, anticipos y NC) y `CONT-IVA` (impacto fiscal de retenciones y NC).
- **Alertas críticas de acoplamiento y hotspots:**
  1. **Ubicación real de código en `Compras/`:** todos los controladores y servicios de pagos (`PagoProveedorController` de 643 líneas, `AnticipoProveedorController`, `NotaCreditoCompraController`, `LiquidacionProcesadoraController` y sus servicios) viven físicamente en `Controllers/Compras/` y `Services/Compras/`, generando frontera compartida entre `Bloque Dev 2` (Compras) y `Bloque Dev 3` (Finanzas).
  2. **Hotspot `TransaccionFondos` (17 escritores):** `PagosService`, `AnticipoProveedorService` y `DevolucionCompraService` escriben directo en `TransaccionFondos`.
  3. **Cruce con `Ventas/` para retenciones:** `/retenciones-compras` vive en `Ventas\NotaRetencionVentaController@reporteCompras`.
  4. **Escritura cruzada en `Compra`:** `LiquidacionProcesadoraService` escribe directamente en el modelo `Compra` para registrar la factura de comisión de la procesadora.
  5. **Duplicado de rutas unificado en controlador:** `/cuentas-pagar` y `/finanzas/cuentas-pagar` ya comparten `PagoProveedorController@cuentasPagar`.

### Reglas de aislamiento para trabajo con 3 Devs + IA
1. **SÍ puede tocar una IA:** lógica de `PagosService`, `AnticipoProveedorService`, `DevolucionCompraService` y `LiquidacionProcesadoraService`, vistas `modulos.compras.pagos.*`, `anticipos.*`, `notas_credito.*` y `liquidaciones_procesadoras.*`, respetando contratos existentes.
2. **NO puede mover carpetas ni namespaces unilateralmente:** prohibido mover `Controllers/Compras/PagoProveedor*` o `Services/Compras/PagosService` a `Finanzas/` sin coordinar `Dev 2` y `Dev 3`.
3. **NO puede alterar la fórmula fiscal de `LiquidacionProcesadoraService` sin test de regresión:** la fórmula de comisión, IVA (`com - round(com / 1.1)`) y retención renta es exacta y verificada en tests fiscales.
4. **NO puede modificar la tabla `TransaccionFondos` ni saltarse las transiciones de `PagosService`:** toda confirmación o anulación de pago debe pasar por `confirmarPago()` / `anularPago()`; nunca cambiar el estado de `PagoProveedor` directo con `update()`.
5. **NO puede modificar métodos de retenciones de ventas en `NotaRetencionVentaController`:** al trabajar `/retenciones-compras`, limitar los cambios estrictamente a `reporteCompras` y `modulos.compras.retenciones.index`.

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Máquina de estados de pagos:** las transiciones en `PagosService` (borrador/pendiente -> confirmado -> anulado) deben mantener integridad absoluta entre `PagoProveedor`, saldo de `Compra` / `CompraCuota` y movimientos en `TransaccionFondos`.
- **Anticipos vs. deuda:** al crear un anticipo sale dinero de la cuenta de fondos pero **no** cambia la deuda de facturas; la deuda solo baja al ejecutar `AnticipoProveedorService::aplicar()` y se restaura exactamente con `revertirAplicacion()`.
- **Notas de crédito por devolución:** `DevolucionCompraService` debe mantener coherencia entre salida de stock (`devolucion_compra`), rebaja de IVA crédito y reducción del saldo pendiente de la compra.
- **Exactitud en liquidaciones de procesadoras:** comisión bruta, IVA incluido, comisión neta y retención de renta deben cuadrar exactamente al centavo/guaraní.

### Cobertura de pruebas verificada
```bash
php artisan test tests/Feature/Brechas/ComprasAnticiposNotasCreditoTest.php
php artisan test tests/Feature/Compras/AnticipoFichaTest.php
php artisan test tests/Feature/Compras/CuentasPagarFichaTest.php
php artisan test tests/Feature/Compras/ListaPagosFichaTest.php
php artisan test tests/Feature/Compras/NotaCreditoCompraFichaTest.php
php artisan test tests/Feature/Fase6/CuentasPagarTest.php
php artisan test tests/Feature/Fase6/PagosTransicionesTest.php
php artisan test tests/Feature/FaseP3/FaseP3FiscalRetencionesProcesadorasTest.php
```

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones específicas observadas
- **Entrada duplicada en menú:** `Cuentas a Pagar` aparece tanto en `Compras > Proveedores` (`/cuentas-pagar`) como en `Finanzas > Resultados` (`/finanzas/cuentas-pagar`) ejecutando el mismo método.
- **Acciones separadas de crear y listar:** `Registrar Anticipo` (`/anticipos-proveedores/crear`) y `Listar Anticipos` (`/anticipos-proveedores`) ocupan dos líneas del menú cuando el patrón moderno es un listado con botón primario `+ Nuevo anticipo`.
- **Ubicación poco intuitiva de `Liquidaciones Procesadoras`:** actualmente escondida en `Compras > Consignaciones y Más` cuando el dueño o tesorero la busca en Finanzas/Tesorería junto a bancos y cobros con tarjeta.
- **Tamaño de `PagoProveedorController` (643 líneas):** concentra creación, listado, cuentas a pagar y lectura de nómina/desvinculaciones, elevando el costo de mantenimiento visual y funcional.

### Plan concreto de UX y Tienda Negocio360+
- **Ubicación recomendada:** centralizar la gestión de egresos en **Finanzas > Pagos a Proveedores** (manteniendo acceso rápido a `/pagos/crear` desde Compras y dejando `/cuentas-pagar` como alias sin duplicarlo en el sidebar). Mover `Liquidaciones Procesadoras` a **Finanzas > Tesorería** sin cambiar su URL `/liquidaciones-procesadoras`.
- **Divulgación progresiva (`N1` / `N2` / `N3`):**
  - `N1` (visible siempre): `Registrar Pago` (`/pagos/crear`), `Cuentas a Pagar` (`/finanzas/cuentas-pagar`).
  - `N2` (en submenú de Pagos / Tesorería): `Listar Pagos` (`/pagos`), `Anticipos a Proveedores` (`/anticipos-proveedores`, absorbiendo el botón a `/anticipos-proveedores/crear`), `Notas de Crédito Recibidas` (`/notas-credito-proveedores`), `Retenciones Compras` (`/retenciones-compras`) y `Liquidaciones Procesadoras` (`/liquidaciones-procesadoras`).
  - `N3`: no requiere entradas `N3` dedicadas.
- **Activación en `Tienda Negocio360+`:** submódulo **100% Core PyME** sin pagos adicionales; opcionalmente ocultar `Liquidaciones Procesadoras` en el onboarding si la empresa declara que no cobra con tarjetas/POS, mostrándolo automáticamente apenas configure una `ProcesadoraPago`.
