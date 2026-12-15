# Checklist de Guardrails Duros en CI (Capa 3 — Prevención Real contra Errores de IA)

Documentar módulos (`AGENTS.md`) y asignar responsables (`CODEOWNERS`) ayuda, pero **la única barrera que frena un prompt tipo *"corrígelo rápido"* es un pipeline de CI que rechaza el Pull Request automáticamente**.

---

## 1. Architecture Linting (Bloqueo automático de imports ilegales)

Elegir la herramienta según el stack real de `/Users/user02/Desktop/negocio360`:

| Stack probable | Herramienta recomendada | Regla mínima a activar el Día 1 |
| :--- | :--- | :--- |
| **JavaScript / TypeScript** (React, Next, Vue, Node, Nest) | `dependency-cruiser` o `eslint-plugin-import` (`no-restricted-paths`) | Prohibir imports desde `bloque-X/interno/*` hacia `bloque-Y/*`; permitir solo `bloque-Y/public` o `index.ts`. |
| **PHP** (Laravel, Symfony) | `Deptrac` o `PHPStan` (reglas de arquitectura) | Prohibir que controladores de `Ventas` consulten modelos de `Stock` o `Contabilidad` saltándose servicios de dominio. |
| **Python** (Django, FastAPI) | `import-linter` | Declarar contrato de capas e independencia entre apps (`ventas`, `stock`, `finanzas`, `rrhh`). |
| **Java / C# (.NET)** | `ArchUnit` / `NetArchTest` | Tests unitarios de arquitectura que fallan si un namespace cruza la frontera de otro bloque. |

---

## 2. Control de alcance de PR (*Blast Radius Check*)

Agregar un check simple en CI (GitHub Actions / GitLab CI) que revise los archivos modificados (`git diff --name-only origin/main...HEAD`):
- Si un PR modifica archivos de **más de un Bloque de Dev** (ej. toca `Bloque Dev 1` y `Bloque Dev 2` a la vez), emitir una **advertencia obligatoria / requerir etiqueta `cross-module-approved`**.
- Si un PR toca **migraciones de BD o el `Núcleo Compartido`**, bloquear auto-merge y exigir aprobación de al menos 2 integrantes.

---

## 3. Suite mínima de 5 Tests de Contrato (Invariantes de Negocio360)

Antes de pensar en cobertura del 80 %, implementa **5 tests automáticos de integración/humo** que corran en cada PR. Si cualquier IA rompe algo transversal, estos 5 tests lo atrapan de inmediato:

1. **Test de Aislamiento Multi-Tenant (`CORE-MULTI`):** usuario de Empresa A nunca puede leer ni modificar comprobantes, productos o saldos de Empresa B.
2. **Test de Flujo Venta + IVA + Stock (`VEN-FACT` ↔ `STK-INV`):** emitir una venta gravada (10 %, 5 %, exento) descuenta exactamente la cantidad en el almacén correcto y mantiene válido el timbrado.
3. **Test de Costo Promedio Ponderado (`COM-OP` ↔ `STK-INV`):** registrar dos compras a precios distintos recalcula exactamente el costo promedio ponderado y valorización del inventario.
4. **Test de Ciclo POS y Caja (`VEN-POS` ↔ `FIN-TES`):** abrir jornada, registrar venta en POS y cerrar arqueo cuadra el saldo en la cuenta de fondos sin duplicar movimientos.
5. **Test de No-Rotura de Rutas (`02-inventario-rutas-ux.csv`):** verificar automáticamente que todas las rutas activas del inventario responden HTTP `200` o redirección válida (`301`/`302`), nunca `404`/`500` tras cambios de navegación.
