# CORE-MULTI — Empresas, Sucursales, Usuarios y Permisos

| Campo | Valor |
| :--- | :--- |
| **ID** | `CORE-MULTI` |
| **Tipo** | Núcleo Compartido |
| **Cluster / Owner** | `Núcleo (Protegido)` |
| **Rol principal** | Admin |
| **Nivel UX** | `N3` |
| **Rutas totales** | 7 (ruta principal: `/empresas`) |
| **Capacidades Tienda** | — (siempre activo en el núcleo) |
| **Estado** | 6 rutas verificadas en código local · 1 ruta (`/seguridad/dos-pasos`) solo en producción (ausente en clone local) |

---

## 1. Propósito de Negocio y Valor para PyMEs

`CORE-MULTI` es la base de identidad, estructura organizacional y seguridad de Negocio360. Permite que una organización opere desde una sola empresa y sucursal hasta grupos multiempresa y multisucursal con control de acceso basado en roles (RBAC), límites de plan por tenant y restricción de acceso por redes IP autorizadas.

- **Qué resuelve:**
  - Define la jerarquía operativa (`Empresa` → `Sucursal` → `GrupoSucursal`) que segmenta ventas, compras, stock, cajas y contabilidad.
  - Administra cuentas de acceso (`Usuario`), asignación de empresas/almacenes, topes de aprobación de crédito, PIN y preferencias de notificación.
  - Centraliza los perfiles de permisos (`TipoUsuario` y `Permiso`) que gobiernan cada ruta mediante directivas `can:`.
  - Restringe el acceso de usuarios a IPs o rangos de red corporativos (`RedAcceso` + `VerificadorRedIpService`) y contempla la verificación en dos pasos en producción.
- **Para qué PyME aplica:** Aplica al 100 % de las PyMEs en lo básico (su empresa, su sucursal inicial, usuarios y roles). Las piezas avanzadas (`Grupos de Sucursales` y `Redes de Acceso`) aplican principalmente a PyMEs medianas, cadenas multisucursal o empresas con requerimientos formales de seguridad IT.
- **Cuándo mostrarlo / ocultarlo:**
  - **Mostrar en Administración (`N3`):** `Empresas`, `Sucursales`, `Usuarios` y `Tipos de Usuarios y Permisos` deben estar visibles solo para perfiles administradores.
  - **Ocultar o aislar en subsecciones avanzadas/IT:** `Grupos de Sucursales` solo debe mostrarse en modo avanzado de administración o cuando existan múltiples sucursales; `Redes de Acceso` debe aislarse bajo **Seguridad IT**; `Verificación en dos pasos` corresponde al perfil personal del usuario (`Cuenta > Seguridad`).

---

## 2. Flujo Operativo Principal

1. **Alta de estructura base:** El administrador crea o actualiza la `Empresa` (`/empresas`) respetando los topes de `TenantLimite`, y define sus `Sucursales` (`/sucursales`) asociadas a centros de costo.
2. **Agrupación opcional:** Si la PyME opera múltiples locales con gestión consolidada, agrupa locales en `Grupos de Sucursales` (`/grupos-sucursales`).
3. **Definición de roles (RBAC):** Se configuran `Tipos de Usuarios y Permisos` (`/tipos-usuario`), asignando acceso completo o el subconjunto granular de permisos (`Permiso`) e incluso jerarquía (`padre_id`).
4. **Creación y alcance de usuarios:** En `/usuarios` se registran los usuarios, sus credenciales (`login`, `password`, `pin`, `api_key_plano`), las empresas y almacenes habilitados, el acceso a clientes y los límites de aprobación de crédito.
5. **Control perimetral y sesión:** Opcionalmente se declaran redes permitidas en `/redes-acceso`, evaluadas en tiempo de ejecución por `VerificadorRedIpService`, mientras que los controles de alcance por empresa (`AlcanceEmpresa`) y permisos `can:` filtran cada pantalla del ERP.

```mermaid
flowchart LR
    A["Administrador"] --> B["Configurar Empresa (/empresas)"]
    B --> C["Configurar Sucursales (/sucursales)"]
    C --> D["Agrupar Sucursales (/grupos-sucursales)"]
    A --> E["Definir Roles RBAC (/tipos-usuario)"]
    C --> F["Crear Usuarios y Alcance (/usuarios)"]
    E --> F
    A --> G["Definir Redes IP (/redes-acceso)"]
    F --> H["Validacion de Acceso (can:, AlcanceEmpresa, VerificadorRedIpService)"]
    G --> H
    H --> I["Operacion Aislada por Tenant y Empresa"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/seguridad/dos-pasos` | Verificación en dos pasos | *(Solo en producción; ausente en clone local)* | — | — | `N3` | Conservar en perfil |
