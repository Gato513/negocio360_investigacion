# CORE-MAESTROS — Maestros Base: Monedas, Impuestos, Geo y Costos

| Campo | Valor |
| :--- | :--- |
| **ID** | `CORE-MAESTROS` |
| **Tipo** | Núcleo Compartido |
| **Cluster / Owner** | `Núcleo (Protegido)` |
| **Rol principal** | Contador / Admin |
| **Nivel UX** | `N3` |
| **Rutas totales** | 11 (ruta principal: `/monedas`) |
| **Capacidades Tienda** | `activos_fijos`, `presupuesto_gastos` |
| **Estado** | 11/11 rutas verificadas en código local · 1 solape detectado (`/monedas` vs `/finanzas/monedas`) |

---

## 1. Propósito de Negocio y Valor para PyMEs

`CORE-MAESTROS` concentra los catálogos estructurales y motores de cálculo transversales sobre los que operan las transacciones comerciales, financieras y contables del ERP: monedas y cotizaciones, denominaciones de billetes, impuestos (IVA), geografía (países, distritos, ciudades, barrios), centros de costo, cuentas de gastos, presupuesto de gastos y activos fijos.

- **Qué resuelve:**
  - Garantiza consistencia fiscal y monetaria mediante tasas de IVA (10 %, 5 %, exento), cálculos exactos sin punto flotante (`App\Support\Dinero` con `bcmath`) y numeración concurrente de documentos.
  - Suministra el catálogo de monedas, cotizaciones y billetes necesario para operar POS, arqueos de caja, cuentas de fondos y transacciones multimoneda.
  - Estructura la clasificación analítica de egresos (`Cuentas de Gastos`, `Centros de Costos`, `Presupuesto de Gastos`) y el cuadro patrimonial (`Activos Fijos` y coeficientes de revalúo).
  - Estandariza los catálogos geográficos consumidos por clientes, proveedores, sucursales y envíos.
- **Para qué PyME aplica:**
  - **Todas las PyMEs:** Monedas, Impuestos, Billetes y Geografía (pre-sembrados en su mayoría, con ajuste puntual).
  - **PyMEs con control de egresos o estudio contable:** Cuentas de Gastos y Centros de Costos.
  - **PyMEs con madurez financiera/contable (por capacidad de Tienda):** Presupuesto de Gastos (`presupuesto_gastos`) y Activos Fijos (`activos_fijos`).
- **Cuándo mostrarlo / ocultarlo:**
  - Mantener en `N3` (Configuración / Contabilidad / Finanzas) para roles **Admin** y **Contador**.
  - Ocultar `Activos Fijos` y `Presupuesto de Gastos` cuando sus capacidades de Tienda no estén activas.
  - Agrupar los 4 catálogos geográficos (`/paises`, `/distritos`, `/ciudades`, `/barrios`) en una única subsección de **Catálogos Geográficos** y eliminar el ruido de verlos junto a firewalls/backups.

---

## 2. Flujo Operativo Principal

1. **Configuración fiscal y monetaria base:** El administrador o contador revisa `/impuestos` y `/monedas` (incluyendo cotizaciones), y define denominaciones de efectivo en `/billetes` para facilitar arqueos de caja.
2. **Catálogos geográficos:** Si la operación requiere zonas o direcciones nuevas, se mantienen `/paises`, `/distritos`, `/ciudades` y `/barrios` mediante el motor genérico `MaestroController`.
3. **Estructura de costos y gastos:** Se dan de alta `Centros de Costos` (`/centros-costos`) y `Cuentas de Gastos` (`/cuentas-gastos`), con soporte de importación desde planillas `.xlsx` vía `LectorPlanilla`.
4. **Control presupuestario y patrimonial (opcional por capacidad):** Con las capacidades habilitadas, se cargan metas de gasto en `/presupuesto-gastos` y bienes/grupos/revalúos en `/activos-fijos`.
5. **Consumo transversal en tiempo de ejecución:** Ventas, Compras, Finanzas y Contabilidad consumen estos catálogos junto con `CalculadoraIva`, `NumeradorDocumentoService` y `DenominacionesEfectivo`.

