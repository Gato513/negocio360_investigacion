# Negocio360 — Maqueta UX V5.1 (Flujo Orgánico Guiado · Sin Menú Lateral)

> **Propósito de este documento:** Explicar de forma clara y completa **por qué existe la versión V5.1**, qué problemas del sistema original resuelve, qué principios de diseño UX aplica, cómo evolucionó desde V2/V3/V4, cómo se verifica localmente y qué criterios técnicos y de mejora crítica deben considerarse al llevarla a producción.

---

## 1. Referencias del Sistema Original (Negocio360)

Todo el diseño, las **277 rutas reales**, los tokens visuales (`--n360-*`), los roles RBAC y las auditorías de flujo de esta maqueta están basados directamente en el sistema real en producción y su código fuente:

- **Página web en producción:** https://negocio360.tererecode.com/
- **Repositorio oficial en GitHub (HTTPS):** https://github.com/alanduartee/negocio360.git
- **Repositorio oficial en GitHub (SSH):** `git@github.com:alanduartee/negocio360.git`
- **Stack real auditado (commit `2a456d3`):** Laravel 13 · PHP 8.3/8.4 · MariaDB 11.8 · Blade + Bootstrap 5.3 + Bootstrap Icons + Inter local (sin Vite).
- **Archivos clave del original tomados como referencia:**
  - `resources/views/components/layout.blade.php` (shell real sin sidebar de 2 franjas superiores)
  - `resources/views/components/menu-principal.blade.php` (megamenús actuales y renderizado de `capacidad:*`)
  - `resources/views/components/buscador-global.blade.php` (buscador `Ctrl K`)
  - `resources/views/modulos/plataforma/inicio.blade.php` (panel de inicio actual)
  - `public/assets/css/negocio360.css` y `docs/REDISENO_INTERFAZ_2026-12-02.md` (paleta oficial `--n360-*`, contraste WCAG AA/AAA y reglas de marca)

---

## 2. Por Qué Existe V5.1 (Diagnóstico del Original y Evolución)

### A. Problemas verificados en el sistema original (`https://negocio360.tererecode.com/`)
Al cruzar el código fuente real (`276/277` rutas verificadas + `/seguridad/dos-pasos` en producción) con la inspección en vivo del sistema autenticado:

1. **Sobrecarga cognitiva desde el Día 1:** De `272` opciones en `config/menu.php`, `207` están siempre visibles sin filtro y `65` se muestran con candado (`bi-lock` en `menu-principal.blade.php`), generando megamenús extensos con scroll interno (`Configuración`: 67 enlaces, `Ventas`: 51, `Producción`: 28 mezclando 5 rubros distintos, `Compras`: 27, `RRHH`: 27).
2. **Quiebre visual en laptops (`1127px`) y truncado de marca (`1280px`):** En la banda azul `#102A3B`, `Contabilidad` cae a una segunda fila (`156,8 px` de cabecera total), mientras la marca se recorta a `Negocio360 Re...` a la izquierda y se repite debajo del usuario a la derecha.
3. **Tablas sepultadas por filtros:** En `/stock/inventario`, el bloque superior de **27 controles** (16 inputs/selects + 11 checkboxes) empuja la tabla de existencias completamente debajo del pliegue (`y = 813 px` a `1280×768`).
4. **Flujos desconectados entre módulos (*swivel-chair fatigue*):** Pasar de una factura vencida en `/ventas` a registrar su cobro en `Finanzas`, o de un producto bajo mínimo en `/stock/inventario` a crear una orden en `Compras`, exige **4 a 7 clics**, cacería en megamenús y volver a buscar el documento manualmente.
5. **Sin selector global de Sucursal:** El menú de cuenta solo cambia de Empresa, obligando a filtrar sucursal pantalla por pantalla.

### B. Evolución de las Maquetas (Original → V2 → V3 → V4 → V5.1)

