# PRD-PROY — Proyectos, Pipelines Kanban y Formularios Dinámicos

| Campo | Valor |
| :--- | :--- |
| **ID** | `PRD-PROY` |
| **Tipo** | Vertical / Add-on |
| **Cluster / Owner** | `Bloque Dev 2` |
| **Rol principal** | Equipo / Gerencia |
| **Nivel UX** | `N2` (operación por capacidad) / `N3` (configuración proyectos y formularios) |
| **Rutas totales** | 8 |
| **Capacidades Tienda** | `categorias_proyectos`, `formularios_dinamicos`, `gestion_proyectos`, `pipelines` |
| **Estado** | Verificado en código — Controlador Ampliado (mezcla dominios) |

---

## 1. Propósito de Negocio y Valor para PyMEs

`PRD-PROY` reúne las herramientas de organización de trabajo colaborativo, seguimiento comercial/operativo en tableros Kanban y recolección estructurada de datos mediante formularios evaluables: gestión de proyectos y sus categorías, pipelines Kanban y prospectos asociados, muro de colaboración interna (`Feed`) y motor de formularios dinámicos con criterios de evaluación.

- **Qué resuelve:**
  - Permite a equipos y gerencia organizar proyectos internos o para clientes (`/proyectos`), clasificarlos (`/categorias-proyectos`) y coordinar avances en un feed interno (`/feed`).
  - Ofrece tableros visuales Kanban (`/pipelines`) conectados con captación de prospectos (`/pipelines/prospectos`) hacia `CRM-MKT`.
  - Habilita checklists, inspecciones, encuestas o evaluaciones configurables con puntaje/criterios (`/formularios/config`, `/formularios/criterios`, `/formularios/activos`).
- **Para qué PyME / rubro aplica:**
  - **Proyectos y Feed:** Agencias, constructoras, consultoras, estudios profesionales, integradoras tecnológicas y PyMEs que gestionan entregas por proyecto.
  - **Pipelines y Prospectos:** Empresas con fuerza de ventas consultiva o procesos multietapa.
  - **Formularios Dinámicos:** Auditorías de calidad, inspecciones de sucursales, onboarding de clientes/empleados y checklists operativos.
  - **No aplica a:** Comercios pequeños de venta rápida en mostrador (kiosco, despensa, bazar) que no gestionan proyectos ni formularios evaluables.
- **Cuándo mostrarlo / ocultarlo:**
  - **Ocultar por defecto** en PyMEs básicas y desacoplar completamente del menú `Producción`.
  - **Mostrar en `N2` solo con capacidad activa en `Tienda Negocio360+`:** `Proyectos` (`gestion_proyectos`), `Pipelines` y `Prospectos desde Pipelines` (`pipelines`), `Formularios Activos` (`formularios_dinamicos`) y `Feed` (asociado a colaboración/proyectos).
  - **Mover a `N3` (Configuración de cada vertical):** `Categoría de Proyectos` (`categorias_proyectos`), `Configuración Formularios` y `Criterios de Evaluación` (`formularios_dinamicos`).

---

## 2. Flujo Operativo Principal

1. **Configuración base (`N3`):** El administrador define `Categorías de Proyectos` (`/categorias-proyectos`), diseña `Formularios Dinámicos` (`/formularios/config`) y establece sus `Criterios de Evaluación` (`/formularios/criterios`).
2. **Gestión de Proyectos y Colaboración (`N2`):** Los equipos crean y administran proyectos en `/proyectos` (`Proyecto`) y comparten novedades, canales y comentarios en `/feed` (`FeedCanal`, `FeedPublicacion`, `FeedComentario`).
3. **Seguimiento en Pipelines Kanban (`N2`):** El equipo comercial/operativo gestiona etapas en `/pipelines` (`Pipeline`) y convierte oportunidades captadas desde `/pipelines/prospectos` (`ProspectoPipeline`) en vínculo con `CRM-MKT`.
4. **Ejecución de Formularios Activos (`N2`):** Los usuarios completan formularios vigentes en `/formularios/activos`, aplicando los criterios de evaluación configurados.

```mermaid
flowchart LR
    A["Configuracion N3: Categorias de Proyectos"] --> B["Proyectos /proyectos"]
    B --> C["Feed Colaborativo /feed"]
    D["Pipelines Kanban /pipelines"] --> E["Prospectos desde Pipelines /pipelines/prospectos"]
    E --> F["Seguimiento Comercial CRM-MKT"]
    G["Configuracion N3: Formularios y Criterios"] --> H["Formularios Activos /formularios/activos"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/categorias-proyectos` | Categoria de Proyectos | `Configuracion\ConfiguracionAmpliadaController@categoriasProyectos` (`routes/web.php:1261`) | `proyectos.categorias` | `categorias_proyectos` | `N3` | Reubicar en Proyectos |