```mermaid
flowchart LR
    A["Admin / Contador"] --> B["Monedas, Cotizaciones y Billetes (/monedas, /billetes)"]
    A --> C["Impuestos IVA (/impuestos)"]
    A --> D["Catalogos Geograficos (/paises, /distritos, /ciudades, /barrios)"]
    A --> E["Costos y Gastos (/centros-costos, /cuentas-gastos)"]
    E --> F["Presupuesto de Gastos (/presupuesto-gastos)"]
    A --> G["Activos Fijos y Revaluo (/activos-fijos)"]
    B --> H["Servicios Transversales (DenominacionesEfectivo, Dinero)"]
    C --> I["CalculadoraIva y NumeradorDocumentoService"]
    D --> J["Contactos, Ventas, Compras, Finanzas y Contabilidad"]
    F --> J
    G --> J
    H --> J
    I --> J
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/cuentas-gastos` | Cuentas de Gastos | `Configuracion\CuentaGastoController@index` | `cuentas_gastos.ver` | — | `N3` | Reubicar en Config Compras/Contabilidad |
| `/activos-fijos` | Activos Fijos | `Contabilidad\ActivoFijoController@index` | `activos_fijos.gestionar` | `activos_fijos` | `N3` | Reubicar en Contabilidad |
| `/centros-costos` | Centros de Costos | `Configuracion\CentroCostoController@index` | `centros_costos.ver` | — | `N3` | Reubicar en Finanzas/Contabilidad |
| `/monedas` | Monedas | `Configuracion\MonedaController@index` | `monedas.ver` | — | `N3` | Fusionar duplicado con Finanzas |
| `/impuestos` | Impuestos | `Configuracion\MaestroController@index (impuestos)` | `impuestos.ver` | — | `N3` | Conservar en Config Fiscal |
| `/billetes` | Billetes | `Configuracion\MaestroController@index (billetes)` | `billetes.administrar` | — | `N3` | Reubicar en Config POS/Monedas |
| `/presupuesto-gastos` | Presupuesto de Gastos | `Configuracion\ConfiguracionAmpliadaController@presupuestoGastos` | `finanzas.presupuesto_gastos` | `presupuesto_gastos` | `N3` | Reubicar en Finanzas |
| `/paises` | Países | `Configuracion\MaestroController@index (paises)` | `geografia.configurar` | — | `N3` | Agrupar en Catálogos Geográficos |
| `/distritos` | Distritos | `Configuracion\MaestroController@index (distritos)` | `geografia.configurar` | — | `N3` | Agrupar en Catálogos Geográficos |
| `/ciudades` | Ciudades | `Configuracion\MaestroController@index (ciudades)` | `geografia.configurar` | — | `N3` | Agrupar en Catálogos Geográficos |
| `/barrios` | Barrios | `Configuracion\MaestroController@index (barrios)` | `geografia.configurar` | — | `N3` | Agrupar en Catálogos Geográficos |

> **Notas de verificación y solapes:** Todas las rutas están verificadas en `routes/web.php` (`273`, `385`, `386`, `1130`, `1267`) y en las definiciones declarativas `app/Maestros/Definiciones/{Impuesto,Billete,Pais,Distrito,Ciudad,Barrio}Maestro.php`. `/monedas` presenta solape de navegación con `/finanzas/monedas` (mantener URL o alias mientras se unifica el punto de entrada).

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales y definiciones de maestros
- `app/Http/Controllers/Configuracion/CentroCostoController.php` — **147 líneas** (`index`).
- `app/Http/Controllers/Configuracion/ConfiguracionAmpliadaController.php` — **503 líneas** (controlador compartido multi-submódulo; aquí se usa `presupuestoGastos`).
- `app/Http/Controllers/Configuracion/CuentaGastoController.php` — **278 líneas** (`index`).
- `app/Http/Controllers/Configuracion/MaestroController.php` — **176 líneas** (`index` para `barrios`, `billetes`, `ciudades`, `distritos`, `impuestos`, `paises`).
- `app/Http/Controllers/Configuracion/MonedaController.php` — **231 líneas** (`index`).
- `app/Http/Controllers/Contabilidad/ActivoFijoController.php` — **296 líneas** (`index`).
- **Definiciones de Maestros (`maestros_files`):**
  - `app/Maestros/Definiciones/BarrioMaestro.php`
  - `app/Maestros/Definiciones/BilleteMaestro.php`
  - `app/Maestros/Definiciones/CiudadMaestro.php`
  - `app/Maestros/Definiciones/DistritoMaestro.php`
  - `app/Maestros/Definiciones/ImpuestoMaestro.php`
  - `app/Maestros/Definiciones/PaisMaestro.php`

