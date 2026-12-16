# FIN-CRED — Préstamos y Gestión Crediticia

| Campo | Valor |
| :--- | :--- |
| **ID** | `FIN-CRED` |
| **Tipo** | Vertical / Add-on |
| **Cluster / Owner** | `Bloque Dev 3` |
| **Rol principal** | Finanzas / Financiera (`N2` solo rubro) |
| **Nivel UX** | `N2` (Operaciones de crédito) y `N3` (Maestros y reglas paramétricas) |
| **Rutas totales** | `8` (principal: `/finanzas/solicitudes-credito`) |
| **Capacidades Tienda** | `prestamos_recibidos` |
| **Estado** | Verificado en código — Alerta de escritura cruzada en `Venta` y `TransaccionFondos` |

## 1. Propósito de Negocio y Valor para PyMEs

`FIN-CRED` provee un motor completo de gestión crediticia para dos escenarios: **créditos otorgados a terceros** (solicitudes, evaluación con codeudor/garantías, 8 sistemas de amortización exactos, desembolso, cobro de cuotas, facturación en lote de cuotas vencidas y saldo de cartera) y **préstamos recibidos** (control de pasivos bancarios o financieros, separando amortización de capital e intereses).

- **Qué resuelve:** automatiza cálculos financieros complejos en precisión exacta (`bcmath/Dinero`), evita errores en intereses, moratorias y gastos administrativos, y lleva la trazabilidad contable y de caja tanto de cartera activa (préstamos emitidos) como de financiamiento recibido.
- **Para qué PyME / rubro aplica:**
  - **Vertical completo (`Solicitudes`, `Préstamos Emitidos` y 5 catálogos de reglas):** aplica específicamente a casas de crédito, cooperativas, financieras, concesionarias o comercios con financiación propia estructurada.
  - **Solo `Préstamos Recibidos`:** útil para cualquier PyME que toma créditos bancarios o de socios y desea controlar cuotas y pasivos sin usar el resto de la vertical financiera.
- **Cuándo mostrarlo / ocultarlo:**
  - **Ocultar completamente por defecto** en PyMEs de retail, gastronomía o servicios estándar que no otorgan préstamos.
  - **Activar en `N2` solo para el rubro financiero** (o habilitar únicamente `prestamos_recibidos` vía `Tienda Negocio360+` para PyMEs endeudadas con bancos).
  - **Relegar a `N3` (Configuración de Créditos)** los 5 catálogos paramétricos (tipos de crédito, reglas de intereses, gastos, garantías y destinos).

## 2. Flujo Operativo Principal

1. **Parametrización del motor (`N3`):** se configuran tipos de crédito (`/finanzas/tipos-credito`), reglas de intereses (`/finanzas/reglas-intereses`), gastos administrativos (`/finanzas/gastos-credito`), garantías (`/finanzas/tipos-garantias`) y destinos (`/finanzas/destinos-credito`).
2. **Solicitud y simulación (`N2`):** en `/finanzas/solicitudes-credito`, `SolicitudCreditoController` y `PrestamoService::crearSolicitud()` invocan `AmortizacionService::calcular()` (sistemas `std`, `employee`, `decreasing`, `level_fee`, `aleman`, `frances`, `americano`, `factoring`) y generan el cronograma preliminar (`SolicitudCreditoCuota`).
3. **Aprobación y desembolso:** `PrestamoService::convertirSolicitud()` (o `crearPrestamo()` directo desde `/finanzas/prestamos-emitidos`) crea `PrestamoEmitido` y `PrestamoCuota`, desembolsando desde la `CuentaFondos` en `TransaccionFondos`.
4. **Cobro de cuotas y facturación en lote:** el operador registra cobros con `PrestamoService::cobrarCuota()`, factura cuotas vencidas en bloque con `facturarCuotasVencidas()` (generando registros en `Venta`) y consulta la exposición en `saldoCartera()`.
5. **Préstamos recibidos (pasivo):** en paralelo, `/finanzas/prestamos-recibidos` usa `PrestamoRecibidoService` para registrar el desembolso entrante como pasivo (nunca como ingreso por ventas) y pagar cuotas separando capital e intereses.

```mermaid
flowchart LR
    A["Maestros de credito (Tipos, Intereses, Gastos, Garantias, Destinos)"] --> B["Solicitud de credito (/finanzas/solicitudes-credito)"]
    B --> C["AmortizacionService (8 sistemas exactos)"]
    C --> D["Conversion y desembolso (/finanzas/prestamos-emitidos)"]
    D --> E["Salida de fondos (TransaccionFondos)"]
    D --> F["Cobro de cuotas y saldo de cartera"]
    F --> G["Facturacion vencidas en lote (escribe Venta)"]
    H["Prestamos recibidos (/finanzas/prestamos-recibidos)"] --> I["PrestamoRecibidoService (pasivo y cuotas)"]
    I --> E
```

