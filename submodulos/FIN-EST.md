# FIN-EST — Estados Financieros, Flujo de Caja y Ratios

| Campo | Valor |
| :--- | :--- |
| **ID** | `FIN-EST` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Bloque Dev 3` |
| **Rol principal** | Dueño / Contador (`N1`) |
| **Nivel UX** | `N1` (Resumen Ejecutivo y Flujo Mensual) y `N2` (Detalle Mensual, Flujo por Cuenta y Ratios) |
| **Rutas totales** | `5` (principal: `/finanzas/estados-financieros`) |
| **Capacidades Tienda** | `flujo_dinero_mensual`, `flujo_dinero_por_cuenta` |
| **Estado** | Verificado en código — Agregador de solo lectura (bajo riesgo de escritura) |

## 1. Propósito de Negocio y Valor para PyMEs

`FIN-EST` consolida en tiempo real la salud económica y financiera del negocio en vistas ejecutivas: resumen de estados financieros, resultados mes a mes, flujo de dinero mensual, flujo de dinero desagregado por cuenta de fondos y ratios financieros clave, con conversión multimoneda (`PYG`, `ARS`, `BRL`, `USD`).

- **Qué resuelve:** traduce el volumen diario de facturas, compras, stock y movimientos de caja/bancos en respuestas directas para el dueño ("¿gané o perdí este mes?", "¿cuánto efectivo entró y salió por cuenta?", "¿cómo está mi liquidez y rentabilidad?"), sin depender de armar planillas manuales en Excel.
- **Para qué PyME / rubro aplica:** aplica a **toda PyME** desde el primer día como tablero gerencial principal. La conversión multimoneda y los ratios financieros aportan valor diferencial a empresas en crecimiento, importadoras/exportadoras y negocios con varias sucursales o centros de costo.
- **Cuándo mostrarlo / ocultarlo:**
  - **Mostrar por defecto (`N1`):** `/finanzas/estados-financieros` (entrada ejecutiva principal) y `/finanzas/flujo-mensual` (cuando esté activa `flujo_dinero_mensual`).
  - **Mostrar en segundo nivel (`N2`):** `/finanzas/resultados-mensuales`, `/finanzas/flujo-por-cuenta` (sujeta a `flujo_dinero_por_cuenta`) y `/finanzas/ratios`.

## 2. Flujo Operativo Principal

1. **Captura operativa previa:** los submódulos transaccionales registran ventas (`VEN-FACT`), compras (`COM-OP`), cobros (`FIN-CXC`), pagos (`FIN-CXP`), movimientos de cuentas (`FIN-TES`) y valorización de existencias (`STK-INV`).
2. **Selección de filtros ejecutivos:** el dueño o contador abre `/finanzas/estados-financieros` y elige empresa, rango de fechas, sucursal/centro de costo y moneda de presentación (`PYG`, `ARS`, `BRL`, `USD`).
3. **Agregación y conversión multimoneda:** `EstadosFinancierosService::obtenerDatosPanel()` y `resultadosMesAMes()` agregan las tablas fuente sin mutar datos, aplicando cotizaciones vigentes para normalizar resultados y ratios.
4. **Análisis de liquidez por flujo:** en `/finanzas/flujo-mensual` y `/finanzas/flujo-por-cuenta`, `FinanzasFiscalAmpliadoController` agrupa entradas y salidas de `TransaccionFondos` por período y `CuentaFondos`.
5. **Diagnóstico gerencial:** el usuario profundiza en `/finanzas/resultados-mensuales` y `/finanzas/ratios` para evaluar tendencias de margen, liquidez y rotación.

```mermaid
flowchart LR
    A["Ventas y Compras (VEN-FACT / COM-OP)"] --> E["EstadosFinancierosService (Solo lectura)"]
    B["Cobros, Pagos y Tesoreria (FIN-CXC / FIN-CXP / FIN-TES)"] --> E
    C["Inventario valorizado (STK-INV)"] --> E
    D["Monedas y Cotizaciones (PYG, ARS, BRL, USD)"] --> E
    E --> F["Resumen Estados Financieros (/finanzas/estados-financieros)"]
    E --> G["Resultados Mes a Mes (/finanzas/resultados-mensuales)"]
    E --> H["Ratios Financieros (/finanzas/ratios)"]
    B --> I["Flujos de Dinero (/finanzas/flujo-mensual y /flujo-por-cuenta)"]