| `/pipelines/prospectos` | Prospectos desde Pipelines | `Ventas\VentasAmpliadasController@prospectos` (`routes/web.php:1320`) | `pipelines.ver` | `pipelines` | `N2` | Reubicar en CRM/Pipelines |
| `/proyectos` | Proyectos / Tipos | `Produccion\ProduccionAmpliadaController@proyectos` (`routes/web.php:1390`) | `proyectos.crear` | `gestion_proyectos` | `N2` | Separar de Producción hacia Proyectos |
| `/pipelines` | Pipelines (Kanban) | `Produccion\ProduccionAmpliadaController@pipelines` (`routes/web.php:1395`) | `pipelines.ver` | `pipelines` | `N2` | Separar de Producción hacia Proyectos/CRM |
| `/feed` | Feed | `Produccion\FeedController@index` (`routes/web.php:1664`) | `teams.acceder` | — | `N2` | Separar de Producción hacia Proyectos |
| `/formularios/config` | Configuración Formularios | `Produccion\ProduccionAmpliadaController@formulariosConfig` (`routes/web.php:1401`) | `bims_forms.formularios` | `formularios_dinamicos` | `N3` | Separar de Producción hacia Formularios |
| `/formularios/criterios` | Criterios de Evaluación | `Produccion\ProduccionAmpliadaController@formulariosCriterios` (`routes/web.php:1406`) | `bims_forms.criterios` | `formularios_dinamicos` | `N3` | Separar de Producción hacia Formularios |
| `/formularios/activos` | Formularios Activos | `Produccion\ProduccionAmpliadaController@formulariosActivos` (`routes/web.php:1410`) | `bims_forms.activos` | `formularios_dinamicos` | `N2` | Separar de Producción hacia Formularios |

