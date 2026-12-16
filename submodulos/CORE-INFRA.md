# CORE-INFRA — Infraestructura, Impresión, Backups y Onboarding

| Campo | Valor |
| :--- | :--- |
| **ID** | `CORE-INFRA` |
| **Tipo** | Admin / IT |
| **Cluster / Owner** | `Núcleo (Protegido)` |
| **Rol principal** | Admin / IT |
| **Nivel UX** | `N3` (`N2` en `/asistente-inicial`) |
| **Rutas totales** | 6 (ruta principal: `/respaldos`) |
| **Capacidades Tienda** | — (transversal de plataforma) |
| **Estado** | 6/6 rutas verificadas en código local |

---

## 1. Propósito de Negocio y Valor para PyMEs

`CORE-INFRA` reúne los servicios operativos de soporte técnico, puesta en marcha y hardware de Negocio360: asistente de configuración inicial, respaldos de base de datos, impresión desatendida y plantillas de comprobantes, envío programado de reportes por correo electrónico y monitoreo de sincronización de servidores.

- **Qué resuelve:**
  - Acelera el arranque de una PyME nueva mediante el `Asistente Inicial` (`/asistente-inicial`), guiando la configuración mínima de empresa, sucursal, punto de venta y timbrado fiscal.
  - Resguarda la continuidad operativa con backups de la base de datos (`/respaldos`) y supervisión de colas de sincronización entre servidores (`/sincronizacion-servidores`).
  - Permite imprimir tickets, facturas y comandas sin diálogos manuales (`/impresion-desatendida`) y personalizar los formatos de comprobantes (`/plantillas-comprobantes`).
  - Automatiza la entrega periódica de resúmenes por correo electrónico a gerencia/dueños (`/reportes-email`).
- **Para qué PyME aplica:**
  - **Todas las PyMEs en el día 1:** `Asistente Inicial` y `Plantillas de Impresión`.
  - **PyMEs con mostrador, POS o gastronomía:** `Impresión Desatendida`.
  - **PyMEs con gerencia remota o equipo IT:** `Reportes vía E-Mail`, `Backups de la Base de Datos` y `Sincronización Servidores` (esta última solo en arquitecturas distribuidas/multi-servidor).
- **Cuándo mostrarlo / ocultarlo:**
  - **Promover en onboarding (`N2`):** `Asistente Inicial` debe mostrarse de forma destacada a administradores de cuentas nuevas hasta completar la puesta en marcha.
  - **Aislar en `N3` (Sistema / IT / Hardware / Automatizaciones):** El resto de pantallas debe ocultarse completamente para cajeros, vendedores y usuarios operativos. En especial, `/sincronizacion-servidores` no debe aparecer dentro del menú `Ventas`.

---

## 2. Flujo Operativo Principal

1. **Onboarding guiado:** Al estrenar la cuenta, el administrador ejecuta `/asistente-inicial`, verificando `Empresa`, `Sucursal`, `PuntoVenta` y registrando el `Timbrado` inicial.
2. **Configuración de impresión y comprobantes:** Se definen los formatos en `/plantillas-comprobantes` (`PlantillaComprobante`) y, si hay impresoras térmicas o de cocina, se parametrizan colas y reglas en `/impresion-desatendida` (`ConfiguracionImpresion`).
3. **Automatización de reportes:** El administrador programa envíos recurrentes en `/reportes-email` (`ProgramacionReporteEmail`).
4. **Operación IT y continuidad:** El área de sistemas revisa métricas y genera respaldos en `/respaldos` y monitorea el estado de replicación en `/sincronizacion-servidores` (`RegistroSincronizacion`).

```mermaid
flowchart TD
    A["Administrador / IT"] --> B["Asistente Inicial (/asistente-inicial)"]
    B --> C["Validar Empresa, Sucursal, PuntoVenta y crear Timbrado"]
    A --> D["Plantillas de Impresion (/plantillas-comprobantes)"]
    D --> E["Impresion Desatendida (/impresion-desatendida)"]
    E --> F["Consumo en POS, Facturacion y Comandas"]
    A --> G["Reportes via E-Mail (/reportes-email)"]
    A --> H["Backups BD (/respaldos)"]
    A --> I["Sincronizacion Servidores (/sincronizacion-servidores)"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/respaldos` | Backups de la Base de Datos | `Infraestructura\RespaldoController@index` | `usuarios.administrar` | — | `N3` | Aislar en Sistema / IT |