```

## 3. Pantallas y Rutas del Submódulo

Todas las 5 rutas verificadas en `routes/web.php` para `FIN-EST`:

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/finanzas/estados-financieros` | Resumen Estados Financieros | `Finanzas\EstadosFinancierosController@index` (`routes/web.php:1046`) | `finanzas.estados` | — | `N1` | Conservar (entrada ejecutiva principal) |
| `/finanzas/resultados-mensuales` | Resultados Mes a Mes | `Finanzas\EstadosFinancierosController@resultadosMensuales` (`routes/web.php:1047`) | `finanzas.estados` | — | `N2` | Conservar en Resultados |
| `/finanzas/flujo-mensual` | Flujo Dinero Mes a Mes | `Finanzas\FinanzasFiscalAmpliadoController@flujoMensual` (`routes/web.php:1423`) | `finanzas.flujos` | `flujo_dinero_mensual` | `N1` | Conservar en Resultados |
| `/finanzas/flujo-por-cuenta` | Flujo Dinero por Cuenta | `Finanzas\FinanzasFiscalAmpliadoController@flujoPorCuenta` (`routes/web.php:1424`) | `finanzas.flujos` | `flujo_dinero_por_cuenta` | `N2` | Conservar en Resultados |
| `/finanzas/ratios` | Ratios Financieros | `Finanzas\EstadosFinancierosController@ratios` (`routes/web.php:1048`) | `finanzas.estados` | — | `N2` | Conservar en Resultados |

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales y líneas
- `app/Http/Controllers/Finanzas/EstadosFinancierosController.php` (**153 líneas**) — métodos usados: `index`, `ratios`, `resultadosMensuales`.
- `app/Http/Controllers/Finanzas/FinanzasFiscalAmpliadoController.php` (**418 líneas**, compartido con `FIN-TES` y `FIN-CRED`) — métodos usados por `FIN-EST`: `flujoMensual`, `flujoPorCuenta`.

### Servicios y métodos públicos clave
- `app/Services/Finanzas/EstadosFinancierosService.php` (**459 líneas**):
  - `obtenerDatosPanel(?int $empresaId, Carbon $desde, Carbon $hasta, ?Moneda $moneda...)`
  - `resultadosMesAMes(?int $empresaId, Carbon $desde, Carbon $hasta...)`
- *(Nota técnica)*: el perfil también referencia `Reportes/Finanzas/*` (2 archivos) y el servicio compartido `app/Services/Finanzas/PrestamoRecibidoService.php` (**252 líneas**), inyectado en `FinanzasFiscalAmpliadoController` por las rutas de préstamos (`FIN-CRED`).

### FormRequests
- No existen `FormRequest` dedicados registrados para `FIN-EST` (`requests: {}`); solo recibe parámetros de filtro por query string.

### Vistas Blade
- **Estados financieros y ratios:** `modulos.finanzas.estados_financieros.index`, `modulos.finanzas.estados_financieros.resultados_mensuales`.
- **Flujos de dinero:** `modulos.finanzas.ampliados.flujo_mensual`, `modulos.finanzas.ampliados.flujo_por_cuenta`. *(El controlador compartido `FinanzasFiscalAmpliadoController` también referencia `cheques_recibidos` y `prestamos_recibidos`.)*

### Propiedad de Datos (Escritura vs. Lectura)
- **Escritura (`C/U/D`):**
  - `FIN-EST` es **estrictamente de solo lectura** en sus 5 pantallas (`EstadosFinancierosController`, `EstadosFinancierosService`, `flujoMensual`, `flujoPorCuenta`).
  - *(Nota de transparencia del JSON)*: en el perfil aparecen `ChequeRecibido`, `PrestamoRecibido`, `PrestamoRecibidoPago` y `TransaccionFondos` únicamente porque `FinanzasFiscalAmpliadoController` y `PrestamoRecibidoService` son compartidos con `FIN-TES` y `FIN-CRED`. Los métodos propios de `FIN-EST` no escriben en ninguna tabla.
- **Lectura (`R`):**
  - `Venta` (`ventas`), `Compra` (`compras`), `Existencia` (`existencias`), `MovimientoStock` (`movimientos_stock`)
  - `CuentaFondos` (`cuentas_fondos`), `TransaccionFondos` (`transacciones_fondos`), `Banco` (`bancos`), `Moneda` (`monedas`)
  - `Empresa` (`empresas`), `Sucursal` (`sucursales`), `CentroCosto` (`centros_costos`), `Contacto` (`contactos`)
  - *(Lecturas del controlador compartido: `ChequeRecibido`, `PrestamoRecibido`, `PrestamoRecibidoPago`.)*

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** lee directamente de `FIN-TES` (`CuentaFondos`, `TransaccionFondos`), `FIN-CXC`, `FIN-CXP`, `STK-INV` (`Existencia`, `MovimientoStock`), `VEN-FACT` (`Venta`) y `COM-OP` (`Compra`).
- **Quién lo consume:** ninguno en escritura; es un módulo terminal de inteligencia financiera y reporte ejecutivo para usuarios finales.
- **Alertas críticas de acoplamiento y hotspots:**
  1. **Controlador compartido (`FinanzasFiscalAmpliadoController`, 418 líneas):** los reportes de flujo (`flujoMensual`, `flujoPorCuenta`) conviven en la misma clase que cheques recibidos (`FIN-TES`) y préstamos recibidos (`FIN-CRED`).
  2. **Dependencia de lectura sobre múltiples tablas operativas:** cualquier cambio de esquema en `ventas`, `compras`, `existencias`, `movimientos_stock` o `transacciones_fondos` realizado por `Dev 1` o `Dev 2` puede alterar los totales si no se mantienen contratos de lectura claros.
  3. **Aislamiento limpio en `EstadosFinancierosService`:** al no escribir datos ni mutar estados, es uno de los componentes más seguros de iterar dentro del `Bloque Dev 3`.

