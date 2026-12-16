# COM-OP — Compras, Órdenes, Licitaciones e Importaciones

| Campo | Valor |
| :--- | :--- |
| **ID** | `COM-OP` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Bloque Dev 2` |
| **Rol principal** | Comprador / Admin |
| **Nivel UX** | `N1` (operación base) / `N2` (operaciones avanzadas por vertical) |
| **Rutas totales** | 6 |
| **Capacidades Tienda** | `canjes`, `consignaciones`, `importaciones`, `licitaciones_compra` |
| **Estado** | Verificado en código — Hotspot Multi-Escritor |

---

## 1. Propósito de Negocio y Valor para PyMEs

`COM-OP` centraliza todo el ciclo de abastecimiento de una PyME: desde la solicitud formal mediante órdenes de compra hasta el registro de facturas de compra, recepción de mercadería (inmediata o diferida), devoluciones/anulaciones y modalidades especializadas de aprovisionamiento (licitaciones, consignaciones entrantes, importaciones y canjes).

- **Qué resuelve:**
  - Registra facturas de compra de mercadería y gastos, actualizando existencias y costo promedio ponderado al recibir los bienes.
  - Ordena el flujo previo de autorización y conversión de `Órdenes de Compra` en facturas confirmadas.
  - Cubre escenarios complejos de abastecimiento (`licitaciones_compra`, `consignaciones`, `importaciones`, `canjes`) sin romper el núcleo de compra simple.
- **Para qué PyME / rubro aplica:**
  - **Núcleo (`N1`):** Universal para toda PyME comercial, industrial o de servicios que compra mercadería o registra gastos con factura (`/compras/crear`, `/ordenes-compra`).
  - **Capacidades avanzadas (`N2`):** Distribuidoras, mayoristas, importadoras, empresas que concursan precios con proveedores o reciben mercadería en consignación/canje.
- **Cuándo mostrarlo / ocultarlo:**
  - **Mostrar siempre (`N1`):** `Registrar Compra` y `Órdenes de Compra` deben ser visibles desde el día 1 en el menú principal de `Compras`.
  - **Ocultar por defecto (`N2`):** `Licitaciones de Compra`, `Consignaciones Entrantes`, `Importaciones` y `Canjes` deben permanecer ocultos en una PyME estándar y mostrarse únicamente cuando la empresa activa su capacidad correspondiente en `Tienda Negocio360+`.

---

## 2. Flujo Operativo Principal

1. **Planificación y autorización (opcional):** El comprador genera una `Orden de Compra` (`/ordenes-compra`) o gestiona modalidades previas (`Licitaciones de Compra`, `Importaciones`, `Consignaciones Entrantes` o `Canjes`).
2. **Conversión o registro de factura:** Desde `/compras/crear` (o convirtiendo la orden vía `ComprasService::convertirOrdenEnCompra`), se registra la compra (`guardarCompra` / `registrarCompra`) asociando proveedor, almacén, sucursal, ítems/cuentas de gasto y forma de pago.
3. **Confirmación de compra:** `ComprasService::confirmarCompra` valida y aplica efectos financieros (cuentas por pagar o egresos directos en `TransaccionFondos`) y contables (`ContabilizadorDocumentos`). Si falla la confirmación, se lanza `CompraPendienteException` dejando el documento guardado como pendiente sin efectos parciales.
4. **Recepción física de mercadería:** `ComprasService::confirmarRecepcion` registra `RecepcionCompra` y `RecepcionCompraDetalle`, invocando `StockService::registrarMovimiento` para dar alta a existencias y recalcular el costo promedio ponderado en `ProductoCostoHistorico`.
5. **Reversión controlada:** Ante errores o devoluciones, `anularRecepcion` o `anularCompra` revierten los movimientos y estados de manera trazable.

```mermaid
flowchart LR
    A["Orden de Compra o Modalidad Avanzada"] --> B["Registrar Compra /compras/crear"]
    B --> C["Guardar Documento Pendiente"]
    C --> D{"Confirmar Compra"}
    D -- "Error" --> E["CompraPendienteException sin efectos"]
    D -- "OK" --> F["Efectos Financieros y Contables"]
    F --> G["Confirmar Recepcion de Mercaderia"]
    G --> H["StockService: Existencias y Costo Promedio"]
    H --> I["Impacto en STK-INV, FIN-CXP y CONT-IVA"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/compras/crear` | Registrar Compra | `Compras\CompraController@create` (`routes/web.php:679`) | `compras.crear` | — | `N1` | Conservar (acceso principal) |
| `/ordenes-compra` | Órdenes de Compra | `Compras\OrdenCompraController@index` (`routes/web.php:693`) | `ordenes_compra.ver` | — | `N1` | Conservar en Compras |
| `/licitaciones-compra` | Licitaciones de Compra | `Stock\ComprasStockAmpliadoController@licitaciones` (`routes/web.php:1350`) | `licitaciones.ver` | `licitaciones_compra` | `N2` | Ocultar en Compras Avanzadas |
| `/consignaciones-entrantes` | Consignaciones Entrantes | `Stock\ComprasStockAmpliadoController@consignaciones` (`routes/web.php:1355`) | `consignaciones.ver` | `consignaciones` | `N2` | Ocultar en Compras Avanzadas |
| `/importaciones` | Importaciones | `Stock\ComprasStockAmpliadoController@importaciones` (`routes/web.php:1360`) | `importaciones.ver` | `importaciones` | `N2` | Ocultar por vertical Importadores |
| `/canjes-compras` | Canjes | `Stock\ComprasStockAmpliadoController@canjesCompras` (`routes/web.php:1365`) | `canjes.gestionar` | `canjes` | `N2` | Ocultar en Compras Avanzadas |

*Todas las rutas tienen verificación de código `Verificado` y estado `Mantener URL exacta`.*

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Compras/CompraController.php` (453 líneas) — método usado en `COM-OP`: `create`.
- `app/Http/Controllers/Compras/OrdenCompraController.php` (356 líneas) — método usado: `index`.
- `app/Http/Controllers/Stock/ComprasStockAmpliadoController.php` (393 líneas) — controlador compartido con `STK-INV` y `STK-LOG`; métodos usados en `COM-OP`: `licitaciones`, `consignaciones`, `importaciones`, `canjesCompras`.

### Vistas Blade
- **Propias del flujo `COM-OP`:**
  - `modulos.compras.compras.create`
  - `modulos.compras.compras.show`
  - `modulos.compras.ordenes.create`
  - `modulos.compras.ordenes.index`
  - `modulos.compras.ordenes.show`
  - `modulos.compras.ampliados.licitaciones`
  - `modulos.compras.ampliados.consignaciones`
  - `modulos.compras.ampliados.importaciones`
  - `modulos.compras.ampliados.canjes`
- **Vistas presentes en los mismos controladores compartidos (`CompraController` y `ComprasStockAmpliadoController`):**
  - `modulos.compras.reportes.reporte`
  - `modulos.stock.ampliados.despacho_comandas`, `modulos.stock.ampliados.despacho_ventas`, `modulos.stock.ampliados.entregas_futuras`, `modulos.stock.ampliados.items_alquilados`, `modulos.stock.ampliados.items_consignacion`, `modulos.stock.ampliados.razon_utilizacion`, `modulos.stock.ampliados.reposiciones`, `modulos.stock.ampliados.uso_interno`.

### Servicios y métodos públicos clave
- `app/Services/Compras/ComprasService.php` (748 líneas):
  - `registrarCompra(array $datos, bool $confirmar = true)`
  - `guardarCompra(array $datos)`
  - `confirmarCompra(int $compraId)`
  - `confirmarRecepcion(int $compraId, array $cantidadesPorDetalle = [], ?string $fe)`
  - `anularRecepcion(int $recepcionId, string $motivo, ?string $fecha = null)`
  - `anularCompra(int $compraId, string $motivo, ?string $fecha = null)`
  - `convertirOrdenEnCompra(int $ordenCompraId, array $datosFactura)`
- `app/Services/Compras/CompraPendienteException.php` (17 líneas): excepción de dominio cuando la compra queda guardada en estado pendiente pero falla su confirmación sin dejar efectos.
- `app/Services/Stock/StockService.php` (269 líneas): `registrarMovimiento(...)`, `calcularDiasRestantesStock(...)`.
- `app/Services/Numeracion/NumeradorDocumentoService.php` (43 líneas): `proximo(int $tenantId, string $tipo)`, `siguiente(int $tenantId, string $tipo, string $prefijo, int $ancho = 6)` (bloqueo atómico `lockForUpdate`).
- `app/Services/Importacion/ImportadorPlanilla.php` (187 líneas): `definicion`, `guardarArchivo`, `ruta`, `descartar`, `leerFilas`, `importar`.

### FormRequests
- No cuenta con clases `FormRequest` dedicadas registradas en el perfil del submódulo (validación inline en controladores/servicios).

### Propiedad de datos (Tablas / Modelos)
- **Escritura (`C/U/D`):**
  - *Núcleo `COM-OP`:* `Compra (compras)`, `CompraDetalle (compra_detalles)`, `CompraPago (compra_pagos)`, `OrdenCompra (ordenes_compra)`, `OrdenCompraDetalle (orden_compra_detalles)`, `RecepcionCompra (recepciones_compra)`, `RecepcionCompraDetalle (recepcion_compra_detalles)`, `LicitacionCompra (licitaciones_compra)`, `ConsignacionEntrante (consignaciones_entrantes)`, `Importacion (importaciones)`, `Canje (canjes)`.
  - *Escrituras delegadas/cruzadas desde servicios o controlador ampliado:* `Existencia (existencias)`, `MovimientoStock (movimientos_stock)`, `ProductoCostoHistorico (producto_costos_historico)` (vía `StockService`), `TransaccionFondos (transacciones_fondos)` (escritura directa en `ComprasService` — hotspot), y `OrdenUsoInterno (ordenes_uso_interno)`, `SolicitudReposicion (solicitudes_reposicion)` (en `ComprasStockAmpliadoController`, correspondientes a `STK-INV`/`STK-LOG`).
- **Lectura (`R`):**
  - `Almacen (almacenes)`, `Alquiler (alquileres)`, `AnticipoProveedor (anticipos_proveedores)`, `CategoriaProducto (categorias_productos)`, `CentroCosto (centros_costos)`, `Comanda (comandas)`, `Contacto (contactos)`, `CuentaFondos (cuentas_fondos)`, `CuentaGasto (cuentas_gastos)`, `Empresa (empresas)`, `FormaPago (formas_pago)`, `Marca (marcas)`, `Moneda (monedas)`, `NotaCreditoCompra (notas_credito_compra)`, `Producto (productos)`, `Proyecto (proyectos)`, `Sucursal (sucursales)`, `TipoCampana (tipos_campana)`, `Usuario (usuarios)`, `Venta (ventas)`.

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `CORE-*` (empresas, sucursales, monedas, numeración), `CAT-*` (productos, proveedores/contactos, cuentas de gasto), `StockService` (movimientos y costo promedio), `ContabilizadorDocumentos` (asientos de compras y recepciones).
- **Quién lo consume (`Downstream`):** `STK-INV` (existencias y kardex), `FIN-CXP` (cuentas por pagar y pagos a proveedores), `CONT-IVA` (libro de compras e IVA crédito), `COM-REP` (13 reportes analíticos).
- **Alertas de acoplamiento y hotspots:**
  1. **Hotspot Multi-Escritor en `TransaccionFondos`:** `ComprasService` (y `DevolucionCompraService`) escriben directamente en `TransaccionFondos` en lugar de pasar por un único servicio propietario de Tesorería/Fondos. Cualquier cambio de esquema o regla de saldos en `transacciones_fondos` puede romper compras o descuadrar cajas.
  2. **Modelo `Canje` compartido con Ventas:** El flujo de canjes coexiste entre Compras y Ventas; modificar columnas o estados en `canjes` impacta ambos dominios.
  3. **Controlador compartido `ComprasStockAmpliadoController` (393 líneas):** Mezcla 4 flujos de `COM-OP` (`licitaciones`, `consignaciones`, `importaciones`, `canjesCompras`) con 8 pantallas de Stock (`STK-INV` y `STK-LOG`). Alto riesgo de conflictos de merge entre tareas de Compras y Stock.
  4. **Contrato ejemplar con `StockService`:** Toda mutación de `Existencia`, `MovimientoStock` y `ProductoCostoHistorico` se delega correctamente a `StockService::registrarMovimiento`.

### Reglas concretas para trabajo asistido por IA (3 Devs + IA)
- **SÍ puede tocar:** Lógica de vistas y formularios de `/compras/crear`, `/ordenes-compra` y métodos de `ComprasService` internos al ciclo de compra/orden/recepción, siempre cubiertos por tests de Fase 6 y Compras.
- **SÍ puede refactorizar gradualmente:** Extraer los 4 métodos de compras de `ComprasStockAmpliadoController` hacia controladores dedicados bajo `Controllers/Compras/` sin cambiar las URLs ni permisos `can:`.
- **NO puede tocar sin coordinación con Finanzas (`FIN-*`):** Estructura o lógica de escritura directa sobre `TransaccionFondos` en `ComprasService` (ni introducir nuevas escrituras directas en `transacciones_fondos`).
- **NO puede tocar sin coordinación con Stock (`STK-INV`):** Escribir directamente en `Existencia`, `MovimientoStock` o `ProductoCostoHistorico` saltándose `StockService::registrarMovimiento`.
- **NO puede modificar:** URLs existentes (`/compras/crear`, `/ordenes-compra`, `/licitaciones-compra`, `/consignaciones-entrantes`, `/importaciones`, `/canjes-compras`), el contrato de `CompraPendienteException` ni el bloqueo `lockForUpdate` de `NumeradorDocumentoService`.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
1. **Recálculo exacto de costo promedio ponderado (CPP):** Al confirmar una recepción de mercadería, el stock y el costo promedio ponderado deben recalcularse de forma atómica vía `StockService` dejando traza en `producto_costos_historico`.
2. **Atomicidad de confirmación (`CompraPendienteException`):** Si falla la confirmación de una compra, el documento persiste en estado pendiente sin generar movimientos de stock, pagos ni efectos contables parciales.
3. **Separación factura vs entrega física:** Una compra puede registrarse sin entrega inmediata y recibir mercadería parcial o total posteriormente sin duplicar stock ni cuentas por pagar.
4. **Correlativos sin colisión:** La numeración interna obtenida por `NumeradorDocumentoService` debe mantenerse libre de duplicados bajo concurrencia.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Fase6/CompraConStockTest.php
php artisan test tests/Feature/Fase6/CompraSinEntregaTest.php
php artisan test tests/Feature/Compras/ComprasAmpliadasEfectoTest.php
php artisan test tests/Feature/Stock/ComprasStockDesbloqueadoTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- El subgrupo `Consignaciones y Más` y `Licitaciones de Compra` exponen 4 pantallas especializadas al mismo nivel visual que las compras diarias, generando sobrecarga cognitiva para una PyME comercial o de servicios que solo carga facturas y órdenes.
- No existe distinción visual en el menú entre el flujo diario (`N1`) y las capacidades avanzadas activables por rubro (`N2`).

### Plan concreto de ubicación, divulgación progresiva y Tienda Negocio360+
- **Nivel `N1` (siempre visible en menú `Compras`):**
  - `Registrar Compra` (`/compras/crear`) como acción primaria destacada.
  - `Órdenes de Compra` (`/ordenes-compra`) como acceso secundario directo.
- **Nivel `N2` (bloque colapsable `Compras Avanzadas`, visible solo con capacidad activa en `Tienda Negocio360+`):**
  - `licitaciones_compra` → habilita `/licitaciones-compra`.
  - `consignaciones` → habilita `/consignaciones-entrantes`.
  - `importaciones` → habilita `/importaciones` (perfil vertical Importadores).
  - `canjes` → habilita `/canjes-compras`.
- **Nivel `N3`:** No aplica para rutas de este submódulo (las parametrizaciones de compras viven en `CORE-*` / `CAT-*`).
- **Estabilidad de rutas:** Todas las URLs se mantienen exactas para preservar favoritos, permisos `can:` y compatibilidad de enlaces internos.
