# CONT-GEN — Contabilidad General, Asientos, Balances y Plan de Cuentas

| Campo | Valor |
| :--- | :--- |
| **ID** | `CONT-GEN` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Bloque Dev 3` |
| **Rol principal** | Contador (`N2`) |
| **Nivel UX** | `N2` (Operación e Informes Contables) y `N3` (Configuración, Cierres y Monitoreo) |
| **Rutas totales** | `16` (principal: `/contabilidad/asientos`) |
| **Capacidades Tienda** | `activos_fijos`, `asientos_contables`, `asociaciones_contables`, `balance_fiscal`, `balance_general`, `estado_resultados_fiscal`, `flujo_dinero_fiscal`, `libro_mayor`, `periodos_contables`, `plan_cuentas`, `plan_cuentas_fiscal`, `sumas_y_saldos` (12) |
| **Estado** | Verificado en código — **Encapsulado (Modelo ejemplar del ERP)** |

## 1. Propósito de Negocio y Valor para PyMEs

`CONT-GEN` es el motor contable de partida doble completo del ERP: recibe automáticamente los eventos económicos de los 22 puntos de integración del negocio vía `ContabilizadorDocumentos` y la cola durable `EventosContablesService`, y entrega al contador asientos manuales/automáticos, Libro Mayor, Sumas y Saldos, Balance General operativo y fiscal, Estado de Resultados y Flujo de Dinero fiscal, Plan de Cuentas operativo y fiscal con relaciones, cuadro de activos fijos y revalúo, hojas de cálculo personalizadas, cierre de períodos y monitoreo de sincronización.

- **Qué resuelve:** elimina la doble carga entre gestión comercial y contabilidad formal, asegura trazabilidad bidireccional entre cada factura/cobro/pago/nómina y su asiento, y permite emitir balances operativos y fiscales listos para auditoría y cierre anual.
- **Para qué PyME / rubro aplica:** aplica a toda PyME obligada a llevar contabilidad formal (SRL, SA, EAS, unipersonales con contabilidad) y a estudios contables que atienden empresas sobre Negocio360. PyMEs muy pequeñas en régimen simplificado pueden operar sin activar las pantallas contables pesadas.
- **Cuándo mostrarlo / ocultarlo:**
  - **Ocultar completamente para roles no contables (`N1`):** vendedores, cajeros y depósito no necesitan ver el menú `Contabilidad`.
  - **Mostrar en `N2` para el rol Contador:** asientos, mayor, sumas y saldos, balances/informes fiscales y alertas de asociaciones pendientes.
  - **Mostrar en `N3` (Configuración y Herramientas Contables):** planes de cuenta, relaciones, asociaciones generales, períodos contables (solo Contador Senior), cuadro de revalúo, hojas de cálculo y cola de sincronización.

## 2. Flujo Operativo Principal

1. **Puesta en marcha (`N3`):** el contador estructura el `Plan de Cuentas` (`/contabilidad/plan-cuentas`), carga el `Plan de Cuentas Fiscal` (`/contabilidad/plan-cuentas-fiscal`), vincula ambos en `/contabilidad/relaciones-planes`, configura `/contabilidad/asociaciones-generales` y abre el ejercicio en `/contabilidad/periodos`.
2. **Contabilización automática desde la operación:** 22 callers comerciales, financieros y de nómina invocan `ContabilizadorDocumentos` dentro de su misma transacción, encolando un `EventoContable` en `EventosContablesService` (cola `database/default`).
3. **Procesamiento y control de excepciones (`N2`/`N3`):** `EventosContablesService::procesarCola()` resuelve asociaciones y llama a `AsientoContableService::registrarAutomatico*()` exigiendo partida doble exacta (4 decimales) y período abierto. Si falta una cuenta asociada, aparece en `/contabilidad/asociaciones-pendientes` y `/contabilidad/cola-sincronizacion`.
4. **Asientos manuales y activos fijos:** el contador registra ajustes manuales en `/contabilidad/asientos` (borrador -> confirmación -> reversión inmutable) y calcula depreciación/revalúo en `/contabilidad/cuadro-revaluo`.
5. **Libros, balances y cierre de ejercicio:** se emiten `Libro Mayor`, `Sumas y Saldos`, `Balance General`, informes fiscales (`Balance`, `Resultados`, `Flujo`) y hojas personalizadas (`/contabilidad/hojas-calculo`); al cierre, `VerificadorCierrePeriodoService` y `EjercicioContableService` validan integridad, cierran resultados, trasladan saldos y bloquean el `PeriodoContable`.

```mermaid
flowchart LR
    A["22 callers operativos (Ventas, Compras, Finanzas, RRHH)"] --> B["ContabilizadorDocumentos + EventosContablesService"]
    C["Plan de Cuentas y Asociaciones (/contabilidad/asociaciones-generales)"] --> B
    B --> D["AsientoContableService (Partida doble y Periodo abierto)"]
    E["Asientos manuales (/contabilidad/asientos)"] --> D
    D --> F["Libros Operativos (Mayor, Sumas y Saldos, Balance)"]
    D --> G["PlanFiscalService (Balance, Resultados y Flujo Fiscal)"]
    D --> H["Hojas de calculo y Activos/Revaluo"]
    D --> I["VerificadorCierrePeriodoService y Cierre (/contabilidad/periodos)"]
