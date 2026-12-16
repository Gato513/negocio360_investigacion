# PRD-SERV — Servicios Técnicos, Órdenes, Agenda y Recursos

| Campo | Valor |
| :--- | :--- |
| **ID** | `PRD-SERV` |
| **Tipo** | Vertical / Add-on |
| **Cluster / Owner** | `Bloque Dev 2` |
| **Rol principal** | Técnico / Coordinador de Servicios |
| **Nivel UX** | `N2` (operación solo rubro) / `N3` (configuración servicios) |
| **Rutas totales** | 10 |
| **Capacidades Tienda** | — *(candidato a capacidad)* |
| **Estado** | Verificado en código — **Escritura Cruzada Real** + 2 Rutas Duplicadas |

---

## 1. Propósito de Negocio y Valor para PyMEs

`PRD-SERV` resuelve la operación completa de empresas de servicio técnico, reparación, mantenimiento en campo y soporte: permite gestionar órdenes de servicio con campos personalizados y repuestos, planificar turnos en un calendario técnico, armar guías de servicio con control de peso/volumen y capacidad de recursos, transferir órdenes entre sucursales o técnicos, administrar aseguradoras y facturar directamente la orden.

- **Qué resuelve:**
  - Centraliza el ciclo de atención técnica (`Órdenes de Servicio`, `/ordenes-servicio`) desde recepción del equipo o solicitud hasta facturación en `VEN-FACT`.
  - Coordina técnicos, vehículos y equipos de trabajo (`Recursos de Servicio`, `Tipos de Recursos`, `Calendario de Servicios` y `Guías de Servicio`).
  - Permite transferir órdenes entre sucursales o agentes sin perder trazabilidad (`TransferenciaOrdenServicioService`) y controlar asistencia en campo (`/servicios/asistencia`).
- **Para qué PyME / rubro aplica:**
  - **Aplica a:** Talleres mecánicos, servicios técnicos de electrónica/celulares/electrodomésticos, climatización, mantenimiento industrial, soporte IT, clínicas técnicas y empresas con cuadrillas en campo.
  - **No aplica a:** Comercios de mostrador, supermercados, restaurantes o distribuidoras sin área de postventa/reparación.
- **Cuándo mostrarlo / ocultarlo:**
  - **Ocultar completamente** en PyMEs fuera del rubro (candidato a capacidad vertical `Servicios Técnicos` en `Tienda Negocio360+`).
  - **Separar de `Producción`:** Cuando se active, debe aparecer como vertical propio `Servicios Técnicos` (no enterrado dentro de `Producción`).
  - **Ocultar en `N3` (`Configuración Servicios`):** `Tipos Órdenes Servicio`, `Recursos de Servicio`, `Tipos Recursos Servicio` y `Seguros` (eliminando los duplicados que hoy viven bajo `Configuración > Firewall backups y más`).

---

## 2. Flujo Operativo Principal

1. **Configuración de recursos y catálogo (`N3`):** Se definen `Tipos de Órdenes de Servicio` (`/servicios/tipos-ordenes`), `Tipos de Recursos` (`/servicios/tipos-recursos`), `Recursos de Servicio` (`/servicios/recursos`) y `Seguros` (`/seguros`, `SeguroMaestro`).
2. **Alta y programación de la Orden (`N2`):** El coordinador crea la orden en `/ordenes-servicio` (`OrdenServicioService::guardar`), asigna cliente, tipo de orden, técnico/recurso, campos personalizados (`CampoPersonalizadoOs`) y agenda en `/servicios/calendario`.
3. **Asignación logística o transferencia (`N2`):**
   - Para rutas en campo, `GuiaServicioService::guardar` agrupa órdenes disponibles (`disponibles`) en una `GuiaServicio` controlando capacidad de peso (kg) y volumen (cm³) del recurso.
   - Si cambia de sucursal o técnico, `TransferenciaOrdenServicioService::transferir` registra `TransferenciaOrdenServicio` y reasigna la orden atómicamente.
4. **Control de asistencia en campo (`N2`):** Los técnicos registran su asistencia operativa en `/servicios/asistencia` (`IntegracionOperativaController@serviciosAsistencia`, que actualmente escribe en `RegistroAsistencia`).
5. **Cierre y facturación:** Al concluir el trabajo, `OrdenServicioService::facturar` genera el comprobante de venta respetando timbrados y correlativos (`NumeradorService` / `NumeradorDocumentoService`).

