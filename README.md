# Entorno de Investigación Exploratoria y Documentación — Negocio360

Este repositorio/espacio de trabajo documenta el funcionamiento, la arquitectura de información (UX para PyMEs) y las fronteras técnicas de aislamiento de **[Negocio360](https://negocio360.tererecode.com/)** (ERP multiempresa), diseñado para coordinar a **3 desarrolladores** trabajando en paralelo con distintos modelos de IA sin romper módulos ajenos.

---

## Estructura del entorno

| Archivo | Propósito | Audiencia principal |
| :--- | :--- | :--- |
| [01-catalogo-submodulos.md](./01-catalogo-submodulos.md) | **Tabla 1 — Catálogo Maestro (33 submódulos):** agrupa las 273+ pantallas por capacidad real de negocio, valor para PyMEs, rol, nivel de exposición UX, dependencias dirigidas, invariantes críticas y bloque de propiedad. | Todo el equipo + PM/UX + IAs |
| [02-inventario-rutas-ux.csv](./02-inventario-rutas-ux.csv) | **Tabla 2 — Inventario completo de rutas (277 entradas):** preserva cada URL actual relevada en Negocio360, vinculada a su `Submodulo_ID`, naturaleza operativa/reporte/configuración, duplicados y acción UX propuesta para rediseñar menús sin romper links. | UX/Frontend + Migración de rutas |
| [03-matriz-crud-aislamiento.md](./03-matriz-crud-aislamiento.md) | **Tabla 3 — Matriz CRUD y Clustering DSM:** mapa de propiedad de datos (`C/R/U/D`), definición del **Núcleo Compartido (*Shared Kernel*)** y partición en **3 bloques aislados** para los 3 desarrolladores. | Arquitectura + Equipo de 3 devs |
| [04-duplicados-y-hallazgos.md](./04-duplicados-y-hallazgos.md) | **Radiografía UX y deuda estructural detectada:** listado exacto de rutas duplicadas/espejo entre megamenús, megamenús sobrecargados y oportunidades inmediatas de simplificación para PyMEs mediante `Tienda Negocio360+` y roles. | Fundadores + UX + Tech Lead |
| [guardrails-propuestos/](./guardrails-propuestos/) | **Controles listos para llevar al repositorio de código:** plantillas de `CODEOWNERS`, `AGENTS.md` (reglas para LLMs) y checklist de controles automáticos en CI (*architecture linting* y tests de contrato). | Tech Lead / CI-CD |

---

## Metodología y fundamentos

El diseño de este entorno combina **6 estándares probados de la industria**:

1. **Manifiesto Modular ERP (estilo Odoo `__manifest__.py`):** distingue *Apps Core PyME* de *Verticales/Add-ons* y *Conectores*, evitando mostrar todo al mismo nivel el Día 1.
2. **Auditoría de Inventario IA SaaS (*Progressive Disclosure*):** separa la URL actual de la ubicación visual en el menú y clasifica pantallas en **Nivel 1 (Diario/Esencial)**, **Nivel 2 (Contextual/Por rubro)** y **Nivel 3 (Configuración/Admin)**.
3. **Bounded Context Canvas y Context Mapping (DDD):** reemplaza relaciones ambiguas por dependencias dirigidas (`Depende de` / `Consumido por`), tipo de acoplamiento e **invariantes de negocio**.
4. **Backstage Software Catalog:** exige `ID` único, `Tipo`, `Owner` explícito y estado (`activo`, `duplicado`, `vertical`).
5. **Matriz CRUD de Propiedad de Datos:** identifica qué submódulo tiene derecho exclusivo de escritura (`C/U/D`) sobre cada tabla y dónde existe acoplamiento oculto en BD.
6. **Design Structure Matrix (DSM):** agrupa módulos fuertemente acoplados en **3 bloques paralelos de trabajo + 1 Núcleo Compartido protegido** para minimizar colisiones entre desarrolladores e IAs.

---

## Reglas de mantenimiento (para humanos e IAs)

1. **Estado de verificación:** todo dato marcado como `[Confirmado en UI]` fue verificado en la instancia en vivo (`https://negocio360.tererecode.com/`). Todo dato marcado como `[Por verificar en código]` debe validarse contra `/Users/user02/Desktop/negocio360` antes de endurecer reglas en CI.
2. **No inventar `ID`s:** cualquier nueva pantalla o ruta debe asignarse a uno de los `Submodulo_ID` definidos en `01-catalogo-submodulos.md` (o dar de alta un nuevo `ID` primero).
3. **Regla de no-rotura de enlaces:** ninguna reestructuración de menú puede eliminar una URL registrada en `02-inventario-rutas-ux.csv` sin dejar redirección o alias en el router.
4. **Protección del Núcleo Compartido:** los submódulos marcados como `Núcleo (Protegido)` nunca deben modificarse en cambios oportunistas de IA ("corrige rápido"); requieren PR separado y pruebas de regresión.
