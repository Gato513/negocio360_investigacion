# CRM-MKT — Campañas, Anuncios, WhatsApp y Atención al Cliente

| Campo | Valor |
| :--- | :--- |
| **ID** | `CRM-MKT` |
| **Tipo** | Vertical / Add-on |
| **Cluster / Owner** | `Bloque Dev 1` *(o mover a Dev 2 hasta desacoplar `ProduccionAmpliadaController`)* |
| **Rol principal** | Marketing / Soporte |
| **Nivel UX** | `N2` (solo rubro: atención, pipelines, campañas, anuncios y mensajes WhatsApp) / `N3` (tipos de campaña, acreditaciones y plantillas WhatsApp) |
| **Rutas totales** | 9 (ruta principal: `/atencion-clientes`) |
| **Capacidades Tienda** | `atencion_clientes`, `campanas`, `pipelines`, `whatsapp_integracion` |
| **Estado** | Verificado en código — Acoplamiento con Producción (`Controllers/Produccion/` y `ProduccionAmpliadaController`) |

---

## 1. Propósito de Negocio y Valor para PyMEs

`CRM-MKT` agrupa las herramientas de captación comercial, comunicación masiva/transaccional por WhatsApp y soporte postventa de Negocio360: estructuración de tipos de campaña, campañas comerciales, conjuntos de anuncios y anuncios; administración de créditos, plantillas e historial de mensajes WhatsApp; y bandeja de tickets y pipelines de atención al cliente.

- **Para qué PyME / rubro aplica:** Empresas de servicios, agencias, clínicas, institutos, distribuidoras con equipo de call center o soporte, y PyMEs que ejecutan campañas de marketing digital o cobranza/recordatorios automatizados vía WhatsApp.
- **Cuándo mostrarlo:** Cuando la empresa activa las capacidades de **Marketing / CRM / WhatsApp** en `Tienda Negocio360+`.
- **Cuándo ocultarlo:** Oculto por defecto en PyMEs pequeñas que solo facturan y gestionan stock. Además, urge sacarlo del menú **Producción**, donde hoy confunde tanto a industrias como a comercios.

---

## 2. Flujo Operativo Principal

1. **Configuración de Marketing y WhatsApp (`N3`):** El responsable de marketing/soporte define los tipos de campaña (`/tipos-campanas`), acredita saldo de mensajería en `/whatsapp/creditos` (`MensajeriaWhatsappService::solicitarAcreditacion()` → `confirmarAcreditacion()`) y prepara plantillas/alertas en `/whatsapp/plantillas`.
2. **Ejecución de campañas y anuncios (`N2`):** Se estructuran campañas (`/campanas`), conjuntos de anuncios (`/conjunto-anuncios`) y anuncios (`/anuncios`) para captar contactos y prospectos.
3. **Mensajería WhatsApp con control de saldo (`N2`):** Los mensajes se encolan de forma idempotente vía `MensajeriaWhatsappService::encolar()`, descontando saldo auditado, y pasan por los estados `marcarEnviado()` / `marcarError()` / `reintentar()`, con trazabilidad en `/whatsapp/mensajes`. *(Nota de código: el adaptador externo con proveedor queda desacoplado/pendiente de contrato según D-112/D-113).*
4. **Atención al cliente y seguimiento (`N2`):** Los requerimientos y consultas ingresan al panel `/atencion-clientes` (`TicketAtencion`) y avanzan por etapas en `/atencion-clientes/pipelines` (`Pipeline`).

```mermaid
flowchart LR
    A["Configurar Tipos de Campana, Creditos y Plantillas WhatsApp (/tipos-campanas, /whatsapp/creditos, /whatsapp/plantillas)"] --> B["Lanzar Campanas y Anuncios (/campanas, /conjunto-anuncios, /anuncios)"]
    B --> C["Encolar y Conciliar Mensajes WhatsApp (MensajeriaWhatsappService -> /whatsapp/mensajes)"]
    C --> D["Gestionar Tickets en Panel de Atencion (/atencion-clientes)"]
    D --> E["Seguimiento por Etapas en Pipelines (/atencion-clientes/pipelines)"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/campanas` | Campañas | `Ventas\VentasAmpliadasController@campanas` (`routes/web.php:1338`) | `pipelines.analiticas` | `campanas` | `N2` | Reubicar en Marketing/CRM |