```mermaid
flowchart LR
    A["Configuracion N3: Tipos, Recursos y Seguros"] --> B["Orden de Servicio /ordenes-servicio"]
    B --> C["Calendario de Servicios /servicios/calendario"]
    B --> D["Guias de Servicio /servicios/guias"]
    B --> E["Transferencia de Orden entre Sucursales o Agentes"]
    C --> F["Ejecucion Tecnica y Asistencia /servicios/asistencia"]
    D --> F
    F --> G["OrdenServicioService::facturar hacia VEN-FACT"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/tipos-recursos-servicio` | Tipos Recursos de Servicio | `Servicios\RecursoServicioController@tipos` (`routes/web.php:891`) | `recursos_servicio.ver` | — *(candidato)* | `N3` | Fusionar duplicado con Servicios (`/servicios/tipos-recursos`) |
| `/recursos-servicio` | Recursos de Servicio | `Servicios\RecursoServicioController@recursos` (`routes/web.php:893`) | `recursos_servicio.ver` | — *(candidato)* | `N3` | Fusionar duplicado con Servicios (`/servicios/recursos`) |
| `/seguros` | Seguros | `Configuracion\MaestroController@index (seguros)` (`app/Maestros/Definiciones/SeguroMaestro.php`) | `seguros.ver` | — *(candidato)* | `N3` | Ocultar por vertical Servicios |
| `/ordenes-servicio` | Órdenes de Servicio | `Servicios\OrdenServicioController@index` (`routes/web.php:874`) | `ordenes_servicio.ver` | — *(candidato)* | `N2` | Separar de Producción hacia vertical Servicios |
| `/servicios/calendario` | Calendario de Servicios | `Servicios\OrdenServicioController@calendario` (`routes/web.php:907`) | `citas.calendario` | — *(candidato)* | `N2` | Separar de Producción hacia vertical Servicios |
| `/servicios/tipos-ordenes` | Tipos Órdenes Servicio | `Servicios\TipoOrdenServicioController@index` (`routes/web.php:910`) | `ordenes_servicio.ver` | — *(candidato)* | `N3` | Separar de Producción hacia Config Servicios |
| `/servicios/recursos` | Recursos de Servicio | `Servicios\RecursoServicioController@recursos` (`routes/web.php:892`) | `recursos_servicio.ver` | — *(candidato)* | `N3` | Fusionar duplicado con Configuración (`/recursos-servicio`) |
| `/servicios/guias` | Guías de Servicio | `Servicios\GuiaServicioController@index` (`routes/web.php:911`) | `ordenes_servicio.ver` | — *(candidato)* | `N2` | Separar de Producción hacia vertical Servicios |
| `/servicios/tipos-recursos` | Tipos Recursos Servicio | `Servicios\RecursoServicioController@tipos` (`routes/web.php:890`) | `recursos_servicio.ver` | — *(candidato)* | `N3` | Fusionar duplicado con Configuración (`/tipos-recursos-servicio`) |
| `/servicios/asistencia` | Control de Asistencia | `Infraestructura\IntegracionOperativaController@serviciosAsistencia` (`routes/web.php:1731`) | `rrhh.asistencia` | — *(candidato)* | `N2` | Aclarar diferencia vs RRHH Asistencia (`/rrhh/asistencia`) |

*Verificación de código: `Verificado` en las 10 rutas. Estado: `Mantener URL o alias` en los 2 pares duplicados (`/recursos-servicio` ↔ `/servicios/recursos` y `/tipos-recursos-servicio` ↔ `/servicios/tipos-recursos`) y `Mantener URL exacta` en las 6 restantes.*

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales y maestros
- `app/Http/Controllers/Servicios/OrdenServicioController.php` (330 líneas) — métodos usados: `index`, `calendario`.
- `app/Http/Controllers/Servicios/GuiaServicioController.php` (110 líneas) — método usado: `index`.
- `app/Http/Controllers/Servicios/RecursoServicioController.php` (86 líneas) — métodos usados: `recursos`, `tipos` (sirve los 2 pares de rutas duplicadas).
- `app/Http/Controllers/Servicios/TipoOrdenServicioController.php` (60 líneas) — método usado: `index`.
- `app/Http/Controllers/Configuracion/MaestroController.php` (176 líneas) — método usado: `index (seguros)` respaldado por `app/Maestros/Definiciones/SeguroMaestro.php`.
- `app/Http/Controllers/Infraestructura/IntegracionOperativaController.php` (349 líneas) — controlador compartido con integraciones; método usado en `PRD-SERV`: `serviciosAsistencia`.

### Vistas Blade
- **Propias de `PRD-SERV`:**
  - `modulos.servicios.ordenes.{index,formulario,facturar,transferir}`
  - `modulos.servicios.calendario`
  - `modulos.servicios.guias.{distribucion,formulario}`
  - `modulos.servicios.recursos.{recursos,tipos}`
  - `modulos.servicios.tipos_ordenes.index`
  - `modulos.infraestructura.servicios_asistencia`
  - `modulos.configuracion.maestros.{index,form,show}` (usadas por `/seguros`)
