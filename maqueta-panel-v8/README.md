# Negocio360 — Maqueta UX V8 (Consolidación Final sobre V7)

> **Base:** conserva el **100 % de la arquitectura, el contrato `R1–R11`, el estilo `negocio360.css` y el verificador `N360_VERIFY()` de [maqueta-panel-v7](../maqueta-panel-v7/README.md)**, incorporando las **10 mejoras justificadas** rescatadas del sistema original y V2–V6 ([13-consolidacion-v8-herencia.md](../13-consolidacion-v8-herencia.md)).

## Cómo ejecutarla

```bash
python3 -m http.server 8769 --directory maqueta-panel-v8
```

Abrir **http://127.0.0.1:8769/** *(sus datos usan el prefijo `n360v8:*` en `localStorage`, por lo que puede compararse lado a lado con V7 en otro puerto sin interferencias)*.

## Qué suma V8 sobre V7 (con `0` problemas en `N360_VERIFY()`)

1. **`modoPos` inmersivo en `#/caja`** (Original): pasa de `30` enlaces de back-office en cabecera a **`1`** (*Salir del mostrador*), con estado de turno y sucursal visibles.
2. **Vista rápida de registros en vivo en los 7 hubs operativos** (V4/V5): abre una factura, pedido u orden en **1 clic** (vs. `2` en V7) sin duplicar enlaces.
3. **`Tienda Negocio360+` interactiva (`#/tienda`)** (V3): activa o desactiva los 8 rubros por empresa en vivo sin candados.
4. **Filtros progresivos en 2 niveles (`Más filtros`)** (V5): implementados en `#/inventario` y `#/facturas` con persistencia en URL y restauración con Atrás.
5. **Asistentes fiscales lineales de 3 pasos** (V6 §4.6): **Cálculo mensual de IVA / Hechauka** (`#/iva-cierre`) y **Salarios / Libros MTESS** (`#/nomina-cierre`).
6. **KPI reactivo `Saldo en cuentas`** (Original): refleja cajas y bancos en tiempo real al registrar cobros, pagos o tickets POS.
7. **Avisos del sistema (`bi-bell`) y estilos `@media print`** (Original): canal separado de la cola operativa e impresión limpia de fichas y comprobantes.
8. **Separación de madurez en hubs** (V2): pantallas secundarias o en evolución pasan a *Ajustes y opciones avanzadas* sin mostrar etiquetas técnicas.
9. **Protección accesible de borradores (`<dialog id="confirm-ctx">`)** (Auditoría V6 C2): reemplaza `window.confirm` al cambiar empresa/sucursal con cambios sin guardar.
10. **Atajos seguros de teclado (`g i`, `g a`, `g p`, `?`)**: sin colisiones con macOS ni campos de texto.

## Verificación en Chromium

- **`N360_VERIFY()`:** **`620` vistas / `28` combinaciones** → **`0` destinos repetidos · `0` enlaces sin permiso · `0` nombres distintos · `0` metadatos técnicos · `0` problemas**.
- **Reflujo:** `0 px` de desbordamiento horizontal en `320px`, `390px`, `1127px`, `1280px` y `1366px`.
- Comparativa completa frente a V7 en [14-comparativa-v7-vs-v8.md](../14-comparativa-v7-vs-v8.md).