### Reglas de aislamiento para trabajo con 3 Devs + IA
1. **SÍ puede tocar una IA:** cálculos, agregaciones, filtros y vistas de `EstadosFinancierosController`, `EstadosFinancierosService` y los métodos `flujoMensual` / `flujoPorCuenta` en `FinanzasFiscalAmpliadoController`.
2. **NO puede introducir escrituras en base de datos dentro de `FIN-EST`:** prohibido mutar saldos, corregir asientos o actualizar tablas operativas desde endpoints de reportes o tableros.
3. **NO puede tocar métodos de cheques o préstamos en `FinanzasFiscalAmpliadoController`:** al trabajar en flujos de caja, dejar intactos `chequesRecibidos` (`FIN-TES`) y `prestamosRecibidos` (`FIN-CRED`) y no tocar `PrestamoRecibidoService`.
4. **NO puede romper la conversión multimoneda ni las paridades con BIMS:** toda fórmula nueva en `EstadosFinancierosService` debe respetar `PYG`, `ARS`, `BRL` y `USD` y validarse contra `EstadosFinancierosRatiosTest` y `Bloque4ParidadBimsTest`.
5. **NO puede acoplar consultas pesadas sin respetar filtros de tenant/empresa:** todas las consultas agregadas deben aislar estrictamente `empresa_id`/tenant y rango de fechas.

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Consistencia multimoneda (`PYG`, `ARS`, `BRL`, `USD`):** los resultados, márgenes y ratios expresados en moneda de reporte deben cuadrar con las cotizaciones configuradas sin distorsiones de redondeo.
- **Cuadre entre Resumen y Resultados Mes a Mes:** la suma de los meses del período en `/finanzas/resultados-mensuales` debe igualar los totales acumulados del rango en `/finanzas/estados-financieros`.
- **Cuadre entre Flujo Mensual y Flujo por Cuenta:** el neto de entradas y salidas en `/finanzas/flujo-mensual` debe coincidir con la suma de las cuentas en `/finanzas/flujo-por-cuenta` y con las variaciones reales de `TransaccionFondos`.
- **Inmutabilidad absoluta:** consultar cualquier pantalla de `FIN-EST` jamás debe alterar registros ni saldos.

### Cobertura de pruebas verificada
```bash
php artisan test tests/Feature/Fase9/EstadosFinancierosRatiosTest.php
php artisan test tests/Feature/FaseP5/FlujosYPrestamosRecibidosFichaTest.php
php artisan test tests/Feature/Finanzas/Bloque4ParidadBimsTest.php
```

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones específicas observadas
- **Subgrupo `Finanzas > Resultados` sobrecargado:** hoy mezcla las 5 vistas de `FIN-EST` con cuentas a cobrar, cuentas a pagar, cuentas de fondos y cheques (que son operativos, no resultados).
- **Dos capacidades granulares para flujo:** `flujo_dinero_mensual` y `flujo_dinero_por_cuenta` se activan por separado cuando el dueño suele esperar ver el flujo mensual y hacer drill-down por cuenta desde la misma pantalla.
- **Navegación fragmentada entre vistas hermanas:** `Resumen Estados Financieros`, `Resultados Mes a Mes` y `Ratios Financieros` comparten permiso (`finanzas.estados`) y controlador, pero exigen entrar por 3 entradas separadas del menú.

### Plan concreto de UX y Tienda Negocio360+
- **Ubicación recomendada:** dejar **Finanzas > Resultados** exclusivamente para `FIN-EST` (retirando de allí CxC, CxP, Cuentas de Fondos y Cheques), convirtiendo `/finanzas/estados-financieros` en el hub principal con pestañas internas a `Resultados Mes a Mes` y `Ratios`, y `/finanzas/flujo-mensual` con enlace directo a `Flujo por Cuenta`.
- **Divulgación progresiva (`N1` / `N2` / `N3`):**
  - `N1` (visible en el primer nivel de Finanzas): `Resumen Estados Financieros` (`/finanzas/estados-financieros`) y `Flujo Dinero Mes a Mes` (`/finanzas/flujo-mensual`).
  - `N2` (accesible desde submenú o tabs): `Resultados Mes a Mes` (`/finanzas/resultados-mensuales`), `Flujo Dinero por Cuenta` (`/finanzas/flujo-por-cuenta`) y `Ratios Financieros` (`/finanzas/ratios`).
  - `N3`: no aplica (todo el submódulo es gerencial `N1`/`N2`).
- **Activación en `Tienda Negocio360+`:** mantener `Estados Financieros`, `Resultados` y `Ratios` incluidos en el plan Core PyME, y ofrecer las capacidades `flujo_dinero_mensual` y `flujo_dinero_por_cuenta` activadas en paquete (o habilitadas por defecto en PyMEs con más de una cuenta bancaria) para evitar fricción de configuración.
