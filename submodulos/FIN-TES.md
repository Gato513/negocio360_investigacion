# FIN-TES — Tesorería: Cuentas de Fondos, Bancos y Cheques

| Campo | Valor |
| :--- | :--- |
| **ID** | `FIN-TES` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Bloque Dev 3` *(prioridad #1: crear `TransaccionFondosService`)* |
| **Rol principal** | Tesorero / Dueño (`N1`) |
| **Nivel UX** | `N1` (Cuentas y Transferencias), `N2` (Cheques y Conexión) y `N3` (Catálogos base) |
| **Rutas totales** | `10` (principal: `/finanzas/cuentas-fondos`) |
| **Capacidades Tienda** | `cheques_recibidos` |
| **Estado** | Verificado en código — **HOTSPOT #1 DEL ERP** (17 escritores en `TransaccionFondos`, 51 lectores en `CuentaFondos`) |

## 1. Propósito de Negocio y Valor para PyMEs

`FIN-TES` es la columna vertebral de la liquidez de la empresa: administra las cuentas de fondos (cajas físicas, cuentas corrientes bancarias, billeteras recaudadoras), el catálogo de bancos, monedas y procesadoras de pago, las transferencias internas entre cuentas, la custodia de cheques emitidos y recibidos, y la conexión bancaria operativa.

- **Qué resuelve:** responde en tiempo real "cuánta plata hay disponible y dónde está", controla arqueos y ajustes de saldo, traza transferencias entre caja y banco sin perder centavos por tipo de cambio y permite vigilar cheques diferidos próximos a vencer.
- **Para qué PyME / rubro aplica:** indispensable para **toda PyME** (incluso un comercio pequeño necesita al menos 1 caja + 1 cuenta bancaria). Cheques recibidos, conexión bancaria y multimoneda cobran mayor relevancia en distribuidoras, importadoras, servicios B2B y empresas con múltiples sucursales.
- **Cuándo mostrarlo / ocultarlo:**
  - **Mostrar por defecto (`N1`):** `/finanzas/cuentas-fondos` y `/finanzas/transferencias-fondos`.
  - **Mostrar en segundo nivel (`N2`):** `/finanzas/cheques-emitidos`, `/finanzas/conectar-banco` y `/finanzas/cheques-recibidos` (este último sujeto a la capacidad `cheques_recibidos`).
  - **Relegar a configuración (`N3`):** `/bancos`, `/procesadoras-pagos`, `/finanzas/monedas` (fusionando duplicados con el módulo de Configuración).

## 2. Flujo Operativo Principal

1. **Configuración de infraestructura financiera (`N3`):** se definen monedas y cotizaciones (`/finanzas/monedas`), bancos (`/finanzas/bancos` o `/bancos`), procesadoras (`/procesadoras-pagos`) y cuentas de fondos (`/finanzas/cuentas-fondos`) con sus chequeras y saldos iniciales.
2. **Movimientos automáticos entrantes y salientes:** ventas POS, cobros (`FIN-CXC`), pagos y anticipos (`FIN-CXP`), préstamos (`FIN-CRED`) y nómina (`RRHH-NOM`) registran movimientos en `TransaccionFondos` contra cada `CuentaFondos`.
3. **Operación directa de tesorería (`N1`):** el tesorero ejecuta traslados entre cajas/bancos en `/finanzas/transferencias-fondos`, realiza depósitos/endosos de cheques recibidos en `/finanzas/cheques-recibidos` y monitorea cheques emitidos en `/finanzas/cheques-emitidos`.
4. **Extracto, ajustes y conciliación:** desde `/finanzas/cuentas-fondos` se consultan extractos, ajustes de saldo y movimientos manuales, complementados con la conexión bancaria en `/finanzas/conectar-banco`.
5. **Contabilidad y visibilidad ejecutiva:** las operaciones relevantes generan asientos vía `ContabilizadorDocumentos` y los saldos consolidados alimentan los reportes de flujo en `FIN-EST`.

```mermaid
flowchart LR
    A["Configuracion base: Bancos, Monedas y Procesadoras"] --> B["Cuentas de Fondos (/finanzas/cuentas-fondos)"]
    C["Cobros, Pagos, POS y Nomina (17 escritores)"] --> D["TransaccionFondos (Hotspot #1)"]
    B --> E["Transferencias (/finanzas/transferencias-fondos)"]
    E --> D
    B --> F["Cheques emitidos y recibidos"]
    F --> D
    B --> G["Conectar banco (/finanzas/conectar-banco)"]
    D --> H["Extractos y saldos por cuenta"]
    D --> I["ContabilizadorDocumentos (CONT-GEN)"]
    H --> J["Flujo de caja y ratios (FIN-EST)"]