### Vistas Blade
- **Centros de costos:** `modulos.configuracion.centros_costos.form`, `modulos.configuracion.centros_costos.importar`, `modulos.configuracion.centros_costos.index`.
- **Cuentas de gastos:** `modulos.configuracion.cuentas_gastos.form`, `modulos.configuracion.cuentas_gastos.importar`, `modulos.configuracion.cuentas_gastos.index`, `modulos.configuracion.cuentas_gastos.show`.
- **Maestros genéricos:** `modulos.configuracion.maestros.form`, `modulos.configuracion.maestros.index`, `modulos.configuracion.maestros.show`.
- **Monedas:** `modulos.configuracion.monedas.cotizaciones`, `modulos.configuracion.monedas.edit`, `modulos.configuracion.monedas.index`.
- **Activos fijos:** `modulos.contabilidad.activos.activo`, `modulos.contabilidad.activos.activo_form`, `modulos.contabilidad.activos.cuadro`, `modulos.contabilidad.activos.grupo`, `modulos.contabilidad.activos.grupo_form`, `modulos.contabilidad.activos.index`.
- **Presupuesto de gastos (vía `ConfiguracionAmpliadaController`):** `modulos.configuracion.ampliados.presupuesto_gastos` *(el controlador compartido también renderiza `carta_qr`, `carta_qr_vista`, `categorias_proyectos`, `metas_categorias`, `perfiles_financiamiento`, `plantillas_ddjj`, `promociones`, `terminos_pago`, `unidades_medida` y `zonas_envio`, pertenecientes a otros submódulos)*.

### Servicios y métodos públicos clave
- `app/Services/Configuracion/LectorPlanilla.php` — **97 líneas** (lee la primera hoja de un `.xlsx` y devuelve filas asociativas por encabezado normalizado, descartando filas vacías):
  - `leer(UploadedFile $archivo, array $obligatorias)`
  - `leerCrudo(string $ruta)`
  - `normalizarEncabezado(string $texto)`
- `app/Services/Finanzas/DenominacionesEfectivo.php` — **51 líneas**:
  - `cargar(Moneda $moneda)`
- *Servicios núcleo referenciados en metadatos del submódulo:* `Services/Impuestos/CalculadoraIva` (9 callers), `Services/Numeracion/NumeradorDocumentoService` (27 callers) y `App\Support\Dinero`.

### FormRequests
- `app/Http/Requests/Configuracion/CentroCostoRequest.php`: valida `activo`, `nombre`, `notas`.
- `app/Http/Requests/Configuracion/CuentaGastoRequest.php`: valida `activo`, `base_imponible`, `centro_costo_id`, `codigo`, `cuenta_contable_extranjera`, `cuenta_contable_local`, `cuenta_padre_id`, `descripcion`, `empresa_id`, `es_servicio`, `impuesto_id`, `nombre`, `plazo_responsabilidad_inquilino`, `sucursal_id`, `tipo_propiedad`.
- `app/Http/Requests/SolicitudCatalogo.php`: catálogo base de reglas de validación (`adjunto.max`, `after_or_equal`, `alpha`, `array`, `between`, `boolean`, `date`, `date_format`, `email`, `exists`, `file`, `gt`, `gte`, `in`, `integer`, `lt`, `max`, `mimes`, `min`, `numeric`).

### Propiedad de datos (Modelos y Tablas)

