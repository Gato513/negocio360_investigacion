# RRHH-NOM — Nómina, Salarios, Desvinculaciones y Libros Laborales

| Campo | Valor |
| :--- | :--- |
| **ID** | `RRHH-NOM` |
| **Tipo** | Vertical / Add-on |
| **Cluster / Owner** | `Bloque Dev 3` |
| **Rol principal** | RRHH / Contador (`N2`) |
| **Nivel UX** | `N2` (Salarios y Desvinculaciones) y `N3` (Parámetros de nómina y Libros MTESS) |
| **Rutas totales** | `12` (principal: `/rrhh/salarios`) |
| **Capacidades Tienda** | Ninguna *(activar como extensión Nómina dentro de RRHH)* |
| **Estado** | Verificado en código — Hotspot Multi-Escritor (`LiquidacionSalarioService` escribe directo en `TransaccionFondos`) |

## 1. Propósito de Negocio y Valor para PyMEs

`RRHH-NOM` administra la liquidación integral de remuneraciones y el cumplimiento laboral legal (MTESS e IPS): conceptos salariales, aportes sociales, tarifas y registro de horas extra, bonificaciones, descuentos, generación mensual de salarios, aguinaldos, provisión de vacaciones, pago individual y en lote, pago de aportes IPS, cálculo y liquidación de desvinculaciones y los 4 libros laborales oficiales MTESS.

- **Qué resuelve:** evita errores de cálculo en recibos de sueldo, aguinaldos, aportes patronales/obreros de IPS, horas extra y liquidaciones finales de despido/renuncia, genera archivos de exportación bancaria/MTESS y produce automáticamente los 4 libros laborales obligatorios sin rehacer planillas a fin de año.
- **Para qué PyME / rubro aplica:** indispensable para PyMEs con personal formalizado en IPS/MTESS (comercio, servicios, gastronomía, logística, industria) que liquidan sueldos internamente o junto a su contador.
- **Cuándo mostrarlo / ocultarlo:**
  - **Ocultar completamente por defecto** en empresas sin personal registrado o que tercerizan 100% la liquidación fuera del sistema.
  - **Mostrar en `N2` (al activar RRHH/Nómina):** `/rrhh/salarios` y `/rrhh/desvinculaciones`.
  - **Relegar a `N3`:** los 6 catálogos/novedades de configuración de nómina (bonificaciones, descuentos, horas extra, aportes sociales, tarifas, conceptos) y los 4 libros legales MTESS (agrupados en `Libros Laborales`).

## 2. Flujo Operativo Principal

1. **Parametrización de reglas salariales (`N3`):** se configuran `ConceptoSalarial` (`/rrhh/conceptos-salariales`), `AporteSocial` (`/rrhh/aportes-sociales`) y `TarifaHoraExtra` (`/rrhh/tarifas-horas-extra`).
2. **Carga de novedades del período (`N3`/`N2`):** durante el mes se registran `BonificacionEmpleado` (`/rrhh/bonificaciones`), `DescuentoEmpleado` (`/rrhh/descuentos`) y `HoraExtraEmpleado` (`/rrhh/horas-extra`), complementados con asistencia y vacaciones de `RRHH-ASIST`.
3. **Generación de liquidaciones (`N2`):** desde `/rrhh/salarios`, `LiquidacionSalarioService` (1235 líneas) ejecuta `generarSalarios()`, `generarAguinaldos()`, `provisionVacaciones()`, `generarLiquidacionEspecial()` o `registrarManual()`, creando `LiquidacionSalario` y `LiquidacionSalarioDetalle` y emitiendo el devengo hacia `ContabilizadorDocumentos`.
4. **Pago de sueldos, IPS y desvinculaciones (`N2`):** se pagan sueldos individualmente (`registrarPago()`) o por lote (`pagarLote()`), se abonan aportes IPS (`pagarAportesIps()`) y se calculan/confirman egresos en `/rrhh/desvinculaciones` (`DesvinculacionService`). Los pagos registran `PagoLiquidacionSalario` / `PagoAporteIps` y descuentan fondos directamente en `TransaccionFondos`.
5. **Cumplimiento legal MTESS (`N3`):** `LibroLaboralController` genera los 4 libros oficiales (`/rrhh/libros/empleados-obreros`, `/personas-ocupadas`, `/sueldos-jornales` y `/horas-extras`) y `LiquidacionSalarioService::generarExportacion()` produce exportaciones bancarias y MTESS.

