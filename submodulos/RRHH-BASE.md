# RRHH-BASE — Empleados, Estructura y Selección de Personal

| Campo | Valor |
| :--- | :--- |
| **ID** | `RRHH-BASE` |
| **Tipo** | Vertical / Add-on |
| **Cluster / Owner** | `Bloque Dev 3` |
| **Rol principal** | RRHH / Dueño (`N2`) |
| **Nivel UX** | `N2` (Empleados y Selección) y `N3` (Catálogos de estructura RRHH) |
| **Rutas totales** | `8` (principal: `/rrhh/empleados`) |
| **Capacidades Tienda** | Ninguna *(candidato a capacidad global RRHH)* |
| **Estado** | Verificado en código — Escritura cruzada menor en `Comercial\Contacto` |

## 1. Propósito de Negocio y Valor para PyMEs

`RRHH-BASE` centraliza el legajo maestro del personal, la estructura organizacional de la empresa (departamentos, cargos, turnos laborales, situaciones laborales y motivos de salida) y el proceso de reclutamiento y selección de personal (candidatos, indicadores de evaluación y ternas).

- **Qué resuelve:** organiza en un solo lugar toda la ficha laboral de cada colaborador (datos personales, contrato, sucursal, departamento, cargo, turno, estado activo/egresado), sirve de base obligatoria para asistencia (`RRHH-ASIST`) y liquidación de sueldos (`RRHH-NOM`), y ordena los procesos de contratación con candidatos y ternas.
- **Para qué PyME / rubro aplica:** aplica a PyMEs que cuentan con personal en relación de dependencia (desde ~5 empleados en adelante) y desean gestionar legajos, turnos y nómina en el sistema. El subflujo de `Candidatos` y `Ternas` aporta valor sobre todo a empresas medianas o con alta rotación (retail multicaja, gastronomía, logística, servicios).
- **Cuándo mostrarlo / ocultarlo:**
  - **Ocultar todo RRHH por defecto** en emprendimientos unipersonales o PyMEs que tercerizan completamente la gestión de personal (activar vía futura capacidad global RRHH en `Tienda Negocio360+`).
  - **Mostrar en `N2` al activar RRHH:** `/rrhh/empleados` como entrada principal; `/rrhh/candidatos` y `/rrhh/ternas` agrupados dentro de un submenú opcional `Selección de Personal`.
  - **Relegar a `N3` (Configuración RRHH):** `/rrhh/departamentos`, `/rrhh/cargos`, `/rrhh/turnos`, `/rrhh/situaciones` y `/rrhh/motivos-salida`.

## 2. Flujo Operativo Principal

1. **Estructura organizacional (`N3`):** el administrador define `Departamento` (`/rrhh/departamentos`), `Cargo` (`/rrhh/cargos`), `TurnoLaboral` (`/rrhh/turnos` con tolerancias y horarios de comida validados por `TurnoLaboralRequest`), `SituacionLaboral` (`/rrhh/situaciones`) y `MotivoSalida` (`/rrhh/motivos-salida`).
2. **Selección de personal opcional (`N2`):** RRHH carga postulantes y sus evaluaciones en `/rrhh/candidatos` (`Candidato`, `IndicadorCandidato`) y organiza procesos de elección en `/rrhh/ternas` (`TernaMaestro`).
3. **Alta y mantenimiento del legajo (`N2`):** en `/rrhh/empleados`, `EmpleadoController` crea y actualiza el registro `Empleado` asociándolo a empresa, sucursal, departamento, cargo, turno y situación laboral, sincronizando también su registro en `Contacto` (`Comercial\Contacto`).
4. **Consumo aguas abajo:** el legajo habilita marcaciones y vacaciones en `RRHH-ASIST`, liquidación de salarios, desvinculaciones y libros MTESS en `RRHH-NOM`, y accesos/indicadores en `PLAT-INICIO`.

