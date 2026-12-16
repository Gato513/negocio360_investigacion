# CONT-IVA — Libros de IVA, Liquidación y Hechauka

| Campo | Valor |
| :--- | :--- |
| **ID** | `CONT-IVA` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Bloque Dev 3` |
| **Rol principal** | Contador (`N2`) |
| **Nivel UX** | `N2` (Libros, Liquidación y Exportación SET/DNIT) y `N3` (Reglas fiscales) |
| **Rutas totales** | `8` (principal: `/contabilidad/libro-ventas`) |
| **Capacidades Tienda** | `liquidacion_iva` |
| **Estado** | Verificado en código — Divergencia detectada en Libro de Compras y escritura en `TransaccionFondos` |

## 1. Propósito de Negocio y Valor para PyMEs

`CONT-IVA` cubre el cumplimiento tributario mensual de IVA y retenciones en Paraguay (SET / DNIT): generación de Libro de Ventas y Libro de Compras, cálculo y liquidación mensual de IVA (Ley N° 6380/2019 y RG N° 39/2020), exportaciones oficiales Hechauka / RG90 / Form. 231 (ventas, compras y retenciones) y parametrización de tipos de contribuyentes y reglas de retención.

- **Qué resuelve:** elimina el armado manual de libros IVA en planillas propensas a error, automatiza el cálculo del débito fiscal, crédito fiscal deducible, prorrata y saldo a pagar/favor, y genera archivos `.txt` válidos listos para presentar ante la SET/DNIT.
- **Para qué PyME / rubro aplica:** obligatorio para **toda PyME formalizada** contribuyente de IVA (comercio, servicios, distribuidoras, gastronomía, industria). El uso recae principalmente en el contador interno o externo.
- **Cuándo mostrarlo / ocultarlo:**
  - **Ocultar para roles operativos de mostrador/ventas (`N1`)** y mostrar en `N2` únicamente a perfiles **Contador / Administración / Dueño**.
  - **Activar `/contabilidad/liquidacion-iva`** mediante la capacidad `liquidacion_iva` cuando la empresa gestiona el cierre y pago de IVA dentro del ERP.
  - **Relegar a `N3` (Configuración Fiscal):** `/contabilidad/tipos-contribuyentes` y `/contabilidad/reglas-retencion`.

## 2. Flujo Operativo Principal

1. **Parametrización fiscal (`N3`):** el contador define `TipoContribuyente` (`/contabilidad/tipos-contribuyentes`) y `ReglaRetencion` (`/contabilidad/reglas-retencion`).
2. **Emisión y confirmación operativa:** durante el mes, `VEN-FACT` registra facturas, notas de crédito y débito de venta, mientras `COM-OP` y `FIN-CXP` registran compras confirmadas, NC recibidas y pagos con retención.
3. **Control de Libros IVA (`N2`):** en `/contabilidad/libro-ventas` y `/contabilidad/libro-compras`, `LibrosFiscalesService` consolida comprobantes válidos (excluyendo anulados y tickets internos) con modos de redondeo tributario.
4. **Cálculo, confirmación y pago del IVA (`N2`):** en `/contabilidad/liquidacion-iva`, `RegistroIvaService` y `LiquidacionIvaService` calculan el período, confirman `LiquidacionIva` / `RegistroIvaMensual` y, al ejecutar `pagar()`, registran la salida de caja/banco en `TransaccionFondos`.
5. **Exportación SET/DNIT (`N2`):** `HechaukaExportService` genera los archivos `.txt` desde `/contabilidad/hechauka-ventas`, `/contabilidad/hechauka-compras` y `/contabilidad/hechauka-retenciones`.

```mermaid
flowchart LR
    A["Reglas fiscales (Tipos contribuyentes y Retenciones)"] --> B["Operaciones del mes (VEN-FACT / COM-OP / FIN-CXP)"]
    B --> C["LibrosFiscalesService (Libro Ventas y Libro Compras)"]
    C --> D["Liquidacion y Registro IVA (/contabilidad/liquidacion-iva)"]
    D --> E["LiquidacionIvaService: confirmar y pagar"]
    E --> F["Pago de impuesto en TransaccionFondos (FIN-TES)"]
    C --> G["HechaukaExportService (RG90 / Form. 231)"]
    G --> H["Exportacion TXT (Ventas, Compras y Retenciones)"]