```

## 3. Pantallas y Rutas del Submódulo

Todas las 16 rutas verificadas en `routes/web.php` para `CONT-GEN`:

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/contabilidad/asientos` | Asientos Contables | `Contabilidad\AsientoContableController@index` (`routes/web.php:1085`) | `contabilidad.asientos_ver` | `asientos_contables` | `N2` | Conservar (solo rol Contador) |
| `/contabilidad/libro-mayor` | Libro Mayor | `Contabilidad\LibrosContablesController@mayor` (`routes/web.php:1125`) | `contabilidad.mayor` | `libro_mayor` | `N2` | Conservar (solo rol Contador) |
| `/contabilidad/sumas-y-saldos` | Balance Sumas y Saldos | `Contabilidad\LibrosContablesController@sumasYSaldos` (`routes/web.php:1126`) | `contabilidad.sumas_saldos` | `sumas_y_saldos` | `N2` | Conservar (solo rol Contador) |
| `/contabilidad/balance-general` | Balance General | `Contabilidad\LibrosContablesController@balanceGeneral` (`routes/web.php:1163`) | `contabilidad.balance_operativo` | `balance_general` | `N2` | Conservar (solo rol Contador) |
| `/contabilidad/balance-fiscal` | Balance General Fiscal | `Contabilidad\PlanFiscalController@balance` (`routes/web.php:1449`) | `contabilidad.balance_fiscal` | `balance_fiscal` | `N2` | Conservar (solo rol Contador) |
| `/contabilidad/resultados-fiscal` | Estado Resultados Fiscal | `Contabilidad\PlanFiscalController@resultados` (`routes/web.php:1451`) | `contabilidad.resultados_fiscal` | `estado_resultados_fiscal` | `N2` | Conservar (solo rol Contador) |
| `/contabilidad/flujo-dinero-fiscal` | Flujo Dinero Fiscal | `Contabilidad\PlanFiscalController@flujo` (`routes/web.php:1452`) | `contabilidad.flujo_efectivo` | `flujo_dinero_fiscal` | `N2` | Conservar (solo rol Contador) |
| `/contabilidad/hojas-calculo` | Hojas de Cálculo | `Contabilidad\HojaCalculoController@index` (`routes/web.php:1117`) | `contabilidad.diseno_informes` | — | `N3` | Mantener en Herramientas Contables |
| `/contabilidad/cuadro-revaluo` | Cuadro de Activos y Revalúo | `Contabilidad\ActivoFijoController@cuadro` (`routes/web.php:1142`) | `activos_fijos.gestionar` | `activos_fijos` | `N3` | Mantener en Fiscal/Activos |
| `/contabilidad/plan-cuentas` | Plan de Cuentas | `Contabilidad\PlanCuentasController@index` (`routes/web.php:1063`) | `contabilidad.plan_operativo` | `plan_cuentas` | `N3` | Mantener en Config Contabilidad |
| `/contabilidad/plan-cuentas-fiscal` | Plan de Cuentas Fiscal | `Contabilidad\PlanFiscalController@plan` (`routes/web.php:1441`) | `contabilidad.plan_fiscal` | `plan_cuentas_fiscal` | `N3` | Mantener en Config Contabilidad |
| `/contabilidad/relaciones-planes` | Relaciones entre Planes | `Contabilidad\PlanFiscalController@relaciones` (`routes/web.php:1445`) | `contabilidad.plan_fiscal` | `plan_cuentas_fiscal` | `N3` | Mantener en Config Contabilidad |
| `/contabilidad/asociaciones-generales` | Asociaciones Generales | `Contabilidad\AsociacionesContablesController@generales` (`routes/web.php:1100`) | `contabilidad.asociaciones` | `asociaciones_contables` | `N3` | Mantener en Config Contabilidad |
| `/contabilidad/asociaciones-pendientes` | Asociaciones Pendientes | `Contabilidad\AsociacionesContablesController@pendientes` (`routes/web.php:1104`) | `contabilidad.asociaciones` | — | `N2` | Alertar solo a rol Contador |
| `/contabilidad/periodos` | Períodos Contables | `Contabilidad\PeriodoContableController@index` (`routes/web.php:1071`) | `contabilidad.periodos` | `periodos_contables` | `N3` | Restringir a Contador Senior |
| `/contabilidad/cola-sincronizacion` | Cola Sincronización | `Contabilidad\ColaContableController@index` (`routes/web.php:1110`) | `cola_sincronizacion.ver` | — | `N3` | Aislar en Monitoreo Contable |

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales y líneas
- `app/Http/Controllers/Contabilidad/ActivoFijoController.php` (**296 líneas**) — método usado: `cuadro`.
- `app/Http/Controllers/Contabilidad/LibrosContablesController.php` (**236 líneas**) — métodos usados: `balanceGeneral`, `mayor`, `sumasYSaldos`.
- `app/Http/Controllers/Contabilidad/AsientoContableController.php` (**209 líneas**) — método usado: `index`.
- `app/Http/Controllers/Contabilidad/PlanFiscalController.php` (**203 líneas**) — métodos usados: `balance`, `flujo`, `plan`, `relaciones`, `resultados`.
- `app/Http/Controllers/Contabilidad/HojaCalculoController.php` (**145 líneas**) — método usado: `index`.
- `app/Http/Controllers/Contabilidad/PeriodoContableController.php` (**141 líneas**) — método usado: `index`.
- `app/Http/Controllers/Contabilidad/AsociacionesContablesController.php` (**137 líneas**) — métodos usados: `generales`, `pendientes`.
- `app/Http/Controllers/Contabilidad/PlanCuentasController.php` (**122 líneas**) — método usado: `index`.
- `app/Http/Controllers/Contabilidad/ColaContableController.php` (**93 líneas**) — método usado: `index`.

