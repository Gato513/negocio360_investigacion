# Consolidación UX V8 — Herencia Selectiva sobre la Arquitectura V7

> **Propósito:** Evolucionar [maqueta-panel-v7](./maqueta-panel-v7/index.html) hacia **V8** (`maqueta-panel-v8/`) incorporando únicamente las capacidades valiosas del **sistema original** y de **V2–V6** que **aprueban estrictamente el contrato de V7 (`R1–R11`, `ISO 9241-110 / 9241-11`, `WCAG 2.2 AA`, `OWASP Multi-Tenant` y `N360_VERIFY() = 0`)**, descartando todo lo que introducía duplicación, sinónimos o sobrecarga cognitiva.

---

## 1. Matriz de decisión: qué entra a V8 y por qué

| # | Capacidad adoptada | Origen | Regla / criterio V7 que la justifica | Cómo se integra en V8 sin romper `N360_VERIFY()` |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Modo inmersivo `modoPos` en `/pos`** | Original (`layout.blade.php`) | **ISO 9241-110** (adecuación a la tarea) + **Auditoría V6 (`flujos.md §POS`)** | Al abrir `#/caja`, la barra back-office de 6 áreas se reemplaza por una cabecera compacta de mostrador (`48px`) con retorno único a Inicio, contexto de empresa/sucursal y estado de turno. |
| **2** | **Notificaciones del sistema (`bi-bell`) + `@media print`** | Original (`layout.blade.php` + `impresion.css`) | **R3** (cada bloque, una función) + **R2** (0 duplicados) | Botón de notificaciones en utilidades para eventos del sistema (timbrado próximo a vencer, respaldo) separado de la cola operativa; estilos `@media print` ocultan la navegación al imprimir fichas/facturas. |
| **3** | **KPI de liquidez (`Saldo en cuentas`)** | Original (`inicio.blade.php`) | **ISO 9241-110** (visibilidad gerencial de caja/bancos) | Reemplaza el 3.er cuadrante del Dueño por *Saldo en cuentas (cajas y bancos)* manteniendo *Por pagar* en el subtítulo y en la cola, conservando la grilla limpia de 4 KPIs. |
| **4** | **Separación de pantallas `parcial` fuera de Operación** | V2 (`06-mapa-nuevo-menu-ux.csv`) | **ISO 9241-110** (robustez/expectativas) + **R7** (0 etiquetas técnicas) | Las rutas marcadas `parcial` en el inventario pasan al bloque secundario *Ajustes y opciones avanzadas* dentro de cada hub, sin mostrar jamás el rótulo técnico `parcial`. |
| **5** | **`Tienda Negocio360+` interactiva (Lego en vivo)** | V3 (`maqueta-panel-v3`) | **R9** (capacidad de empresa ≠ permiso) + **Auditoría V6 C5** | `/tienda` pasa a ser una pantalla funcional (`#/tienda`) donde el administrador activa o desactiva los 8 rubros por empresa en vivo (persistido en `localStorage`), con `0` candados. |
| **6** | **Vista rápida de registros en vivo dentro de los Hubs** | V4 (`maqueta-panel-v4`) | **ISO 9241-11** (eficiencia: −1 clic para abrir un documento) + **R2** | Los 7 hubs operativos (*Facturación, Pedidos, Órdenes, Recepciones, Inventario, Cobros, Pagos*) muestran los primeros registros reales en vivo clicables a su ficha (`doc:*`), sin duplicar el enlace a la lista completa. |
| **7** | **Filtros progresivos en 2 niveles reales (`Más filtros`)** | V5 (`10-diseno-ux-v5`) | **R4** (un bloque de filtro con alcance) + **WCAG 1.4.10** (tabla *above the fold*) | En `#/inventario` (Categoría, Rango de costo) y `#/facturas` (Condición, Monto mínimo), un `<details>` accesible revela filtros avanzados reales sincronizados en la URL (**R8**). |
| **8** | **Asistentes paso a paso para procesos fiscales lineales** | V6 (`12-diseno-ux-v6 §4.6`) | **V6 §4.6** + **NN/g Complex Apps** (asistentes solo en flujos estrictamente lineales) | Se implementan los 2 asistentes secuenciales faltantes: **Cierre mensual de IVA / Hechauka** (`#/iva-cierre`) y **Liquidación mensual de nómina / MTESS** (`#/nomina-cierre`). |
| **9** | **Protección de borradores al cambiar Empresa/Sucursal** | Auditoría V6 (`accesibilidad.md C2`) | **R8** + **OWASP Multi-Tenant** + **WCAG 3.3.4** | Si el usuario escribió cambios en un formulario (cobro, pago, recepción, facturar, diferencia) y cambia de empresa o sucursal, un diálogo modal pide confirmación antes de descartar el borrador. |
| **10** | **Atajos seguros de teclado (`g i`, `g a`, `g p`, `?`)** | V4/V5/V6 (corregido para macOS) | **R6** (velocidad por atajos, no modos) + **WCAG 2.1.4** | Reemplaza `⌘M` (que minimiza la ventana en macOS) por secuencias seguras estilo GitHub/Linear (`g i` Inicio, `g a` Áreas, `g p` Punto de venta, `?` Ayuda de atajos), inactivas dentro de campos de texto. |

---

## 2. Qué quedó **excluido explícitamente** de V8 (y por qué)

| Elemento rechazado | Versión origen | Regla V7 que vulnera |
| :--- | :--- | :--- |
| Menú lateral (fijo o colapsable) | V3 | Restricción de negocio (`0 px` sidebar) + resta espacio horizontal a tablas ERP |
| Candados `bi-lock` y tarjetas de pendientes en `0` | Original | **R3** (ruido sin acción) y **R9** (no mostrar rubros inactivos como bloqueados) |
| Mapa de 3 ciclos clicable en Inicio, Acciones rápidas separadas, Steppers universales y Puentes genéricos | V5 | **R1, R2, R3** (causaron 29 enlaces redundantes y 27 sinónimos en la auditoría de V5) |
| Conmutadores `Guiado/Experto`, `Vista/Mapa` y `📌 Fijar en barra` | V4 / V5 | **R5 y R6** (modos contradictorios y doble mecanismo de guardado) |
| 3 buscadores simultáneos y metadatos (`277`, `N1–N3`, `can:`, `alias`) visibles al cliente | V3 / V4 / V5 | **R4 y R7** (`#/mapa-tecnico` ya cubre la auditoría técnica fuera de la UI diaria) |
| Corte 80/20 por `slice(0, 4)` sin telemetría de producción | V5 | **NN/g Progressive Disclosure** (esconde rutas críticas en Contabilidad y RRHH) |

---

## 3. Puerta de aceptación de V8 (comparativa con V7)

V8 solo se considera superior a V7 si cumple **simultáneamente**:
1. **`N360_VERIFY()` = `0` problemas** en las **28 combinaciones / 592+ vistas** (`0` destinos repetidos, `0` enlaces sin permiso, `0` nombres distintos, `0` metadatos técnicos visibles).
2. **`0 px` de desbordamiento horizontal** en `320px`, `390px`, `1127px`, `1280px` y `1366px`, con `0` errores JS.
3. **Mejoras medibles sobre V7** en eficiencia de clics en hubs operativos, inmersión POS (`modoPos`), cobertura interactiva real (*Tienda+*, *IVA*, *Nómina*), filtros avanzados con URL/Atrás y seguridad multi-tenant en borradores.