```

## 3. Pantallas y Rutas del Submódulo

Todas las 8 rutas verificadas en `routes/web.php` para `CONT-IVA`:

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/contabilidad/libro-ventas` | Libro de Ventas | `Contabilidad\LibroFiscalController@libroVentas` (`routes/web.php:1053`) | `libros_iva.ventas` | — | `N2` | Conservar en IVA/Fiscal |
| `/contabilidad/libro-compras` | Libro de Compras | `Contabilidad\LibroFiscalController@libroCompras` (`routes/web.php:1058`) | `libros_iva.compras` | — | `N2` | Fusionar duplicado con Compras (solape/divergencia con `/compras/libro-compras`) |
| `/contabilidad/liquidacion-iva` | Cálculo Mensual de IVA | `Contabilidad\RegistroIvaController@index` (`routes/web.php:1147`) | `liquidaciones_iva.crear` | `liquidacion_iva` | `N2` | Conservar en IVA/Fiscal |
| `/contabilidad/hechauka-ventas` | Hechauka Ventas | `Contabilidad\HechaukaController@ventas` (`routes/web.php:1054`) | `libros_iva.ventas` | — | `N2` | Conservar en Fiscal/SET |
| `/contabilidad/hechauka-compras` | Hechauka Compras | `Contabilidad\HechaukaController@compras` (`routes/web.php:1559`) | `libros_iva.compras` | — | `N2` | Conservar en Fiscal/SET |
| `/contabilidad/hechauka-retenciones` | Hechauka Retenciones | `Contabilidad\HechaukaController@retenciones` (`routes/web.php:1555`) | `retenciones_empresa.ver` | — | `N2` | Conservar en Fiscal/SET |
| `/contabilidad/tipos-contribuyentes` | Tipos de Contribuyentes | `Contabilidad\TipoContribuyenteController@index` (`routes/web.php:1536`) | `impuestos.ver` | — | `N3` | Agrupar en Config Fiscal |
| `/contabilidad/reglas-retencion` | Reglas de Retención | `Contabilidad\ReglaRetencionController@index` (`routes/web.php:1542`) | `retenciones_empresa.ver` | — | `N3` | Agrupar en Config Fiscal |

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales y líneas
- `app/Http/Controllers/Contabilidad/LibroFiscalController.php` (**102 líneas**) — métodos usados: `libroCompras`, `libroVentas`.
- `app/Http/Controllers/Contabilidad/RegistroIvaController.php` (**111 líneas**) — método usado: `index`.
- `app/Http/Controllers/Contabilidad/HechaukaController.php` (**75 líneas**) — métodos usados: `compras`, `retenciones`, `ventas`.
- `app/Http/Controllers/Contabilidad/ReglaRetencionController.php` (**158 líneas**) — método usado: `index`.
- `app/Http/Controllers/Contabilidad/TipoContribuyenteController.php` (**45 líneas**) — método usado: `index`.

### Servicios y métodos públicos clave
- `app/Services/Contabilidad/LibrosFiscalesService.php` (**207 líneas**):
  - `libroVentas(int $empresaId, Carbon $desde, Carbon $hasta, array $filtros)`
  - `libroCompras(int $empresaId, Carbon $desde, Carbon $hasta, array $filtros)`
- `app/Services/Contabilidad/LiquidacionIvaService.php` (**297 líneas**):
  - `calcular(int $empresaId, string $periodo, array $opciones = [])`
  - `confirmar(int $empresaId, string $periodo, int $usuarioId, array $opciones...)`
  - `pagar(int $liquidacionId, int $cuentaFondosId, string $fechaPago, ...)`
- `app/Services/Contabilidad/RegistroIvaService.php` (**60 líneas**):
  - `consultar(int $empresaId, string $periodo)`
  - `registrar(int $empresaId, string $periodo, int $usuarioId, ?string $notas...)`
- `app/Services/Contabilidad/HechaukaExportService.php` (**257 líneas**):
  - `consultar(string $tipo, int $empresaId, string $periodo)`
  - `generarTxt(string $tipo, string $periodo, array $filas)`

