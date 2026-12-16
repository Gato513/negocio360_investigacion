# VEN-SUSC — Planes y Suscripciones Recurrentes

| Campo | Valor |
| :--- | :--- |
| **ID** | `VEN-SUSC` |
| **Tipo** | Vertical / Add-on |
| **Cluster / Owner** | `Bloque Dev 1` |
| **Rol principal** | Admin / Ventas |
| **Nivel UX** | `N2` (planes, suscripciones, pendientes y reporte de cuotas) / `N3` (categorías de planes) |
| **Rutas totales** | 5 (ruta principal: `/suscripciones`) |
| **Capacidades Tienda** | `suscripciones` *(las 5 rutas ya están cubiertas)* |
| **Estado** | Verificado en código — Controlador Ampliado (`VentasAmpliadasController`) sin servicio dedicado |

---

## 1. Propósito de Negocio y Valor para PyMEs

`VEN-SUSC` habilita el modelo de ingresos recurrentes en Negocio360: estructuración de categorías y planes de membresía, alta y seguimiento de suscripciones activas por cliente, bandeja de cuotas pendientes de facturación y reporte consolidado de cuotas.

- **Para qué PyME / rubro aplica:** Gimnasios, clubes, academias, colegios, estudios contables con abonos mensuales, proveedores de internet (ISP), empresas de mantenimiento o soporte con abono recurrente y SaaS locales.
- **Cuándo mostrarlo:** Únicamente cuando la PyME activa la capacidad `suscripciones` en `Tienda Negocio360+`.
- **Cuándo ocultarlo:** Oculto por defecto para comercios minoristas, ferreterías, restaurantes y empresas que solo realizan ventas puntuales. Es uno de los verticales mejor preparados para ocultamiento limpio porque el 100% de sus 5 rutas ya depende de la capacidad `suscripciones`.

---

## 2. Flujo Operativo Principal

1. **Catálogo de planes (`N3`–`N2`):** El administrador crea categorías en `/categorias-planes` (`CategoriaPlanSuscripcion`) y define los planes con periodicidad, precio y producto/servicio asociado en `/planes-suscripcion` (`PlanSuscripcion`).
2. **Adhesión de clientes (`N2`):** Desde `/suscripciones`, se inscribe un cliente (`Contacto`) a un plan creando una `Suscripcion` y generando su calendario de `CuotaSuscripcion`.
3. **Bandeja de facturación recurrente (`N2`):** Al llegar cada vencimiento, el operador entra a `/suscripciones/pendientes` (permiso `suscripciones.facturar`) para identificar los períodos pendientes y emitir su factura sin duplicar cuotas ya facturadas.
4. **Control de cobranza y estado de cuotas (`N2`):** El seguimiento de cuotas generadas, facturadas y vencidas se consulta en `/suscripciones/cuotas`.

```mermaid
flowchart LR
    A["Crear Categorias de Planes (/categorias-planes)"] --> B["Configurar Planes de Suscripcion (/planes-suscripcion)"]
    B --> C["Registrar Suscripcion de Cliente (/suscripciones)"]
    C --> D["Revisar Pendientes de Facturacion (/suscripciones/pendientes)"]
    D --> E["Facturar Periodo en VEN-FACT sin Duplicar Cuota"]
    E --> F["Consultar Reporte de Cuotas (/suscripciones/cuotas)"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/planes-suscripcion` | Planes de Suscripción | `Ventas\VentasAmpliadasController@planesSuscripcion` (`routes/web.php:1283`) | `planes_suscripcion.ver` | `suscripciones` | `N2` | Ocultar por vertical Suscripciones |