## 3. Pantallas y Rutas del Submódulo

Todas las 8 rutas verificadas para `FIN-CRED`:

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/finanzas/solicitudes-credito` | Solicitudes de Crédito | `Finanzas\SolicitudCreditoController@index` (`routes/web.php:1616`) | `finanzas.solicitudes_credito` | — | `N2` | Ocultar por vertical Créditos/Préstamos |
| `/finanzas/prestamos-recibidos` | Préstamos Recibidos | `Finanzas\FinanzasFiscalAmpliadoController@prestamosRecibidos` (`routes/web.php:1433`) | `finanzas.prestamos_recibidos` | `prestamos_recibidos` | `N2` | Ocultar por vertical Créditos/Préstamos |
| `/finanzas/prestamos-emitidos` | Préstamos Emitidos | `Finanzas\PrestamoEmitidoController@index` (`routes/web.php:1626`) | `finanzas.prestamos_emitidos` | — | `N2` | Ocultar por vertical Créditos/Préstamos |
| `/finanzas/gastos-credito` | Gastos Admin. Créditos | `Configuracion\MaestroController@index (finanzas.gastos_credito)` (`app/Maestros/Definiciones/ReglaGastoCreditoMaestro.php`) | `finanzas.solicitudes_credito` | — | `N3` | Ocultar en Config Créditos |
| `/finanzas/reglas-intereses` | Reglas Intereses Préstamos | `Configuracion\MaestroController@index (finanzas.reglas_intereses)` (`app/Maestros/Definiciones/ReglaInteresCreditoMaestro.php`) | `finanzas.tasa_moratoria` | — | `N3` | Ocultar en Config Créditos |
| `/finanzas/tipos-credito` | Tipos de Créditos | `Configuracion\MaestroController@index (finanzas.tipos_credito)` (`app/Maestros/Definiciones/TipoCreditoMaestro.php`) | `finanzas.solicitudes_credito` | — | `N3` | Ocultar en Config Créditos |
| `/finanzas/tipos-garantias` | Tipos de Garantías | `Configuracion\MaestroController@index (finanzas.tipos_garantias)` (`app/Maestros/Definiciones/TipoGarantiaMaestro.php`) | `finanzas.solicitudes_credito` | — | `N3` | Ocultar en Config Créditos |
| `/finanzas/destinos-credito` | Destinos de Créditos | `Configuracion\MaestroController@index (finanzas.destinos_credito)` (`app/Maestros/Definiciones/DestinoCreditoMaestro.php`) | `finanzas.solicitudes_credito` | — | `N3` | Ocultar en Config Créditos |

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales y líneas
- `app/Http/Controllers/Finanzas/PrestamoEmitidoController.php` (**277 líneas**) — método usado: `index`.
- `app/Http/Controllers/Finanzas/SolicitudCreditoController.php` (**215 líneas**) — método usado: `index`.
- `app/Http/Controllers/Finanzas/FinanzasFiscalAmpliadoController.php` (**418 líneas**, compartido con `FIN-TES` y `FIN-EST`) — método usado: `prestamosRecibidos`.
- `app/Http/Controllers/Configuracion/MaestroController.php` (**176 líneas**) — 5 definiciones en `app/Maestros/Definiciones/`:
  - `DestinoCreditoMaestro.php`, `ReglaGastoCreditoMaestro.php`, `ReglaInteresCreditoMaestro.php`, `TipoCreditoMaestro.php`, `TipoGarantiaMaestro.php`.

### Servicios y métodos públicos clave
- `app/Services/Finanzas/PrestamoService.php` (**609 líneas**):
  - `crearSolicitud(array $datos, int $usuarioId)`
  - `convertirSolicitud(SolicitudCredito $sol, ?int $cuentaFondosId, int $usuarioId)`
  - `crearPrestamo(array $datos, int $usuarioId)`
  - `cobrarCuota(PrestamoCuota $cuota, string $monto, int $cuentaFondosId, ...)`
  - `facturarCuotasVencidas(string $fechaCorte, int $usuarioId)`
  - `saldoCartera(string $fechaCorte, ?int $contactoId = null)`
- `app/Services/Finanzas/AmortizacionService.php` (**500 líneas**):
  - `buscarReglas(string $capital, int $plazo, string $sistema)`
  - `calcular(array $params)`
  - `addMonth(string $fechaYmd)`
- `app/Services/Finanzas/PrestamoRecibidoService.php` (**252 líneas**):
  - `registrar(array $datos, int $usuarioId)`
  - `registrarPago(int $prestamoId, array $datos, int $usuarioId)`
  - `anularPago(int $pagoId, string $motivo, int $usuarioId, ?string $fecha...)`

### FormRequests
- `app/Http/Requests/Finanzas/SolicitudCreditoRequest.php` (`contacto_id`, `codeudor_id`, `deudor_alternativo_id`, `cuenta_fondos_id`, `destino_credito_id`, `dias_anio`, `dias_gracia`, `fecha_desembolso`, `fecha_emision`, `fecha_primer_pago`, `cheques.*`).
- `app/Http/Requests/SolicitudCatalogo.php` (validación para los 5 maestros).

### Vistas Blade
- **Solicitudes:** `modulos.finanzas.solicitudes_credito.{form,index,show}`.
- **Préstamos emitidos:** `modulos.finanzas.prestamos_emitidos.{facturar_vencidas,form,index,saldo_cartera,show}`.
- **Préstamos recibidos:** `modulos.finanzas.ampliados.prestamos_recibidos`.
- **Maestros de crédito:** `modulos.configuracion.maestros.{form,index,show}`. *(El controlador compartido `FinanzasFiscalAmpliadoController` también referencia `cheques_recibidos`, `flujo_mensual`, `flujo_por_cuenta`.)*

### Propiedad de Datos (Escritura vs. Lectura)
- **Escritura (`C/U/D`):**
  - `SolicitudCredito` (`solicitudes_credito`), `SolicitudCreditoCuota` (`solicitud_credito_cuotas`)
  - `PrestamoEmitido` (`prestamos_emitidos`), `PrestamoCuota` (`prestamo_cuotas`), `PrestamoCuotaPago` (`prestamo_cuota_pagos`)
  - `PrestamoRecibido` (`prestamos_recibidos`), `PrestamoRecibidoPago` (`prestamo_recibido_pagos`)
  - `TransaccionFondos` (`transacciones_fondos`) *(escritura cruzada en hotspot de `FIN-TES`)*
  - `Venta` (`ventas`) *(escritura cruzada directa desde `PrestamoService::facturarCuotasVencidas()`)*
  - *(Nota: `ChequeRecibido` aparece en el perfil por el controlador compartido `FinanzasFiscalAmpliadoController`.)*
- **Lectura (`R`):**
  - `Contacto` (`contactos`), `Banco` (`bancos`), `CuentaFondos` (`cuentas_fondos`), `Moneda` (`monedas`), `Empresa` (`empresas`), `Sucursal` (`sucursales`), `PuntoVenta` (`puntos_venta`), `Timbrado` (`timbrados`)
  - `DestinoCredito` (`destinos_credito`), `TipoCredito` (`tipos_credito`), `TipoGarantia` (`tipos_garantias`), `ReglaGastoCredito` (`reglas_gastos_credito`), `ReglaInteresCredito` (`reglas_intereses_credito`)
  - `PerfilPrecio` (`perfiles_precios`), `Producto` (`productos`), `Bitacora` (`bitacora`).

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** `CAT-CONT` (`Contacto`), `FIN-TES` (`CuentaFondos`, `Banco`, `TransaccionFondos`), `CORE-MAESTROS` (`MaestroController` para las 5 ternas paramétricas), `VEN-FACT` (`Timbrado`, `PuntoVenta`, `Producto` y escritura en `Venta`).
- **Quién lo consume:** `FIN-TES` (`ChequeEmitidoController` lee `PrestamoEmitido`), `CONT-GEN` (asientos de préstamos recibidos/emitidos), `FIN-EST` (flujos de caja resultantes).
- **Alertas críticas de acoplamiento y hotspots:**
  1. **Escritura cruzada de `PrestamoService` sobre `Models\Ventas\Venta`:** al facturar cuotas vencidas en lote (`facturarCuotasVencidas()`), `PrestamoService` (609 líneas) crea registros directamente en `ventas` saltándose los servicios de `VEN-FACT`, lo cual acopla a `Dev 3` con el esquema interno de `Dev 1`.
  2. **Escritura directa en `TransaccionFondos` (hotspot #1):** tanto `PrestamoService` como `PrestamoRecibidoService` escriben directo en `transacciones_fondos`.
  3. **Controlador compartido:** `/finanzas/prestamos-recibidos` reside en `FinanzasFiscalAmpliadoController`, mezclado con flujos (`FIN-EST`) y cheques (`FIN-TES`).

### Reglas de aislamiento para trabajo con 3 Devs + IA
1. **SÍ puede tocar una IA:** cálculos de amortización en `AmortizacionService` (siempre con `bcmath/Dinero`, nunca floats), flujos de `SolicitudCreditoController`, `PrestamoEmitidoController`, `PrestamoRecibidoService` y los 5 archivos `*Maestro.php` de crédito.
2. **NO puede ampliar la escritura directa en `Models\Ventas\Venta`:** prohibido agregar nuevos campos o lógica fiscal de facturación dentro de `PrestamoService`; cualquier cambio en el contrato de facturación debe delegarse al servicio dueño de `VEN-FACT` (`Dev 1`).
3. **NO puede alterar el principio contable de `PrestamoRecibidoService`:** el desembolso de un préstamo recibido **siempre** reconoce un pasivo (`Préstamos por Pagar`) y entrada de fondos, jamás ingreso por ventas; el pago debe separar capital e intereses.
4. **NO puede usar aritmética de punto flotante (`float`) en `AmortizacionService`:** los 8 sistemas (`std`, `employee`, `decreasing`, `level_fee`, `aleman`, `frances`, `americano`, `factoring`) requieren exactitud estricta en `bcmath/Dinero`.
5. **NO puede modificar métodos ajenos en `FinanzasFiscalAmpliadoController`:** restringir cambios a `prestamosRecibidos` sin tocar `chequesRecibidos`, `flujoMensual` ni `flujoPorCuenta`.

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Exactitud de los 8 sistemas de amortización:** la suma de capitales de todas las cuotas generadas por `AmortizacionService::calcular()` debe igualar exactamente el capital desembolsado, respetando días de gracia, reglas de interés y gastos administrativos.
- **Consistencia de conversión solicitud -> préstamo:** una `SolicitudCredito` convertida no puede volver a desembolsarse dos veces y debe trasladar fielmente su plan de cuotas, garantías y desembolso a `PrestamoEmitido` y `TransaccionFondos`.
- **Integridad de préstamos recibidos:** desembolso, pagos parciales/totales y `anularPago()` deben mantener el saldo de capital pendiente y la separación capital/intereses exactos.
- **Facturación idempotente de cuotas vencidas:** `facturarCuotasVencidas()` no puede duplicar facturas sobre una misma cuota ya facturada.

### Cobertura de pruebas verificada
```bash
php artisan test tests/Feature/Bloque5/MaestrosCreditoTernasTest.php
php artisan test tests/Feature/FaseP5/FaseP5CreditosPrestamosTest.php
php artisan test tests/Feature/FaseP5/FlujosYPrestamosRecibidosFichaTest.php
php artisan test tests/Feature/FaseP5/PrestamosEmitidosFichaTest.php
```

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones específicas observadas
- **Ruido severo en el menú `Finanzas` para PyMEs comunes:** 8 entradas muy especializadas (3 en `Operaciones` y 5 catálogos en `Más`) aparecen en el menú principal de Finanzas, abrumando a negocios que nunca otorgan préstamos.
- **Cobertura parcial en Tienda:** solo `/finanzas/prestamos-recibidos` tiene capacidad de tienda (`prestamos_recibidos`), mientras que las 7 rutas de créditos emitidos y sus 5 maestros carecen aún de una capacidad agrupadora (p. ej. `creditos_prestamos`).
- **Mezcla de dos necesidades distintas:** una PyME normal puede necesitar `Préstamos Recibidos` (para un crédito bancario) sin querer ver `Solicitudes de Crédito`, `Tipos de Garantías` ni `Reglas Intereses Préstamos`.

### Plan concreto de UX y Tienda Negocio360+
- **Ubicación recomendada:** separar conceptualmente dos experiencias:
  1. `Préstamos Recibidos` (`/finanzas/prestamos-recibidos`) como add-on liviano dentro de **Finanzas > Tesorería / Deudas**.
  2. El paquete vertical **Créditos y Préstamos Emitidos** agrupado en una app propia del selector/menú (con un submenú colapsado `Configuración de Créditos` para los 5 maestros).
- **Divulgación progresiva (`N1` / `N2` / `N3`):**
  - `N1`: ninguna ruta visible en PyMEs estándar.
  - `N2` (solo al activar vertical o capacidad): `Solicitudes de Crédito` (`/finanzas/solicitudes-credito`), `Préstamos Emitidos` (`/finanzas/prestamos-emitidos`) y `Préstamos Recibidos` (`/finanzas/prestamos-recibidos`).
  - `N3` (solo dentro de Configuración de Créditos): `Gastos Admin. Créditos` (`/finanzas/gastos-credito`), `Reglas Intereses Préstamos` (`/finanzas/reglas-intereses`), `Tipos de Créditos` (`/finanzas/tipos-credito`), `Tipos de Garantías` (`/finanzas/tipos-garantias`) y `Destinos de Créditos` (`/finanzas/destinos-credito`).
- **Activación en `Tienda Negocio360+`:** mantener `prestamos_recibidos` como capacidad independiente para cualquier PyME con deuda bancaria, y crear una capacidad vertical dedicada (e.g. `gestion_crediticia`) para activar/ocultar en bloque las 7 rutas de otorgamiento de préstamos y sus maestros.