### FormRequests
- No existen `FormRequest` dedicados registrados para `CONT-IVA` (`requests: {}`).

### Vistas Blade
- **Libros:** `modulos.contabilidad.libros.libro_ventas`, `modulos.contabilidad.libros.libro_compras`, `modulos.contabilidad.libros.formato_pendiente`.
- **Liquidación IVA:** `modulos.contabilidad.iva.index`, `modulos.contabilidad.iva.show`.
- **Hechauka:** `modulos.contabilidad.hechauka.index`.
- **Configuración fiscal:** `modulos.contabilidad.reglas_retencion.{form,index}`, `modulos.contabilidad.tipos_contribuyentes.index`.

### Propiedad de Datos (Escritura vs. Lectura)
- **Escritura (`C/U/D`):**
  - `LiquidacionIva` (`liquidaciones_iva`)
  - `RegistroIvaMensual` (`registros_iva_mensuales`)
  - `ReglaRetencion` (`reglas_retencion`)
  - `TipoContribuyente` (`tipos_contribuyentes`)
  - `TransaccionFondos` (`transacciones_fondos`) *(escrita por `LiquidacionIvaService::pagar()`)*
- **Lectura (`R`):**
  - `Venta` (`ventas`), `NotaCreditoVenta` (`notas_credito_venta`), `NotaDebitoVenta` (`notas_debito_venta`)
  - `Compra` (`compras`), `NotaCreditoCompra` (`notas_credito_compra`), `PagoProveedor` (`pagos_proveedores`)
  - `AsociacionContable` (`asociaciones_contables`), `CuentaContable` (`cuentas_contables`), `CuentaFondos` (`cuentas_fondos`), `CuentaGasto` (`cuentas_gastos`)
  - `Empresa` (`empresas`), `Sucursal` (`sucursales`), `PuntoVenta` (`puntos_venta`), `CategoriaProducto` (`categorias_productos`), `GrupoContacto` (`grupos_contactos`), `Pais` (`paises`), `Ciudad` (`ciudades`), `Distrito` (`distritos`), `Bitacora` (`bitacora`).

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** lee documentos fiscales confirmados de `VEN-FACT` (`Venta`, `NotaCreditoVenta`, `NotaDebitoVenta`), `COM-OP` (`Compra`), `FIN-CXP` (`NotaCreditoCompra`, `PagoProveedor`), `FIN-TES` (`CuentaFondos`) y `CONT-GEN` (`CuentaContable`, `AsociacionContable`).
- **Quién lo consume:** es consumido por la operación tributaria mensual del contador y se vincula a `FIN-TES` cuando se paga la liquidación de IVA.
- **Alertas críticas de acoplamiento y hotspots:**
  1. **Divergencia en Libro de Compras:** `/contabilidad/libro-compras` (`Contabilidad\LibroFiscalController@libroCompras`) compite y diverge con `/compras/libro-compras` (`Compras\CompraController@libroCompras`), arriesgando que el contador y el área de compras vean totales de crédito fiscal diferentes para el mismo mes.
  2. **Escritura directa en `TransaccionFondos`:** `LiquidacionIvaService::pagar()` es uno de los 17 escritores directos sobre el hotspot `transacciones_fondos`.
  3. **Acoplamiento de lectura a criterios tributarios:** `RegistroIvaService` depende estrictamente de los mismos filtros de `LibrosFiscalesService` (ventas emitidas no anuladas, sin tickets internos, compras confirmadas no anuladas).