| `/usuarios` | Usuarios | `Plataforma\UsuarioController@index` | `usuarios.administrar` | — | `N3` | Conservar en Admin |
| `/tipos-usuario` | Tipos de Usuarios y Permisos | `Plataforma\TipoUsuarioController@index` | `tipos_usuario.administrar` | — | `N3` | Conservar en Admin (eje RBAC UX) |
| `/empresas` | Empresas | `Configuracion\EmpresaController@index` | `empresas.ver` | — | `N3` | Conservar en Admin |
| `/sucursales` | Sucursales | `Configuracion\SucursalController@index` | `sucursales.ver` | — | `N3` | Conservar en Admin |
| `/grupos-sucursales` | Grupos de Sucursales | `Configuracion\GrupoSucursalController@index` | `sucursales.administrar` | — | `N3` | Ocultar en avanzado Admin |
| `/redes-acceso` | Redes de Acceso | `Configuracion\RedAccesoController@index` | `usuarios.administrar` | — | `N3` | Aislar en Seguridad IT |

> **Referencias de enrutamiento verificadas:** `/usuarios` (`routes/web.php:194`), `/tipos-usuario` (`routes/web.php:205`), `/empresas` (`routes/web.php:220`), `/sucursales` (`routes/web.php:233`), `/grupos-sucursales` (`routes/web.php:1171`) y `/redes-acceso` (`routes/web.php:1207`). Todas las rutas mantienen su URL exacta; `/seguridad/dos-pasos` figura únicamente en el inventario de producción y no existe en el clone local.

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Configuracion/EmpresaController.php` — **168 líneas** (método listado: `index`).
- `app/Http/Controllers/Configuracion/GrupoSucursalController.php` — **103 líneas** (método listado: `index`).
- `app/Http/Controllers/Configuracion/RedAccesoController.php` — **128 líneas** (método listado: `index`).
- `app/Http/Controllers/Configuracion/SucursalController.php` — **152 líneas** (método listado: `index`).
- `app/Http/Controllers/Plataforma/TipoUsuarioController.php` — **103 líneas** (método listado: `index`).
- `app/Http/Controllers/Plataforma/UsuarioController.php` — **233 líneas** (método listado: `index`).
- *Referencia de arquitectura del submódulo (`meta`):* también agrupa controladores de autenticación `Controllers/Plataforma/Auth*` y el servicio `Services/Configuracion/AlcanceEmpresa`.

### Vistas Blade
- **Empresas:** `modulos.configuracion.empresas.create`, `modulos.configuracion.empresas.edit`, `modulos.configuracion.empresas.index`, `modulos.configuracion.empresas.show`.
- **Grupos de sucursales:** `modulos.configuracion.grupos_sucursales.form`, `modulos.configuracion.grupos_sucursales.index`.
- **Redes de acceso:** `modulos.configuracion.redes_acceso.form`, `modulos.configuracion.redes_acceso.index`.
- **Sucursales:** `modulos.configuracion.sucursales.create`, `modulos.configuracion.sucursales.edit`, `modulos.configuracion.sucursales.index`, `modulos.configuracion.sucursales.show`.
- **Tipos de usuario:** `modulos.plataforma.tipos_usuario.create`, `modulos.plataforma.tipos_usuario.edit`, `modulos.plataforma.tipos_usuario.index`.
- **Usuarios:** `modulos.plataforma.usuarios.actividad`, `modulos.plataforma.usuarios.create`, `modulos.plataforma.usuarios.edit`, `modulos.plataforma.usuarios.index`.

### Servicios y métodos públicos clave
- `app/Services/Plataforma/VerificadorRedIpService.php` — **92 líneas** (solo lectura, sin escrituras en BD):
  - `ipPermitida(Usuario $usuario, ?string $ip)`
  - `coincideAlguno(string $ip, array $redes)`
  - `esIpValida(string $direccion)`
- `Services/Configuracion/AlcanceEmpresa` *(referenciado en metadatos del submódulo con 9 callers transversales)*.

### FormRequests
- `app/Http/Requests/Plataforma/StoreTipoUsuarioRequest.php`: valida `acceso_completo`, `nombre` (`required`, `unique`), `padre_id`, `permisos`, `permisos.*`.
- `app/Http/Requests/Plataforma/StoreUsuarioRequest.php`: valida `acceso_todos_clientes`, `almacenes`, `almacenes.*`, `api_key_plano`, `cargo`, `email`, `empresas`, `empresas.*`, `habilitado`, `login` (`required`, `unique`), `monto_max_aprobacion_credito`, `nombre` (`required`), `password` (`required`, `min`), `permitir_ambito_interno`, `pin`.
- `app/Http/Requests/Plataforma/UpdateUsuarioRequest.php`: mismos campos principales (con `password` opcional) más `preferencias_notificacion`, `preferencias_notificacion.*`.

### Propiedad de datos (Modelos y Tablas)

| Escritura (C/U/D) | Lectura (R) |
| :--- | :--- |
| `Empresa` (`empresas`) | `Almacen` (`almacenes`) |
| `GrupoSucursal` (`grupos_sucursales`) | `Bitacora` (`bitacora`) |
| `RedAcceso` (`redes_acceso`) | `CentroCosto` (`centros_costos`) |
| `Sucursal` (`sucursales`) | `Contacto` (`contactos`) |
| `TipoUsuario` (`tipos_usuario`) | `Permiso` (`permisos`) |
| `Usuario` (`usuarios`) | `PuntoVenta` (`puntos_venta`) |
| | `TenantLimite` (`tenant_limites`) |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** Lee catálogos de soporte para vincular alcance y límites: `TenantLimite` (control de cupos de empresas/sucursales), `Permiso` (matriz RBAC), `CentroCosto` (sucursales), `Almacen`, `PuntoVenta`, `Contacto` y `Bitacora` (ficha y actividad de usuarios).
- **Quién lo consume:** **Todo el ERP.** Cada submódulo de ventas, compras, stock, finanzas, contabilidad, RRHH y plataforma depende de `Empresa`, `Sucursal`, `Usuario`, `TipoUsuario`, las directivas `can:` y el servicio `AlcanceEmpresa` (9 callers verificados).
- **Alertas de acoplamiento y hotspots:**
  - **Shared Kernel (`Núcleo Protegido`):** Cualquier cambio de esquema o firma en `Usuario`, `Empresa`, `Sucursal` o `AlcanceEmpresa` tiene radio de impacto total en la aplicación.
  - **Escritura compartida de `Usuario`:** Otros submódulos (como `CAT-CONT` vía `ContactoService` al crear usuario de app) también escriben sobre `Usuario`, por lo que los cambios en reglas de negocio o campos obligatorios de `Usuario` deben coordinarse con el equipo.
  - **Divergencia producción vs local:** `/seguridad/dos-pasos` está presente en producción pero ausente en el clone local; evitar asumir su controlador local sin sincronizar el código correspondiente.

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede una IA:** Ajustar vistas Blade, filtros de listados, mensajes de validación en `StoreTipoUsuarioRequest` / `StoreUsuarioRequest` / `UpdateUsuarioRequest` o reorganizar la navegación en el menú manteniendo las URLs exactas.
2. **SÍ puede una IA:** Agregar pruebas de regresión RBAC o de aislamiento multiempresa/tenant dentro de `tests/Feature/Configuracion/` o `tests/Feature/Transversal/`.
3. **NO puede una IA sin aprobación de arquitectura:** Modificar el contrato de `AlcanceEmpresa`, la resolución de `tenant`/empresa activa ni las políticas `can:` existentes (`empresas.ver`, `sucursales.ver`, `sucursales.administrar`, `tipos_usuario.administrar`, `usuarios.administrar`).
4. **NO puede una IA:** Eliminar o renombrar columnas críticas de `empresas`, `sucursales`, `usuarios` o `tipos_usuario`, ni relajar la validación de `VerificadorRedIpService` o los límites verificados contra `TenantLimite`.
5. **NO puede una IA:** Crear una implementación paralela o inventada para `/seguridad/dos-pasos` sin validar primero el código real desplegado en producción.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Aislamiento estricto por tenant y empresa:** Ningún usuario puede consultar, listar ni mutar registros de empresas o tenants fuera de su alcance autorizado (`AlcanceEmpresa`).
- **Cumplimiento estricto de RBAC (`can:`):** Todas las rutas administrativas exigen su permiso específico; un usuario sin permiso o con rol limitado no puede escalar privilegios ni operar pantallas restringidas.
- **Unicidad de identidad y roles:** `login` único en `usuarios` y `nombre` único en `tipos_usuario`.
- **Respeto de límites de suscripción:** El alta de `Empresa` y `Sucursal` debe validar los cupos definidos en `TenantLimite`.
- **Validación de red IP segura:** `VerificadorRedIpService` debe evaluar direcciones válidas sin falsos positivos cuando existan redes de acceso configuradas.

### Cobertura de pruebas (`feature_tests`)

Ejecución de la suite completa del submódulo:

```bash
php artisan test \
  tests/Feature/Configuracion/EmpresaParametrosFichaTest.php \
  tests/Feature/Configuracion/UsuarioYPermisosFichaTest.php \
  tests/Feature/Fase1/AislamientoTenantTest.php \
  tests/Feature/Fase1/PlataformaAuthTest.php \
  tests/Feature/Fase1/RbacPermisosTest.php \
  tests/Feature/Hallazgos/F01AlcanceEmpresasTest.php \
  tests/Feature/Hallazgos/PermisosCoberturaYRestringidasTest.php \
  tests/Feature/Rrhh/PermisosEmpleadosEfectoTest.php \
  tests/Feature/Transversal/AislamientoTenantTest.php \
  tests/Feature/Transversal/CambiarEmpresaTest.php