| Versión | Qué aportó | Qué límite dejó pendiente |
| :--- | :--- | :--- |
| **Original** | 100 % sin menú lateral, tokens `--n360-*` accesibles, 277 rutas productivas. | Megamenús saturados, *wrap* a `1127px`, 27 filtros en Inventario, módulos aislados. |
| **[V2](../maqueta-panel-v2/index.html)** | Top-Nav PyME (regla `6 · 31 · 277`), sacó `Catálogo` fuera de `Configuración` y eliminó candados. | Muestra parcial de rutas; no escalaba bien a medianas empresas con 4–8 rubros activos. |
| **[V3](../maqueta-panel-v3/index.html)** | Equilibrio PyME + Mediana Empresa con **277/277 rutas**, **16 Workspaces con pestañas**, `★ Favoritos`, 6 roles RBAC y `⌘K` total. | Usaba un **menú lateral (sidebar)**, lo cual chocaba con el requerimiento ineludible del proyecto de trabajar **sin menú lateral**. |
| **[V4](../maqueta-panel-v4/index.html)** | Eliminó por completo el sidebar (`0 px`), creó la **Barra Global Oscura (`54px`) + Franja Contextual Polimórfica (`46px`)**, `⊞ Módulos` (`⌘M`) y el switch **`Vista Cliente` / `Modo Auditoría (277)`** con tablas full-width. | Seguía siendo un *catálogo de módulos* sin guía entre procesos; ocultaba rubros en modo PyME; `Empresa · Sucursal` y `★ Favoritos` desaparecían fuera de `Inicio`. |
| **V5.1 (Actual)** | Conserva todo el ADN sin sidebar de V4 y da el salto a **Flujo Orgánico Guiado** con **16/16 áreas y 277/277 rutas siempre accesibles (0 ocultas, 0 eliminadas, 0 candados)**. | Ver sección 6 (brechas conocidas antes de llevar a Laravel/Blade). |

---

## 3. Qué Intenta Lograr V5.1 (Objetivos y Fundamento UX)

V5.1 busca resolver la paradoja clásica de los ERPs: **ofrecer toda la potencia de un ERP de mediana empresa (277 pantallas, SET/DNIT, Hechauka, CPP, MTESS, 8 rubros) con la sencillez orgánica que necesita una PyME desde el primer día**, cumpliendo **dos reglas ineludibles**:

1. **Cero menú lateral (`0 px` de sidebar)** en escritorio y móvil, garantizando el **100 % del ancho horizontal** para tablas y formularios ERP.
2. **Cero módulos eliminados u ocultos:** Ninguna de las 16 áreas ni de las 277 rutas desaparece ni se esconde tras candados. En su lugar, se organiza el **flujo de acceso y comprensión** por capas de claridad.

### Principios UX aplicados (respaldados por referencias de industria)
- **Divulgación Progresiva 80/20 con límite estricto de 2 niveles (Nielsen Norman Group):** Mostrar en primer plano el 80 % de uso diario (`N1`) y agrupar el 20 % avanzado (`N2/N3`) en un acordeón explícito de 1 clic (*"Más herramientas · 100 % disponibles"*).
- **Híbrido *Task-Based* + *Module-Based* (SAP Fiori + Odoo + ERPNext):** Mantener los 16 espacios modulares para usuarios polivalentes, pero guiar la entrada con tareas reales (*¿Qué querés hacer ahora?*) y recorridos lineales.
- **Leyes de Hick y Miller en ciclos *Order-to-Cash (O2C)* y *Procure-to-Pay (P2P)*:** Máximo 5 acciones rápidas en el arranque y un **Mapa Visual de 3 Ciclos** (*Vender y Cobrar*, *Compras y Stock*, *Gestión y Control*) clicable paso a paso.
- ***Next Best Action* + *Hub-and-Spoke* + *OOUX*:** Al entrar, 1 bloque priorizado indica qué resolver primero según el rol; al tocar una fila de tabla, un **Inspector Rápido** muestra el detalle y arrastra el contexto al módulo siguiente (*Handoff* pre-cargado) sin obligar a buscar el documento otra vez.
- **Simplicidad PyME (Xero, Holded, Alegra):** Pill colapsable de *Primeros pasos (3/4)* y **filtros progresivos en 2 niveles** (3 básicos visibles + *Filtros avanzados* colapsables).

---

## 4. Arquitectura de V5.1 (3 Capas + Mejoras Verificadas)