### Reglas de aislamiento para trabajo con 3 Devs + IA
1. **SÍ puede tocar una IA:** reglas de cálculo y formatos de salida en `LibrosFiscalesService`, `HechaukaExportService`, `LiquidacionIvaService`, `RegistroIvaService` y las vistas bajo `modulos.contabilidad.{libros,iva,hechauka,reglas_retencion,tipos_contribuyentes}`.
2. **NO puede mantener dos motores divergentes de Libro de Compras:** cualquier ajuste al Libro de Compras debe converger en `LibrosFiscalesService::libroCompras()` como única fuente de verdad (coordinando con `Dev 2` para que `/compras/libro-compras` delegue o redirija sin romper la URL).
3. **NO puede alterar modos de redondeo ni columnas Hechauka/RG90 sin validar normativa:** las pruebas `LibroVentasModosRedondeoTest` y `HechaukaExportacionTest` protegen el formato oficial SET/DNIT.
4. **NO puede incluir comprobantes anulados ni tickets internos en libros o liquidación:** toda consulta fiscal debe preservar la exclusión estricta documentada en `RegistroIvaService`.
5. **NO puede escribir asientos ni mutar facturas/compras desde `CONT-IVA`:** los libros y exportaciones son de solo lectura sobre documentos comerciales; el pago de IVA debe encapsularse en `LiquidacionIvaService::pagar()` y migrar a `TransaccionFondosService` cuando exista.

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Consistencia Libros <-> Liquidación <-> Hechauka:** el débito fiscal, crédito fiscal y base imponible mostrados en `/contabilidad/libro-ventas` y `/contabilidad/libro-compras` deben cuadrar exactamente con `/contabilidad/liquidacion-iva` y con los totales exportados en Hechauka.
- **Cumplimiento normativo SET/DNIT (Ley 6380/2019 y RG 39/2020):** prorrata en operaciones mixtas, redondeo exacto por comprobante/línea y estructura posicional/delimitada del `.txt` Hechauka / RG90 / Form. 231.
- **Idempotencia de liquidación y pago:** un período ya confirmado/pagado en `LiquidacionIva` no puede pagarse dos veces sobre `TransaccionFondos`.

### Cobertura de pruebas verificada
```bash
php artisan test tests/Feature/Fase9/HechaukaExportacionTest.php
php artisan test tests/Feature/Fase9/LibroVentasModosRedondeoTest.php
php artisan test tests/Feature/Finanzas/FinanzasFiscalDesbloqueadoTest.php
```

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones específicas observadas
- **Duplicación con divergencia en Libro de Compras:** el usuario encuentra `Libro de Compras` tanto en `Compras` (`/compras/libro-compras`) como en `Contabilidad > IVA` (`/contabilidad/libro-compras`) con controladores distintos.
- **Tres entradas separadas para Hechauka:** `Hechauka Ventas`, `Hechauka Compras` y `Hechauka Retenciones` comparten la misma vista (`modulos.contabilidad.hechauka.index`) y controlador (`HechaukaController`), pero ocupan 3 ítems del menú.
- **Permiso de escritura exigido para entrar al listado:** `/contabilidad/liquidacion-iva` solicita `liquidaciones_iva.crear` en la ruta de entrada, bloqueando a auditores o dueños que solo quieren consultar el IVA estimado del mes.

### Plan concreto de UX y Tienda Negocio360+
- **Ubicación recomendada:** consolidar un bloque limpio **Contabilidad > IVA y SET/DNIT** (visible solo para rol Contador/Dueño). Unificar `/compras/libro-compras` como alias o acceso directo al mismo `LibrosFiscalesService`, y ofrecer un centro unificado de exportaciones Hechauka con pestañas (`Ventas`, `Compras`, `Retenciones`) conservando las 3 URLs exactas.
- **Divulgación progresiva (`N1` / `N2` / `N3`):**
  - `N1`: oculto para roles operativos diarios.
  - `N2` (rol Contador / Administración): `Libro de Ventas` (`/contabilidad/libro-ventas`), `Libro de Compras` (`/contabilidad/libro-compras`), `Cálculo Mensual de IVA` (`/contabilidad/liquidacion-iva`) y exportaciones `Hechauka` (`/contabilidad/hechauka-ventas`, `/contabilidad/hechauka-compras`, `/contabilidad/hechauka-retenciones`).
  - `N3` (Configuración Fiscal): `Tipos de Contribuyentes` (`/contabilidad/tipos-contribuyentes`) y `Reglas de Retención` (`/contabilidad/reglas-retencion`).
- **Activación en `Tienda Negocio360+`:** incluir los Libros IVA y Hechauka como Core Fiscal para Paraguay, y mantener la capacidad `liquidacion_iva` activable en Tienda para empresas que además registran el asiento/pago oficial de IVA mensual dentro del sistema.