### Servicios y métodos públicos clave
- `app/Services/Contabilidad/AsientoContableService.php` (**263 líneas**): `guardarBorrador`, `confirmar`, `eliminarBorrador`, `revertir`, `registrarAutomatico`, `registrarAutomaticoDesde`.
- `app/Services/Contabilidad/EventosContablesService.php` (**233 líneas**): `registrar`, `registrarSimulado`, `procesarSeguro`, `procesar`, `procesarCola`.
- `app/Services/Contabilidad/AsociacionesContablesService.php` (**101 líneas**): `guardar`, `resolver`, `faltante`.
- `app/Services/Contabilidad/PeriodoContableService.php` (**134 líneas**): `crear`, `cerrar`, `reabrir`, `abiertoParaFecha`.
- `app/Services/Contabilidad/PlanCuentasService.php` (**125 líneas**): `guardar`, `siguienteCodigo`, `eliminar`.
- `app/Services/Contabilidad/PlanFiscalService.php` (**426 líneas**): `catalogoReferencia`, `cargarCatalogo`, `crearCuenta`, `actualizarSaldosRubros`, `guardarRelaciones`, `cuentasRelacionables`, `planOrdenado`, `relacionesEfectivas`, `informe`, `variacionPatrimonio`.
- `app/Services/Contabilidad/LibrosContablesService.php` (**355 líneas**): `lineasConfirmadas`, `estadoResultados`, `mayor`, `mayorAnalitico`, `sumasYSaldos`, `balanceGeneral`, `saldoAnual`, `saldoRango`, `cortesMensuales`.
- `app/Services/Contabilidad/ConsultasLibros.php` (**65 líneas**): `diario`, `filasDiario`, `filasMayor`.
- `app/Services/Contabilidad/EjercicioContableService.php` (**172 líneas**): `simularCierreResultados`, `generarCierreResultados`, `simularTraslado`, `trasladarSaldos`, `simularRenumeracion`.
- `app/Services/Contabilidad/VerificadorCierrePeriodoService.php` (**461 líneas**): `verificar`, `operacionesSinEvento`.
- `app/Services/Contabilidad/ControlContableService.php` (**702 líneas**): `panelControl`, `anomaliasIntegridad`, `conciliarAuxiliaresConMayor`, `trazabilidadDeDocumento`, `movimientosRelacionadosDeAsiento`.
- `app/Services/Contabilidad/ResumenGestionContableService.php` (**246 líneas**): `resumen`, `comparativoAnual`.
- `app/Services/Contabilidad/EvaluadorHojaCalculo.php` (**303 líneas**): `evaluar` (evaluador seguro sin ejecución de código).
- `app/Services/Finanzas/ConciliacionCajaBancosService.php` (**155 líneas**): `comprobacionFisica`, `comprobacionAdministrativa`, `comprobacionContable`, `conciliarEmpresa`.
- *(Puerta de entrada del módulo)*: `app/Services/Contabilidad/ContabilizadorDocumentos.php` (22 callers en el ERP).