### Capa 1 — Barra Global Oscura (`#102A3B`, `54px`, 1 sola línea)
- **Izquierda:** Botón **`⊞ Áreas` (`⌘M`)** que abre el lanzador total con las **16 áreas siempre accesibles** (separadas en *Core*, *Rubros fijados en barra* y *Otras áreas disponibles a 1 clic* con botón para fijar/desfijar) + **Hexágono oficial** (`#F2E6CA` sobre `#17605D`) y marca `Negocio360`.
- **Centro:** Pilares Core del rol + chip adaptativo de rubro (`+8 Áreas ▾` / rubro activo) con `justify-content: safe center` para evitar recortes por la izquierda en pantallas divididas.
- **Derecha:** CTA **`Punto de venta`** (`/pos`, condicional por rol), **`Buscar ⌘K`** sobre las 277 rutas, **Popover global `★ Favoritos` (`Alt+F`)** accesible desde cualquier módulo, acceso a `Enfoque y Tienda+`, `Configuración` y cuenta de usuario (`2FA`).

### Capa 2 — Franja Contextual Unificada (`#FFFFFF`, `46px`)
- **En `Inicio`:** Selector `Empresa · Sucursal` + cinta de `★ Favoritos` + acceso rápido a `Todas las áreas (⌘M)`.
- **En cada Módulo:** Breadcrumb `Inicio / <Módulo>` + **Flujo numerado unificado** (`1 Cotizar y Pedir → 2 Facturar → 3 POS y Caja → 4 Reportes`) + menú **`Más ▾`** para pestañas secundarias (`Comisiones`, `Configuración`, `Todas`) sin recorte en `1127px` ni `1280px` + selector compacto de 1 línea (`Casa Matriz · Retail`) + **único CTA principal** (`+ Registrar Venta`).

### Capa 3 — Lienzo Orgánico Full-Width (`100 %`, hasta `1520px`)
- **En `Inicio` (`Modo Guiado`):**
  - Cabecera compacta con pill desplegable `✓ Primeros pasos: 3/4`.
  - **Centro de Prioridades Unificado:** *Next Best Action* por rol a la izquierda + *Pendientes activos* compactos a la derecha (filtrando controles en `0` bajo `✓ 3 al día`).
  - Fila compacta de **4–5 acciones rápidas** por tarea + **4 KPIs visibles *above the fold*** (`y = 528px` a `1280×768`).
  - **Mapa Interactivo de los 3 Ciclos de Negocio** + áreas diarias + franja transparente hacia las áreas especializadas.
  - Conmutador **`Guiado` ↔ `Experto`** para operadores frecuentes de mediana empresa.
- **En cada Módulo:**
  - Switch **`Vista Guiada` ↔ `Mapa Completo (277)`** (el segundo expone `N1/N2/N3`, `Submodulo_ID`, `can:permiso`, estado `parcial` y los 11 alias URL preservados).
  - **7 Tablas ERP Full-Width interactivas** (`Ventas`, `Finanzas · Cobros y CxC`, `Finanzas · Tesorería`, `Stock`, `Compras`, `Contabilidad`, `RRHH`) con búsqueda viva, filtros en 2 niveles e **Inspector OOUX** que al saltar al módulo siguiente renderiza una **tarjeta de *Handoff* pre-cargada** (ej. cobrar factura `001-001-0004821` actualizando en vivo su estado a `Cobrada`, o emitir orden de compra por `BEB-0014`).
  - Separación **80/20** (*Lo esencial del día* arriba + acordeón *Más herramientas* abajo) y **Puentes Orgánicos** (*"¿Cómo seguís después?"*) al pie.
  - Reset automático de `scrollTop = 0` en cada transición entre módulos o pestañas.
- **En `Móvil 390px`:** Barra inferior fija de 4 botones táctiles (`44px`) con el **3er botón adaptado al rol** (`POS` para Dueño/Cajero, `Ventas` para Vendedor, `Stock` para Depósito, `IVA` para Contador, `RRHH` para RRHH), manteniendo visibles `Empresa · Sucursal` y el CTA del módulo.

---

## 5. Estructura de Archivos y Cómo Ejecutar Localmente

```text
maqueta-panel-v5/
├── README.md         ← Esta documentación completa de V5.1
├── index.html        ← Shell V5.1 (0 sidebar, sim-bar, diálogos ⊞ Áreas, OOUX y ⌘K)
├── styles.css        ← Tokens oficiales --n360-*, layout full-width y responsive (390/913/1127/1280px+)
├── app.js            ← Lógica de flujos orgánicos, 6 roles RBAC, 7 tablas, Handoff OOUX y ⌘K
└── catalog-data.js   ← Catálogo verificado de las 277 rutas reales de Negocio360
```

