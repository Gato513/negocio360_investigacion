# CAT-CONT — Contactos, Grupos, Referentes y Encuestas

| Campo | Valor |
| :--- | :--- |
| **ID** | `CAT-CONT` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Núcleo (Protegido)` |
| **Rol principal** | Vendedor / Admin |
| **Nivel UX** | `N1` (`N2` en Marketing/CRM y `N3` en sub-configuraciones) |
| **Rutas totales** | 6 (ruta principal: `/contactos`) |
| **Capacidades Tienda** | — |
| **Estado** | 6/6 rutas verificadas en código local · 1 solape a auditar (`/contactos/referentes` vs `/referentes`) |

---

## 1. Propósito de Negocio y Valor para PyMEs

`CAT-CONT` centraliza el maestro único de terceros de la PyME —clientes, proveedores y perfiles asociados— junto con su segmentación (`Grupos de Contactos`), captura y trazabilidad comercial (`Referentes`, `Referers`, `Links de Subscripciones`) y retroalimentación de satisfacción (`Encuestas`).

- **Qué resuelve:**
  - Unifica en una sola ficha (`Contacto`) datos fiscales (RUC/CI), comerciales (perfil de precio, condición de pago, cobrador, comisiones), geográficos (país, distrito, ciudad, barrio, zona de envío), financieros y contables.
  - Permite automatizar tareas repetitivas en el alta de un contacto vía `ContactoService::crear`, como generar su cuenta de fondos asociada (`crear_cuenta_fondos`) o crear su usuario de acceso app (`crear_usuario_app`).
  - Organiza clientes en `Grupos de Contactos` asociados a listas/perfiles de precios (`PerfilPrecio`).
  - Habilita canales complementarios de captación y seguimiento (`Links de Subscripciones`, `Encuestas` y estructura de referentes).
- **Para qué PyME aplica:**
  - **100 % de las PyMEs:** `Contactos` (`/contactos`) es operación diaria esencial para facturar, vender a crédito y registrar compras.
  - **PyMEs con segmentación de precios o clientes recurrentes:** `Grupos de Contactos` (`/grupos-contactos`).
  - **PyMEs con fuerza de ventas referida o CRM activo:** `Referentes` / `Referers`, `Links de Subscripciones` y `Encuestas`.
- **Cuándo mostrarlo / ocultarlo:**
  - **Promover a primer nivel (`N1`):** `/contactos` debe salir inmediatamente del menú `Configuración` y ubicarse en la navegación operativa principal (junto a Ventas/Comercial o como sección propia **Clientes y Proveedores**).
  - **Divulgación progresiva (`N2` / `N3`):** `Grupos de Contactos` queda en sub-configuración de Contactos (`N3`); `Encuestas` y `Links de Subscripciones` deben agruparse bajo vertical CRM / Marketing (`N2`) y ocultarse para PyMEs que no los utilicen; `/contactos/referentes` y `/referentes` requieren diferenciación clara o unificación de entrada UX (`N3`).

---

## 2. Flujo Operativo Principal

1. **Segmentación previa (opcional):** El administrador define `Grupos de Contactos` (`/grupos-contactos`) vinculados a `PerfilPrecio` y, si trabaja con referidos, administra el catálogo de referentes (`/referentes`).
2. **Alta o importación de contacto:** Desde `/contactos` (`ContactoController`), el vendedor o admin registra un cliente/proveedor validado por `ContactoRequest` (o mediante importación `ImportacionContactos`).
3. **Orquestación de efectos colaterales:** `ContactoService::crear` persiste el `Contacto` y, según banderas de la ficha, provisiona opcionalmente su `CuentaFondos`, `Moneda` o `Usuario`.
4. **Seguimiento comercial y CRM (opcional):** Se consulta el árbol de referidos por contacto en `/contactos/referentes`, se publican enlaces en `/links-suscripciones` y se gestionan campañas de satisfacción en `/encuestas` (`EncuestaService::guardar`, `generarSolicitudes`, `responder`).
5. **Consumo transversal:** Los 46 lectores del ERP (POS, Facturación, Compras, Cuentas por Cobrar/Pagar, Delivery, Taller, Contabilidad) consumen el maestro `Contacto`.

```mermaid
flowchart LR
    A["Vendedor / Admin"] --> B["Grupos de Contactos (/grupos-contactos)"]
    A --> C["Alta y Gestion de Contactos (/contactos)"]
    B --> C
    C --> D["ContactoService::crear"]
    D --> E["Persistir Contacto (RUC/CI unico por empresa)"]
    D --> F["Opcional: CuentaFondos / Usuario"]
    E --> G["Consumo en 46 Lectores del ERP (Ventas, Compras, Finanzas)"]
    A --> H["Referentes (/referentes) y Arbol Referers (/contactos/referentes)"]
    A --> I["Captacion y CRM (/links-suscripciones, /encuestas)"]
    I --> J["EncuestaService (Solicitudes y Respuestas)"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/contactos` | Contactos | `Comercial\ContactoController@index` | `contactos.ver` | — | `N1` | Reubicar fuera de Configuración |
| `/grupos-contactos` | Grupos de Contactos | `Comercial\GrupoContactoController@index` | `contactos.ver` | — | `N3` | Mantener en sub-config Contactos |
| `/links-suscripciones` | Links de Subscripciones | `Configuracion\MaestroController@index (links-suscripciones)` | `links_suscripciones.crear` | — | `N2` | Agrupar con Captación / Suscripciones |
| `/encuestas` | Encuestas | `Configuracion\EncuestaController@index` | `encuestas.ver` | — | `N2` | Ocultar por vertical CRM |
| `/contactos/referentes` | Referers | `Comercial\ContactoRefererController@index` | `contactos.referers` | — | `N3` | Auditar y fusionar duplicado |
| `/referentes` | Referentes | `Configuracion\MaestroController@index (referentes)` | `contactos.referers` | — | `N3` | Auditar y fusionar duplicado |

> **Notas de verificación y solapes:** Todas las rutas están verificadas en `routes/web.php` (`340`, `349`, `953`, `1455`) y en `app/Maestros/Definiciones/{LinkSuscripcion,Referente}Maestro.php`. Atención a la invariante del solape: `/referentes` administra el maestro `Referente` (`ReferenteMaestro`), mientras `/contactos/referentes` (`ContactoRefererController`) muestra el árbol de referidos vía `contacto_referente_id` sobre `Contacto`. Mantener ambas URLs (o alias) mientras se clarifica/unifica su presentación UX.

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales y definiciones de maestros
- `app/Http/Controllers/Comercial/ContactoController.php` — **186 líneas** (`index`).
- `app/Http/Controllers/Comercial/ContactoRefererController.php` — **129 líneas** (`index`).
- `app/Http/Controllers/Comercial/GrupoContactoController.php` — **67 líneas** (`index`).
- `app/Http/Controllers/Configuracion/EncuestaController.php` — **124 líneas** (`index`).
- `app/Http/Controllers/Configuracion/MaestroController.php` — **176 líneas** (`index` para `links-suscripciones` y `referentes`).
- **Definiciones de Maestros (`maestros_files`):**
  - `app/Maestros/Definiciones/LinkSuscripcionMaestro.php`
  - `app/Maestros/Definiciones/ReferenteMaestro.php`
- *Referencia de metadatos (`meta.codigo_real`):* incluye también la importación masiva en `Importacion/ImportacionContactos`.

### Vistas Blade
- **Contactos y Referers:** `modulos.comercial.contactos.create`, `modulos.comercial.contactos.edit`, `modulos.comercial.contactos.index`, `modulos.comercial.contactos.referers`, `modulos.comercial.contactos.show`.
- **Grupos de contactos:** `modulos.comercial.grupos_contactos.index`.
- **Encuestas:** `modulos.configuracion.encuestas.formulario`, `modulos.configuracion.encuestas.index`, `modulos.configuracion.encuestas.pendientes`, `modulos.configuracion.encuestas.responder`.
- **Maestros genéricos:** `modulos.configuracion.maestros.form`, `modulos.configuracion.maestros.index`, `modulos.configuracion.maestros.show`.

### Servicios y métodos públicos clave
- `app/Services/Comercial/ContactoService.php` — **66 líneas** (escribe en `Contacto`, `CuentaFondos`, `Moneda`, `Usuario`):
  - `crear(array $datos, array $repartidor = [])`
- `app/Services/Encuestas/EncuestaService.php` — **97 líneas** (escribe en `Encuesta`, `SolicitudConsulta`):
  - `guardar(?Encuesta $encuesta, array $datos)`
  - `opciones(string $texto)`
  - `generarSolicitudes(Encuesta $encuesta)`
  - `responder(SolicitudConsulta $solicitud, array $respuestas, int $usuari)`

### FormRequests
- `app/Http/Requests/Comercial/ContactoRequest.php`: valida `activo`, `apellido`, `aplicar_comisiones`, `barrio_id`, `categoria_comisionista_id`, `ciudad`, `ciudad_id`, `cliente_predeterminado_pos`, `cobrador_id`, `cobrador_predeterminado_id`, `codigo_cliente`, `codigo_postal`, `condicion_pago_predeterminada`, `contrato_vencimiento`, `crear_cuenta_fondos`, `crear_usuario_app`, `cuentas_contables`, `datos_financieros`, `datos_fiscales`, `datos_laborales`.
- `app/Http/Requests/SolicitudCatalogo.php`: catálogo compartido de reglas de validación (`adjunto.max`, `after_or_equal`, `alpha`, `array`, `between`, `boolean`, `date`, `date_format`, `email`, `exists`, `file`, `gt`, `gte`, `in`, `integer`, `lt`, `max`, `mimes`, `min`, `numeric`).

### Propiedad de datos (Modelos y Tablas)

| Escritura (C/U/D) | Lectura (R) |
| :--- | :--- |
| `Contacto` (`contactos`) | `Banco` (`bancos`), `Barrio` (`barrios`), `Bitacora` (`bitacora`), `Ciudad` (`ciudades`) |
| `CuentaFondos` (`cuentas_fondos`) *(desde `ContactoService`)* | `CuentaContable` (`cuentas_contables`), `Distrito` (`distritos`), `Empresa` (`empresas`), `FormaPago` (`formas_pago`) |
| `Encuesta` (`encuestas`) | `Pais` (`paises`), `PerfilPrecio` (`perfiles_precios`), `TipoUsuario` (`tipos_usuario`), `ZonaEnvio` (`zonas_envio`) |
| `GrupoContacto` (`grupos_contactos`) | |
| `Moneda` (`monedas`) *(desde `ContactoService`)* | |
| `SolicitudConsulta` (`solicitudes_consulta`) | |
| `Usuario` (`usuarios`) *(desde `ContactoService`)* | |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** Depende de `CORE-MULTI` (`Empresa`, `Usuario`, `TipoUsuario`), `CORE-MAESTROS` (`Pais`, `Distrito`, `Ciudad`, `Barrio`, `Moneda`), `CAT-PROD` (`PerfilPrecio`) y catálogos financieros/contables (`Banco`, `FormaPago`, `CuentaContable`, `ZonaEnvio`).
- **Quién lo consume:** **46 lectores en todo el ERP** (Ventas, POS, Preventa, Facturación, Compras, Cobranzas, Finanzas, Contabilidad, Talleres/Servicios, RRHH).
- **Alertas de acoplamiento y hotspots:**
  - **Hotspot Multi-Escritor (`Contacto`):** La tabla `contactos` no solo es escrita por `CAT-CONT`, sino también por **Ventas** (altas rápidas en mostrador/facturación) y **RRHH** (vinculación de empleados).
  - **Escrituras cruzadas de `ContactoService`:** Al crear un contacto, `ContactoService` escribe directamente en `CuentaFondos` (dominio Finanzas), `Moneda` (dominio `CORE-MAESTROS`) y `Usuario` (dominio `CORE-MULTI`). Esto crea un acoplamiento fuerte que debe mantenerse controlado.
  - **Confusión semántica entre referentes:** `ReferenteMaestro` (`/referentes`) y `ContactoRefererController` (`/contactos/referentes`) comparten el permiso `contactos.referers`, pero operan modelos/relaciones distintas (`Referente` vs `contacto_referente_id`).

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede una IA:** Mejorar la UX de las vistas `modulos.comercial.contactos.*` (por ejemplo, organizar los campos de `ContactoRequest` en pestañas progresivas) y reubicar `/contactos` fuera de `Configuración` manteniendo intactas todas las URLs.
2. **SÍ puede una IA:** Evolucionar `EncuestaController` / `EncuestaService` o `GrupoContactoController` de forma aislada, ya que tienen bajo acoplamiento con el resto del ERP.
3. **NO puede una IA:** Modificar columnas existentes ni reglas de unicidad de `Contacto` sin coordinar con Ventas y RRHH (multi-escritores) y verificar los 46 consumidores.
4. **NO puede una IA:** Alterar las escrituras cruzadas de `ContactoService` sobre `CuentaFondos`, `Moneda` o `Usuario` sin validar los contratos con `CORE-MULTI`, `CORE-MAESTROS` y Finanzas.
5. **NO puede una IA:** Fusionar a nivel de base de datos o eliminar una de las dos rutas `/referentes` y `/contactos/referentes` asumiendo que son idénticas; primero debe respetarse la diferencia entre el catálogo `Referente` y el árbol `contacto_referente_id`.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Unicidad de RUC/CI por empresa:** No pueden coexistir dos contactos con el mismo documento fiscal dentro de la misma empresa, respetando el aislamiento multiempresa/tenant.
- **Separación conceptual de Referentes:** Mantener diferenciada la entidad maestro `Referente` (`/referentes`) de la jerarquía/árbol `contacto_referente_id` (`/contactos/referentes`).
- **Consistencia en alta compuesta (`ContactoService::crear`):** Cuando se solicite `crear_cuenta_fondos` o `crear_usuario_app`, las entidades derivadas deben quedar vinculadas coherentemente al contacto y empresa.
- **Integridad de encuestas:** Las solicitudes de consulta generadas por `EncuestaService::generarSolicitudes` deben responderse con usuario válido y opciones consistentes.

### Cobertura de pruebas (`feature_tests`)

```bash
php artisan test \
  tests/Feature/Bloque1/ComisionesTiemposLinksTest.php \
  tests/Feature/Configuracion/ContactoFichaTest.php \
  tests/Feature/Fase3/ContactosPerfilesTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- **Maestro de uso diario escondido en `Configuración`:** `/contactos` está actualmente en `Configuración > Contactos`, obligando a vendedores y cajeros a entrar al menú de configuración del sistema para buscar o crear un cliente.
- **Formulario de contacto sobrecargado:** `ContactoRequest` agrupa en una sola ficha datos básicos junto con campos avanzados (`aplicar_comisiones`, `categoria_comisionista_id`, `cuentas_contables`, `crear_cuenta_fondos`, `crear_usuario_app`, `contrato_vencimiento`, `datos_laborales`), generando fricción en ventas rápidas.
- **Solape visible de "Referers" vs "Referentes":** El menú muestra `Referers` (`/contactos/referentes` bajo `Configuración > Contactos`) y `Referentes` (`/referentes` bajo `Configuración > Ventas`) sin explicar al usuario la diferencia entre el catálogo y el árbol de referidos.
- **Herramientas CRM/Marketing mezcladas con el maestro base:** `Encuestas` y `Links de Subscripciones` aparecen en `Configuración > Contactos` aunque solo aplican a PyMEs con procesos de captación/fidelización.

### Plan concreto de ubicación, divulgación progresiva y roles

| Ruta | Nivel UX | Rol objetivo | Ubicación propuesta | Recomendación UX |
| :--- | :--- | :--- | :--- | :--- |
| `/contactos` | `N1` | Vendedor / Compras / Admin | Menú principal `Contactos` (o `Comercial > Clientes y Proveedores`) | Sacar de `Configuración`. Dividir formulario en **Datos esenciales** (Nombre, RUC/CI, Teléfono, Tipo) y pestañas **Comercial / Finanzas / Contabilidad / Avanzado**. |
| `/grupos-contactos` | `N3` | Admin / Ventas | `Contactos > Configuración` | Mantener como sub-configuración accesible desde la pantalla de Contactos. |
| `/links-suscripciones` | `N2` | Marketing / Ventas | `Comercial > Captación / Suscripciones` | Agrupar junto a flujos de suscripción y ocultar si la PyME no usa captación online. |
| `/encuestas` | `N2` | Marketing / Admin | `CRM > Encuestas` | Ocultar bajo vertical CRM / Fidelización para no recargar PyMEs básicas. |
| `/contactos/referentes` | `N3` | Ventas / Admin | `Contactos > Configuración > Referidos` | Renombrar etiqueta visible a **Árbol de Referidos** y unificar navegación en pestañas junto a `/referentes`, conservando ambas URLs. |
| `/referentes` | `N3` | Ventas / Admin | `Contactos > Configuración > Referidos` | Renombrar etiqueta visible a **Catálogo de Referentes** (segunda pestaña junto a `/contactos/referentes`), eliminando el ítem disperso en `Configuración > Ventas`. |