| `/anuncios` | Anuncios | `Produccion\MarketingCampanaController@anunciosIndex` (`routes/web.php:1658`) | `campanas.anuncios` | — | `N2` | Separar de Producción hacia CRM/Marketing |
| `/conjunto-anuncios` | Conjunto de Anuncios | `Produccion\MarketingCampanaController@conjuntosIndex` (`routes/web.php:1654`) | `campanas.anuncios` | — | `N2` | Separar de Producción hacia CRM/Marketing |
| `/tipos-campanas` | Tipos de Campaña | `Produccion\MarketingCampanaController@tiposIndex` (`routes/web.php:1648`) | `campanas.tipos` | — | `N3` | Separar de Producción hacia CRM/Marketing |
| `/whatsapp/creditos` | Acreditaciones WhatsApp | `Comunicaciones\WhatsappController@creditos` (`routes/web.php:943`) | `telefonia.configurar` | — | `N3` | Separar de Producción hacia CRM/WhatsApp |
| `/whatsapp/mensajes` | Mensajes Enviados WhatsApp | `Comunicaciones\WhatsappController@mensajes` (`routes/web.php:941`) | `telefonia.configurar` | — | `N2` | Separar de Producción hacia CRM/WhatsApp |
| `/whatsapp/plantillas` | Alertas y Plantillas WhatsApp | `Produccion\ProduccionAmpliadaController@whatsappPlantillas` (`routes/web.php:1413`) | `cuentas_cobrar.alertas_whatsapp` | `whatsapp_integracion` | `N3` | Separar de Producción hacia CRM/WhatsApp |
| `/atencion-clientes` | Panel Atención a Clientes | `Produccion\ProduccionAmpliadaController@atencionClientes` (`routes/web.php:1418`) | `panel_atencion.ver` | `atencion_clientes` | `N2` | Separar de Producción hacia CRM/Atención |
| `/atencion-clientes/pipelines` | Pipelines Atención | `Produccion\ProduccionAmpliadaController@atencionPipelines` (`routes/web.php:1397`) | `pipelines.ver` | `pipelines` | `N2` | Separar de Producción hacia CRM/Atención |

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Comunicaciones/WhatsappController.php` (95 líneas) — métodos de ruta: `creditos`, `mensajes`.
- `app/Http/Controllers/Produccion/MarketingCampanaController.php` (142 líneas) — métodos de ruta: `anunciosIndex`, `conjuntosIndex`, `tiposIndex`.
- `app/Http/Controllers/Produccion/ProduccionAmpliadaController.php` (228 líneas — controlador ampliado compartido con Proyectos y Formularios de Producción) — métodos de ruta usados por `CRM-MKT`: `atencionClientes`, `atencionPipelines`, `whatsappPlantillas`.
- `app/Http/Controllers/Ventas/VentasAmpliadasController.php` (551 líneas — controlador ampliado compartido) — método de ruta usado por `CRM-MKT`: `campanas`.

### Vistas Blade
- Propias de `CRM-MKT`: `modulos.comunicaciones.whatsapp.{acreditar,creditos,mensajes}`, `modulos.produccion.marketing.{anuncios,conjuntos_anuncios,tipos_campanas}`, `modulos.produccion.ampliados.{atencion_clientes,atencion_pipelines,whatsapp_plantillas}`, `modulos.ventas.ampliados.campanas`.
- Co-ubicadas en `ProduccionAmpliadaController` y `VentasAmpliadasController`: `modulos.produccion.ampliados.{formularios_activos,formularios_config,formularios_criterios,pipelines,proyectos}` y `modulos.ventas.ampliados.{agendas_cobros,alquileres,billeteras_virtuales,canjes,categorias_planes,creditos_autorizados,jornadas_repartidores,menus_programados,ordenes_listas,planes_suscripcion}`.

### Servicios y métodos públicos clave
- `app/Services/Comunicaciones/MensajeriaWhatsappService.php` (171 líneas — D-112, D-113): `saldo(int $tenantId)`, `solicitarAcreditacion(int $tenantId, string $monto, int $usuarioId, ?string $refer)`, `confirmarAcreditacion(int $id, int $usuarioId)`, `anularAcreditacion(int $id, int $usuarioId)`, `encolar(int $tenantId, ?int $contactoId, string $numero, string $men)`, `marcarEnviado(int $id)`, `marcarError(int $id, string $detalle)`, `reintentar(int $id)`, `conciliar(int $tenantId)`, `saldoAntesDe(int $tenantId, string $instante)`.

### FormRequests
- No se registran clases `FormRequest` dedicadas en el perfil de `CRM-MKT` (`requests: {}`).

### Propiedad de Datos (Tablas y Modelos)

| Modo | Modelos y Tablas |
| :--- | :--- |
| **Escritura propia de `CRM-MKT` (C/U/D)** | `CampanaComercial` (`campanas_comerciales`), `TipoCampana` (`tipos_campana`), `ConjuntoAnuncio` (`conjuntos_anuncios`), `Anuncio` (`anuncios`), `WhatsappAcreditacion` (`whatsapp_acreditaciones`), `WhatsappMensaje` (`whatsapp_mensajes`), `PlantillaWhatsapp` (`plantillas_whatsapp`), `TicketAtencion` (`tickets_atencion`), `Pipeline` (`pipelines`) |
| **Escrituras co-ubicadas en `ProduccionAmpliadaController` y `VentasAmpliadasController` (C/U/D)** | `CriterioEvaluacion` (`criterios_evaluacion`), `FormularioDinamico` (`formularios_dinamicos`), `Proyecto` (`proyectos`), `AgendaCobro` (`agendas_cobros`), `Alquiler` (`alquileres`), `BilleteraVirtual` (`billeteras_virtuales`), `Canje` (`canjes`), `CategoriaPlanSuscripcion` (`categorias_planes_suscripcion`), `CreditoAutorizado` (`creditos_autorizados`), `CuotaSuscripcion` (`cuotas_suscripcion`), `JornadaRepartidor` (`jornadas_repartidores`), `MenuProgramado` (`menus_programados`), `PlanSuscripcion` (`planes_suscripcion`), `ProspectoPipeline` (`prospectos_pipeline`), `Suscripcion` (`suscripciones`) |
| **Lectura (R)** | `CategoriaProyecto` (`categorias_proyectos`), `Contacto` (`contactos`), `Empresa` (`empresas`), `GrupoContacto` (`grupos_contactos`), `OrdenServicio` (`ordenes_servicio`), `PedidoPreventa` (`pedidos_preventa`), `Producto` (`productos`), `Usuario` (`usuarios`) |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `CORE-MULTI` (`Empresa`, `Usuario`), `CAT-CONT` (`Contacto`, `GrupoContacto`) y `PRD-PROY` (por co-ubicación en `ProduccionAmpliadaController` y uso compartido de `Pipeline`).
- **Quién lo consume (`Downstream`):** Equipos de Marketing, Atención al Cliente y alertas de Cobranza (`cuentas_cobrar.alertas_whatsapp`).
- **Alertas de acoplamiento y hotspots:**
  - **Acoplamiento organizacional con Producción:** 8 de las 9 rutas viven hoy en el menú **Producción**, y 6 de sus acciones se ejecutan desde `Controllers/Produccion/` (`MarketingCampanaController` y `ProduccionAmpliadaController`). Si `Bloque Dev 1` y `Bloque Dev 2` (Producción) trabajan en paralelo sin desacoplar `ProduccionAmpliadaController`, habrá conflictos constantes.
  - **Controlador ampliado en Ventas:** `/campanas` vive en `VentasAmpliadasController` (551 líneas) en lugar de junto a `MarketingCampanaController`.
  - **Adaptador de proveedor WhatsApp desacoplado (D-112/D-113):** `MensajeriaWhatsappService` maneja el ledger de saldo e idempotencia sin acoplarse a un proveedor externo concreto.

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede tocar:** `WhatsappController`, `MensajeriaWhatsappService`, `MarketingCampanaController`, los métodos `atencionClientes`, `atencionPipelines`, `whatsappPlantillas` en `ProduccionAmpliadaController` y `campanas` en `VentasAmpliadasController`, junto con sus vistas propias.
2. **NO puede modificar lógica de Proyectos ni Formularios en `ProduccionAmpliadaController`:** al intervenir atención o plantillas WhatsApp, no tocar `Proyecto`, `FormularioDinamico` ni `CriterioEvaluacion` (propiedad de Producción / `PRD-PROY`).
3. **NO puede alterar otros verticales en `VentasAmpliadasController`:** al intervenir `campanas`, mantener intactos suscripciones, alquileres, canjes, agendas y repartidores.
4. **NO puede escribir directo en `whatsapp_acreditaciones` ni `whatsapp_mensajes` fuera de `MensajeriaWhatsappService`:** todo crédito, débito, encolado o reintento debe pasar por los métodos idempotentes del servicio para preservar `conciliar()` y `saldoAntesDe()`.
5. **NO puede introducir llamadas HTTP directas a proveedores WhatsApp dentro de controladores:** mantener la separación contractual de D-112/D-113 para futuras integraciones de proveedor.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Integridad y conciliación del saldo WhatsApp (D-112/D-113):** cada acreditación confirmada, anulación o mensaje encolado queda auditado de forma que `MensajeriaWhatsappService::saldo()` y `conciliar()` coincidan exactamente en cualquier instante (`saldoAntesDe()`).
- **Idempotencia en operaciones de mensajería y alertas:** confirmar/anular acreditaciones o marcar mensajes enviados/en error/reintento es idempotente y nunca descuenta dos veces el mismo mensaje.
- **Trazabilidad de campañas y atención:** tickets (`TicketAtencion`), pipelines (`Pipeline`) y campañas (`CampanaComercial`) operan aislados por empresa/tenant sin alterar tablas contables ni de inventario.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Bloque6/ComunicacionesTest.php
php artisan test tests/Feature/FaseP6/FaseP6TurismoCampanasFeedTest.php
php artisan test tests/Feature/Produccion/ProduccionColaboracionEfectoTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- **Ubicación totalmente contraintuitiva en el menú:** 8 de 9 rutas (Anuncios, Conjuntos de Anuncios, Tipos de Campaña, Acreditaciones WhatsApp, Mensajes WhatsApp, Plantillas WhatsApp, Panel Atención y Pipelines Atención) están metidas dentro de **Producción**, mientras `/campanas` está aislada en **Ventas → Más**. Ningún encargado de marketing o soporte buscaría WhatsApp o Anuncios bajo "Producción".
- **Cobertura parcial en `Tienda Negocio360+`:** solo 4 de las 9 rutas tienen capacidad (`campanas`, `whatsapp_integracion`, `atencion_clientes`, `pipelines`), dejando `/anuncios`, `/conjunto-anuncios`, `/tipos-campanas`, `/whatsapp/creditos` y `/whatsapp/mensajes` expuestas incluso cuando el usuario no activó Marketing ni WhatsApp.
- **Permisos heterogéneos:** conviven permisos heredados de otros dominios (`telefonia.configurar`, `cuentas_cobrar.alertas_whatsapp`, `pipelines.analiticas`), dificultando la asignación de roles a personal de marketing o soporte.

### Plan concreto de UX y `Tienda Negocio360+`
- **Crear área dedicada "CRM, Marketing y Atención" (separada de Producción):**
  - **Subsección Marketing (`N2` / `N3`):** reunir `/campanas`, `/anuncios`, `/conjunto-anuncios` (`N2`) y `/tipos-campanas` (`N3`).
  - **Subsección WhatsApp (`N2` / `N3`):** reunir `/whatsapp/mensajes` (`N2`), `/whatsapp/plantillas` (`N3`) y `/whatsapp/creditos` (`N3`).
  - **Subsección Atención al Cliente (`N2`):** reunir `/atencion-clientes` y `/atencion-clientes/pipelines`.
- **Activación en `Tienda Negocio360+`:** extender la capacidad `campanas` a `/anuncios`, `/conjunto-anuncios` y `/tipos-campanas`, y extender `whatsapp_integracion` a `/whatsapp/creditos` y `/whatsapp/mensajes`, de modo que las 9 rutas queden 100% gobernadas por add-ons activables (`campanas`, `whatsapp_integracion`, `atencion_clientes`, `pipelines`) y permanezcan ocultas para PyMEs que no los contraten.