| Escritura (C/U/D) | Lectura (R) |
| :--- | :--- |
| **Propios de `CORE-MAESTROS`:** `ActivoFijo` (`activos_fijos`), `CentroCosto` (`centros_costos`), `CoeficienteRevaluo` (`coeficientes_revaluo`), `CotizacionMoneda` (`cotizaciones_moneda`), `CuentaGasto` (`cuentas_gastos`), `GrupoActivoFijo` (`grupos_activos_fijos`), `Moneda` (`monedas`), `PresupuestoGasto` (`presupuestos_gastos`) | `Barrio` (`barrios`), `Billete` (`billetes`), `Bitacora` (`bitacora`), `CategoriaProducto` (`categorias_productos`), `Ciudad` (`ciudades`), `Compra` (`compras`), `CompraDetalle` (`compra_detalles`), `CuentaContable` (`cuentas_contables`), `CuentaFondos` (`cuentas_fondos`), `Empresa` (`empresas`), `Impuesto` (`impuestos`), `Producto` (`productos`), `Sucursal` (`sucursales`), `TenantLimite` (`tenant_limites`), `Venta` (`ventas`) |
| **Otros modelos escritos en el archivo compartido `ConfiguracionAmpliadaController` (no corresponden a `/presupuesto-gastos`):** `CartaQr` (`cartas_qr`), `CategoriaProyecto` (`categorias_proyectos`), `MetaVentaCategoria` (`metas_ventas_categorias`), `PerfilFinanciamiento` (`perfiles_financiamiento`), `PlantillaDdjj` (`plantillas_ddjj`), `Promocion` (`promociones`), `TerminoPago` (`terminos_pago`), `UnidadMedidaAlternativa` (`unidades_medida_alternativas`), `ZonaEnvio` (`zonas_envio`) | *(Nota: `MaestroController` también persiste dinámicamente las entidades declaradas en `BarrioMaestro`, `BilleteMaestro`, `CiudadMaestro`, `DistritoMaestro`, `ImpuestoMaestro` y `PaisMaestro`)* |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** Depende directamente de `CORE-MULTI` (`Empresa`, `Sucursal`, `TenantLimite`), `CuentaContable` (para activos fijos y cuentas de gasto) y lee `Venta`, `Compra`, `CompraDetalle` y `CuentaFondos` para validar integridad referencial antes de modificar/eliminar monedas, gastos o centros de costo.
- **Quién lo consume:** Todo el ERP (`VEN-*`, `COM-*`, `FIN-*`, `CONT-*`, `CAT-*`). En particular, `NumeradorDocumentoService` tiene **27 callers** y `CalculadoraIva` tiene **9 callers**.
- **Alertas de acoplamiento y hotspots:**
  - **Shared Kernel + Multi-escritor en `Moneda`:** `Moneda` es escrita desde `Configuracion\MonedaController`, pero también es escrita desde módulos comerciales (`ContactoService` en `CAT-CONT` y `ModeloProductoController` en `CAT-PROD`).
  - **Controlador monolítico compartido (`ConfiguracionAmpliadaController`, 503 líneas):** Concentra 10 modelos de distintos submódulos (`PresupuestoGasto`, `Promocion`, `UnidadMedidaAlternativa`, `CartaQr`, `ZonaEnvio`, etc.). Es un **hotspot de conflictos de merge** entre los 3 desarrolladores.
  - **Motor genérico `MaestroController` + `SolicitudCatalogo`:** Compartido por `CORE-MAESTROS` y otros submódulos como `CAT-CONT`; alterar su comportamiento genérico impacta múltiples catálogos simultáneamente.

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede una IA:** Editar vistas específicas de `monedas`, `centros_costos`, `cuentas_gastos`, `activos` o definiciones puntuales en `app/Maestros/Definiciones/*Maestro.php` respetando las claves y permisos existentes.
2. **SÍ puede una IA:** Aislar cambios de `/presupuesto-gastos` estrictamente al método `presupuestoGastos` y su vista `modulos.configuracion.ampliados.presupuesto_gastos` cuando toque `ConfiguracionAmpliadaController`, o extraerlo solo bajo un plan coordinado entre devs.
3. **NO puede una IA:** Reemplazar `bcmath` / `App\Support\Dinero` por aritmética `float` ni alterar las fórmulas de IVA (10 %, 5 %, exento) en `CalculadoraIva`.
4. **NO puede una IA:** Modificar `NumeradorDocumentoService` o `MaestroController` sin correr las suites transversales completas de concurrencia y catálogos maestros.
5. **NO puede una IA:** Cambiar campos o validaciones compartidas en `SolicitudCatalogo.php` o en el esquema de `Moneda` sin coordinar con `CAT-CONT`, `CAT-PROD` y Finanzas.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Precisión monetaria estricta:** Todo cálculo de importes e IVA debe usar `App\Support\Dinero` (`bcmath`, sin `float`).
- **Reglas fiscales de IVA:** Tasas de IVA 10 %, 5 % y exento consistentes en todo el sistema (`CalculadoraIva`).
- **Numeración concurrente segura:** `NumeradorDocumentoService` debe garantizar correlativos sin duplicados ni colisiones bajo concurrencia.
- **Límites de monedas por tenant:** `MonedaController` respeta `TenantLimite` e impide corromper monedas en uso por compras, ventas o cuentas de fondos.
- **Control de capacidades:** `/activos-fijos` exige capacidad `activos_fijos` y `/presupuesto-gastos` exige `presupuesto_gastos`.