| `/categorias-planes` | Categorias de Planes | `Ventas\VentasAmpliadasController@categoriasPlanes` (`routes/web.php:1281`) | `planes_suscripcion.ver` | `suscripciones` | `N3` | Ocultar por vertical Suscripciones |
| `/suscripciones` | Subscripciones | `Ventas\VentasAmpliadasController@suscripciones` (`routes/web.php:1288`) | `suscripciones.ver` | `suscripciones` | `N2` | Ocultar por vertical Suscripciones |
| `/suscripciones/pendientes` | Pendientes de Facturación | `Ventas\VentasAmpliadasController@suscripcionesPendientes` (`routes/web.php:1293`) | `suscripciones.facturar` | `suscripciones` | `N2` | Ocultar por vertical Suscripciones |
| `/suscripciones/cuotas` | Reporte Cuotas Suscripciones | `Ventas\VentasAmpliadasController@reporteCuotasSuscripciones` (`routes/web.php:1297`) | `suscripciones.reporte_cuotas` | `suscripciones` | `N2` | Ocultar por vertical Suscripciones |

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Ventas/VentasAmpliadasController.php` (551 líneas — controlador ampliado compartido; 19 modelos leídos, 13 escritos) — métodos de ruta usados por `VEN-SUSC`: `categoriasPlanes`, `planesSuscripcion`, `suscripciones`, `suscripcionesPendientes`, `reporteCuotasSuscripciones`.

### Vistas Blade
- Propias de `VEN-SUSC`: `modulos.ventas.ampliados.categorias_planes`, `modulos.ventas.ampliados.planes_suscripcion`, `modulos.ventas.ampliados.suscripciones`, `modulos.ventas.ampliados.suscripciones_pendientes`, `modulos.ventas.ampliados.suscripciones_cuotas`.
- Co-ubicadas en el mismo archivo `VentasAmpliadasController`: `modulos.ventas.ampliados.{agendas_cobros,alquileres,billeteras_virtuales,campanas,canjes,creditos_autorizados,jornadas_repartidores,menus_programados,ordenes_listas,prospectos}`.

### Servicios y FormRequests
- **Servicios dedicados:** Ninguno registrado en el perfil (`services: []`); la lógica vive actualmente en `VentasAmpliadasController`.
- **FormRequests dedicados:** Ninguno registrado en el perfil (`requests: {}`).

### Propiedad de Datos (Tablas y Modelos)

| Modo | Modelos y Tablas |
| :--- | :--- |
| **Escritura propia de `VEN-SUSC` (C/U/D)** | `CategoriaPlanSuscripcion` (`categorias_planes_suscripcion`), `PlanSuscripcion` (`planes_suscripcion`), `Suscripcion` (`suscripciones`), `CuotaSuscripcion` (`cuotas_suscripcion`) |
| **Escrituras co-ubicadas en `VentasAmpliadasController` (C/U/D)** | `AgendaCobro` (`agendas_cobros`), `Alquiler` (`alquileres`), `BilleteraVirtual` (`billeteras_virtuales`), `CampanaComercial` (`campanas_comerciales`), `Canje` (`canjes`), `CreditoAutorizado` (`creditos_autorizados`), `JornadaRepartidor` (`jornadas_repartidores`), `MenuProgramado` (`menus_programados`), `ProspectoPipeline` (`prospectos_pipeline`) |
| **Lectura (R)** | `Contacto` (`contactos`), `Empresa` (`empresas`), `OrdenServicio` (`ordenes_servicio`), `PedidoPreventa` (`pedidos_preventa`), `Producto` (`productos`), `Usuario` (`usuarios`) |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `CAT-CONT` (`Contacto`), `CAT-PROD` (`Producto`) y `VEN-FACT` (para la emisión formal de comprobantes al facturar cuotas).
- **Quién lo consume (`Downstream`):** `FIN-CXC` (cuentas por cobrar resultantes de las cuotas facturadas).
- **Alertas de acoplamiento y hotspots:**
  - **Controlador Ampliado monolítico (`VentasAmpliadasController`):** los 5 métodos de `VEN-SUSC` conviven en un mismo archivo de 551 líneas con Alquileres (`VEN-ALQ`), Canjes (`VEN-FACT`), Repartidores (`VEN-PREPED`), Gastronomía (`VERT-GASTRO`), Campañas (`CRM-MKT`) y otros submódulos. Cualquier refactor sin fronteras claras genera conflictos de merge frecuentes entre desarrolladores y agentes IA.
  - **Falta de capa de servicio dedicada:** sin un `SuscripcionService` explícito, las reglas de no doble facturación residen dentro del controlador.

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede tocar:** los 5 métodos de suscripciones dentro de `VentasAmpliadasController` (o extraerlos a un controlador/servicio propio manteniendo las mismas rutas y respuestas) y las 5 vistas `modulos.ventas.ampliados.{categorias_planes,planes_suscripcion,suscripciones,suscripciones_pendientes,suscripciones_cuotas}`.
2. **NO puede modificar otros métodos de `VentasAmpliadasController`:** estrictamente prohibido alterar alquileres, canjes, agendas de cobro, billeteras, campañas, repartidores o menús programados al trabajar en `VEN-SUSC`.
3. **NO puede facturar cuotas escribiendo directo en `Venta` sin contrato de `VEN-FACT`:** toda facturación generada desde pendientes debe respetar `VentasService` y el timbrado vigente.
4. **NO puede retirar la capacidad `suscripciones` de ninguna de las 5 rutas:** las 5 rutas deben mantener el middleware/gate de la capacidad `suscripciones` para asegurar ocultamiento total en la tienda.
5. **NO puede permitir doble facturación de una misma `CuotaSuscripcion`:** cualquier cambio en `/suscripciones/pendientes` debe verificar el estado de la cuota dentro de una transacción antes de marcarla como facturada.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Idempotencia de facturación por cuota/período:** una misma `CuotaSuscripcion` (cliente + suscripción + período) nunca puede facturarse dos veces.
- **Integridad de plan y suscripción:** toda `Suscripcion` debe referenciar un `PlanSuscripcion` y un `Contacto` pertenecientes al mismo tenant/empresa.
- **Control de visibilidad por capacidad:** si la capacidad `suscripciones` está desactivada, ninguna de las 5 pantallas debe exponerse al usuario.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/FaseP2/FaseP2VentasOperativasTest.php
php artisan test tests/Feature/Ventas/Bloque3EfectosTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- **Inconsistencia ortográfica en etiquetas visibles:** conviven *"Subscripciones"* (en el subgrupo y `/suscripciones`), *"Suscripciones"* (en `/planes-suscripcion` y `/suscripciones/cuotas`) y *"Categorias"* sin tilde (`/categorias-planes`).
- **Configuración y operación al mismo nivel:** `/categorias-planes` (`N3`) aparece junto a la operación diaria de `/suscripciones` y `/suscripciones/pendientes` (`N2`).
- **Modelo de referencia para `Tienda Negocio360+`:** a diferencia de otros verticales, `VEN-SUSC` ya tiene sus 5 rutas cubiertas por la capacidad `suscripciones`, lo que permite activarlo/ocultarlo limpiamente como vertical.

### Plan concreto de UX y `Tienda Negocio360+`
- **Activación en `Tienda Negocio360+`:** ofrecer **Suscripciones y Membresías** (capacidad `suscripciones`) como add-on desactivado por defecto para PyMEs de retail y activado automáticamente en rubros de Gimnasios, Educación, Clubes y Servicios por Abono.
- **Nivel `N2` (bloque operativo cuando está activo):** mostrar en orden de uso frecuente: **Suscripciones** (`/suscripciones`), **Pendientes de Facturación** (`/suscripciones/pendientes`), **Reporte de Cuotas** (`/suscripciones/cuotas`) y **Planes de Suscripción** (`/planes-suscripcion`).
- **Nivel `N3` (configuración del vertical):** replegar **Categorías de Planes** (`/categorias-planes`) dentro de Configuración del módulo de Suscripciones (corrigiendo tildes y unificando "Suscripciones" en todas las etiquetas).