```

## 3. Pantallas y Rutas del Submódulo

Todas las 10 rutas verificadas para `FIN-TES`:

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/cuentas-fondos` | Cuentas de Fondos | `Configuracion\CuentaFondosController@index` (`routes/web.php:318`) | `cuentas_fondos.informacion_principal` | — | `N3` | Fusionar duplicado con Finanzas (solape con `/finanzas/cuentas-fondos`) |
| `/bancos` | Bancos | `Configuracion\BancoController@index` (`routes/web.php:387`) | `bancos.ver` | — | `N3` | Fusionar duplicado con Finanzas (solape con `/finanzas/bancos`) |
| `/procesadoras-pagos` | Procesadoras de Pagos | `Configuracion\MaestroController@index (procesadoras-pagos)` (`app/Maestros/Definiciones/ProcesadoraPagoMaestro.php`) | `procesadoras_pagos.ver` | — | `N3` | Reubicar en Config Tesorería |
| `/finanzas/cuentas-fondos` | Cuentas de Fondos | `Configuracion\CuentaFondosController@index` (`routes/web.php:669`) | `cuentas_fondos.informacion_principal` | — | `N1` | Fusionar duplicado con Configuración (solape con `/cuentas-fondos`) |
| `/finanzas/cheques-emitidos` | Cheques Emitidos | `Finanzas\ChequeEmitidoController@index` (`routes/web.php:541`) | `cuentas_pagar.ver` | — | `N2` | Reubicar en Operaciones Tesorería |
| `/finanzas/cheques-recibidos` | Cheques Recibidos | `Finanzas\FinanzasFiscalAmpliadoController@chequesRecibidos` (`routes/web.php:1427`) | `finanzas.cheques_recibidos` | `cheques_recibidos` | `N2` | Reubicar en Operaciones Tesorería |
| `/finanzas/transferencias-fondos` | Transferencias de Fondos | `Finanzas\TransferenciaFondosController@index` (`routes/web.php:543`) | `cuentas_fondos.transferir` | — | `N1` | Conservar en Tesorería |
| `/finanzas/bancos` | Bancos | `Configuracion\BancoController@index` (`routes/web.php:412`) | `bancos.ver` | — | `N3` | Fusionar duplicado con Configuración (solape con `/bancos`) |
| `/finanzas/conectar-banco` | Conectar con su Banco | `Infraestructura\IntegracionOperativaController@conectarBancoIndex` (`routes/web.php:1725`) | `bancos.ver` | — | `N2` | Conservar en Tesorería/Integraciones |
| `/finanzas/monedas` | Monedas | `Configuracion\MonedaController@index` (`routes/web.php:550`) | `monedas.ver` | — | `N3` | Fusionar duplicado con Configuración (solape con `/monedas`) |

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales y líneas
- `app/Http/Controllers/Configuracion/CuentaFondosController.php` (**445 líneas**) — método usado: `index` (además gestiona extractos, ajustes, chequeras y transferencias).
- `app/Http/Controllers/Configuracion/BancoController.php` (**96 líneas**) — método usado: `index`.
- `app/Http/Controllers/Configuracion/MonedaController.php` (**231 líneas**) — método usado: `index`.
- `app/Http/Controllers/Configuracion/MaestroController.php` (**176 líneas**) — método usado: `index (procesadoras-pagos)` respaldado por `app/Maestros/Definiciones/ProcesadoraPagoMaestro.php`.
- `app/Http/Controllers/Finanzas/TransferenciaFondosController.php` (**307 líneas**) — método usado: `index`.
- `app/Http/Controllers/Finanzas/ChequeEmitidoController.php` (**203 líneas**) — método usado: `index`.
- `app/Http/Controllers/Finanzas/FinanzasFiscalAmpliadoController.php` (**418 líneas**, compartido con `FIN-EST` y `FIN-CRED`) — método usado: `chequesRecibidos`.
- `app/Http/Controllers/Infraestructura/IntegracionOperativaController.php` (**349 líneas**, compartido con integraciones EDI/e-commerce/asistencia) — método usado: `conectarBancoIndex`.