*Verificación de código: `Verificado` y estado `Mantener URL exacta` en las 8 rutas.*

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Produccion/ProduccionAmpliadaController.php` (228 líneas) — controlador ampliado compartido; métodos usados en `PRD-PROY`: `proyectos`, `pipelines`, `formulariosConfig`, `formulariosCriterios`, `formulariosActivos`.
- `app/Http/Controllers/Produccion/FeedController.php` (114 líneas) — controlador dedicado; método usado: `index`.
- `app/Http/Controllers/Configuracion/ConfiguracionAmpliadaController.php` (503 líneas) — controlador ampliado compartido; método usado en `PRD-PROY`: `categoriasProyectos`.
- `app/Http/Controllers/Ventas/VentasAmpliadasController.php` (551 líneas) — controlador ampliado compartido; método usado en `PRD-PROY`: `prospectos`.

### Vistas Blade
- **Propias de `PRD-PROY`:**
  - `modulos.produccion.ampliados.proyectos`
  - `modulos.produccion.ampliados.pipelines`
  - `modulos.produccion.ampliados.formularios_config`
  - `modulos.produccion.ampliados.formularios_criterios`
  - `modulos.produccion.ampliados.formularios_activos`
  - `modulos.produccion.feed.index`
  - `modulos.configuracion.ampliados.categorias_proyectos`
  - `modulos.ventas.ampliados.prospectos`
- **Otras vistas coexistentes en los 3 controladores ampliados compartidos (ajenas a `PRD-PROY`):**
  - En `ProduccionAmpliadaController`: `modulos.produccion.ampliados.{atencion_clientes,atencion_pipelines,whatsapp_plantillas}`.
  - En `ConfiguracionAmpliadaController`: `modulos.configuracion.ampliados.{carta_qr,carta_qr_vista,metas_categorias,perfiles_financiamiento,plantillas_ddjj,presupuesto_gastos,promociones,terminos_pago,unidades_medida,zonas_envio}`.
  - En `VentasAmpliadasController`: `modulos.ventas.ampliados.{agendas_cobros,alquileres,billeteras_virtuales,campanas,canjes,categorias_planes,creditos_autorizados,jornadas_repartidores,menus_programados,ordenes_listas,planes_suscripcion,suscripciones,suscripciones_cuotas,suscripciones_pendientes}`.

### Servicios y métodos públicos clave
- **Sin capa de servicios dedicada (`services: []`):** Toda la lógica de `PRD-PROY` reside actualmente directamente en los controladores (`FeedController`, `ProduccionAmpliadaController`, `ConfiguracionAmpliadaController` y `VentasAmpliadasController`).

### FormRequests
- No cuenta con clases `FormRequest` dedicadas registradas en el perfil del submódulo.

### Propiedad de datos (Tablas / Modelos)
- **Escritura (`C/U/D`):**
  - *Propias de `PRD-PROY`:* `Proyecto (proyectos)`, `CategoriaProyecto (categorias_proyectos)`, `Pipeline (pipelines)`, `ProspectoPipeline (prospectos_pipeline)`, `FeedCanal (feed_canales)`, `FeedPublicacion (feed_publicaciones)`, `FeedComentario (feed_comentarios)`, `FormularioDinamico (formularios_dinamicos)`, `CriterioEvaluacion (criterios_evaluacion)`.
  - *Otras escrituras listadas en el perfil por coexistir en los 3 controladores ampliados compartidos (propiedad de otros submódulos):* `TicketAtencion (tickets_atencion)`, `PlantillaWhatsapp (plantillas_whatsapp)` (en `ProduccionAmpliadaController`); `CartaQr (cartas_qr)`, `MetaVentaCategoria (metas_ventas_categorias)`, `PerfilFinanciamiento (perfiles_financiamiento)`, `PlantillaDdjj (plantillas_ddjj)`, `PresupuestoGasto (presupuestos_gastos)`, `Promocion (promociones)`, `TerminoPago (terminos_pago)`, `UnidadMedidaAlternativa (unidades_medida_alternativas)`, `ZonaEnvio (zonas_envio)` (en `ConfiguracionAmpliadaController`); y `AgendaCobro (agendas_cobros)`, `Alquiler (alquileres)`, `BilleteraVirtual (billeteras_virtuales)`, `CampanaComercial (campanas_comerciales)`, `Canje (canjes)`, `CategoriaPlanSuscripcion (categorias_planes_suscripcion)`, `CreditoAutorizado (creditos_autorizados)`, `CuotaSuscripcion (cuotas_suscripcion)`, `JornadaRepartidor (jornadas_repartidores)`, `MenuProgramado (menus_programados)`, `PlanSuscripcion (planes_suscripcion)`, `Suscripcion (suscripciones)` (en `VentasAmpliadasController`).
- **Lectura (`R`):**
  - `Barrio (barrios)`, `CategoriaProducto (categorias_productos)`, `CentroCosto (centros_costos)`, `Ciudad (ciudades)`, `Contacto (contactos)`, `CuentaGasto (cuentas_gastos)`, `Empresa (empresas)`, `OrdenServicio (ordenes_servicio)`, `PedidoPreventa (pedidos_preventa)`, `Producto (productos)`, `Sucursal (sucursales)`, `Usuario (usuarios)`.

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `CORE-MULTI` (empresas, sucursales, usuarios), `CAT-CONT` (contactos/clientes vinculados a proyectos y prospectos).
- **Quién lo consume (`Downstream`):** `CRM-MKT` (conversión y seguimiento de prospectos desde pipelines) y `COM-OP` (lectura de `Proyecto` en compras y órdenes de compra).
- **Alertas de acoplamiento y hotspots:**
  1. **Controlador Ampliado `ProduccionAmpliadaController` (228 líneas):** Mezcla `proyectos`, `pipelines` y `formularios*` con pantallas de atención al cliente (`atencion_clientes`, `atencion_pipelines`, `whatsapp_plantillas`, `TicketAtencion`, `PlantillaWhatsapp`).
  2. **Dispersión en 3 mega-controladores transversales:** Además de `ProduccionAmpliadaController`, sus rutas dependen de `ConfiguracionAmpliadaController` (503 líneas) y `VentasAmpliadasController` (551 líneas). Cualquier edición descuidada en estos archivos genera colisiones de merge con los 3 bloques de desarrollo.
  3. **Ausencia de capa de servicios (`services: []`):** La validación de permisos por proyecto/pipeline y la persistencia viven directamente en controladores, dificultando reutilización y pruebas unitarias aisladas.
  4. **Permisos con nomenclatura heredada:** `/formularios/*` utiliza prefijos `bims_forms.*` y `/feed` utiliza `teams.acceder`, además de que `/feed` carece todavía de `Capacidad_Tienda` asignada.

### Reglas concretas para trabajo asistido por IA (3 Devs + IA)
- **SÍ puede tocar:** `FeedController` y estrictamente los métodos propios de `PRD-PROY` (`proyectos`, `pipelines`, `formulariosConfig`, `formulariosCriterios`, `formulariosActivos`, `categoriasProyectos`, `prospectos`) y sus 8 vistas dedicadas.
- **SÍ puede refactorizar para aislar:** Extraer progresivamente los métodos de `PRD-PROY` desde `ProduccionAmpliadaController`, `ConfiguracionAmpliadaController` y `VentasAmpliadasController` hacia controladores propios (p. ej. `ProyectoController`, `PipelineController`, `FormularioDinamicoController`) preservando URLs y permisos `can:`.
- **NO puede modificar métodos hermanos** en los 3 controladores ampliados (`TicketAtencion`, `PlantillaWhatsapp`, `Suscripcion`, `Alquiler`, `CartaQr`, `Promocion`, etc.) durante una tarea de `PRD-PROY`.
- **NO puede eliminar ni renombrar permisos `can:`** (`bims_forms.*`, `teams.acceder`, `pipelines.ver`, `proyectos.crear`, `proyectos.categorias`) sin una migración coordinada de roles.
- **NO puede romper la lectura de `Proyecto` desde `COM-OP`** (`CompraController` y `OrdenCompraController` consultan `Proyecto` para imputación).

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
1. **Permisos por proyecto, pipeline y formulario:** Cada pantalla valida su permiso `can:` específico y aislamiento multi-tenant por `empresa_id` / tenant, impidiendo acceso cruzado a tableros, canales de feed o formularios de otra organización.
2. **Integridad de jerarquía de formularios y proyectos:** Los `CriterioEvaluacion` y `FormularioDinamico` mantienen consistencia referencial, al igual que `CategoriaProyecto` → `Proyecto` y `Pipeline` → `ProspectoPipeline`.
3. **Respeto a capacidades de Tienda:** Las 7 rutas asociadas a capacidades (`gestion_proyectos`, `categorias_proyectos`, `pipelines`, `formularios_dinamicos`) solo operan cuando su capacidad está habilitada.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Produccion/ProduccionColaboracionEfectoTest.php
php artisan test tests/Feature/FaseP6/FaseP6TurismoCampanasFeedTest.php
php artisan test tests/Feature/Bloque7/CamposPersonalizadosRankingTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- Las 8 pantallas de `PRD-PROY` están fragmentadas en **3 menús diferentes** (`Producción`, `Ventas` y `Configuración`): el usuario debe ir a `Configuración > Usuarios y Empresas` para `Categoria de Proyectos`, a `Ventas > Clientes` para `Prospectos desde Pipelines` y a `Producción` para `Proyectos`, `Pipelines`, `Feed` y `Formularios`.
- Ubicar `Proyectos`, `Pipelines`, `Feed` y `Formularios Dinámicos` dentro de `Producción` confunde a PyMEs de servicios, agencias o ventas consultivas que nunca buscarían su Kanban o sus formularios bajo un menú de manufactura.
- `Feed` (`/feed`) no tiene capacidad asignada en `Tienda Negocio360+`, por lo que puede quedar huérfano si se oculta `gestion_proyectos`.

### Plan concreto de ubicación, divulgación progresiva y Tienda Negocio360+
- **Nivel `N1`:** Ninguna entrada por defecto (todo el submódulo es vertical / add-on).
- **Nivel `N2` (separar de `Producción` en 3 verticales claros activables en `Tienda Negocio360+`):**
  - **Vertical `Proyectos y Colaboración`** (`gestion_proyectos`): `Proyectos / Tipos` (`/proyectos`) y `Feed` (`/feed`, vincular a capacidad de proyectos/colaboración).
  - **Vertical `CRM / Pipelines`** (`pipelines`): `Pipelines (Kanban)` (`/pipelines`) y `Prospectos desde Pipelines` (`/pipelines/prospectos`, unificados en la misma vista/sección).
  - **Vertical `Formularios Dinámicos`** (`formularios_dinamicos`): `Formularios Activos` (`/formularios/activos`).
- **Nivel `N3` (Configuración dentro de cada vertical):**
  - `Categoria de Proyectos` (`/categorias-proyectos`, capacidad `categorias_proyectos`) dentro de Configuración de Proyectos (sacándola de `Configuración > Usuarios y Empresas`).
  - `Configuración Formularios` (`/formularios/config`) y `Criterios de Evaluación` (`/formularios/criterios`) dentro de Configuración de Formularios (`formularios_dinamicos`).
- **Estabilidad de rutas:** Se mantienen exactamente las 8 URLs verificadas para garantizar compatibilidad de permisos, tests y enlaces.