```

Comandos focalizados por área:

```bash
php artisan test tests/Feature/Configuracion/EmpresaParametrosFichaTest.php tests/Feature/Configuracion/UsuarioYPermisosFichaTest.php
php artisan test tests/Feature/Fase1/AislamientoTenantTest.php tests/Feature/Transversal/AislamientoTenantTest.php tests/Feature/Transversal/CambiarEmpresaTest.php
php artisan test tests/Feature/Fase1/PlataformaAuthTest.php tests/Feature/Fase1/RbacPermisosTest.php tests/Feature/Hallazgos/F01AlcanceEmpresasTest.php tests/Feature/Hallazgos/PermisosCoberturaYRestringidasTest.php tests/Feature/Rrhh/PermisosEmpleadosEfectoTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- **Mezcla de administración diaria con configuración técnica/IT:** En el menú actual, `/grupos-sucursales` convive al mismo nivel que `Empresas` y `Sucursales` dentro de `Configuración > Usuarios y Empresas`, mientras `/redes-acceso` comparte subgrupo heterogéneo (`Firewall backups y más`) junto a catálogos geográficos y backups.
- **Sobrecarga del formulario de usuario:** `StoreUsuarioRequest` y `UpdateUsuarioRequest` exponen desde credenciales básicas hasta `api_key_plano`, `monto_max_aprobacion_credito`, `permitir_ambito_interno` y asignaciones múltiples de almacenes/empresas, lo que abruma a una PyME pequeña al dar de alta a un cajero o vendedor.
- **Brecha de seguridad personal vs corporativa:** `/seguridad/dos-pasos` no está alineado en el clone local aunque figura bajo `Cuenta > Seguridad` en producción.