### Servicios y métodos públicos clave
- `app/Services/Contabilidad/ContabilizadorDocumentos.php` (**1081 líneas**): política local de contabilización por evento (`simular`, `ventaEmitida`, `cobroRegistrado`, `compraConfirmada`, etc.).
- `app/Services/Finanzas/DenominacionesEfectivo.php` (**51 líneas**): `cargar(Moneda $moneda)`.
- `app/Services/Finanzas/PrestamoRecibidoService.php` (**252 líneas**, compartido con `FIN-CRED`): `registrar(...)`, `registrarPago(...)`, `anularPago(...)`.
- `app/Services/Numeracion/NumeradorDocumentoService.php` (**43 líneas**): `proximo(...)`, `siguiente(...)`.
- `app/Services/Numeracion/NumeradorService.php` (**90 líneas**): `siguiente(...)`, `proximoNumero(...)`.
- *(Nota del perfil)*: en `Services/Finanzas/` también coexisten servicios de apoyo de tesorería (`CajaOperativa*`, `ConciliacionCajaBancos*`), pero **todavía no existe un `TransaccionFondosService` único**.

### FormRequests
- `app/Http/Requests/Configuracion/BancoRequest.php` (`activo`, `api_key`, `codigo`, `codigo_swift`, `correos`, `direccion`, `ejecutivo_cuentas`, `nombre`, `numero_documento`, `observaciones`, `pais_id`, `plantilla_impresion`, `plataforma_conexion`, `razon_social`, `telefonos`, `tipo_documento`).
- `app/Http/Requests/Finanzas/TransferenciaFondosRequest.php` (`cheques`, `cheques.*`, `codigo_operacion`, `cotizacion`, `cuenta_destino_id`, `cuenta_origen_id`, `empresa_id`, `fecha`, `moneda_id`, `monto`, `notas`).
- `app/Http/Requests/SolicitudCatalogo.php` (reglas genéricas de catálogo/maestros).

### Vistas Blade
- **Cuentas de fondos:** `modulos.configuracion.cuentas_fondos.{ajustar_saldo,chequeras,create,edit,extracto,index,manual,show,transferir}`.
- **Bancos, monedas y maestros:** `modulos.configuracion.bancos.{form,index,show}`, `modulos.configuracion.monedas.{cotizaciones,edit,index}`, `modulos.configuracion.maestros.{form,index,show}`.
- **Transferencias y cheques:** `modulos.finanzas.transferencias.{create,index,show}`, `modulos.finanzas.cheques_emitidos.index`, `modulos.finanzas.ampliados.cheques_recibidos`.
- **Integración bancaria:** `modulos.infraestructura.conectar_banco`. *(Controladores compartidos también referencian `flujo_mensual`, `flujo_por_cuenta`, `prestamos_recibidos`, `importar_edi`, `ordenes_ecommerce`, `pronet`, `servicios_asistencia`.)*

