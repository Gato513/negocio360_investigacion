# Arquitectura UX V5 — Flujo Orgánico Guiado Sin Menú Lateral (PyME + Mediana Empresa · 100 % Accesible)

> **Propósito de V5:** Evolucionar la excelente base sin sidebar de **V4** (`maqueta-panel-v4`) desde una arquitectura orientada a *catálogo de módulos y pantallas* hacia una experiencia de **flujo orgánico guiado**, sencilla para PyMEs desde el minuto uno y potente para medianas empresas — **sin eliminar, disminuir ni ocultar ningún módulo ni ninguna de las 277 rutas reales**.

---

## 1. Investigación Externa: Patrones UX Probados para ERPs Complejos sin Sobrecarga

Para fundamentar V5 con criterios de ingeniería UX (no solo estética), se relevaron cinco referentes internacionales en diseño de software empresarial complejo:

1. **Divulgación Progresiva (*Progressive Disclosure* — Nielsen Norman Group):**
   - **Regla 80/20:** Mostrar en el primer plano únicamente lo que resuelve el **80 % de la operación diaria** (`N1`) y diferir el 20 % avanzado/excepcional (`N2/N3`) a un segundo nivel explícito y descubrible.
   - **Límite estricto de 2 niveles:** NN/g demuestra que pasar de 2 capas de revelación provoca desorientación (*navigational despair*). Si una función se difiere, la pista visual para expandirla debe ser inequívoca (ej. acordeón *"Más herramientas de Ventas (6)"*).
2. **Híbrido *Task-Based* + *Module-Based* (SAP Fiori + Odoo + ERPNext):**
   - Los ERPs 100 % modulares (Odoo/ERPNext) dan flexibilidad a usuarios polivalentes de PyMEs, pero obligan a recordar *en qué módulo vive cada pantalla*.
   - Los ERPs orientados a tareas (SAP Fiori) reducen drásticamente la curva de aprendizaje al indicar *qué hacer ahora*, aunque pueden volverse rígidos si esconden el mapa completo.
   - **Síntesis para Negocio360 V5:** Conservar los **16 Espacios Modulares** (flexibilidad total, 0 módulos ocultos) pero envolverlos con **flujos de tareas guiados** (en Inicio, en la ruta interna de cada módulo y en los puentes entre módulos).
3. **Leyes de Hick y de Miller aplicadas a ciclos *Order-to-Cash (O2C)* y *Procure-to-Pay (P2P)*:**
   - **Ley de Hick:** Reducir decisiones simultáneas en el punto de entrada (máximo 5 acciones rápidas en Inicio; 6 espacios prioritarios en barra superior).
   - **Ley de Miller (`5 ± 2`):** Agrupar tarjetas en bloques cortos y reemplazar listas planas de 10–15 pantallas por un **recorrido lineal visual** (*Cotizar → Pedir → Facturar → Cobrar → IVA* y *Ordenar → Recibir → Stockear → Pagar → Libro Compras*).
4. ***Next Best Action* + *Hub-and-Spoke* + *Object-Oriented UX (OOUX)*:**
   - En vez de que el usuario busque entre 20 métricas qué está mal, el sistema prioriza **1 siguiente acción recomendada** según su rol.
   - Al hacer clic en un objeto real de una tabla (*Factura vencida*, *Compra pendiente de recepción*, *Producto bajo mínimo*), un **inspector contextual rápido** permite ver el detalle sin perder el contexto y saltar directamente al **siguiente paso orgánico** en el módulo correspondiente (*Registrar Cobro*, *Ingresar a Depósito*, *Crear Orden de Compra*), eliminando la fatiga de saltar a ciegas entre pestañas (*swivel-chair fatigue*).