```mermaid
flowchart LR
    A["Parametros (Conceptos, Aportes IPS, Tarifas HE)"] --> C["Novedades (Bonificaciones, Descuentos, Horas Extra)"]
    B["Legajos y Asistencia (RRHH-BASE / RRHH-ASIST)"] --> D["LiquidacionSalarioService (/rrhh/salarios)"]
    C --> D
    D --> E["Pagos individuales, lotes e IPS (TransaccionFondos)"]
    D --> F["Asientos via ContabilizadorDocumentos (CONT-GEN)"]
    B --> G["DesvinculacionService (/rrhh/desvinculaciones)"]
    D --> H["4 Libros Laborales MTESS (/rrhh/libros/*)"]
```

## 3. Pantallas y Rutas del Submódulo

Todas las 12 rutas verificadas en `routes/web.php` para `RRHH-NOM`:

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/rrhh/bonificaciones` | Bonificaciones | `Rrhh\BonificacionEmpleadoController@index` (`routes/web.php:1000`) | `rrhh.bonificaciones` | — | `N3` | Agrupar en Config Nómina |
| `/rrhh/descuentos` | Descuentos | `Rrhh\DescuentoEmpleadoController@index` (`routes/web.php:1008`) | `rrhh.descuentos` | — | `N3` | Agrupar en Config Nómina |
| `/rrhh/horas-extra` | Horas Extra | `Rrhh\HoraExtraEmpleadoController@index` (`routes/web.php:1016`) | `rrhh.horas_extra` | — | `N3` | Agrupar en Config Nómina |
| `/rrhh/aportes-sociales` | Aportes Sociales | `Rrhh\AporteSocialController@index` (`routes/web.php:1578`) | `rrhh.aportes` | — | `N3` | Agrupar en Config Nómina |
| `/rrhh/tarifas-horas-extra` | Tarifas de Horas Extra | `Rrhh\TarifaHoraExtraController@index` (`routes/web.php:1034`) | `rrhh.tarifas` | — | `N3` | Agrupar en Config Nómina |
| `/rrhh/conceptos-salariales` | Conceptos Salariales | `Rrhh\ConceptoSalarialController@index` (`routes/web.php:994`) | `rrhh.salarios` | — | `N3` | Agrupar en Config Nómina |
| `/rrhh/salarios` | Salarios | `Rrhh\SalarioController@index` (`routes/web.php:1585`) | `rrhh.salarios` | — | `N2` | Conservar en RRHH Nómina |
| `/rrhh/desvinculaciones` | Desvinculaciones | `Rrhh\DesvinculacionController@index` (`routes/web.php:1606`) | `rrhh.desvinculaciones` | — | `N2` | Conservar en RRHH Nómina |
| `/rrhh/libros/empleados-obreros` | Empleados y Obreros | `Rrhh\LibroLaboralController@empleadosObreros` (`routes/web.php:1025`) | `rrhh.empleados_ver` | — | `N3` | Agrupar en Libros Laborales |
| `/rrhh/libros/personas-ocupadas` | Personas Ocupadas | `Rrhh\LibroLaboralController@personasOcupadas` (`routes/web.php:1026`) | `rrhh.empleados_ver` | — | `N3` | Agrupar en Libros Laborales |
| `/rrhh/libros/sueldos-jornales` | Sueldos y Jornales | `Rrhh\LibroLaboralController@sueldosJornales` (`routes/web.php:1029`) | `rrhh.salarios` | — | `N3` | Agrupar en Libros Laborales |
| `/rrhh/libros/horas-extras` | Horas Extras (Horarios) | `Rrhh\LibroLaboralController@horasExtrasFueraHorario` (`routes/web.php:1022`) | `rrhh.horas_extra` | — | `N3` | Agrupar en Libros Laborales |

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales y líneas
- `app/Http/Controllers/Rrhh/SalarioController.php` (**548 líneas**) — método usado: `index` (además gestiona generación, aguinaldos, vacaciones, IPS y pagos).
- `app/Http/Controllers/Rrhh/LibroLaboralController.php` (**309 líneas**) — métodos usados: `empleadosObreros`, `horasExtrasFueraHorario`, `personasOcupadas`, `sueldosJornales`.
- `app/Http/Controllers/Rrhh/BonificacionEmpleadoController.php` (**150 líneas**) — método usado: `index`.
- `app/Http/Controllers/Rrhh/DescuentoEmpleadoController.php` (**150 líneas**) — método usado: `index`.
- `app/Http/Controllers/Rrhh/HoraExtraEmpleadoController.php` (**138 líneas**) — método usado: `index`.
- `app/Http/Controllers/Rrhh/DesvinculacionController.php` (**110 líneas**) — método usado: `index`.
- `app/Http/Controllers/Rrhh/ConceptoSalarialController.php` (**101 líneas**) — método usado: `index`.
- `app/Http/Controllers/Rrhh/AporteSocialController.php` (**99 líneas**) — método usado: `index`.
- `app/Http/Controllers/Rrhh/TarifaHoraExtraController.php` (**71 líneas**) — método usado: `index`.

### Servicios y métodos públicos clave
- `app/Services/Rrhh/LiquidacionSalarioService.php` (**1235 líneas**):
  - `registrarManual(array $datos, int $usuarioId)`
  - `generarSalarios(string $periodo, ?int $departamentoId, ?int $sucursalId, int...)`
  - `generarAguinaldos(int $anio, int $usuarioId)`
  - `provisionVacaciones(string $periodo)`
  - `generarLiquidacionEspecial(int $empleadoId, string $periodo, array $datos, int $usuarioId)`
  - `registrarPago(int $liquidacionId, string $monto, int $cuentaFondosId...)`
  - `pagarLote(string $periodo, string $tipo, int $cuentaFondosId...)`
  - `anularPago(int $pagoId, string $motivo, int $usuarioId, ?string $fecha...)`
  - `anularLiquidacion(int $liquidacionId, string $motivo, int $usuarioId, ?string...)`
  - `pagarAportesIps(int $empresaId, string $periodo, int $cuentaFondosId...)`
  - `anularPagoAportesIps(int $pagoIpsId, string $motivo, int $usuarioId, ?string $fecha...)`
  - `generarExportacion(string $formato, string $periodo, Collection $liquidaciones)`
- `app/Services/Rrhh/DesvinculacionService.php` (**223 líneas**):
  - `calcular(Empleado $empleado, ?MotivoSalida $motivo, string $fechaEmision...)`
  - `registrar(array $datos, array $conceptos, int $usuarioId)`

### FormRequests
- `app/Http/Requests/Rrhh/BonificacionEmpleadoRequest.php` (`empleado_id`, `concepto_salarial_id`, `cuenta_contable_id`, `extraordinario`, `fecha`, `fecha_inicio`, `fecha_fin`, `monto`, `notas`).
- `app/Http/Requests/Rrhh/DescuentoEmpleadoRequest.php` (`empleado_id`, `concepto_salarial_id`, `cuenta_contable_id`, `extraordinario`, `fecha`, `fecha_inicio`, `fecha_fin`, `monto`, `notas`).
- `app/Http/Requests/Rrhh/HoraExtraEmpleadoRequest.php` (`empleado_id`, `tarifa_hora_extra_id`, `fecha`, `horas`, `motivo`, `notas`).
- `app/Http/Requests/Rrhh/SalarioManualRequest.php` (`empleado_id`, `empresa_id`, `cuenta_fondos_id`, `periodo`, `tipo`, `fecha_devengo`, `fecha_pago`, `fecha_vencimiento`, `monto`, `pagado`, `observaciones`, `usuario_id`).

### Vistas Blade
- **Salarios y pagos:** `modulos.rrhh.salarios.{aguinaldos,create,generar,index,ips,pagos,show,vacaciones}`.
- **Desvinculaciones:** `modulos.rrhh.desvinculaciones.{form,index,show}`.
- **Libros laborales MTESS:** `modulos.rrhh.libros.{empleados_obreros,horas_extras,personas_ocupadas,sueldos_jornales}`.
- **Parámetros y novedades:** `modulos.rrhh.aportes_sociales.index`, `modulos.rrhh.bonificaciones.{form,index}`, `modulos.rrhh.conceptos.index`, `modulos.rrhh.descuentos.{form,index}`, `modulos.rrhh.horas_extra.{form,index}`, `modulos.rrhh.tarifas_horas_extra.index`.

### Propiedad de Datos (Escritura vs. Lectura)
- **Escritura (`C/U/D`):**
  - `LiquidacionSalario` (`liquidaciones_salarios`), `LiquidacionSalarioDetalle` (`liquidacion_salario_detalles`)
  - `PagoLiquidacionSalario` (`pagos_liquidaciones_salarios`), `PagoAporteIps` (`pagos_aportes_ips`)
  - `DesvinculacionEmpleado` (`desvinculaciones_empleados`), `DesvinculacionConcepto` (`desvinculacion_conceptos`)
  - `AporteSocial` (`aportes_sociales`), `ConceptoSalarial` (`conceptos_salariales`), `TarifaHoraExtra` (`tarifas_horas_extra`)
  - `BonificacionEmpleado` (`bonificaciones_empleados`), `DescuentoEmpleado` (`descuentos_empleados`), `HoraExtraEmpleado` (`horas_extra_empleados`)
  - `TransaccionFondos` (`transacciones_fondos`) *(escritura directa desde `LiquidacionSalarioService`)*
- **Lectura (`R`):**
  - `Empleado` (`empleados`), `Departamento` (`departamentos`), `MotivoSalida` (`motivos_salida`)
  - `RegistroAsistencia` (`registros_asistencia`), `VacacionEmpleado` (`vacaciones_empleados`)
  - `CuentaContable` (`cuentas_contables`), `EventoContable` (`eventos_contables`), `CuentaFondos` (`cuentas_fondos`)
  - `Empresa` (`empresas`), `Sucursal` (`sucursales`), `Usuario` (`usuarios`).

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** `RRHH-BASE` (`Empleado`, `Departamento`, `MotivoSalida`), `RRHH-ASIST` (`RegistroAsistencia`, `VacacionEmpleado`), `FIN-TES` (`CuentaFondos`, `TransaccionFondos`), `CONT-GEN` (`CuentaContable`, `EventoContable`, `ContabilizadorDocumentos`) y `CORE-MULTI`.
- **Quién lo consume:** `FIN-CXP` (`PagoProveedorController` lee `LiquidacionSalario` y `DesvinculacionEmpleado`), `CONT-GEN` (recibe asientos salariales/IPS y lee `PagoLiquidacionSalario`).
- **Alertas críticas de acoplamiento y hotspots:**
  1. **Hotspot Multi-Escritor (`TransaccionFondos`):** `LiquidacionSalarioService` (1235 líneas) escribe directamente en `transacciones_fondos` al registrar pagos de salarios, lotes y pagos de aportes IPS.
  2. **Servicio monolítico (`LiquidacionSalarioService`, 1235 líneas) y controlador grande (`SalarioController`, 548 líneas):** concentran devengo, aguinaldos, provisión de vacaciones, pagos en lote, IPS, anulaciones y exportaciones bancarias/MTESS en un solo archivo.
  3. **Consumo cruzado desde `FIN-CXP`:** `Compras\PagoProveedorController` consulta `LiquidacionSalario` y `DesvinculacionEmpleado` para consolidar obligaciones de pago.

### Reglas de aislamiento para trabajo con 3 Devs + IA
1. **SÍ puede tocar una IA:** cálculos de novedades, `DesvinculacionService`, formatos de libros en `LibroLaboralController`, los 4 `FormRequest` de nómina y métodos acotados de `LiquidacionSalarioService` (siempre acompañados de sus tests de regresión).
2. **NO puede alterar el esquema de `LiquidacionSalario` ni `DesvinculacionEmpleado` sin avisar a `FIN-CXP` (`Dev 2`):** `PagoProveedorController` lee ambas tablas directamente.
3. **NO puede pagar ni anular liquidaciones/IPS saltándose `LiquidacionSalarioService`:** toda mutación de pago o anulación debe ejecutar `registrarPago`, `pagarLote`, `anularPago`, `anularLiquidacion`, `pagarAportesIps` o `anularPagoAportesIps` para preservar la coherencia entre nómina, `TransaccionFondos` y `ContabilizadorDocumentos`.
4. **NO puede romper los formatos oficiales de exportación MTESS/bancaria ni las fórmulas legales de aportes IPS/aguinaldo/horas extra:** validar siempre con `LibrosLaboralesFichaTest` y `FaseP4RrhhCompletoTest`.
5. **NO puede seguir engordando `LiquidacionSalarioService` con lógica de tesorería:** al refactorizar pagos, apuntar hacia el futuro `TransaccionFondosService` de `FIN-TES` y separar exportaciones o IPS en servicios auxiliares internos de `Services/Rrhh/`.

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Consistencia devengo <-> pago <-> anulación:** el monto pagado acumulado en `PagoLiquidacionSalario` nunca puede superar el neto a pagar de `LiquidacionSalario`; anular un pago o una liquidación revierte exactamente el movimiento de `TransaccionFondos` y genera el contra-asiento contable correspondiente.
- **Exactitud legal laboral (IPS y Código Laboral):** cálculo correcto de aportes obrero/patronal (`AporteSocial`), recargos por `TarifaHoraExtra`, aguinaldo proporcional (`generarAguinaldos`), provisión de vacaciones e indemnizaciones/preaviso en `DesvinculacionService`.
- **Integridad de los 4 libros oficiales MTESS:** `Empleados y Obreros`, `Personas Ocupadas`, `Sueldos y Jornales` y `Horas Extras (Horarios)` deben cuadrar exactamente con los legajos activos, liquidaciones confirmadas y registros de asistencia del período.

### Cobertura de pruebas verificada
```bash
php artisan test tests/Feature/Fase8/DesvinculacionesFichaTest.php
php artisan test tests/Feature/Fase8/LibrosLaboralesFichaTest.php
php artisan test tests/Feature/Fase8/NovedadesEmpleadoFichaTest.php
php artisan test tests/Feature/FaseP4/FaseP4RrhhCompletoTest.php
```

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones específicas observadas
- **Mezcla de novedades mensuales con configuración estructural:** `Bonificaciones`, `Descuentos` y `Horas Extra` (que se cargan todos los meses) están hoy en `RRHH > Configuración` junto a parámetros casi estáticos (`Aportes Sociales`, `Tarifas de Horas Extra`, `Conceptos Salariales`).
- **Sobrecarga del subgrupo `RRHH > Configuración`:** junto con las rutas de `RRHH-BASE`, acumula 12 entradas difíciles de distinguir entre setup inicial y operación mensual.
- **Cuatro libros MTESS sueltos en `Reportes`:** ocupan 4 líneas separadas en el menú aunque normalmente se consultan en bloque durante auditorías o cierres anuales del MTESS.

### Plan concreto de UX y Tienda Negocio360+
- **Ubicación recomendada:** estructurar un subbloque claro **RRHH > Nómina** con `Salarios` (`/rrhh/salarios`, donde ya existen vistas integradas de generación, aguinaldos, vacaciones, IPS y pagos) y `Desvinculaciones` (`/rrhh/desvinculaciones`), agrupar `Bonificaciones`, `Descuentos` y `Horas Extra` como pestañas/accesos de `Novedades del Mes`, relegar `Aportes Sociales`, `Tarifas` y `Conceptos` a `Configuración de Nómina`, y condensar los 4 libros bajo un hub `Libros Laborales MTESS` conservando las 4 URLs exactas.
- **Divulgación progresiva (`N1` / `N2` / `N3`):**
  - `N1`: oculto si la empresa no activó el add-on RRHH/Nómina.
  - `N2` (operación mensual RRHH/Contador): `Salarios` (`/rrhh/salarios`) y `Desvinculaciones` (`/rrhh/desvinculaciones`).
  - `N3` (configuración y cumplimiento legal): `Bonificaciones` (`/rrhh/bonificaciones`), `Descuentos` (`/rrhh/descuentos`), `Horas Extra` (`/rrhh/horas-extra`), `Aportes Sociales` (`/rrhh/aportes-sociales`), `Tarifas de Horas Extra` (`/rrhh/tarifas-horas-extra`), `Conceptos Salariales` (`/rrhh/conceptos-salariales`) y los 4 libros oficiales (`/rrhh/libros/empleados-obreros`, `/rrhh/libros/personas-ocupadas`, `/rrhh/libros/sueldos-jornales`, `/rrhh/libros/horas-extras`).
- **Activación en `Tienda Negocio360+`:** ofrecer `RRHH-NOM` como add-on **Nómina y Libros MTESS** (dependiente de `RRHH-BASE` y opcionalmente integrado con `RRHH-ASIST`), desactivado por defecto en PyMEs que liquidan sueldos externamente.