### Plan concreto de ubicación, divulgación progresiva y roles

| Ruta | Nivel UX | Rol objetivo | Ubicación propuesta | Recomendación de divulgación progresiva |
| :--- | :--- | :--- | :--- | :--- |
| `/empresas` | `N3` | Admin / Dueño | `Administración > Organización` | Vista simple para 1 empresa; sección avanzada solo si el tenant tiene cupo multiempresa. |
| `/sucursales` | `N3` | Admin / Dueño | `Administración > Organización` | Mostrar ficha esencial primero; centro de costo como campo colapsable. |
| `/usuarios` | `N3` | Admin | `Administración > Equipo y Accesos` | Dividir alta en paso básico (nombre, login, rol, sucursal) y pestaña **Avanzado** (API key, PIN, topes de crédito, ámbito interno). |
| `/tipos-usuario` | `N3` | Admin | `Administración > Equipo y Accesos` | Convertir en eje RBAC UX con plantillas de rol PyME (Dueño, Cajero, Vendedor, Contador) y permisos granulares expandibles. |
| `/grupos-sucursales` | `N3` | Admin multisucursal | `Administración > Organización > Avanzado` | Ocultar mientras la empresa tenga una sola sucursal o solo mostrar bajo desplegable avanzado. |
| `/redes-acceso` | `N3` | Admin / IT | `Administración > Seguridad IT` | Aislar completamente del menú operativo comercial. |
| `/seguridad/dos-pasos` | `N3` | Todos (perfil propio) | `Perfil de Cuenta > Seguridad` | Conservar en el menú personal del usuario (una vez sincronizado con producción). |