5. **Simplicidad PyME de Referentes Regionales y Globales (Xero, QuickBooks, Holded, Alegra):**
   - ***Speed-to-Value*:** Lista breve y descartable de primeros pasos reales para clientes nuevos (*Empresa y timbrado → Productos → Abrir caja → Primera venta*).
   - **Filtros progresivos en 2 niveles:** Resolver el dolor real observado en producción en `/stock/inventario` (27 controles visibles que empujan la tabla debajo del pliegue) dejando 3 filtros cotidianos visibles y el resto detrás de *"Filtros avanzados"*.

---

## 2. Entendiendo la Filosofía de V4 y dónde V5 da el Salto

### Lo brillante de V4 (que V5 preserva íntegramente)
- **0 px de menú lateral** en escritorio y móvil → **100 % de ancho horizontal** para tablas ERP.
- **Estructura en 2 franjas superiores (~100 px totales):** Barra global oscura (`#102A3B`, `54px`) + Franja contextual blanca polimórfica (`46px`) que ahorra ~50 px verticales respecto a layouts con 3 barras apiladas.
- **Lanzador visual (`⊞ Módulos` / `⌘M`) + Paleta global (`⌘K`)** sobre las 277 rutas reales.
- **Doble modo de lectura:** vista orientada a usuario final (lenguaje humano + tablas ERP reales) frente a vista de auditoría completa (`277 rutas`, `N1/N2/N3`, `can:`, alias).

### Comparativa Honesta: V4 Actual vs. V5 (Flujo Orgánico)

| Criterio | V4 Actual (`maqueta-panel-v4`) | **V5 Propuesta (`maqueta-panel-v5`)** | Impacto en PyMEs y Medianas |
| :--- | :--- | :--- | :--- |
| **Accesibilidad de los 16 módulos** | Los 8 rubros se **ocultan** en PyME hasta ir a `Tienda+` y activarlos. | **100 % siempre accesibles (0 ocultos, 0 eliminados, 0 candados).** Cambia el modelo de *ocultar* a **Priorizar barra diaria vs. Otras áreas disponibles a 1 clic en `⊞ Módulos`**. | Cumple 100 % la regla de no ocultar nada sin saturar la barra superior. |
| **Entrada en `Inicio` (`/`)** | 6 pendientes + 4 KPIs + 6–14 tarjetas de módulos = hasta **24 tarjetas simultáneas**. | **1 Next Best Action** + **4–5 acciones rápidas por rol** (*¿Qué querés hacer ahora?*) + **Mapa visual interactivo de los 3 ciclos de negocio (O2C / P2P / Control)** + guía inicial descartable + alertas activas y KPIs. | El usuario sabe en 3 segundos qué hacer y cómo se conecta el ERP. |
| **Estructura dentro de un Módulo** | Muestra todas las tarjetas de la pestaña planas con igual peso (hasta 13 juntas). | **Stepper visual del flujo del módulo** + tabla full-width con **filtros progresivos (2 niveles)** + **Lo esencial del día (80 % — `N1`)** arriba + **Más herramientas (20 % — `N2/N3`)** en acordeón claro de 1 clic. | Reduce ~70 % el ruido visual inmediato sin quitar ninguna pantalla. |
| **Continuidad entre módulos** | Cada módulo termina aislado; el usuario debe deducir a dónde ir luego. | **Puentes orgánicos (*Siguiente paso natural*)** al pie de cada espacio + **Inspector rápido OOUX** al tocar filas de tabla (ej. Factura vencida → *Registrar Cobro en Finanzas*). | Flujo de negocio continuo sin fricción ni callejones sin salida. |
| **Contexto Empresa / Sucursal y Favoritos (`★`)** | Desaparecen de la pantalla al salir de `Inicio`. | **Selector Empresa · Sucursal siempre visible** en la franja contextual + **Popover global `★ Favoritos` (`Alt+F`)** en la barra superior desde cualquier módulo. | Cero pérdida de contexto en operaciones multiempresa/multisucursal. |
| **Fidelidad a Producción (`negocio360`)** | Logo texto `N360`, posible recorte en `1127px`, botón móvil `POS` fijo para todos los roles, doc menciona `layouts/app.blade.php`. | **Hexágono oficial `#F2E6CA` sobre `#17605D`**, chip de rubro con protección anti-recorte, **3er botón móvil adaptado por rol**, y mapeo exacto a `components/layout.blade.php` y `components/menu-principal.blade.php`. | Listo para traducir a Laravel/Blade sin choques visuales ni regresiones. |
| **Niveles de acompañamiento** | Único nivel de densidad para todos. | Conmutador **Modo Guiado** (flujos visuales, 80/20, guía de inicio) ↔ **Modo Experto** (compacto, máxima densidad para operadores frecuentes de mediana empresa). | Sirve por igual a una PyME nueva y a un contador/gerente experto. |