### Cobertura de pruebas (`feature_tests`)

```bash
php artisan test \
  tests/Feature/Bloque1/CatalogosMaestrosTest.php \
  tests/Feature/Contabilidad/ActivosFijosIvaTest.php \
  tests/Feature/Fase2/HerenciaParametrosTest.php \
  tests/Feature/Fase2/NumeracionConcurrenteTest.php \
  tests/Feature/Transversal/DineroYCalculadoraIvaTest.php \
  tests/Feature/Transversal/NumeracionConcurrenteEstrictaTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- **Dispersión y mala ubicación en el menú:** Las 11 rutas viven todas en `Configuración`, pero repartidas en 3 subgrupos incoherentes: `Productos y gastos` (`/cuentas-gastos`, `/activos-fijos`, `/centros-costos`), `Usuarios y Empresas` (`/monedas`, `/impuestos`, `/billetes`, `/presupuesto-gastos`) y `Firewall backups y más` (`/paises`, `/distritos`, `/ciudades`, `/barrios`).
- **Duplicado de navegación en Monedas:** El usuario encuentra `Monedas` tanto en `/monedas` (`Configuración`) como en `/finanzas/monedas` (`Finanzas`), generando confusión sobre dónde cargar cotizaciones del día.
- **Pantallas contables visibles para perfiles no contables:** `Activos Fijos`, `Centros de Costos` y `Presupuesto de Gastos` aparecen en el bloque de configuración general aunque son tareas puramente financieras/contables.

### Plan concreto de ubicación, divulgación progresiva y roles

| Grupo / Rutas | Nivel UX | Rol objetivo | Ubicación propuesta | Recomendación UX |
| :--- | :--- | :--- | :--- | :--- |
| `/monedas` (fusionar entrada con `/finanzas/monedas`) | `N3` | Admin / Finanzas | `Finanzas > Configuración Monetaria` (alias en Admin) | Unificar en una sola entrada de menú y mostrar cotización del día en primer plano; mantener URLs/alias por compatibilidad. |
| `/billetes` | `N3` | Admin / Caja | `POS y Caja > Configuración` (o subpestaña de Monedas) | Sacar de `Usuarios y Empresas` y vincular directamente a la moneda configurada. |
| `/impuestos` | `N3` | Contador / Admin | `Configuración > Fiscal` | Conservar en Configuración Fiscal, con valores por defecto de Paraguay precargados y bloqueados contra borrado accidental. |
| `/cuentas-gastos` | `N3` | Contador / Compras | `Compras / Contabilidad > Configuración` | Reubicar fuera de `Productos y gastos` (donde confunde a quien carga artículos) y mostrar campos de alquiler/propiedad solo si aplica. |
| `/centros-costos` y `/presupuesto-gastos` | `N3` | Finanzas / Contador | `Finanzas > Control de Gastos` | Reunir en Finanzas; ocultar `/presupuesto-gastos` si falta capacidad `presupuesto_gastos`. |
| `/activos-fijos` | `N3` | Contador | `Contabilidad > Activos Fijos` | Reubicar bajo Contabilidad; visible solo con capacidad `activos_fijos`. |
| `/paises`, `/distritos`, `/ciudades`, `/barrios` | `N3` | Admin | `Configuración > Catálogos Geográficos` | Sacar de `Firewall backups y más` y presentar como 1 pantalla con 4 pestañas o subgrupo dedicado. |
