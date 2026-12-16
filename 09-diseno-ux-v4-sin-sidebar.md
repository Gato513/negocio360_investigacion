# Arquitectura UX V4 — Diseño ERP Sin Menú Lateral (PyME + Mediana Empresa)

> **Restricción de negocio mandatoria:** Negocio360 **no debe tener menú lateral (sidebar)** en escritorio ni en móvil. Al mismo tiempo debe mantener el **100 % de sus 277 pantallas reales** (33 submódulos, cumplimiento SET/DNIT, Hechauka, MTESS, CPP y packs verticales) con una experiencia tan limpia y manejable como **BIMS** para PyMEs y tan potente como un ERP de mediana empresa.

---

## 1. Investigación de patrones ERP sin menú lateral

La investigación sobre arquitecturas ERP empresariales sin sidebar —**Odoo (App Switcher + barra superior contextual)**, **SAP Fiori Launchpad (Shell Bar + Launchpad Grid)**, **Microsoft Dynamics 365 Business Central (Waffle Launcher + barra de módulo)** y **BIMS Paraguay (menú superior minimalista + BIMS+ modular)**— converge en **5 reglas de oro**:

1. **Separación estricta entre Módulos y Utilidades (Ley de Hick):** la barra superior nunca debe superar **5 a 7 pilares visibles** en línea. Cuando una empresa escala de 6 a 15+ módulos, **nunca** se apilan en una segunda fila horizontal ni se ocultan en un menú hamburguesa en escritorio.
2. **Lanzador Visual de Aplicaciones (`⊞ Módulos` / `⌘ M`):** en lugar de un sidebar vertical, los ERPs sin sidebar usan un **App Switcher en grilla** (estilo Odoo / Microsoft 365 / SAP Fiori) que escala de 6 a 25+ módulos con nombre propio, ícono y descripción, sin saturar la barra superior.
3. **Orientación espacial mediante Franja Contextual (Capa 2):** al eliminar el sidebar, el usuario puede perder la noción de *"¿dónde estoy?"*. Se resuelve con una **franja secundaria fija (`44px`)** inmediatamente debajo del encabezado que muestra:
   - En **Inicio**: la **Barra de Favoritos Fijados (`★`)** + selector de empresa/sucursal (preservando la velocidad de V3 sin usar sidebar).
   - Dentro de **cualquier módulo**: breadcrumb + **pestañas horizontales del subproceso** (*Operación, Pedidos, POS, Reportes, Configuración*) + CTA principal.
4. **Paleta de Comandos Global (`⌘ K`) como autopista para usuarios expertos:** contadores, encargados de depósito y administradores saltan directo a cualquiera de las **277 rutas** (`/hechauka`, `/pos`, `/rrhh/libros`) sin navegar menús.
5. **100 % de ancho horizontal para datos ERP:** eliminar el sidebar libera **`256px` permanentes** de ancho útil para tablas densas (Libros IVA, Inventario por Depósito, Conciliación Bancaria, Planillas MTESS), superando incluso a un sidebar colapsado.

---

## 2. Evolución arquitectónica: Original vs. V2 vs. V3 vs. V4

| Dimensión | Original (Actual) | Maqueta V2 (Top-Nav básico) | Maqueta V3 (Sidebar colapsable) | **Maqueta V4 (Cero-Sidebar Enterprise)** |
| :--- | :--- | :--- | :--- | :--- |
| **Menú lateral (Sidebar)** | Sí (fijo, 14 acordeones, 272 opciones) | No | Sí (`256px` / `68px`) | **No (0 px de sidebar en desktop y móvil)** |
| **Ancho libre para tablas ERP** | ~78 % | 100 % | ~80 % (94 % colapsado) | **100 % siempre** |
| **Escalabilidad PyME → Mediana (15 espacios)** | Saturado desde Día 1 | Limitada (`Verticales (N)` genérico) | Alta (vertical) | **Alta (`⊞ Módulos` App Switcher + 6 Core directos + chip rubro activo)** |
| **Cobertura de rutas reales** | 277 (con 14 pares duplicados) | Muestra parcial | 277 / 277 | **277 / 277 (con 0 candados y alias preservados)** |
| **Favoritos fijables (`★`)** | No | No | En sidebar | **En Franja Contextual de Inicio + dentro de `⊞ Módulos`** |
| **Módulos no contratados** | Candados `bi-lock` en todo el menú | Ocultos | Ocultos (`Tienda+`) | **Ocultos (`Tienda+` en vivo, 0 candados)** |
| **Alineación con BIMS + pedido del jefe** | Baja | Parcial | Rechazada por usar sidebar | **100 % alineada** |

---

## 3. Anatomía del Shell V4 (3 Capas)