### Propiedad de Datos (Escritura vs. Lectura)
- **Escritura (`C/U/D`) propias de `FIN-TES`:**
  - `CuentaFondos` (`cuentas_fondos`), `Chequera` (`chequeras`), `TransaccionFondos` (`transacciones_fondos`), `TransferenciaFondos` (`transferencias_fondos`)
  - `ChequeRecibido` (`cheques_recibidos`), `Banco` (`bancos`), `ConexionBancaria` (`conexiones_bancarias`)
  - `Moneda` (`monedas`), `CotizacionMoneda` (`cotizaciones_moneda`)
  - *(Nota: por controladores/servicios compartidos en el perfil aparecen también `PrestamoRecibido`, `PrestamoRecibidoPago`, `ImportacionEdi`, `OrdenEcommerce`, `RegistroAsistencia`, `Venta`, que pertenecen a otros submódulos.)*
- **Lectura (`R`):**
  - `AnticipoProveedor`, `PagoProveedorForma`, `PrestamoEmitido`, `PosSesion`, `AsientoContable`, `PeriodoContable`
  - `Billete`, `Bitacora`, `Compra`, `Contacto`, `ContactoCuentaBancaria`, `ContadorComprobante`, `Empleado`, `Empresa`, `FormaPago`, `OrdenServicio`, `Pais`, `Proyecto`, `PuntoVenta`, `Sucursal`, `TenantLimite`, `Timbrado`.

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** `CORE-MULTI` (empresas, sucursales, límites de tenant, monedas), `CORE-MAESTROS` (`MaestroController`), `FIN-CXP` (lectura de cheques emitidos en `PagoProveedorForma` y `AnticipoProveedor`), `FIN-CRED` (lectura de `PrestamoEmitido`), `CONT-GEN` (`ContabilizadorDocumentos`).
- **Quién lo consume:** prácticamente **todo el ERP** — existen **51 lectores de `CuentaFondos`** y **17 escritores directos en `TransaccionFondos`** (incluidos `FIN-CXC`, `FIN-CXP`, `FIN-CRED`, POS, RRHH y compras/ventas contado).
- **Alertas críticas de acoplamiento y hotspots:**
  1. **HOTSPOT #1 DEL ERP (`TransaccionFondos` sin dueño único):** 17 clases escriben directo en `transacciones_fondos` (incluso controladores como `CuentaFondosController`, `TransferenciaFondosController` y `FinanzasFiscalAmpliadoController`), lo que impide garantizar reglas globales de saldo, bloqueo por concurrencia y auditoría desde un solo lugar.
  2. **Alta dispersión física:** el código de `FIN-TES` está repartido entre `Controllers/Configuracion/`, `Controllers/Finanzas/` y `Controllers/Infraestructura/`.
  3. **Tres rutas duplicadas con Configuración:** `/cuentas-fondos` vs `/finanzas/cuentas-fondos`, `/bancos` vs `/finanzas/bancos`, `/monedas` vs `/finanzas/monedas` ya comparten controlador.
  4. **Permiso cruzado en Cheques Emitidos:** `/finanzas/cheques-emitidos` exige `cuentas_pagar.ver` en vez de un permiso propio de tesorería.