### FormRequests
- No existen `FormRequest` dedicados registrados para `CONT-GEN` (`requests: {}`).

### Vistas Blade
- **Asientos y cola:** `modulos.contabilidad.asientos.{formulario,index,show}`, `modulos.contabilidad.cola.index`.
- **Asociaciones:** `modulos.contabilidad.asociaciones.{generales,pendientes}`.
- **Libros operativos:** `modulos.contabilidad.libros.{balance_general,cortes_mensuales,diagnostico,estado_resultados,mayor,resumen_gestion,sumas_saldos}`.
- **Plan de cuentas y períodos:** `modulos.contabilidad.plan_cuentas.{formulario,index}`, `modulos.contabilidad.periodos.{cierre,editar,index}`.
- **Informes y plan fiscal:** `modulos.contabilidad.fiscal.{balance_fiscal,flujo_fiscal,plan_fiscal,relaciones,resultados_fiscal,variacion_patrimonio}`.
- **Activos fijos y hojas:** `modulos.contabilidad.activos.{activo,activo_form,cuadro,grupo,grupo_form,index}`, `modulos.contabilidad.hojas.{formulario,index,show}`.

### Propiedad de Datos (Escritura vs. Lectura)
- **Escritura (`C/U/D`) — 100% encapsulada dentro de `Contabilidad/`:**
  - `AsientoContable` (`asientos_contables`), `AsientoLinea` (`asiento_lineas`)
  - `EventoContable` (`eventos_contables`), `PeriodoContable` (`periodos_contables`)
  - `CuentaContable` (`cuentas_contables`), `CuentaFiscal` (`plan_cuentas_fiscal`)
  - `AsociacionContable` (`asociaciones_contables`), `AsociacionContableHistorial` (`asociaciones_contables_historial`)
  - `ActivoFijo` (`activos_fijos`), `GrupoActivoFijo` (`grupos_activos_fijos`), `CoeficienteRevaluo` (`coeficientes_revaluo`)
  - `HojaCalculoContable` (`hojas_calculo_contables`)