| `/impresion-desatendida` | Impresión Desatendida | `Infraestructura\ImpresionController@desatendida` | `impresiones.impresoras` | — | `N3` | Agrupar en Impresión / Hardware |
| `/plantillas-comprobantes` | Plantillas de Impresión | `Infraestructura\ImpresionController@plantillasIndex` | `impresiones.impresoras` | — | `N3` | Agrupar en Impresión / Hardware |
| `/reportes-email` | Reportes vía E-Mail | `Comunicaciones\ReporteEmailController@index` | `reportes_email.configurar` | — | `N3` | Agrupar en Automatizaciones |
| `/asistente-inicial` | Asistente Inicial | `Configuracion\AsistenteInicialController@index` | `usuarios.administrar` | — | `N2` | Promover en onboarding PyME |
| `/sincronizacion-servidores` | Sincronización Servidores | `Infraestructura\SincronizacionController@servidores` | `cola_sincronizacion.ver` | — | `N3` | Reubicar en Sistema / IT |

> **Referencias de enrutamiento verificadas:** `/reportes-email` (`routes/web.php:937`), `/asistente-inicial` (`routes/web.php:1214`), `/respaldos` (`routes/web.php:1674`), `/impresion-desatendida` (`routes/web.php:1681`), `/plantillas-comprobantes` (`routes/web.php:1685`) y `/sincronizacion-servidores` (`routes/web.php:1721`). Todas las rutas mantienen su URL exacta.

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Comunicaciones/ReporteEmailController.php` — **58 líneas** (método listado: `index`).
- `app/Http/Controllers/Configuracion/AsistenteInicialController.php` — **113 líneas** (método listado: `index`).
- `app/Http/Controllers/Infraestructura/ImpresionController.php` — **154 líneas** (métodos listados: `desatendida`, `plantillasIndex`).
- `app/Http/Controllers/Infraestructura/RespaldoController.php` — **89 líneas** (método listado: `index`).
- `app/Http/Controllers/Infraestructura/SincronizacionController.php` — **93 líneas** (método listado: `servidores`).

### Vistas Blade
- `modulos.comunicaciones.reportes_email.index`
- `modulos.configuracion.asistente_inicial.index`
- `modulos.infraestructura.impresion_desatendida`
- `modulos.infraestructura.pantalla_clientes` *(renderizada por `ImpresionController`)*
- `modulos.infraestructura.plantillas_comprobantes`
- `modulos.infraestructura.respaldos`
- `modulos.infraestructura.servidor_comandas` *(renderizada por `ImpresionController`)*
- `modulos.infraestructura.sincronizacion`

### Servicios y FormRequests
- **Servicios dedicados en el perfil:** Ninguno registrado explícitamente (`services: []`); la lógica actual reside directamente en los controladores compactos del submódulo.
- **FormRequests dedicados en el perfil:** Ninguno registrado explícitamente (`requests: {}`); las validaciones se ejecutan inline en los controladores.

### Propiedad de datos (Modelos y Tablas)

| Escritura (C/U/D) | Lectura (R) |
| :--- | :--- |
| `ConfiguracionImpresion` (`configuraciones_impresion`) | `Comanda` (`comandas`) |
| `PlantillaComprobante` (`plantillas_comprobantes`) | `Compra` (`compras`) |
| `ProgramacionReporteEmail` (`programaciones_reportes_email`) | `Contacto` (`contactos`) |
| `RegistroSincronizacion` (`registros_sincronizacion`) | `Empresa` (`empresas`) |
| `Timbrado` (`timbrados`) *(desde `AsistenteInicialController`)* | `Producto` (`productos`) |
| | `PuntoVenta` (`puntos_venta`) |
| | `Sucursal` (`sucursales`) |
| | `Venta` (`ventas`) |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** Depende de `CORE-MULTI` (`Empresa`, `Sucursal`, `PuntoVenta`) y lee entidades operativas (`Venta`, `Compra`, `Producto`, `Contacto`, `Comanda`) para conteos de respaldo, vistas de pantalla de clientes, servidor de comandas y previsualización/emisión de comprobantes.
- **Quién lo consume:** `VEN-POS`, `VEN-FACT` y `VERT-GASTRO` dependen de las plantillas de comprobantes, la configuración de impresión desatendida y las pantallas auxiliares de `ImpresionController` (`pantalla_clientes`, `servidor_comandas`).
- **Alertas de acoplamiento y hotspots:**
  - **Escritura compartida de `Timbrado`:** `AsistenteInicialController` escribe en `Timbrado`, modelo fiscal crítico cuyo ciclo completo pertenece a Facturación (`VEN-FACT`). Cualquier cambio en las reglas de timbrados debe mantenerse sincronizado entre ambos.
  - **`ImpresionController` multifunción:** Además de las 2 rutas de configuración (`desatendida` y `plantillasIndex`), administra las vistas operativas `pantalla_clientes` y `servidor_comandas` (consumidas por POS y Gastronomía).
  - **Superficie sensible de seguridad IT:** `RespaldoController` y `SincronizacionController` operan sobre respaldos de base de datos y colas de replicación, por lo que una mala validación de permisos o rutas de archivo representa un riesgo crítico.

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede una IA:** Mejorar la experiencia visual de `/asistente-inicial`, `/plantillas-comprobantes` o `/reportes-email` y reubicar los enlaces del menú conservando intactas las 6 URLs.
2. **SÍ puede una IA:** Extraer FormRequests dedicados para `ReporteEmailController` o `ImpresionController` sin cambiar los nombres de campos ni los permisos `can:` (`usuarios.administrar`, `impresiones.impresoras`, `reportes_email.configurar`, `cola_sincronizacion.ver`).
3. **NO puede una IA:** Alterar los formatos fiscales obligatorios en `PlantillaComprobante` ni romper las vistas `pantalla_clientes` y `servidor_comandas` al modificar `ImpresionController`.
4. **NO puede una IA:** Relajar permisos ni exponer descargas/ejecución de backups en `RespaldoController` sin verificación estricta de `usuarios.administrar` y aislamiento por tenant/empresa.
5. **NO puede una IA:** Cambiar campos obligatorios de `Timbrado` desde `AsistenteInicialController` sin verificar compatibilidad con el módulo de facturación.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Integridad de respaldos:** Los respaldos generados desde `/respaldos` deben ser consistentes y accesibles únicamente por administradores autorizados (`usuarios.administrar`).
- **Integridad de formatos fiscales y tickets:** Las plantillas de comprobantes y configuraciones de impresión desatendida no deben corromper los tickets POS, facturas ni comandas de cocina.
- **Restricción de acceso por rol:** Usuarios limitados nunca deben acceder a rutas de infraestructura (`/respaldos`, `/sincronizacion-servidores`, `/impresion-desatendida`).
- **Envío SMTP confiable:** La programación y despacho de correos (incluyendo envíos de facturas/reportes) debe preservar la configuración segura de correo.

### Cobertura de pruebas (`feature_tests`)

```bash
php artisan test \
  tests/Feature/Fase10/EnvioSmtpFacturaTest.php \
  tests/Feature/FaseP7/FaseP7InfraestructuraIntegracionesTest.php \
  tests/Feature/Transversal/HumoRutasTest.php \
  tests/Feature/Transversal/HumoRutasUsuarioLimitadoTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- **`Asistente Inicial` enterrado en un subgrupo técnico:** La pantalla de onboarding más valiosa para una PyME nueva (`/asistente-inicial`) está escondida en `Configuración > Firewall backups y más`, un nombre intimidante que un dueño de negocio rara vez abre.
