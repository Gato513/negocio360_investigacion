# PLAT-INICIO — Inicio, Buscador `⌘ K`, Tienda+ e IA

| Campo | Valor |
| :--- | :--- |
| **ID** | `PLAT-INICIO` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Núcleo (Protegido)` |
| **Rol principal** | Todos / Dueño |
| **Nivel UX** | `N1` (`N2` en Tienda+ y Asistentes) |
| **Rutas totales** | 5 (ruta principal: `/`) |
| **Capacidades Tienda** | `asistente_inteligente` |
| **Estado** | 5/5 rutas verificadas en código local · `/asistente-voz` y `/asistente/ventas` comparten `AsistenteController@index` |

---

## 1. Propósito de Negocio y Valor para PyMEs

`PLAT-INICIO` es la puerta de entrada diaria de Negocio360. Combina el tablero operativo de pendientes y KPIs (`/`), el análisis inteligente de ventas/cobros/stock (`/analisis-inteligente`), la activación modular de capacidades y límites en `Tienda Negocio360+` (`/tienda`), y las interfaces conversacionales/de voz de IA (`/asistente-voz` y `/asistente/ventas`).

- **Qué resuelve:**
  - Resume en segundos el estado del negocio al entrar (saldos, existencias, ventas y bandeja de tareas pendientes filtrada por rol y alcance vía `BandejaTareas`).
  - Permite al dueño hacer preguntas en lenguaje natural sobre ventas, cobros y productos con gráficos generados automáticamente (`AnalisisInteligente`, `ChatAnalisis`, `GraficosAnalisis`).
  - Centraliza el modelo de crecimiento progresivo del ERP mediante `Tienda Negocio360+`: la PyME enciende verticales o capacidades (`TenantCapacidad`) y controla cupos (`TenantLimite`) sin saturar el menú desde el día 1.
  - Ofrece un asistente con herramientas controladas por permisos (`CatalogoHerramientas`) para consultas rápidas e interacción por voz o reportes infinitos.
- **Para qué PyME aplica:**
  - **100 % de las PyMEs:** `Inicio` (`/`) y `Tienda Negocio360+` (`/tienda`, para el dueño/admin).
  - **PyMEs con necesidad de visibilidad gerencial rápida:** `Análisis Inteligente` (`/analisis-inteligente`).
  - **PyMEs con add-on de IA activo:** `Asistente de voz` y `Asistente: Reportes Infinitos` (requieren capacidad `asistente_inteligente` y permiso `bia.acceso`).
- **Cuándo mostrarlo / ocultarlo:**
  - **Siempre visible (`N1`):** `/` como pantalla de aterrizaje para todos los usuarios autenticados (adaptando tarjetas según permisos), y `/analisis-inteligente` para usuarios con `ventas.ver`.
  - **Divulgación `N2` por rol/capacidad:** `/tienda` solo visible para administradores/dueños con `tienda.gestionar`; `/asistente-voz` y `/asistente/ventas` visibles únicamente si `asistente_inteligente` está habilitada y el usuario posee `bia.acceso`.

---

## 2. Flujo Operativo Principal

1. **Aterrizaje diario (`/`):** `InicioController@index` consulta indicadores esenciales (`Venta`, `Existencia`, `CuentaFondos`) y `BandejaTareas::para($usuario)` construye avisos accionables estrictamente acotados a permisos, sucursales y almacenes autorizados.
2. **Consulta analítica (`/analisis-inteligente`):** El dueño o encargado ingresa preguntas en lenguaje natural; `AnalisisInteligente` reconoce intención/período, `DatosAnalisis` obtiene series reales (o demo) respetando el alcance del usuario, `GraficosAnalisis` prepara las visualizaciones y `ChatAnalisis` orquesta la respuesta conversacional.
3. **Asistente IA / Voz (`/asistente-voz`, `/asistente/ventas`):** `AsistenteController@index` verifica la capacidad `asistente_inteligente`, expone solo las herramientas permitidas para el usuario desde `CatalogoHerramientas` (con el prompt de `PromptAsistente`), registra auditoría en `Bitacora` y administra credenciales en `CredencialIntegracion`.
4. **Activación modular (`/tienda`):** El administrador revisa el consumo actual contra límites (`Empresa`, `Sucursal`, `Almacen`, `PuntoVenta`, `CuentaFondos`, `Moneda`, `Usuario`, `CentroProduccion`) y activa/desactiva módulos en `TenantCapacidad` o ajusta `TenantLimite`, dejando rastro en `Bitacora`.

```mermaid
flowchart LR
    A["Usuario Autenticado"] --> B["Inicio (/) + BandejaTareas"]
    B --> C["KPIs y Pendientes Filtrados por RBAC"]
    A --> D["Analisis Inteligente (/analisis-inteligente)"]
    D --> E["DatosAnalisis + GraficosAnalisis + ChatAnalisis"]
    A --> F["Asistente IA / Voz (/asistente-voz, /asistente/ventas)"]
    F --> G["CatalogoHerramientas + PromptAsistente (Permiso bia.acceso)"]
    A --> H["Tienda Negocio360+ (/tienda)"]
    H --> I["Activar TenantCapacidad y Controlar TenantLimite"]
    I --> J["Habilita Submodulos y Verticales en el ERP"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | Inicio | `Plataforma\InicioController@index` | — *(autenticado)* | — | `N1` | Conservar |
| `/analisis-inteligente` | Análisis Inteligente | `Analisis\AnalisisController@index` | `ventas.ver` | — | `N1` | Conservar |
| `/tienda` | Tienda Negocio360+ | `Plataforma\TiendaController@index` | `tienda.gestionar` | — | `N2` | Conservar (eje activación verticales) |
| `/asistente-voz` | Asistente de voz | `Plataforma\AsistenteController@index` | `bia.acceso` | `asistente_inteligente` | `N2` | Conservar |
| `/asistente/ventas` | Asistente: Reportes Infinitos | `Plataforma\AsistenteController@index` | `bia.acceso` | `asistente_inteligente` | `N2` | Conectar con Análisis Inteligente |

> **Referencias de enrutamiento verificadas:** `/` (`routes/web.php:176`), `/tienda` (`routes/web.php:181`), `/analisis-inteligente` (`routes/asistente.php:8`), `/asistente/ventas` (`routes/asistente.php:16`) y `/asistente-voz` (`routes/asistente.php:19`). Nótese que `/asistente/ventas` y `/asistente-voz` apuntan al mismo método `Plataforma\AsistenteController@index`.

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Analisis/AnalisisController.php` — **149 líneas** (`index`).
- `app/Http/Controllers/Plataforma/AsistenteController.php` — **707 líneas** (`index`) — *controlador más extenso del submódulo*.
- `app/Http/Controllers/Plataforma/InicioController.php` — **48 líneas** (`index`).
- `app/Http/Controllers/Plataforma/TiendaController.php` — **344 líneas** (`index`).
- *Referencia de metadatos (`meta.codigo_real`):* contempla también el buscador global `Controllers/Plataforma/Buscar*`.

### Vistas Blade
- `modulos.analisis.index`
- `modulos.plataforma.asistente_voz`
- `modulos.plataforma.inicio`
- `modulos.plataforma.tienda`

### Servicios y métodos públicos clave
- `app/Services/Analisis/AnalisisInteligente.php` — **203 líneas**:
  - `reconocer(string $pregunta)`
  - `periodo(string $pregunta, CarbonImmutable $hoy)`
  - `resumen(array $datos, CarbonImmutable $desde, CarbonImmutable $hasta)`
  - `cantidad(int|float|string $n)`
  - `respuesta(array $informe, string $tema)`
- `app/Services/Analisis/ChatAnalisis.php` — **403 líneas**:
  - `clave(Usuario $usuario)`
  - `responder(Usuario $usuario, string $pregunta, array $c)`
- `app/Services/Analisis/DatosAnalisis.php` — **228 líneas**:
  - `real(Usuario $usuario, CarbonImmutable $desde, CarbonImmutable $h)`
  - `serieVentas(Usuario $usuario, CarbonImmutable $desde, CarbonImmutable $h)`
  - `cobrosPorMoneda(Usuario $usuario, CarbonImmutable $desde, CarbonImmutable $h)`
  - `demo(CarbonImmutable $desde, CarbonImmutable $hasta)`
- `app/Services/Analisis/GraficosAnalisis.php` — **111 líneas**:
  - `tendencia(array $diario, CarbonImmutable $desde, CarbonImmutable $hast)`
  - `comparacion(array $actual, array $anterior)`
  - `productos(Collection $productos, string $tema, array $datos, bool $sto)`
  - `cobros(array $porMoneda)`
  - `stockProducto(array $producto, array $datos)`
- `app/Services/Asistente/CatalogoHerramientas.php` — **115 líneas**: declara el esquema, permiso exigido, tipo de riesgo y política de envío de datos al proveedor de lenguaje para cada herramienta del asistente.
- `app/Services/Asistente/PromptAsistente.php` — **68 líneas**: construcción de instrucciones del asistente.
- `app/Services/Plataforma/BandejaTareas.php` — **71 líneas**:
  - `para(Usuario $u)` *(construye avisos de Inicio exigiendo el permiso de la pantalla destino y filtrando por sucursales y almacenes autorizados)*.

### FormRequests
- No existen FormRequests dedicados en el perfil (`requests: {}`).

### Propiedad de datos (Modelos y Tablas)

| Escritura (C/U/D) | Lectura (R) |
| :--- | :--- |
| `Bitacora` (`bitacora`) | `Almacen` (`almacenes`), `Capacidad` (`capacidades`), `CentroProduccion` (`centros_produccion`), `Compra` (`compras`) |
| `CredencialIntegracion` (`credenciales_integracion`) | `CuentaFondos` (`cuentas_fondos`), `Empresa` (`empresas`), `Existencia` (`existencias`), `Moneda` (`monedas`) |
| `TenantCapacidad` (`tenant_capacidades`) | `OrdenServicio` (`ordenes_servicio`), `PedidoPreventa` (`pedidos_preventa`), `PosSesion` (`pos_sesiones`), `Producto` (`productos`) |
| `TenantLimite` (`tenant_limites`) | `PuntoVenta` (`puntos_venta`), `Sucursal` (`sucursales`), `Tenant` (`tenants`), `TransferenciaStock` (`transferencias_stock`), `Usuario` (`usuarios`), `Venta` (`ventas`) |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** Es un **agregador de solo lectura operativa** sobre el resto del ERP: lee datos de `VEN-*` (`Venta`, `PosSesion`, `PedidoPreventa`), `STK-*` (`Existencia`, `Almacen`, `TransferenciaStock`), `FIN-*` (`CuentaFondos`, `Moneda`), `COM-*` (`Compra`), `PRD-*` (`CentroProduccion`, `OrdenServicio`) y `CORE-MULTI` (`Tenant`, `Empresa`, `Sucursal`, `PuntoVenta`, `Usuario`).
- **Quién lo consume:** `TiendaController` gobierna `TenantCapacidad` y `TenantLimite`, de los cuales dependen todos los submódulos con capacidades de tienda y límites de recursos en el ERP.
- **Alertas de acoplamiento y hotspots:**
  - **`AsistenteController` de 707 líneas:** Controlador muy voluminoso que atiende tanto `/asistente-voz` como `/asistente/ventas` y concentra orquestación de IA, credenciales y bitácora; alto riesgo de regresión si se edita sin pruebas de seguridad del asistente.
  - **Superficie de seguridad de IA (`CatalogoHerramientas`):** El modelo de lenguaje **nunca** debe recibir una herramienta cuyo permiso el usuario actual no posee, ni exponer datos fuera de las sucursales/almacenes autorizados.
  - **Rendimiento de `/` (`InicioController` + `BandejaTareas`):** Como agrega múltiples módulos en la primera carga, cualquier consulta sin eager loading viola `preventLazyLoading` y degrada la entrada al sistema.

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede una IA:** Añadir o mejorar gráficos y preguntas en `AnalisisInteligente` / `GraficosAnalisis` y afinar la presentación de `modulos.plataforma.inicio` o `modulos.plataforma.tienda` manteniendo sus consultas optimizadas.
2. **SÍ puede una IA:** Refactorizar bloques internos de `AsistenteController` hacia servicios dedicados siempre que se conserven las URLs `/asistente-voz` y `/asistente/ventas` y pasen todos los tests de `tests/Feature/Asistente/`.
3. **NO puede una IA:** Registrar una herramienta en `CatalogoHerramientas` sin declarar explícitamente su permiso `can:`, su nivel de riesgo y validación de alcance por usuario/empresa.
4. **NO puede una IA:** Escribir directamente sobre modelos transaccionales de negocio (`Venta`, `Compra`, `Existencia`, `CuentaFondos`) desde `PLAT-INICIO`; las acciones del asistente deben delegar a servicios/contratos del dominio dueño y pasar por confirmación de confianza.
5. **NO puede una IA:** Romper `preventLazyLoading` ni sobrecargar `InicioController@index` con consultas pesadas o sin filtro de permiso en `BandejaTareas`.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Respeto estricto de RBAC y alcance en Inicio e IA:** Cada aviso en `BandejaTareas::para($u)`, cada métrica de `DatosAnalisis` y cada herramienta de `CatalogoHerramientas` debe exigir el permiso correspondiente y limitar datos a sucursales/almacenes autorizados.
- **Sin lazy loading ni degradación de `/`:** `InicioController@index` y sus agregaciones deben ejecutarse limpiamente bajo `preventLazyLoading`.
- **Integridad de capacidades y límites (`Tienda+`):** Activar/desactivar registros en `TenantCapacidad` y verificar `TenantLimite` debe reflejarse inmediatamente en el acceso a módulos y quedar registrado en `Bitacora`.
- **Seguridad del asistente:** Ninguna herramienta no autorizada puede exponerse al proveedor de lenguaje y las acciones riesgosas deben respetar el flujo de confirmación (`ConfianzaAccionesTest`, `SeguridadAsistenteTest`).

### Cobertura de pruebas (`feature_tests`)

```bash
php artisan test \
  tests/Feature/Analisis/AnalisisInteligenteTest.php \
  tests/Feature/Analisis/ChatAnalisisTest.php \
  tests/Feature/Asistente/ConfianzaAccionesTest.php \
  tests/Feature/Asistente/HerramientasAmpliadasTest.php \
  tests/Feature/Asistente/SeguridadAsistenteTest.php \
  tests/Feature/Brechas/BandejaInicioTest.php \
  tests/Feature/Fase1/CapacidadesYLimitesTest.php \
  tests/Feature/Plataforma/TiendaNegocio360Test.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- **Fragmentación de experiencias IA:** El usuario ve tres entradas separadas con nombres distintos (`/analisis-inteligente` en Cabecera, `/asistente-voz` en Cuenta/Inicio y `/asistente/ventas` bajo `Ventas > Reportes` como *Asistente: Reportes Infinitos*), aunque las dos últimas abren exactamente el mismo controlador `AsistenteController@index`.
- **Dependencia de descubrimiento de `Tienda Negocio360+`:** Siendo el eje central para activar/ocultar verticales y evitar sobrecarga de menú en PyMEs, conviene posicionarlo como centro claro de "Módulos y Plan" solo para el dueño/admin, evitando que usuarios operativos lo vean o se confundan.
- **Riesgo de saturación en `/`:** A medida que crecen los módulos activos, `Inicio` debe priorizar tareas accionables de `BandejaTareas` y 3-4 KPIs según el rol (ej. cajero vs dueño).

### Plan concreto de ubicación, divulgación progresiva y roles

| Ruta | Nivel UX | Rol objetivo | Ubicación propuesta | Recomendación UX |
| :--- | :--- | :--- | :--- | :--- |
| `/` | `N1` | Todos | Cabecera / Logo (`Inicio`) | Mantener como tablero enfocado por rol: pendientes accionables (`BandejaTareas`) + KPIs clave sin sobrecarga. |
| `/analisis-inteligente` | `N1` | Dueño / Encargado (`ventas.ver`) | Cabecera / Acceso rápido (`Análisis`) | Conservar como centro principal de analítica conversacional y conectar desde aquí a reportes avanzados de IA. |
| `/tienda` | `N2` | Dueño / Admin (`tienda.gestionar`) | Cabecera / Cuenta (`Tienda Negocio360+`) | Consolidar como interruptor maestro de verticales y capacidades (con perfiles sugeridos por rubro PyME). |
| `/asistente-voz` | `N2` | Dueño / Usuario con IA (`bia.acceso`) | Utilidades / Botón flotante o Cabecera | Mostrar solo con capacidad `asistente_inteligente` activa. |
| `/asistente/ventas` | `N2` | Dueño / Ventas (`bia.acceso`) | Enlace contextual desde `Análisis Inteligente` y `Ventas > Reportes` | Alinear visualmente con `/analisis-inteligente` para que el usuario perciba un único asistente coherente en vez de herramientas duplicadas, manteniendo la URL exacta. |