- **Otras vistas alojadas en `IntegracionOperativaController` (ajenas a `PRD-SERV`):**
  - `modulos.infraestructura.{conectar_banco,importar_edi,ordenes_ecommerce,pronet}`.

### Servicios y métodos públicos clave
- `app/Services/Servicios/OrdenServicioService.php` (153 líneas):
  - `guardar(?OrdenServicio $orden, array $datos, int $usuarioId, int $te)`
  - `facturar(OrdenServicio $orden, array $datos, int $usuarioId)`
- `app/Services/Servicios/GuiaServicioService.php` (98 líneas):
  - `disponibles(int $empresaId, array $sucursales, ?int $guiaId = null)`
  - `guardar(?GuiaServicio $guia, array $datos, int $usuarioId, int $tena)` (D-107, D-108: 1 recurso por fecha, control de peso kg y volumen cm³, sin distribución automática)
- `app/Services/Servicios/TransferenciaOrdenServicioService.php` (42 líneas):
  - `transferir(int $ordenId, ?int $sucursalDestino, ?int $agenteDestino, ?s)` (D-109: reasigna en transacción, no mueve stock ni documentos)
- `app/Services/Numeracion/NumeradorDocumentoService.php` (43 líneas): `proximo`, `siguiente`.
- `app/Services/Numeracion/NumeradorService.php` (90 líneas): `siguiente(Timbrado $timbrado, ?Carbon $fecha = null)`, `proximoNumero(Timbrado $timbrado)`.

### FormRequests
- `app/Http/Requests/SolicitudCatalogo.php`: catálogo compartido de reglas de validación (`adjunto.max`, `after_or_equal`, `alpha`, `array`, `between`, `boolean`, `date`, `date_format`, `email`, `exists`, `file`, `gt`, `gte`, `in`, `integer`, `lt`, `max`, `mimes`, `min`, `numeric`).

### Propiedad de datos (Tablas / Modelos)
- **Escritura (`C/U/D`):**
  - *Propias de `PRD-SERV`:* `OrdenServicio (ordenes_servicio)`, `TipoOrdenServicio (tipos_orden_servicio)`, `RecursoServicio (recursos_servicio)`, `TipoRecursoServicio (tipos_recurso_servicio)`, `GuiaServicio (guias_servicio)`, `GuiaServicioOrden (guia_servicio_ordenes)`, `TransferenciaOrdenServicio (transferencias_orden_servicio)`.
  - *Escrituras cruzadas / compartidas en `IntegracionOperativaController` y facturación:* `RegistroAsistencia (registros_asistencia)` (**escritura cruzada real hacia RRHH**), `Venta (ventas)` (facturación de orden / integraciones), más modelos de otros métodos de `IntegracionOperativaController` (`ConexionBancaria (conexiones_bancarias)`, `ImportacionEdi (importaciones_edi)`, `OrdenEcommerce (ordenes_ecommerce)`).
- **Lectura (`R`):**
  - `Banco (bancos)`, `Bitacora (bitacora)`, `CampoPersonalizadoOs (campos_personalizados_os)`, `Compra (compras)`, `Contacto (contactos)`, `ContadorComprobante (contadores_comprobantes)`, `CuentaFondos (cuentas_fondos)`, `Empleado (empleados)`, `Empresa (empresas)`, `FormaPago (formas_pago)`, `Moneda (monedas)`, `Producto (productos)`, `PuntoVenta (puntos_venta)`, `Sucursal (sucursales)`, `Timbrado (timbrados)`, `Usuario (usuarios)`.

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `CAT-CONT` (clientes/contactos), `CAT-PROD` (repuestos/servicios), `StockService` (consumo de repuestos cuando aplica), `NumeradorService` / `NumeradorDocumentoService`.
- **Quién lo consume (`Downstream`):** `VEN-FACT` (facturación de órdenes de servicio), `PLAT-INICIO` (agenda/pendientes de servicio).
- **Alertas de acoplamiento y hotspots:**
  1. **Escritura Cruzada Real en `IntegracionOperativaController@serviciosAsistencia`:** Esta ruta (`/servicios/asistencia`) vive en un controlador de Infraestructura, exige el permiso `rrhh.asistencia` y escribe directamente en `Rrhh\RegistroAsistencia` (`registros_asistencia`), generando solape funcional con `/rrhh/asistencia` y acoplamiento duro entre Servicios Técnicos y RRHH.
  2. **Contaminación de `IntegracionOperativaController` (349 líneas):** Mezcla `serviciosAsistencia` con conectividad bancaria, EDI, e-commerce y Pronet.
  3. **2 pares de rutas duplicadas en menú:** `/recursos-servicio` ↔ `/servicios/recursos` y `/tipos-recursos-servicio` ↔ `/servicios/tipos-recursos` (ambos pares ya resuelven en `RecursoServicioController`).
  4. **Facturación acoplada a `Venta` y `Timbrado`:** `OrdenServicioService::facturar` interactúa con `NumeradorService` y `Venta`; debe mantener contrato estricto con `VEN-FACT`.

