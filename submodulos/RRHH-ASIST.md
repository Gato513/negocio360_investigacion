# RRHH-ASIST — Asistencia, Reloj Marcador, Vacaciones y Reposos

| Campo | Valor |
| :--- | :--- |
| **ID** | `RRHH-ASIST` |
| **Tipo** | Vertical / Add-on |
| **Cluster / Owner** | `Bloque Dev 3` |
| **Rol principal** | RRHH / Supervisor (`N2`) |
| **Nivel UX** | `N2` (Control de asistencia, reloj y novedades de ausencia) |
| **Rutas totales** | `7` (principal: `/rrhh/asistencia`) |
| **Capacidades Tienda** | Ninguna *(activar junto con el bloque RRHH)* |
| **Estado** | Verificado en código — Escritura cruzada externa desde `IntegracionOperativaController` |

## 1. Propósito de Negocio y Valor para PyMEs

`RRHH-ASIST` gestiona el control horario y las incidencias de presencia del personal: registro manual e importación por planilla de marcaciones, terminal web de marcación (`Clock`), ausencias programadas, vacaciones, reposos médicos y reportes operativos de asistencia y llegadas tardías.

- **Qué resuelve:** reemplaza cuadernos de firma y planillas sueltas de reloj biométrico, detecta automáticamente tardanzas y horas trabajadas frente al turno asignado del empleado, lleva el registro ordenado de vacaciones/reposos y entrega insumos limpios para liquidar sueldos y libros de horas extras en `RRHH-NOM`.
- **Para qué PyME / rubro aplica:** indispensable para PyMEs con turnos presenciales, múltiples sucursales o personal operativo sujeto a horario (comercios, restaurantes, talleres, logística, depósitos, clínicas y fábricas).
- **Cuándo mostrarlo / ocultarlo:**
  - **Ocultar por defecto** si la empresa no usa el bloque RRHH.
  - **Mostrar en `N2`** para RRHH y supervisores de sucursal; aislar `/rrhh/clock` en un layout limpio tipo terminal kiosco/tablet (sin navegación del ERP) para que los empleados marquen entrada/salida con su número de documento.

## 2. Flujo Operativo Principal

1. **Precondición organizacional (`RRHH-BASE`):** cada empleado activo cuenta con número de documento, sucursal y `TurnoLaboral` asignado.
2. **Captura de marcaciones (3 vías):**
   - **Reloj web (`/rrhh/clock`):** `ClockController@elegir` y `ClockService::marcar()` identifican al empleado por documento/sucursal y abren o cierran su `RegistroAsistencia` dentro de la ventana abierta de horas.
   - **Carga manual o importación Excel (`/rrhh/asistencia`):** `AsistenciaController` usa `LectorPlanilla` para importar marcaciones desde relojes biométricos con vista previa y mapeo de columnas.
   - **Integración operativa (`/servicios/asistencia`):** `Infraestructura\IntegracionOperativaController` sincroniza registros externos sobre `RegistroAsistencia`.
3. **Gestión de excepciones y licencias:** RRHH carga `AusenciaEmpleado` (`/rrhh/ausencias`), `VacacionEmpleado` (`/rrhh/vacaciones`) y `ReposoMedico` (`/rrhh/reposos`) vía `MaestroController`.
4. **Control de supervisores y alimentación a nómina:** se consultan `/rrhh/reportes/asistencia` y `/rrhh/reportes/tardanzas`, y los datos consolidados alimentan `RRHH-NOM` (salarios, vacaciones y libro de horas extras).

```mermaid
flowchart LR
    A["Legajo y Turnos (RRHH-BASE)"] --> B["Captura: Clock (/rrhh/clock)"]
    A --> C["Captura: Manual o Excel (/rrhh/asistencia)"]
    D["Integracion externa (/servicios/asistencia)"] --> E["RegistroAsistencia"]
    B --> E
    C --> E
    F["Ausencias, Vacaciones y Reposos"] --> G["Control de Asistencia y Tardanzas (/rrhh/reportes/*)"]
    E --> G
    G --> H["Insumo para Nomina y Libros Laborales (RRHH-NOM)"]
```

## 3. Pantallas y Rutas del Submódulo