---

## 3. Plan de Arquitectura de V5 (`maqueta-panel-v5/`)

### A. Modelo Mental de Acceso en 3 Capas de Claridad (0 Módulos Ocultos)
1. **Capa Diaria (En tu barra superior — máx. 6 Core + tu rubro fijado):** Acceso en 1 clic sin *wrap* ni recorte en `1127px+`.
2. **Capa de Flujo Orgánico (Inicio + Steppers + Puentes + Inspector OOUX):** Conecta tareas entre módulos siguiendo el orden real en que trabaja una empresa (Vender → Cobrar → IVA; Comprar → Recibir → Stockear → Pagar).
3. **Capa Total Siempre Disponible (`⊞ Todos los Módulos · ⌘M` y `⌘K`):** Los **16 espacios y las 277 rutas** están siempre disponibles y navegables en 1 clic, diferenciados visualmente en *"Fijados en tu barra diaria"* y *"Todas las demás áreas del ERP (acceso inmediato)"*, permitiendo al cliente **fijar o desfijar** cualquier área en su barra con un botón `📌` (en vez de esconder o bloquear funciones).

### B. Anatomía Visual del Shell V5 (0 px Sidebar)

```text
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ CAPA 1 · BARRA GLOBAL (#102A3B · 54px · 1 línea estricta, anti-recorte 1127px+)          │
│ [⊞ Módulos] [⬡ Negocio360] | Ventas · Catálogo · Compras · Stock · Finanzas · Contab.   │
│                             [Rubro fijado / +N Áreas ▾] [POS] [⌘K] [★3] [⚙] [🔔] [AD]   │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ CAPA 2 · FRANJA CONTEXTUAL PERSISTENTE (#FFFFFF · 46px · 100 % ancho)                    │
│ • En Inicio:  [Empresa · Sucursal ▾] | ★ Favoritos fijados | [Modo: Guiado | Experto]    │
│ • En Módulo:  [Inicio / Ventas] [Pestañas del Módulo] | [Empresa·Sucursal ▾] [+ CTA]     │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ CAPA 3 · LIENZO ORGÁNICO FULL-WIDTH (hasta 1520px · 0 sidebar)                           │
│ • En Inicio (Guiado):                                                                    │
│   1. Siguiente paso recomendado (Next Best Action por rol) + Primeros pasos colapsables  │
│   2. ¿Qué querés hacer ahora? (4-5 acciones en lenguaje humano)                          │
│   3. Mapa Interactivo de Ciclos (Comercial O2C · Compras/Stock P2P · Gestión y Rubros)   │
│   4. Pendientes con acción + KPIs del rol + Acceso directo a los 16 espacios             │
│ • En Módulo (Guiado):                                                                    │
│   1. Flujo interno del módulo (Stepper clicable: Paso 1 → Paso 2 → Paso 3 → Paso 4)      │
│   2. Tabla ERP full-width con Filtros Progresivos (3 básicos + "Filtros avanzados")      │
│      + Clic en fila abre Inspector Contextual OOUX con botón al siguiente paso real      │
│   3. Bloque 80% "Lo esencial del día" (N1) + Acordeón 20% "Más herramientas (N2/N3)"     │
│   4. Puentes Orgánicos: "¿Cómo seguís después?" → enlaces directos a módulos vecinos     │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

### C. Archivos a Construir en V5
- [maqueta-panel-v5/catalog-data.js](./maqueta-panel-v5/catalog-data.js) — Fuente verificada de las **277 rutas reales** de Negocio360 (100 % preservadas).
- [maqueta-panel-v5/index.html](./maqueta-panel-v5/index.html) — Shell V5 sin sidebar con barra de simulación (Escala de enfoque, 6 Roles RBAC, Modo Guiado/Experto, Escritorio/Móvil 390px), Popover global `★ Favoritos`, Lanzador `⊞ Todos los Módulos` (16/16 siempre accesibles), Inspector Rápido OOUX (`<dialog>`) y Paleta `⌘K`.
- [maqueta-panel-v5/styles.css](./maqueta-panel-v5/styles.css) — Tokens oficiales `--n360-*` exactos de `public/assets/css/negocio360.css`, hexágono de marca oficial, estilos para Mapa de Ciclos, Steppers, Filtros en 2 niveles, Acordeón 80/20, Puentes Orgánicos, Popover Favoritos, Inspector OOUX y protección anti-recorte `1127px`–`1366px`.
- [maqueta-panel-v5/app.js](./maqueta-panel-v5/app.js) — Motor interactivo completo: 3 perfiles de enfoque (*PyME Comercio*, *PyME Gastronomía*, *Mediana Empresa 16/16*), 6 roles RBAC, fijar/desfijar áreas en barra superior sin ocultar ninguna, 3 ciclos visuales clicables, steppers por módulo, tablas interactivas con filtro real en vivo + filtros avanzados colapsables + inspector OOUX con saltos orgánicos entre módulos, `★ Favoritos` global, `Vista Guiada` vs `Mapa Completo (277)` y móvil `390px` adaptado por rol.

---

## 4. Traducción al Repositorio Real de Producción (`negocio360`)

Verificado contra el código real (commit `2a456d3`, sin `layouts/app.blade.php`):

1. **Sprint V5-1 (`Núcleo` — Shell + Contexto + Cero Candados):**
   - Evolucionar `resources/views/components/layout.blade.php` y `resources/views/components/menu-principal.blade.php` hacia la Barra Global Única (`#102A3B`) + Franja Contextual (`#FFFFFF`) con selector persistente `Empresa · Sucursal`, botón `⊞ Todos los Módulos` y Popover `★ Favoritos`.
   - Eliminar el renderizado de candados (`bi-lock` en `menu-principal.blade.php:L25, L85-97`), diferenciando en `⊞ Módulos` entre *"En tu barra diaria"* y *"Otras áreas disponibles"* (respetando permisos `can:`).
   - Corregir el bug de doble flecha en `<select>` en `public/assets/css/negocio360.css`.
2. **Sprint V5-2 (`Núcleo` — Inicio Guiado + Filtros en 2 Niveles):**
   - Actualizar `resources/views/modulos/plataforma/inicio.blade.php` incorporando *Siguiente paso recomendado* (alimentado por `BandejaTareas::para($usuario)`), *Acciones rápidas por rol* y el *Mapa de Ciclos O2C / P2P* con enlaces directos a rutas existentes en `routes/web.php`.
   - Aplicar el componente `<x-filtros-progresivos>` en `resources/views/modulos/stock/inventario/index.blade.php` para que la tabla quede visible *above the fold* en `1280×768`.
3. **Sprint V5-3 (`Núcleo` — Workspaces 80/20 + Puentes Orgánicos + Favoritos):**
   - Crear tabla `usuario_preferencias_nav` (`favoritos_rutas`, `modulos_fijados`, `modo_experiencia`) y componentes Blade `<x-workspace-stepper>`, `<x-workspace-puentes>` y `<x-inspector-objeto>`, manteniendo el **100 % de las 277 URLs** y los **651 tests (`HumoRutasTest`)** en verde.
