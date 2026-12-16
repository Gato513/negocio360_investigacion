# Entorno de Investigación Exploratoria y Documentación — Negocio360

Este repositorio documenta el funcionamiento, la arquitectura de información (UX para PyMEs) y las fronteras técnicas de aislamiento de **[Negocio360](https://negocio360.tererecode.com/)** (**Laravel 13 · PHP 8.3/8.4 · MariaDB 11.8 · Blade + Bootstrap 5.3**), diseñado para coordinar a **3 desarrolladores** trabajando en paralelo con distintos modelos de IA sin romper módulos ajenos.

> **Estado actual:** **Fase 2 completada (`[Verificado en código]`)** — cruzadas **276 / 277 rutas** contra `/Users/user02/Desktop/negocio360` (`627` archivos PHP en `app/`, `270` modelos Eloquent, `119` migraciones, `52` capacidades en `Tienda Negocio360+`). Única diferencia detectada: `/seguridad/dos-pasos` existe en producción pero aún no en el clon local analizado.

---

## Estructura del entorno

| Archivo | Propósito | Estado |
| :--- | :--- | :--- |
| [01-catalogo-submodulos.md](./01-catalogo-submodulos.md) | **Tabla 1 — Catálogo Maestro (33 submódulos):** capacidad real, valor PyME, carpetas exactas en `app/`, capacidades `Tienda Negocio360+`, dependencias, invariantes críticas y bloque DSM. | Verificado en código |
| [02-inventario-rutas-ux.csv](./02-inventario-rutas-ux.csv) | **Tabla 2 — Inventario completo de rutas (277 entradas):** URL, menú actual, `Submodulo_ID`, acción UX, **controlador@método real**, archivo de ruta, permiso `can:` y `capacidad:` de Tienda. | 276/277 verificadas |
| [03-matriz-crud-aislamiento.md](./03-matriz-crud-aislamiento.md) | **Tabla 3 — Matriz CRUD verificada y Clustering DSM real:** propiedad real de modelos/tablas (incl. los 17 escritores de `TransaccionFondos`), controladores "Ampliados" y partición por carpetas exactas de Laravel. | Verificado en código |
| [04-duplicados-y-hallazgos.md](./04-duplicados-y-hallazgos.md) | **Veredicto en código de 14 pares duplicados/solapados** (10 comparten controlador, 1 divergencia fiscal real en Libro de Compras, 1 escritura cruzada en Asistencia, 2 confusiones de nombres) + hoja de ruta UX. | Verificado en código |
| [submodulos/README.md](./submodulos/README.md) | **Paso 4 — 33 Fichas Detalladas por Submódulo (`submodulos/*.md`, 5.129 líneas):** flujo paso a paso, diagrama Mermaid, 100 % de rutas/permisos/capacidades, arquitectura `app/` y BD, reglas IA, tests PHPUnit y recomendaciones UX. | 33/33 completas |
| [05-rediseno-ux-navegacion.md](./05-rediseno-ux-navegacion.md) | **Paso 3 — Diseño de Reestructuración UX y Menú PyME:** nueva barra de 6 pilares Core + POS + engranaje Config, 8 packs verticales para `Tienda Negocio360+`, 5 roles semilla y plan en 3 sprints sin romper URLs. | Completo |
| [06-mapa-nuevo-menu-ux.csv](./06-mapa-nuevo-menu-ux.csv) | **Paso 3 — Mapa determinístico de las 277 rutas (con estado `implementado`/`parcial`):** `31` Core N1 (0 `parcial`), `26` Operación N2, `130` Pack Vertical (ocultos sin candados), `43` Config Admin, `21` Hub Reportes, `11` Alias ocultos (10 conceptos), `10` Contabilidad y `5` Sub-pestañas. | 277/277 mapeadas |
| [07-galeria-diagramas.md](./07-galeria-diagramas.md) | **Galería Visual (7 diagramas PNG/SVG en [diagramas/](./diagramas/)):** mapa de 33 submódulos, grafo ponderado de dependencias, matriz CRUD, aislamiento 3 devs + IA, radiografía UX, blueprint de navegación v2 y ciclo operativo end-to-end (generados con `laboratorio-diagramas`). | 7/7 verificados |
| [08-auditoria-contraste-y-evaluacion-ux.md](./08-auditoria-contraste-y-evaluacion-ux.md) | **Auditoría de Contraste y Evaluación Crítica UX:** brechas fuera del menú (`routes/api.php` 12 endpoints + 58 GET internas + hooks `Venta::booted()`), corrección de falsos negativos CRUD (`CuentaFondos` 17 escritores, `Contacto` 12) y evaluación crítica del rediseño (`menu-principal.blade.php`). | Auditado |
| [maqueta-panel-v2/index.html](./maqueta-panel-v2/index.html) | **Maqueta Interactiva HTML + CSS del Panel Principal v2 (Top-Nav):** barra superior horizontal enfocada en PyME, 5 roles RBAC, menús progresivos N1/N2, buscador `⌘ K` y vista Móvil `390px`. | Verificada en Chromium |
| [maqueta-panel-v3/index.html](./maqueta-panel-v3/index.html) | **Maqueta Interactiva UX v3 (Sidebar colapsable · 277/277 rutas):** exploración intermedia con menú lateral colapsable (`256px`/`68px`), Favoritos, 16 espacios y Tienda+. | Referencia |
| [09-diseno-ux-v4-sin-sidebar.md](./09-diseno-ux-v4-sin-sidebar.md) | **Arquitectura UX V4 — Diseño ERP Sin Menú Lateral:** investigación comparativa (Odoo, SAP Fiori, Dynamics 365, BIMS), shell en 3 capas sin sidebar (`0 px` lateral) y plan de implementación Laravel/Blade sin romper rutas. | Aprobado (V4) |
| [maqueta-panel-v4/index.html](./maqueta-panel-v4/index.html) | **Maqueta Interactiva UX v4 — Cero-Sidebar Enterprise (277/277 rutas):** **0 menú lateral** (100 % ancho libre para tablas ERP), **Barra Global Oscura**, **Lanzador Visual `⊞ Módulos` (`⌘ M`)**, **Franja Contextual** (Favoritos `★` en Inicio / Pestañas horizontales en Módulos), conmutador **Vista Cliente (tablas ERP)** vs **Modo Auditoría (277 rutas)**, Tienda+ en vivo, 6 roles RBAC, `⌘ K` y Móvil `390px`. | Verificada en Chromium |
| [guardrails-propuestos/CODEOWNERS.template](./guardrails-propuestos/CODEOWNERS.template) | `.github/CODEOWNERS` con las **carpetas exactas de Laravel** para Núcleo + 3 Bloques. | Listo para copiar |
| [guardrails-propuestos/AGENTS.md.template](./guardrails-propuestos/AGENTS.md.template) | **Sección 6** lista para anexar al `AGENTS.md` existente del repositorio `negocio360`. | Listo para anexar |
| [guardrails-propuestos/deptrac.yaml](./guardrails-propuestos/deptrac.yaml) | Configuración **Deptrac** lista para bloquear nuevas dependencias/escrituras cruzadas entre bloques en CI. | Listo para CI |
| [guardrails-propuestos/checklist-aislamiento-ci.md](./guardrails-propuestos/checklist-aislamiento-ci.md) | Guía CI con Pint, Deptrac (con *baseline*) y los **7 tests reales** ya presentes en `tests/Feature/`. | Listo para CI |

---

## Reglas de mantenimiento (para humanos e IAs)

1. **No inventar `Submodulo_ID`s:** toda nueva pantalla o ruta debe registrarse en `02-inventario-rutas-ux.csv` bajo uno de los 33 `ID`s de `01-catalogo-submodulos.md`.
2. **No romper URLs existentes:** cualquier reorganización de `config/menu.php` debe preservar los endpoints actuales o dejar redirección/alias en `routes/web.php` (validado con `HumoRutasTest`).
3. **Proteger el Núcleo Compartido y los 3 contratos clave:** `StockService` (ya encapsulado), `ContabilizadorDocumentos` (ya encapsulado) y el próximo `TransaccionFondosService` (prioridad #1 de refactor).