Todas las 7 rutas verificadas para `RRHH-ASIST`:

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/rrhh/asistencia` | Registros de Asistencia | `Rrhh\AsistenciaController@index` (`routes/web.php:817`) | `rrhh.asistencia` | — | `N2` | Conservar en RRHH Asistencia (solape con `/servicios/asistencia`) |
| `/rrhh/ausencias` | Ausencias Programadas | `Configuracion\MaestroController@index (rrhh.ausencias)` (`app/Maestros/Definiciones/AusenciaEmpleadoMaestro.php`) | `rrhh.ausencias` | — | `N2` | Conservar en RRHH Asistencia |
| `/rrhh/vacaciones` | Vacaciones | `Configuracion\MaestroController@index (rrhh.vacaciones)` (`app/Maestros/Definiciones/VacacionEmpleadoMaestro.php`) | `rrhh.vacaciones` | — | `N2` | Conservar en RRHH Asistencia |
| `/rrhh/clock` | Clock (Reloj) | `Rrhh\ClockController@elegir` (`routes/web.php:809`) | `rrhh.clock` | — | `N2` | Aislar layout tipo terminal reloj |
| `/rrhh/reposos` | Reposos Médicos | `Configuracion\MaestroController@index (rrhh.reposos)` (`app/Maestros/Definiciones/ReposoMedicoMaestro.php`) | `rrhh.reposos` | — | `N2` | Conservar en RRHH Asistencia |
| `/rrhh/reportes/asistencia` | Reporte Asistencia | `Rrhh\AsistenciaController@reporte` (`routes/web.php:831`) | `rrhh.asistencia` | — | `N2` | Agrupar en Reportes RRHH |
| `/rrhh/reportes/tardanzas` | Llegadas Tardías | `Rrhh\AsistenciaController@tardanzas` (`routes/web.php:833`) | `rrhh.tardanzas` | — | `N2` | Agrupar en Reportes RRHH |

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales y líneas
- `app/Http/Controllers/Rrhh/AsistenciaController.php` (**508 líneas**) — métodos usados: `index`, `reporte`, `tardanzas` (además gestiona formularios e importación por planilla).
- `app/Http/Controllers/Rrhh/ClockController.php` (**49 líneas**) — método usado: `elegir`.
- `app/Http/Controllers/Configuracion/MaestroController.php` (**176 líneas**) — 3 definiciones en `app/Maestros/Definiciones/`:
  - `AusenciaEmpleadoMaestro.php`
  - `ReposoMedicoMaestro.php`
  - `VacacionEmpleadoMaestro.php`

### Servicios y métodos públicos clave
- `app/Services/Rrhh/ClockService.php` (**67 líneas**):
  - `marcar(string $documento, int $sucursalId, ?int $usuarioId, ?Carbon...)`
- `app/Services/Configuracion/LectorPlanilla.php` (**97 líneas**):
  - `leer(UploadedFile $archivo, array $obligatorias)`
  - `leerCrudo(string $ruta)`
  - `normalizarEncabezado(string $texto)`
- *(Nota del perfil `codigo_real`: existe también soporte en `Services/Rrhh/ResumenAsistenciaService`.)*

### FormRequests
- `app/Http/Requests/SolicitudCatalogo.php` (validación para los 3 maestros de ausencias, vacaciones y reposos).

### Vistas Blade
- **Asistencia y reportes:** `modulos.rrhh.asistencia.{columnas,form,importar,index,reporte,tardanzas,vista_previa}`.
- **Reloj marcador:** `modulos.rrhh.clock.{elegir,teclado}`.
- **Maestros de novedades:** `modulos.configuracion.maestros.{form,index,show}`.

### Propiedad de Datos (Escritura vs. Lectura)
- **Escritura (`C/U/D`):**
  - `RegistroAsistencia` (`registros_asistencia`) *(escrita por `AsistenciaController` y `ClockService`)*
  - *(A través de `MaestroController` y sus definiciones `AusenciaEmpleadoMaestro`, `VacacionEmpleadoMaestro`, `ReposoMedicoMaestro` se administran también `AusenciaEmpleado`, `VacacionEmpleado` y `ReposoMedico`.)*
- **Lectura (`R`):**
  - `Empleado` (`empleados`), `Sucursal` (`sucursales`), `Proyecto` (`proyectos`), `Bitacora` (`bitacora`)
  - `AusenciaEmpleado` (`ausencias_empleados`), `VacacionEmpleado` (`vacaciones_empleados`), `ReposoMedico` (`reposos_medicos`).

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** `RRHH-BASE` (`Empleado`, `TurnoLaboral`), `CORE-MULTI` (`Sucursal`, `Proyecto`), `CORE-MAESTROS` (`MaestroController`), `LectorPlanilla`.
- **Quién lo consume:** `RRHH-NOM` (`LiquidacionSalarioService` lee `VacacionEmpleado` y `LibroLaboralController` lee `RegistroAsistencia` para el libro de horas extras fuera de horario).
- **Alertas críticas de acoplamiento y hotspots:**
  1. **Escritura cruzada externa en `RegistroAsistencia`:** `Infraestructura\IntegracionOperativaController` (ruta `/servicios/asistencia`) escribe directamente en `RegistroAsistencia` sin pasar por un servicio único de asistencia, duplicando el punto de entrada de marcaciones.
  2. **Controlador extenso (`AsistenciaController`, 508 líneas):** concentra CRUD manual, importación Excel multipaso (`importar`, `columnas`, `vista_previa`) y dos reportes (`reporte`, `tardanzas`).
  3. **Solape funcional entre `/rrhh/asistencia` y `/servicios/asistencia`:** puede confundir al administrador sobre dónde sincronizar relojes externos vs. dónde corregir marcaciones.

### Reglas de aislamiento para trabajo con 3 Devs + IA
1. **SÍ puede tocar una IA:** algoritmo de marcación en `ClockService`, vistas `modulos.rrhh.clock.*` y `modulos.rrhh.asistencia.*`, reportes de asistencia/tardanzas y los 3 archivos `*Maestro.php` de ausencias, vacaciones y reposos.
2. **NO puede romper el contrato de `RegistroAsistencia` con `RRHH-NOM` ni con `IntegracionOperativaController`:** antes de cambiar columnas de entrada/salida o estados, verificar impacto en `LibroLaboralController@horasExtrasFueraHorario` y en `/servicios/asistencia`.
3. **NO puede alterar la lógica de ventana abierta en `ClockService::marcar()` sin pruebas de turnos nocturnos:** el emparejamiento entrada/salida dentro de `VENTANA_ABIERTA_HORAS` evita marcaciones huérfanas al cruzar medianoche.
4. **NO puede cambiar el contrato genérico de `LectorPlanilla`:** es un servicio compartido en `Services/Configuracion/` consumido por otros importadores del ERP.
5. **NO puede exponer navegación del ERP dentro de `modulos.rrhh.clock.teclado`:** la pantalla del reloj marcador suele operar en una tablet compartida en la entrada de la sucursal y debe mantenerse aislada.

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Exactitud de horas trabajadas y emparejamiento entrada/salida:** `ClockService::marcar()` debe identificar inequívocamente al empleado activo por documento y sucursal, cerrando una entrada previa abierta antes de crear una nueva jornada.
- **Coherencia de novedades y saldos de vacaciones:** las fechas de `AusenciaEmpleado`, `VacacionEmpleado` y `ReposoMedico` deben reflejarse consistentemente en los reportes de asistencia y tardanzas sin marcar falta injustificada cuando existe licencia registrada.
- **Integridad de importación por planilla:** la importación multipaso (`importar` -> `columnas` -> `vista_previa`) debe descartar filas vacías y validar encabezados normalizados sin duplicar marcaciones.

### Cobertura de pruebas verificada
```bash
php artisan test tests/Feature/Bloque3/RrhhMovimientosTest.php
php artisan test tests/Feature/Bloque7/AsistenciaLateralesClockTest.php
php artisan test tests/Feature/Fase8/AsistenciaRepososCargosTurnosFichaTest.php
```

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones específicas observadas
- **`Clock (Reloj)` mezclado con pantallas administrativas:** aparece como una opción más dentro de `RRHH > Operaciones`, cuando su uso real es como terminal kiosco dedicada en una sucursal.
- **Solape visible con `/servicios/asistencia`:** usuarios con permisos amplios ven una pantalla de asistencia en RRHH y otra de servicios/integraciones en Infraestructura.
- **Reportes desconectados de la operación diaria:** `Reporte Asistencia` y `Llegadas Tardías` están en un subgrupo separado de `Registros de Asistencia`, aunque el supervisor los consulta de corrido para validar horas antes de cerrar la quincena/mes.

### Plan concreto de UX y Tienda Negocio360+
- **Ubicación recomendada:** organizar un subbloque claro **RRHH > Asistencia y Licencias** con acceso directo a `Registros de Asistencia` (con pestañas o botones rápidos a `Reporte Asistencia` y `Llegadas Tardías`), agrupar `Ausencias`, `Vacaciones` y `Reposos` juntos, y abrir `/rrhh/clock` en modo pantalla completa / layout aislado de terminal.
- **Divulgación progresiva (`N1` / `N2` / `N3`):**
  - `N1`: oculto si la PyME no activó RRHH (salvo usuarios con rol exclusivo `Reloj Marcador` que caen directo a `/rrhh/clock`).
  - `N2` (al activar RRHH / Asistencia): `Registros de Asistencia` (`/rrhh/asistencia`), `Clock (Reloj)` (`/rrhh/clock`), `Ausencias Programadas` (`/rrhh/ausencias`), `Vacaciones` (`/rrhh/vacaciones`), `Reposos Médicos` (`/rrhh/reposos`), `Reporte Asistencia` (`/rrhh/reportes/asistencia`) y `Llegadas Tardías` (`/rrhh/reportes/tardanzas`).
  - `N3`: mover la configuración de sincronización externa (`/servicios/asistencia`) a Integraciones/Configuración de RRHH.
- **Activación en `Tienda Negocio360+`:** ofrecer `RRHH-ASIST` como extensión activable dentro del ecosistema **RRHH** (opcional respecto a `RRHH-BASE`, ideal para empresas que desean controlar horarios, reloj marcador y vacaciones).
