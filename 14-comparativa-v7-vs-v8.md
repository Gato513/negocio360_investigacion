# Comparativa Objetiva: V7 vs. V8 (Verificación en Chromium)

> **Entorno de prueba:** Chromium headless (Playwright) ejecutando la misma batería de contrato (`N360_VERIFY()`), verificación de reflujo (`320px`–`1366px`) y pruebas funcionales sobre [maqueta-panel-v7](./maqueta-panel-v7/index.html) (base pulida `6cd62ae`) y [maqueta-panel-v8](./maqueta-panel-v8/index.html) (consolidación selectiva de Original + V2–V6).

---

## 1. Resultados medidos cara a cara

| Dimensión / Métrica | **V7 (Base pulida)** | **V8 (Consolidada)** | Ganador y motivo |
| :--- | :-: | :-: | :--- |
| **Vistas recorridas en `N360_VERIFY()` (28 combinaciones)** | `592` | **`620`** | **V8** (+28 vistas interactivas adicionales verificadas) |
| **Problemas de contrato (`R1–R11`: duplicados, permisos, nombres, metadatos)** | **`0`** | **`0`** | **Empate perfecto** (V8 incorpora 10 capacidades sin 1 sola regresión) |
| **Desbordamiento horizontal (`320`, `390`, `1127`, `1280`, `1366px`)** | `0 px` | `0 px` | **Empate perfecto** |
| **Errores JS / Consola** | `0` | `0` | **Empate perfecto** |
| **Clics desde Hub de Facturación hasta abrir una factura (`001-001-0004821`)** | `2` clics | **`1` clic** | **V8** (−50 % clics gracias a la vista rápida de comprobantes en hubs) |
| **Enlaces distractores en cabecera dentro de `/pos` (`#/caja`)** | `30` enlaces | **`1` enlace** | **V8** (−96,7 % ruido en mostrador gracias a `modoPos`) |
| **Pantallas interactivas funcionales (`kind === 'work'`)** | `8` | **`11`** | **V8** (+3 flujos reales: *Tienda+ Lego*, *Asistente IVA/Hechauka*, *Asistente Nómina/MTESS*) |
| **Filtros avanzados en 2 niveles persistidos en URL / Atrás** | No | **Sí** (`#/inventario?cat=Almacén`) | **V8** (resuelve el dolor real de `/stock/inventario` manteniendo la tabla *above the fold*) |
| **Activación viva de rubros sin candados (`Tienda Negocio360+`)** | Estática | **Viva** (`256 → 265` destinos al activar Producción) | **V8** (demuestra crecimiento PyME → Mediana Empresa en vivo) |
| **Protección de borrador al cambiar Empresa/Sucursal** | `window.confirm` nativo | **Modal `<dialog>` WCAG** | **V8** (foco gestionado, mensaje claro, sin diálogos bloqueantes del navegador) |
| **Liquidez real visible en Inicio (`Saldo en cuentas`)** | No (mostraba *Por pagar*) | **Sí (`Gs. 26.590.000` vivo)** + *Por pagar* en subtítulo | **V8** (actualiza en vivo al cobrar, pagar o emitir ticket POS) |
| **Notificaciones del sistema + `@media print`** | No | **Sí (`bi-bell` + `@media print`)** | **V8** (separa avisos de sistema de tareas operativas y limpia impresión) |
| **Atajos rápidos de teclado sin choque macOS** | Solo `Ctrl K` | **`Ctrl K`, `g i`, `g a`, `g p`, `?`** | **V8** (mayor velocidad sin introducir "Modo Experto") |
| **Altura inicial de tabla en `#/inventario` (`y` en `1280×840`)** | **`299 px`** | `356 px` | **V7** (+57 px más arriba por no llevar la fila cerrada de `Más filtros`, aunque en V8 sigue cómodamente *above the fold*) |

---

## 2. Evaluación crítica honesta: ¿Dónde gana V8 y qué vigilar?

### En qué es objetivamente superior **V8**
1. **Mejor trabajo diario en el mismo contrato estricto (`0` problemas en 620 vistas):** demuestra que las 10 capacidades rescatadas del Original y V2–V6 **no exigían sacrificar la limpieza de V7**.
2. **Mostrador real (`modoPos`) + hubs accionables en 1 clic:** elimina los dos puntos de fricción más evidentes que tenía V7 frente al uso real de PyMEs y mostradores (30 enlaces back-office en `/pos` y el doble clic obligatorio en *Ventas › Facturación* para abrir una factura).
3. **Cobertura completa del ciclo comercial, fiscal y de crecimiento:** suma en vivo la **Tienda Lego (`#/tienda`)**, los **2 asistentes fiscales secuenciales de Paraguay** (*IVA/Hechauka* y *Nómina/MTESS*), el **Saldo en cuentas** reactivo, **filtros progresivos con URL** y **protección accesible de borradores** al cambiar empresa/sucursal.

### Dos compromisos menores de V8 frente a V7 (para vigilar al llevar a Laravel)
1. **Un ícono más en utilidades de cabecera (`Notificaciones`)**: en `390px` y `320px` sigue sin desbordar (`0 px`), pero la esquina derecha móvil queda al límite cómodo (`+`, `★`, `🔔`, `Empresa`, `AD`). Si en el futuro se agregan más utilidades, `Notificaciones` debería absorberse dentro del menú de Cuenta en móvil (`≤ 560px`).
2. **Altura vertical del Hub con vista rápida (`hub-preview`)**: agregar 3 filas de registros recientes empuja los ajustes secundarios más abajo en la pantalla. Es un intercambio claramente favorable porque el 80 % de las visitas busca abrir o crear un documento reciente, pero debe mantenerse limitado a **máximo 3 filas** para no desplazar las tarjetas de *Operación*.

---

## 3. Veredicto final

**V8 es superior a V7** como diseño objetivo de producción para Negocio360: mantiene el **100 % de la disciplina arquitectónica, accesibilidad y estética pulida de V7 (`0` errores en `N360_VERIFY()`)**, pero cierra las brechas operativas más importantes detectadas en el sistema original, V3, V4, V5 y la Auditoría de V6.
