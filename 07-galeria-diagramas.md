# Galería Visual de Arquitectura, Datos y UX — Negocio360

Todos los gráficos y diagramas de esta galería fueron generados de forma reproducible con `/Users/user02/Desktop/laboratorio-diagramas` (`scripts/diagram new` + `scripts/diagram render` + `scripts/diagram check --strict`), verificados visualmente en PNG y exportados en **PNG y SVG** dentro de [diagramas/](./diagramas/).

> **Cómo regenerar cualquier diagrama:** desde `/Users/user02/Desktop/laboratorio-diagramas`, editar la fuente bajo `diagrams/<categoria>/<slug>/` y ejecutar `./scripts/diagram render <categoria>/<slug>`.

---

## 1. Mapa de 33 Submódulos y 4 Bloques DSM (`graphviz`)

- **Fuente:** `software/negocio360-mapa-submodulos` · **Archivos:** [PNG](./diagramas/negocio360-mapa-submodulos.png) · [SVG](./diagramas/negocio360-mapa-submodulos.svg)
- **Qué muestra:** Los 33 submódulos funcionales (277 rutas verificadas) agrupados en los 4 bloques de propiedad real de Laravel 13 (`Núcleo Protegido`, `Bloque Dev 1`, `Bloque Dev 2`, `Bloque Dev 3`), diferenciando contratos sanos (`StockService`, `ContabilizadorDocumentos`) de los hotspots críticos (`TransaccionFondos`, `Libro de Compras`, `RegistroAsistencia`).

![Mapa de 33 Submódulos y 4 Bloques DSM](./diagramas/negocio360-mapa-submodulos.png)

---

## 2. Grafo Ponderado de Dependencias Reales en `app/` (`graphviz`)

- **Fuente:** `software/negocio360-grafo-dependencias-dominios` · **Archivos:** [PNG](./diagramas/negocio360-grafo-dependencias-dominios.png) · [SVG](./diagramas/negocio360-grafo-dependencias-dominios.svg)
- **Qué muestra:** Pesos exactos de importaciones estáticas (`use App\...`) sobre **627 archivos PHP**, destacando los arcos de mayor acoplamiento real (`Ventas → Configuracion: 55`, `Ventas → Finanzas: 43`, `Configuracion → Finanzas: 40`, `Compras → Finanzas: 33`).

![Grafo Ponderado de Dependencias Reales](./diagramas/negocio360-grafo-dependencias-dominios.png)

---

## 3. Matriz CRUD Verificada y Hotspots Multi-Escritor (`html`)

- **Fuente:** `datos/negocio360-matriz-crud-hotspots` · **Archivos:** [PNG](./diagramas/negocio360-matriz-crud-hotspots.png) · [SVG](./diagramas/negocio360-matriz-crud-hotspots.svg)
- **Qué muestra:** Contrasta los 2 modelos encapsulados ejemplares (`MovimientoStock` = 1 escritor, `AsientoContable` = 1 escritor) frente al **Hotspot Gemelo #1 (`TransaccionFondos` = 17 escritores en 6 dominios y `CuentaFondos` = 17 escritores en 7 dominios)** y los otros modelos con escrituras cruzadas (`Contacto` 12, `Venta` 8 + hook D-187, `ProductoCostoHistorico` 3, `RegistroAsistencia` 3, `CentroProduccion` 2, `Canje` 2).

![Matriz CRUD Verificada y Hotspots Multi-Escritor](./diagramas/negocio360-matriz-crud-hotspots.png)

---

## 4. Arquitectura de Aislamiento 3 Devs + 3 Capas de Guardrails IA (`html`)

- **Fuente:** `software/negocio360-aislamiento-3-devs` · **Archivos:** [PNG](./diagramas/negocio360-aislamiento-3-devs.png) · [SVG](./diagramas/negocio360-aislamiento-3-devs.svg)
- **Qué muestra:** Carpetas exclusivas por desarrollador para `.github/CODEOWNERS`, Bus de Contratos Públicos, Núcleo Protegido y las 3 capas de protección contra edición oportunista de LLMs (`AGENTS.md` → `CODEOWNERS` → `Deptrac + Pint + 7 Tests PHPUnit`).

![Arquitectura de Aislamiento 3 Devs y Guardrails IA](./diagramas/negocio360-aislamiento-3-devs.png)

---

## 5. Radiografía Cuantitativa del Menú Actual vs. Menú v2 (`html`)

- **Fuente:** `presentaciones/negocio360-radiografia-menu-ux` · **Archivos:** [PNG](./diagramas/negocio360-radiografia-menu-ux.png) · [SVG](./diagramas/negocio360-radiografia-menu-ux.svg)
- **Qué muestra:** Diagnóstico exacto de `config/menu.php` (**207 de 272 opciones siempre visibles** sin `capacidad:*` + **65 mostradas con candado** en `menu-principal.blade.php`) frente a la distribución del Menú v2 (**31** Core PyME Día 1 N1 con 0 `parcial`, **26** Operación Secundaria N2, **130** Packs Verticales ocultos sin candados en `Tienda+`, **43** Panel Config Admin, **21** Centro de Reportes, **11** Alias ocultos, **10** Contabilidad por rol y **5** Sub-pestañas).

![Radiografía Cuantitativa del Menú Actual vs Menú v2](./diagramas/negocio360-radiografia-menu-ux.png)

---

## 6. Blueprint de Navegación v2, Packs Verticales y Roles PyME (`html`)

- **Fuente:** `producto/negocio360-navegacion-v2-pyme` · **Archivos:** [PNG](./diagramas/negocio360-navegacion-v2-pyme.png) · [SVG](./diagramas/negocio360-navegacion-v2-pyme.svg)
- **Qué muestra:** Comparación visual de la barra superior (Antes: 9 ítems con *wrap* en 2 líneas → Después: 1 sola fila con 6 pilares Core + POS destacado + Engranaje de Configuración), los **8 nuevos Packs Verticales** para `Tienda Negocio360+` y los **5 Workspaces por Rol** filtrados por RBAC `can:`.

![Blueprint de Navegación v2, Packs Verticales y Roles PyME](./diagramas/negocio360-navegacion-v2-pyme.png)

---

## 7. Ciclo Operativo End-to-End PyME por Bloque Responsable (`mermaid`)

- **Fuente:** `procesos/negocio360-ciclo-operativo-erp` · **Archivos:** [PNG](./diagramas/negocio360-ciclo-operativo-erp.png) · [SVG](./diagramas/negocio360-ciclo-operativo-erp.svg)
- **Qué muestra:** Recorrido operativo completo de una PyME desde Catálogo/Compra/Stock hasta Venta/POS, Cobros/Pagos, Tesorería (`TransaccionFondos`), Contabilidad (`ContabilizadorDocumentos` + IVA/Hechauka) y Estados Financieros, delimitando qué bloque (`Dev 1`, `Dev 2`, `Dev 3`) responde por cada paso.

![Ciclo Operativo End-to-End PyME](./diagramas/negocio360-ciclo-operativo-erp.png)