### Reglas de aislamiento para trabajo con 3 Devs + IA
1. **Prioridad #1 de arquitectura (`Dev 3`):** antes de agregar nuevos movimientos de fondos, encapsular todas las escrituras en un nuevo `TransaccionFondosService` con firma estable y migrar progresivamente a los 17 escritores (siguiendo el modelo encapsulado de `ContabilizadorDocumentos`).
2. **SÍ puede tocar una IA:** vistas y lógica de `TransferenciaFondosController`, `ChequeEmitidoController`, `BancoController`, `CuentaFondosController` (sin cambiar el esquema de `cuentas_fondos` ni `transacciones_fondos`), y `conectarBancoIndex` en `IntegracionOperativaController`.
3. **NO puede cambiar nombres de columnas, enums o tipos en `CuentaFondos` ni `TransaccionFondos`:** con 51 lectores y 17 escritores, cualquier cambio destructivo de esquema rompe múltiples módulos de `Dev 1` y `Dev 2`.
4. **NO puede tocar métodos ajenos en controladores compartidos:** en `FinanzasFiscalAmpliadoController` solo tocar `chequesRecibidos` (no flujos ni préstamos); en `IntegracionOperativaController` solo tocar `conectarBancoIndex` (no EDI, e-commerce ni asistencia).
5. **NO puede alterar el comportamiento de `MonedaController` sin validar impacto transversal:** `Moneda` y `CotizacionMoneda` son núcleo compartido por Ventas, Compras, Contabilidad y `FIN-EST`.

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Consistencia de saldos de cajas y bancos:** el saldo visible de cada `CuentaFondos` debe coincidir exactamente con su saldo inicial más la suma algebraica de todas sus `TransaccionFondos` vigentes (ingresos, egresos, ajustes y transferencias).
- **Integridad de transferencias entre cuentas:** toda `TransferenciaFondos` debe generar atómicamente el egreso en `cuenta_origen_id` y el ingreso en `cuenta_destino_id` (prohibiendo origen igual a destino, validado por `TransferenciaFondosRequest`), aplicando `cotizacion` exacta cuando las monedas difieren.
- **Trazabilidad de cheques:** un cheque recibido o emitido no puede duplicar acreditación ni cobro y debe reflejar fielmente su estado frente al extracto de cuenta.
- **Límites por tenant:** la creación de cuentas de fondos y monedas respeta `TenantLimite`.

### Cobertura de pruebas verificada
```bash
php artisan test tests/Feature/Fase2/CuentasFondosTest.php
php artisan test tests/Feature/FaseP5/BancosFichaTest.php
php artisan test tests/Feature/FaseP5/ChequesEmitidosRecibidosFichaTest.php
php artisan test tests/Feature/Finanzas/FinanzasAmpliadasEfectoTest.php
```

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones específicas observadas
- **Triplicación conceptual entre Configuración y Finanzas:** `Cuentas de Fondos`, `Bancos` y `Monedas` aparecen duplicados en ambos menús, confundiendo al usuario sobre dónde crear una cuenta o ver su saldo.
- **Cheques mal agrupados:** `Cheques Emitidos` y `Cheques Recibidos` están hoy dentro del subgrupo `Finanzas > Resultados` en lugar de `Operaciones / Tesorería`.
- **Procesadoras aisladas:** `Procesadoras de Pagos` está en `Configuración > Usuarios y Empresas`, lejos de `Cuentas de Fondos` y de `Liquidaciones Procesadoras`.
- **Exposición prematura de configuración técnica:** monedas, bancos y procesadoras rara vez se editan tras el onboarding pero compiten visualmente con tareas diarias.

### Plan concreto de UX y Tienda Negocio360+
- **Ubicación recomendada:** consolidar un bloque limpio **Finanzas > Tesorería** con las operaciones diarias y dejar una sola entrada de configuración bajo **Configuración > Tesorería / Finanzas**, eliminando los 3 duplicados del menú lateral (conservando URLs como alias).
- **Divulgación progresiva (`N1` / `N2` / `N3`):**
  - `N1` (siempre visible): `Cuentas de Fondos` (`/finanzas/cuentas-fondos`, alias `/cuentas-fondos`) y `Transferencias de Fondos` (`/finanzas/transferencias-fondos`).
  - `N2` (operaciones tesorería): `Cheques Emitidos` (`/finanzas/cheques-emitidos`), `Cheques Recibidos` (`/finanzas/cheques-recibidos`) y `Conectar con su Banco` (`/finanzas/conectar-banco`).
  - `N3` (configuración colapsada): `Bancos` (`/bancos`, alias `/finanzas/bancos`), `Procesadoras de Pagos` (`/procesadoras-pagos`) y `Monedas` (`/finanzas/monedas`, fusionado con `/monedas`).
- **Activación en `Tienda Negocio360+`:** mantener `FIN-TES` como Core PyME gratuito y usar la capacidad `cheques_recibidos` para ocultar la cartera de cheques de terceros en empresas que solo operan con efectivo, transferencia o tarjeta.