```text
┌───────────────────────────────────────────────────────────────────────────────────────┐
│ CAPA 1 · BARRA GLOBAL OSCURA (#102A3B · 54px · 1 sola línea sin desbordamiento)       │
│ [⊞ Módulos] [N360] | Ventas · Catálogo · Compras · Stock · Finanzas · Contabilidad    │
│                     [+8 Rubros]        [Punto de venta] [Buscar ⌘K] [Tienda] [⚙] [AD] │
├───────────────────────────────────────────────────────────────────────────────────────┤
│ CAPA 2 · FRANJA CONTEXTUAL (#FFFFFF · 44px · ancho 100 %)                             │
│ • En Inicio:   [Empresa/Sucursal ▾]  |  ★ Registrar Venta · ★ Inventario · ★ Balances │
│ • En Módulo:   Inicio / Ventas  |  [Operación] [Pedidos] [POS] [Reportes] [Config]    │
├───────────────────────────────────────────────────────────────────────────────────────┤
│ CAPA 3 · LIENZO 100 % FULL-WIDTH (hasta 1520px · sin panel lateral)                   │
│ • Inicio:      Pendientes de hoy + 4 KPIs (según rol) + Launchpad de Espacios Activos │
│ • En Módulo:   Vista Cliente (tabla ERP full-width + accesos humanos)                 │
│                o Modo Auditoría (todas las rutas, permisos can: y niveles N1/N2/N3)   │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

### Reglas de presupuesto horizontal (verificadas para `1127px`, `1280px` y `1440px+`)
- **Nunca se rompe en 2 líneas:** entre `1127px` y `1320px`, el botón `Punto de venta` se compacta a `POS`, el buscador a `⌘ K` y el avatar oculta el nombre largo manteniendo el círculo con iniciales y tooltip de rol.
- **Selector de Empresa / Sucursal:** ubicado en la **Franja Contextual (Capa 2)** cuando estás en `Inicio` y accesible en 1 clic desde el menú superior de contexto, liberando `180px` en Capa 1.
- **Móvil (`390px`):** cero menú lateral; topbar mínimo (`⊞`, `N360`, Notificaciones, Avatar) + **barra inferior fija de 4 acciones** (`Inicio`, `Módulos`, `POS`, `Buscar 277`).

---

## 4. Dos modos de lectura integrados en Maqueta V4

Para resolver el hallazgo crítico detectado en V3 (las etiquetas técnicas son útiles para desarrolladores pero confunden al cliente final), la maqueta V4 incluye un conmutador directo en los módulos:

1. **Vista Cliente (por defecto):** muestra el módulo tal como lo vería un usuario real de PyME o mediana empresa:
   - En la pestaña principal de los módulos operativos clave (*Ventas, Compras, Stock, Finanzas, Contabilidad*), incluye una **vista previa de tabla ERP a ancho completo (`100 %`)** para demostrar el espacio real ganado sin sidebar.
   - Las accesos secundarios muestran **descripciones claras en lenguaje de negocio** en lugar de rutas `/url` y permisos `can:...`.
2. **Modo Auditoría (277 rutas):** activa los metadatos verificados del repositorio (`N1/N2/N3`, `Submodulo_ID`, permiso `can:`, URL real de `routes/web.php`, badge `parcial` y el conmutador para inspeccionar los alias preservados).

---

## 5. Plan de implementación en Laravel/Blade (`negocio360`) sin romper rutas

1. **Sprint UX-1 (Shell sin sidebar + 0 candados):**
   - Reemplazar el layout lateral en `resources/views/layouts/app.blade.php` y `resources/views/components/menu-principal.blade.php` por la **Barra Global Oscura (Capa 1)** + **Modal App Switcher (`⊞ Módulos`)** + **Franja Contextual (Capa 2)**.
   - Corregir el renderizado de capacidades inactivas en `menu-principal.blade.php` (líneas 25 y 85–97) y `BuscarController.php` para **ocultar** packs no contratados en lugar de pintar candados `bi-lock`.
   - Mantener el 100 % de las rutas en `routes/web.php` intactas (`HumoRutasTest` en verde).
2. **Sprint UX-2 (Pestañas de Workspace + Favoritos por usuario):**
   - Crear tabla liviana `usuario_favoritos` (`user_id`, `ruta`, `orden`) para persistir los atajos `★` en la Franja Contextual y en `⊞ Módulos`.
   - Agregar el componente Blade `<x-workspace-tabs :modulo="..." />` sobre las vistas principales de los 6 espacios Core y los 8 packs de rubro.
3. **Sprint UX-3 (Paleta `⌘ K` + Roles Semilla):**
   - Conectar `⌘ K` al endpoint de búsqueda ya existente (`/buscar`) devolviendo rutas autorizadas según `can:` y `capacidad:` activas.
   - Sembrar los 6 perfiles de rol (*Dueño, Cajero, Vendedor, Depósito, Contador, RRHH*) sobre `tipos_usuario` sin modificar permisos actuales de clientes en producción.