### Reglas concretas para trabajo asistido por IA (3 Devs + IA)
- **SÍ puede tocar:** `OrdenServicioController`, `GuiaServicioController`, `RecursoServicioController`, `TipoOrdenServicioController`, los 3 servicios en `Services/Servicios/` y `SeguroMaestro.php`, validando con `ServiciosGuiasTransferenciasTest`.
- **SÍ puede desacoplar:** Extraer `serviciosAsistencia` fuera de `IntegracionOperativaController` hacia un controlador/servicio propio o delegar formalmente en un servicio de RRHH sin tocar los otros 4 métodos de infraestructura (`conectar_banco`, `importar_edi`, `ordenes_ecommerce`, `pronet`).
- **NO puede modificar la estructura de `RegistroAsistencia` desde `PRD-SERV`:** La asistencia técnica debe separarse conceptualmente de la marcación laboral de RRHH o consumir un contrato explícito de RRHH.
- **NO puede alterar el comportamiento transaccional de `GuiaServicioService` (D-107, D-108) ni `TransferenciaOrdenServicioService` (D-109):** Una guía controla capacidad (kg/cm³) sin auto-distribuir y una transferencia de orden no mueve stock ni documentos.
- **NO puede eliminar alias de URLs duplicadas** (`/recursos-servicio`, `/tipos-recursos-servicio`) aunque se unifiquen en la navegación visual.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
1. **Integridad de estados de orden y repuestos:** Una orden de servicio respeta su ciclo de estados, campos personalizados y facturación única sin duplicar comprobantes ni timbrados.
2. **Capacidad y unicidad en Guías de Servicio (D-107, D-108):** Una guía asigna un recurso por fecha respetando límites de peso (kg) y volumen (cm³) del tipo de recurso, sobre órdenes logísticas vigentes.
3. **Atomicidad de transferencias de orden (D-109):** `TransferenciaOrdenServicioService::transferir` guarda origen/destino y reasigna la orden en una única transacción sin alterar stock ni documentos.
4. **Frontera con RRHH:** La asistencia técnica (`/servicios/asistencia`) no debe corromper liquidaciones ni registros laborales de `/rrhh/asistencia`.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Bloque6/ServiciosGuiasTransferenciasTest.php
php artisan test tests/Feature/Produccion/ProduccionDesbloqueadaTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- Servicios Técnicos está incrustado como subgrupo dentro del menú `Producción`, lo cual resulta contraintuitivo para talleres de reparación, soporte técnico o empresas de mantenimiento que no fabrican productos.
- Hay 3 pantallas de configuración de servicios dispersas dentro de `Configuración > Firewall backups y más` (`/tipos-recursos-servicio`, `/recursos-servicio`, `/seguros`), y dos de ellas duplican entradas que ya existen en `Producción > Servicios Técnicos`.
- `Control de Asistencia` (`/servicios/asistencia`) usa el mismo nombre y permiso (`rrhh.asistencia`) que `/rrhh/asistencia`, confundiendo al usuario sobre dónde marcar asistencia de técnicos vs personal general.

### Plan concreto de ubicación, divulgación progresiva y Tienda Negocio360+
- **Nivel `N1`:** Ninguna entrada por defecto (vertical activable).
- **Nivel `N2` (vertical independiente `Servicios Técnicos`):**
  - Operación diaria: `Órdenes de Servicio` (`/ordenes-servicio`), `Calendario de Servicios` (`/servicios/calendario`), `Guías de Servicio` (`/servicios/guias`) y `Asistencia Técnica en Campo` (`/servicios/asistencia`, renombrado en UI para distinguirlo de RRHH).
- **Nivel `N3` (`Configuración de Servicios`, dentro del mismo vertical):**
  - Fusionar duplicados dejando una sola entrada visible para `Recursos de Servicio` (`/servicios/recursos`, manteniendo `/recursos-servicio` como alias) y `Tipos Recursos Servicio` (`/servicios/tipos-recursos`, manteniendo `/tipos-recursos-servicio` como alias).
  - Reubicar `Tipos Órdenes Servicio` (`/servicios/tipos-ordenes`) y `Seguros` (`/seguros`) dentro de `Configuración de Servicios`.
- **Tienda Negocio360+:** Crear la capacidad dedicada `servicios_tecnicos` (candidato marcado en perfil) para activar las 10 rutas como un vertical cohesionado y mantenerlas ocultas para comercios que no prestan servicios técnicos.