```mermaid
flowchart LR
    A["Estructura RRHH (Departamentos, Cargos, Turnos, Situaciones, Motivos)"] --> C["Legajo de Empleados (/rrhh/empleados)"]
    B["Seleccion de Personal (/rrhh/candidatos y /rrhh/ternas)"] --> C
    C --> D["Sincronizacion con Contacto (Comercial)"]
    C --> E["Asistencia y Clock (RRHH-ASIST)"]
    C --> F["Nomina y Libros MTESS (RRHH-NOM)"]
    C --> G["Plataforma e Inicio (PLAT-INICIO)"]
```

## 3. Pantallas y Rutas del Submódulo

Todas las 8 rutas verificadas para `RRHH-BASE`:

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/rrhh/empleados` | Empleados | `Rrhh\EmpleadoController@index` (`routes/web.php:836`) | `rrhh.empleados_ver` | — | `N2` | Conservar como entrada principal de RRHH |
| `/rrhh/departamentos` | Departamentos | `Rrhh\DepartamentoController@index` (`routes/web.php:849`) | `rrhh.departamentos` | — | `N3` | Agrupar en Config RRHH |
| `/rrhh/cargos` | Cargos | `Rrhh\CargoController@index` (`routes/web.php:857`) | `rrhh.cargos` | — | `N3` | Agrupar en Config RRHH |
| `/rrhh/turnos` | Turnos Laborales | `Rrhh\TurnoLaboralController@index` (`routes/web.php:970`) | `rrhh.turnos` | — | `N3` | Agrupar en Config RRHH |
| `/rrhh/situaciones` | Situaciones | `Rrhh\SituacionLaboralController@index` (`routes/web.php:978`) | `rrhh.situaciones` | — | `N3` | Agrupar en Config RRHH |
| `/rrhh/motivos-salida` | Motivos de Salida | `Rrhh\MotivoSalidaController@index` (`routes/web.php:986`) | `rrhh.motivos_salida` | — | `N3` | Agrupar en Config RRHH |
| `/rrhh/candidatos` | Candidatos | `Rrhh\CandidatoController@index` (`routes/web.php:795`) | `rrhh.candidatos` | — | `N2` | Ocultar en submenú Selección |
| `/rrhh/ternas` | Ternas | `Configuracion\MaestroController@index (rrhh.ternas)` (`app/Maestros/Definiciones/TernaMaestro.php`) | `rrhh.candidatos` | — | `N2` | Ocultar en submenú Selección |

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales y líneas
- `app/Http/Controllers/Rrhh/EmpleadoController.php` (**375 líneas**) — método usado: `index` (además gestiona `create`, `edit` y actualización del legajo).
- `app/Http/Controllers/Rrhh/CandidatoController.php` (**247 líneas**) — método usado: `index`.
- `app/Http/Controllers/Configuracion/MaestroController.php` (**176 líneas**) — método usado: `index (rrhh.ternas)` respaldado por `app/Maestros/Definiciones/TernaMaestro.php`.
- `app/Http/Controllers/Rrhh/DepartamentoController.php` (**91 líneas**) — método usado: `index`.
- `app/Http/Controllers/Rrhh/CargoController.php` (**79 líneas**) — método usado: `index`.
- `app/Http/Controllers/Rrhh/MotivoSalidaController.php` (**67 líneas**) — método usado: `index`.
- `app/Http/Controllers/Rrhh/SituacionLaboralController.php` (**63 líneas**) — método usado: `index`.
- `app/Http/Controllers/Rrhh/TurnoLaboralController.php` (**41 líneas**) — método usado: `index`.

### Servicios y métodos públicos clave
- En el perfil de rutas `services` figura vacío (`[]`), ya que la lógica CRUD reside directamente en los controladores (`EmpleadoController`, `CandidatoController`, etc.) y `MaestroController`. *(Nota del perfil `codigo_real`: existe apoyo auxiliar en `Services/Rrhh/PeriodosEmpleadoService`.)*

### FormRequests
- `app/Http/Requests/Rrhh/TurnoLaboralRequest.php` (`activo`, `dias_laborales`, `hora_entrada`, `hora_salida`, `nombre`, `tolerancia_minutos`, `turnos_comida`, `turnos_comida.*.inicio`, `turnos_comida.*.fin`).
- `app/Http/Requests/SolicitudCatalogo.php` (validación para `TernaMaestro`).

### Vistas Blade
- **Empleados:** `modulos.rrhh.empleados.{create,edit,index}`.
- **Estructura RRHH:** `modulos.rrhh.departamentos.index`, `modulos.rrhh.cargos.index`, `modulos.rrhh.turnos.index`, `modulos.rrhh.situaciones.index`, `modulos.rrhh.motivos_salida.index`.
- **Selección:** `modulos.rrhh.candidatos.{form,index,indicadores}`, `modulos.configuracion.maestros.{form,index,show}`.

### Propiedad de Datos (Escritura vs. Lectura)
- **Escritura (`C/U/D`):**
  - `Empleado` (`empleados`), `Departamento` (`departamentos`), `Cargo` (`cargos`)
  - `TurnoLaboral` (`turnos_laborales`), `SituacionLaboral` (`situaciones_laborales`), `MotivoSalida` (`motivos_salida`)
  - `Candidato` (`candidatos`), `IndicadorCandidato` (`indicadores_candidatos`)
  - `Contacto` (`contactos`) *(escritura cruzada desde `EmpleadoController`)*
- **Lectura (`R`):**
  - `Empresa` (`empresas`), `Sucursal` (`sucursales`), `Ciudad` (`ciudades`), `Terna` (`ternas`), `Bitacora` (`bitacora`) *(además de sus propias tablas maestras)*.

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** `CORE-MULTI` (`Empresa`, `Sucursal`, `Ciudad`), `CORE-MAESTROS` (`MaestroController` + `TernaMaestro`) y `CAT-CONT` (`Contacto` en escritura cruzada).
- **Quién lo consume:** es la base obligatoria de `RRHH-ASIST` (`Empleado`, `TurnoLaboral`), `RRHH-NOM` (`Empleado`, `Departamento`, `MotivoSalida`), `PLAT-INICIO` y el conector de asistencia en `Infraestructura\IntegracionOperativaController`.
- **Alertas críticas de acoplamiento y hotspots:**
  1. **Escritura cruzada de `EmpleadoController` en `Comercial\Contacto`:** `EmpleadoController` (375 líneas) escribe directamente en `contactos` para mantener la identidad del colaborador en el directorio general, cruzando la frontera con `CAT-CONT` (`Dev 1`).
  2. **Lógica de negocio en controlador sin capa Service:** `EmpleadoController` y `CandidatoController` ejecutan directamente las escrituras sin un `EmpleadoService`, lo que aumenta el riesgo de inconsistencias si se crean empleados desde importadores o APIs.
  3. **Sin capacidad de Tienda:** ninguna de las 8 rutas tiene todavía un flag de capacidad en `Tienda Negocio360+`, dificultando ocultar el módulo completo RRHH para PyMEs pequeñas.

### Reglas de aislamiento para trabajo con 3 Devs + IA
1. **SÍ puede tocar una IA:** formularios, validaciones y vistas de `EmpleadoController`, `DepartamentoController`, `CargoController`, `TurnoLaboralController`, `SituacionLaboralController`, `MotivoSalidaController`, `CandidatoController` y `TernaMaestro.php`.
2. **NO puede alterar el esquema de `Comercial\Contacto` ni escribir campos comerciales desde `EmpleadoController`:** limitar estrictamente el alta/actualización de `Contacto` a los datos de identificación mínimos del empleado, coordinando con `Dev 1` cualquier cambio en `contactos`.
3. **NO puede romper el vínculo `Empleado` <-> `Usuario` ni eliminar físicamente empleados con historial:** `RRHH-ASIST` y `RRHH-NOM` dependen de la integridad referencial del legajo (`EmpleadosLegajoTest`).
4. **NO puede modificar la estructura de horarios en `TurnoLaboral` sin verificar `RRHH-ASIST`:** `hora_entrada`, `hora_salida`, `tolerancia_minutos`, `dias_laborales` y `turnos_comida` son la base del cálculo de tardanzas y horas trabajadas.
5. **NO puede cambiar permisos `rrhh.*` sin actualizar `PermisosEmpleadosEfectoTest`:** el aislamiento por permiso está probado explícitamente en tests de regresión.

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Integridad del legajo y vínculo con usuario/contacto:** cada empleado debe pertenecer a una empresa/tenant válido, mantener coherencia entre su estado laboral, su vínculo con usuario del sistema y su registro sincronizado en `Contacto`.
- **Validación de turnos laborales:** `TurnoLaboralRequest` asegura consistencia de horarios de entrada, salida, tolerancia y bloques `turnos_comida.*.inicio` / `fin`.
- **Seguridad por permisos RRHH:** ningún usuario sin el permiso específico `rrhh.*` puede listar, crear o modificar empleados o catálogos laborales.

### Cobertura de pruebas verificada
```bash
php artisan test tests/Feature/Bloque3/CandidatosTest.php
php artisan test tests/Feature/Bloque5/MaestrosCreditoTernasTest.php
php artisan test tests/Feature/Fase8/DepartamentosCuentasTest.php
php artisan test tests/Feature/Fase8/EmpleadosLegajoTest.php
php artisan test tests/Feature/Rrhh/PermisosEmpleadosEfectoTest.php
```

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones específicas observadas
- **`Empleados` mal ubicado dentro de `RRHH > Configuración`:** hoy la pantalla principal del módulo (`/rrhh/empleados`) aparece mezclada con catálogos secundarios (`Departamentos`, `Cargos`, `Turnos`, `Situaciones`, `Motivos de Salida`) en el mismo subgrupo `Configuración`.
- **Exposición innecesaria de `Selección de Personal`:** `Candidatos` y `Ternas` ocupan un subgrupo completo visible aunque la mayoría de las PyMEs solo gestionan personal ya contratado.
- **Ausencia de interruptor global en Tienda:** sin una capacidad raíz (p. ej. `rrhh` o `rrhh_base`), un negocio sin empleados en planilla igual carga con el menú RRHH si el rol tiene permisos amplios.

### Plan concreto de UX y Tienda Negocio360+
- **Ubicación recomendada:** promover **Empleados** (`/rrhh/empleados`) como primera entrada visible de `RRHH > Personal`, mover los 5 catálogos a un acordeón colapsado `RRHH > Configuración` y agrupar `Candidatos` + `Ternas` en un submenú opcional `RRHH > Selección`.
- **Divulgación progresiva (`N1` / `N2` / `N3`):**
  - `N1`: oculto hasta que la empresa active el add-on RRHH.
  - `N2` (al activar RRHH): `Empleados` (`/rrhh/empleados`) visible en primer plano; `Candidatos` (`/rrhh/candidatos`) y `Ternas` (`/rrhh/ternas`) bajo submenú `Selección`.
  - `N3` (Configuración RRHH colapsada): `Departamentos` (`/rrhh/departamentos`), `Cargos` (`/rrhh/cargos`), `Turnos Laborales` (`/rrhh/turnos`), `Situaciones` (`/rrhh/situaciones`) y `Motivos de Salida` (`/rrhh/motivos-salida`).
- **Activación en `Tienda Negocio360+`:** crear la capacidad global `rrhh` (o `rrhh_base`) como puerta de entrada del bloque RRHH (desactivada por defecto en PyMEs unipersonales y activable en 1 clic), con un sub-toggle opcional para `Selección de Personal` (`Candidatos` y `Ternas`).