### Levantar en servidor local
Desde la raíz del repositorio de investigación:

```bash
python3 -m http.server 8081 --directory maqueta-panel-v5
```

Abrir en el navegador: **http://localhost:8081/**

### Atajos de teclado activos en la maqueta
- `⌘ K` / `Ctrl + K`: Buscador global sobre las **277 rutas reales**.
- `⌘ M` / `Ctrl + M`: Lanzador **`⊞ Áreas`** (16/16 áreas siempre accesibles).
- `Alt + F`: Popover global **`★ Favoritos`** desde cualquier pantalla.
- `Esc`: Cierra modales y popovers.

---

## 6. Evaluación Crítica Constructiva (Qué Falta Pulir al Pasar a Producción)

Esta maqueta valida el modelo mental y el flujo de navegación, pero al auditarla críticamente quedan **4 brechas técnicas y de UX** que deben atenderse en la implementación real sobre `https://github.com/alanduartee/negocio360.git`:

1. **Cobertura de vistas reales vs. tarjetas genéricas:** En la maqueta, `7` de las `39` pestañas muestran tablas ERP completas (`FULLWIDTH_TABLES`) y las `32` restantes listan tarjetas con descripciones sintéticas (`humanSummary()`). En producción Laravel, cada pestaña debe aterrizar directamente en su vista Blade real (`ventas.index`, `stock.inventario`, `cobros.cuentas_cobrar`, etc.), reservando las tarjetas solo para centros de reportes o configuración N3.
2. **Accesibilidad de teclado y semántica ARIA (pendiente):**
   - Las filas clicables (`<tr data-inspect-key>`) aún no tienen `tabindex="0"` ni manejo de `Enter`/`Space` por teclado.
   - El contenedor de pestañas declara `role="tablist"`, pero los botones `.ws-tab` aún deben incorporar `role="tab"` y `aria-selected`.
   - Existen 2 emojis (`📌`) en los botones de fijar rubro en `app.js`; al pasar a producción deben sustituirse por Bootstrap Icons (`bi-pin-angle` / `bi-pin-fill`) para respetar la guía *cero emojis* de `docs/REDISENO_INTERFAZ_2026-12-02.md`.
3. **Filtrado sin re-render destructivo:** En la maqueta, escribir en los inputs de búsqueda re-renderiza el `<main>` y restaura el foco manualmente; en producción conviene filtrar filas del DOM o usar consultas ligeras sin reconstruir el `<input>`.
4. **Traducción de SPA a Laravel MPA (`components/layout.blade.php`):**
   - Evolucionar `resources/views/components/layout.blade.php` y `resources/views/components/menu-principal.blade.php` (preservando las 277 URLs y `HumoRutasTest`).
   - Implementar el **Handoff OOUX** mediante parámetros de URL seguros (ej. `/cobros/crear?venta_id=49`, `/ordenes-compra/crear?producto_id=14`), nunca dependiendo de estado en memoria del navegador.
   - Persistir favoritos (`★`), áreas fijadas en barra y preferencia `Guiado/Experto` en una tabla ligera `usuario_preferencias_nav`, respetando el aislamiento de los 3 desarrolladores (`Núcleo` vs. `Dev 1/2/3`).

---

## 7. Documentos Relacionados en este Repositorio de Investigación

- [10-diseno-ux-v5-flujo-organico.md](../10-diseno-ux-v5-flujo-organico.md) — Investigación externa completa (NN/g, SAP Fiori, Odoo, ERPNext, Hick/Miller, OOUX, Xero/Holded/Alegra) y comparativa V4 vs. V5.
- [09-diseno-ux-v4-sin-sidebar.md](../09-diseno-ux-v4-sin-sidebar.md) — Diseño base V4 cero-sidebar.
- [08-auditoria-contraste-y-evaluacion-ux.md](../08-auditoria-contraste-y-evaluacion-ux.md) — Auditoría crítica de rutas, CRUD y rediseño UX.
- [05-rediseno-ux-navegacion.md](../05-rediseno-ux-navegacion.md) y [06-mapa-nuevo-menu-ux.csv](../06-mapa-nuevo-menu-ux.csv) — Mapa determinístico de las 277 rutas y niveles `N1/N2/N3`.