- **Lectura (`R`):**
  - `Tenant` (`tenants`), `Empresa` (`empresas`), `Sucursal` (`sucursales`), `CentroCosto` (`centros_costos`), `Moneda` (`monedas`), `Bitacora` (`bitacora`)
  - `CuentaFondos` (`cuentas_fondos`), `CuentaGasto` (`cuentas_gastos`), `CategoriaProducto` (`categorias_productos`), `Impuesto` (`impuestos`)
  - `RecepcionCompra` (`recepciones_compra`), `PagoLiquidacionSalario` (`pagos_liquidaciones_salarios`).

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** eventos estandarizados emitidos por 22 callers de Ventas, Compras, Stock, Tesorería, Créditos y RRHH, más catálogos de soporte (`CuentaFondos`, `Impuesto`, `CategoriaProducto`, `CuentaGasto`, `CentroCosto`, `Sucursal`).
- **Quién lo consume:** todos los módulos transaccionales dependen del contrato de entrada de `ContabilizadorDocumentos`; `CONT-IVA` y `RRHH-NOM` leen `CuentaContable` / `AsociacionContable` / `EventoContable`.
- **Estado de arquitectura (Modelo ejemplar a replicar):**
  - **`AsientoContable` y `AsientoLinea` solo se escriben dentro de `Contabilidad/`** (específicamente vía `AsientoContableService` y `ContabilizadorDocumentos` + `EventosContablesService`). Ningún módulo externo escribe asientos directamente.
  - La cola durable `EventosContablesService` opera sobre `database/default` dentro de la misma transacción del documento origen, garantizando atomicidad sin acoplar el cierre de caja o facturación a errores de parametrización contable.

### Reglas de aislamiento para trabajo con 3 Devs + IA
1. **SÍ puede tocar una IA:** reportes en `LibrosContablesService`, `PlanFiscalService`, `ControlContableService`, `EvaluadorHojaCalculo`, vistas `modulos.contabilidad.*` y nuevos handlers internos dentro de `ContabilizadorDocumentos` siempre que respeten la firma de `AsientoContableService`.
2. **NO puede romper el encapsulamiento de `AsientoContable`:** prohibido crear o modificar `AsientoContable` o `AsientoLinea` fuera de `app/Services/Contabilidad/`. Todo nuevo evento de `Dev 1` o `Dev 2` debe integrarse exclusivamente mediante un método en `ContabilizadorDocumentos` + `EventosContablesService`.
3. **NO puede relajar las invariantes de `AsientoContableService` ni `PeriodoContableService`:** prohibido confirmar asientos descuadrados, imputar cuentas agrupadoras (no imputables), editar/borrar asientos confirmados (solo reversión) o contabilizar dentro de períodos cerrados.
4. **NO puede romper la retrocompatibilidad de los 22 callers de `ContabilizadorDocumentos`:** no renombrar ni cambiar parámetros obligatorios de sus métodos públicos sin actualizar a los 3 bloques de desarrollo.
5. **NO puede introducir `eval()` ni ejecución dinámica en `EvaluadorHojaCalculo`:** el evaluador está diseñado explícitamente para analizar expresiones seguras (celdas, máscaras `#1.1.3`, variables `@periodo`) sin ejecutar código arbitrario.

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Partida doble estricta:** la confirmación de todo asiento en `AsientoContableService::confirmar()` exige `debe = haber` exactos a 4 decimales, cuentas imputables activas de la misma empresa y correlativo asignado sin huecos.
- **Inmutabilidad y cierre de períodos:** los asientos confirmados jamás se modifican ni borran (solo se revierten con `revertir()`). `PeriodoContableService` bloquea la fila del período para evitar carreras entre cierre y confirmación; `VerificadorCierrePeriodoService` exige cero borradores y cero eventos pendientes/erróneos antes de cerrar.
- **Solo asientos confirmados mayorizan:** `LibrosContablesService` excluye borradores y expresa saldos según naturaleza de cuenta (deudora vs. acreedora), garantizando consistencia entre pantalla, exportación directa y exportación en cola (`ConsultasLibros`).
- **Trazabilidad versionada de asociaciones:** cada cambio en `AsociacionesContablesService` incrementa versión en `AsociacionContableHistorial` y los asientos preservan en `datos_fuente` la versión usada.