- **`Sincronización Servidores` fuera de lugar en `Ventas`:** `/sincronizacion-servidores` aparece en `Ventas > Más`, exponiendo una pantalla puramente de infraestructura IT a equipos comerciales.
- **Cajón de sastre `Firewall backups y más`:** Mezcla hardware de impresión (`/impresion-desatendida`, `/plantillas-comprobantes`), automatizaciones gerenciales (`/reportes-email`), backups (`/respaldos`) y onboarding (`/asistente-inicial`).

### Plan concreto de ubicación, divulgación progresiva y roles

| Ruta | Nivel UX | Rol objetivo | Ubicación propuesta | Recomendación UX |
| :--- | :--- | :--- | :--- | :--- |
| `/asistente-inicial` | `N2` | Dueño / Admin (nuevo) | Banner/tarjeta en `Inicio` + `Administración > Primeros pasos` | Promover como checklist guiado de onboarding; ocultar del `Inicio` una vez completado el 100 %. |
| `/plantillas-comprobantes` | `N3` | Admin | `Configuración > Impresión y Hardware` | Agrupar junto a impresión desatendida con vista previa clara de ticket y factura. |
| `/impresion-desatendida` | `N3` | Admin / IT | `Configuración > Impresión y Hardware` | Mostrar solo cuando se use impresión local/térmica o comandas. |
| `/reportes-email` | `N3` | Dueño / Admin | `Configuración > Automatizaciones` | Separar de backups y presentar plantillas prearmadas (resumen diario de ventas, cierre de caja). |
| `/respaldos` | `N3` | Admin / IT | `Sistema / IT > Respaldos y Seguridad` | Aislar completamente del menú cotidiano de operación. |
| `/sincronizacion-servidores` | `N3` | IT | `Sistema / IT > Servidores` | Retirar de `Ventas > Más` y ocultar si la PyME opera en modo instancia única. |