### Cobertura de pruebas verificada
```bash
php artisan test tests/Feature/Contabilidad/ActivosFijosIvaTest.php
php artisan test tests/Feature/Contabilidad/BloquesPeriodosCortesExportacionesTest.php
php artisan test tests/Feature/Contabilidad/ContabilizacionAutomaticaTest.php
php artisan test tests/Feature/Contabilidad/EjercicioContableTest.php
php artisan test tests/Feature/Contabilidad/Etapa1IntegridadYCierreTest.php
php artisan test tests/Feature/Contabilidad/Etapa2PuestaEnMarchaTest.php
```

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones específicas observadas
- **Menú técnico intimidante para el dueño PyME:** 16 rutas altamente especializadas (y 9 concentradas en el subgrupo `Configuración y Más`) generan sobrecarga cognitiva cuando las ve un administrador sin formación contable.
- **Hiperfragmentación en 12 capacidades de Tienda:** activar Contabilidad hoy implica gestionar 12 flags granulares (`asientos_contables`, `libro_mayor`, `sumas_y_saldos`, `balance_general`, `balance_fiscal`, `estado_resultados_fiscal`, `flujo_dinero_fiscal`, `plan_cuentas`, `plan_cuentas_fiscal`, `asociaciones_contables`, `periodos_contables`, `activos_fijos`), lo cual dificulta empaquetarlo comercialmente.
- **Falta de priorización de alertas operativas:** `Asociaciones Pendientes` y `Cola Sincronización` están escondidas en `Configuración y Más`, aunque un evento retenido impide cerrar el mes.

### Plan concreto de UX y Tienda Negocio360+
- **Ubicación recomendada:** mantener un workspace dedicado **Contabilidad** visible por defecto solo para roles con perfil Contador/Auditor, estructurado en 3 grupos claros: `Operación y Libros`, `Informes Fiscales` y `Configuración y Cierre` (moviendo `Asociaciones Pendientes` como badge de alerta visible en la cabecera de Contabilidad).
- **Divulgación progresiva (`N1` / `N2` / `N3`):**
  - `N1`: ninguna pantalla expuesta al usuario operativo diario.
  - `N2` (rol Contador): `Asientos Contables`, `Libro Mayor`, `Balance Sumas y Saldos`, `Balance General`, `Balance General Fiscal`, `Estado Resultados Fiscal`, `Flujo Dinero Fiscal` y alerta de `Asociaciones Pendientes`.
  - `N3` (Configuración / Contador Senior / IT): `Plan de Cuentas`, `Plan de Cuentas Fiscal`, `Relaciones entre Planes`, `Asociaciones Generales`, `Períodos Contables`, `Cuadro de Activos y Revalúo`, `Hojas de Cálculo` y `Cola Sincronización`.
- **Activación en `Tienda Negocio360+`:** agrupar las 12 capacidades técnicas en **2 paquetes simples de cara al cliente** en la Tienda: (1) **Contabilidad General** (agrupa las 11 capacidades de asientos, libros, balances, planes, asociaciones y períodos) y (2) **Activos Fijos y Revalúo** (`activos_fijos`) como extensión fiscal opcional.
