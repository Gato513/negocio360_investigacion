# Arquitectura UX V6 — "Un destino, un nombre, un lugar" (Sin menú lateral · 0 módulos ocultos)

> **Propósito:** definir una V6 que cumpla *de verdad* el objetivo que V5 persiguió (sencillo para una PyME desde el día 1, potente para una mediana empresa, sin sidebar, sin esconder módulos) y que lo haga de forma **limpia y verificable**, eliminando las familias de errores que la auditoría ([11-auditoria-maqueta-v5.md](./11-auditoria-maqueta-v5.md)) y el relevamiento posterior encontraron en V5.
>
> **Idea central:** V5 intentó guiar *agregando* capas (prioridad del día, acciones rápidas, pendientes, mapa de ciclos, stepper, puentes, dos modos, tres buscadores). Cada capa por separado era razonable, pero juntas generaron redundancia, sinónimos y contradicciones. **V6 guía *quitando*:** cada destino aparece una sola vez por vista, con un único nombre, y cada bloque de la pantalla cumple una función que ningún otro bloque cumple.

---

## 1. Catálogo de errores de V5 (relevamiento automatizado)

Recorrí con scripts sobre el DOM 12 vistas de V5 (Inicio en modo Guiado y en modo Experto, las 7 pestañas con tabla, una pestaña sin tabla, un rubro y el lanzador abierto), con rol Dueño y a 1280×768. Agrupé los errores en **14 familias**. Las familias E1 a E9 son "errores como estos": problemas de **arquitectura de información y lenguaje** que no aparecen en Lighthouse ni en una revisión visual rápida.

| # | Familia | Evidencia medida en V5 | Principio violado |
| :-- | :-- | :-- | :-- |
| **E1** | **El mismo destino repetido en la misma vista** | Inicio: **54 controles para 25 destinos (29 redundantes, 54 %)**. Stock ×5, Lanzador ×5, `/pos` ×4, Cobros ×4, Ventas ×4, Compras ×4, Contabilidad ×4. En cada módulo, la pantalla de crear aparece ×3 (CTA "+ Registrar Venta", tarjeta "Registrar Venta" y "Exportar Excel"). | NN/g *Duplicate Links*; *Cognitive Strain* #3 |
| **E2** | **Sinónimos: un destino con varios nombres** | **27 destinos con 2 a 7 etiquetas distintas.** Ventas › Facturación se llama "Ventas", "Emitir factura", "Facturar / POS", "Facturar", "Ver ventas y cobranzas origen" y "Revisar comprobantes de Ventas". Contabilidad › IVA se llama "Libro IVA", "Libro Compras", "IVA y Hechauka" y "Ver impacto en Libro de Ventas". | NN/g *consistent labeling* / *UI copy*; Nielsen #4 |
| **E3** | **Homónimos: un nombre con varios destinos** | "Exportar Excel" lleva a **6 destinos distintos**, todos pantallas de *crear*. "RRHH y Nómina" y "Producción y Taller" abren el módulo en un lugar y el lanzador en otro. | Nielsen #4; *information scent* |
| **E4** | **Doble nombre para la misma sección** | **16 secciones** se llaman distinto en la pestaña y en el título. Por ejemplo, "Personal" en la pestaña y "Empleados y Selección" en el título; "Facturar" y "Operación y Facturación". | NN/g *UI copy* |
| **E5** | **Varios buscadores con alcances distintos a la vez** | En cada módulo hay **3 campos**: global "Buscar 277", "Filtrar dentro de Ventas…" y "Buscar cliente, RUC o factura…". En el lanzador, un 4.º. | Paleta de comandos única; NN/g *search scope* |
| **E6** | **Un verbo para dos conceptos** | "Fijar" significa ★ Favoritos (pantallas) y también 📌 "Fijar en barra" (áreas). Los favoritos aparecen en **3 superficies** (franja de Inicio, popover y lanzador). | Un solo guardado manual (Power Apps); NN/g *customization* |
| **E7** | **Modos superpuestos y contradictorios** | Hay 3 conmutadores (Guiado/Experto, Vista Guiada/Mapa Completo y Alias) que dan 8 combinaciones. Medido: en modo **Experto, el botón "Vista Guiada" sigue marcado como activo** aunque la guía está apagada. | Nombrar los modos por su efecto; Nielsen #1 |
| **E8** | **Metadatos técnicos en la interfaz del usuario final** | "277" aparece en 11 textos, además de "+5 alias", la cantidad de pantallas por pestaña, "Buscar 277", "Mapa Completo (277)" y `can:`/N1/`Submodulo_ID` en el modo mapa. | Mostrar folios y estados del negocio, no IDs internos |
| **E9** | **Al entrar a un módulo no se cae en el paso 1** | Ventas abre en el **paso 2** del stepper y Finanzas, en el **paso 4**. | Consistencia entre el modelo mental y el sistema |
| E10 | Dos enlaces a Inicio por vista | Marca ("Negocio") y breadcrumb "Inicio", en todas las vistas de módulo. | NN/g *Homepage links* |
| E11 | Inicio no filtra por rol | Entre 7 y 19 controles sin salida por rol (auditoría H-01). | ISO 9241-110, adecuación a la tarea |
| E12 | Sin URL ni historial | Atrás sale de la aplicación y no se puede compartir un enlace (H-05). | SAP Fiori *Navigation*: URL compartible y Atrás coherente |
| E13 | 80/20 sin datos de uso | 18 de 38 pestañas muestran como "esencial" las 4 primeras rutas (H-03). | NN/g *Progressive Disclosure* |
| E14 | Accesibilidad A y móvil | 2.1.1, 4.1.2, 2.5.3; pestañas inaccesibles a 390 px (H-02, H-04, H-07, H-08). | WCAG 2.2 |

*Nota de método:* este relevamiento considera que un enlace a la **raíz** de un módulo lleva a su sección por defecto. Por eso Inicio da 54 controles y 25 destinos, mientras que H-13 de la auditoría da 53 y 31: allí la raíz y la sección se contaron como destinos distintos. Las dos mediciones llevan a la misma conclusión.

**Causa raíz común:** V5 **no tiene una fuente única de destinos y etiquetas**. Cada bloque (`ROLE_PRESETS.tasks`, `BUSINESS_CYCLES`, `pendientes`, `MODULE_BRIDGES`, `MODULE_FLOW_TABS`, las CTA) define a mano su destino y su texto. Por eso, por construcción, aparecen sinónimos, homónimos y repeticiones. **V6 ataca la causa, no los síntomas** (§5).

---

## 2. Qué dice la investigación (síntesis)

| Fuente | Regla que adopta V6 |
| :-- | :-- |
| **NN/g, *The Same Link Twice on the Same Page* (Loranger, 2016)** y ***Four Dangerous Navigation Approaches* (Cardello, 2013)** | Cada copia de un enlace suma una opción más, compite por la atención y obliga a recordar si ya se vio. Con seguimiento ocular, los usuarios leen las dos listas porque no saben que son iguales. Solo se justifica repetir si hay evidencia, si las copias están lejos y si no se ven juntas. |
| **WCAG 2.4.5 *Multiple Ways* (AA)** | Hacen falta **al menos 2 mecanismos distintos** para llegar a cada página (navegación y búsqueda, o directorio y búsqueda). *Varios caminos* sí; *el mismo enlace repetido* no. |
| **NN/g, *Hamburger Menus and Hidden Navigation* (Pernice y Budiu, 2016, 179 participantes)** | En escritorio, la navegación oculta se usó en el **27 %** de los casos y la visible en el **48 %**. Conclusión para V6: **los módulos core siguen visibles en la barra**. Se descarta el modelo "solo lanzador" de Odoo. |
| **SAP Fiori (*Navigation*, *Shell Bar*, *My Home*, *Object Page*)** | Centro y radios: la barra orienta, el Inicio sirve para trabajar y los objetos tienen ficha propia con acciones hacia el proceso siguiente. **Cada vista tiene URL y Atrás funciona.** My Home separa *pendientes*, *accesos* e *indicadores* y limita los accesos a 8. |
| **Odoo 17/18** | La barra muestra **solo las secciones del área activa**. Elegir área y trabajar dentro de ella son dos decisiones separadas. `Ctrl/Cmd+K` busca menús. |
| **Dynamics 365 / Power Apps** | Mapa explícito *áreas → grupos → destinos* separado de las pantallas. Los espacios de trabajo distinguen *My work* (acción) de *Analytics* (estado). **Recientes** es automático y **Favoritos** es manual: un solo guardado. |
| **NetSuite, Xero y QuickBooks** | La cabecera concentra **Buscar** y **+ Crear** (*Create New*). El Inicio es un resumen por rol. QuickBooks unificó la búsqueda y la creación en un solo punto. |
| **GitHub Command Palette** | Una sola entrada y un atajo. Un mismo resultado mezcla **Pantallas, Acciones y Registros**, y cada resultado indica su tipo. |
| **Findlater y McGrenere, CHI 2004 (27 participantes)** | Los menús **estáticos** fueron más rápidos que los adaptativos, y los usuarios prefirieron adaptarlos **ellos mismos**. NN/g agrega que la mayoría casi nunca personaliza. Conclusión para V6: **el mapa queda fijo, el primer uso funciona sin configurar nada y los favoritos son opcionales.** |
| **NN/g, *8 Guidelines for Complex Apps*** | Recorridos flexibles: el asistente paso a paso se reserva para procesos realmente lineales. La información secundaria se muestra sin salir de la pantalla (ficha o inspector). |

---

## 3. Contrato de diseño V6 (reglas verificables)

1. **R1 · Un destino, un nombre.** Cada destino tiene **una** etiqueta canónica que se usa en la barra, el directorio, la búsqueda, el título de la página y la pestaña. 0 sinónimos, 0 homónimos.
2. **R2 · Una aparición visible por vista.** En una misma pantalla, cada destino aparece **una vez**. Excepciones admitidas: (a) un enlace a un **subconjunto filtrado** es otro destino (por ejemplo, `Cobros vencidos (2)` → `/cobros?estado=vencido`); (b) los menús cerrados y la paleta no cuentan; (c) la navegación global y la navegación local, que son mecanismos distintos (WCAG 2.4.5).
3. **R3 · Cada bloque, una función.** **Navegar** se hace en la barra, el directorio y la búsqueda; **actuar**, con botones de acción y **+ Crear**; **ver el estado**, con indicadores y pendientes. Un bloque no hace la función de otro.
4. **R4 · Un solo buscador global** (paleta `⌘K` con Pantallas, Acciones y Registros) y como máximo **un filtro por lista**, con su alcance en el nombre: "Filtrar facturas…".
5. **R5 · Un solo guardado manual:** ★ Favoritos. Recientes es automático. Desaparece "Fijar en barra".
6. **R6 · Sin modos.** No hay Guiado/Experto ni Vista/Mapa. La guía aparece en el contexto (lista de primeros pasos para empresas nuevas, estados vacíos que enseñan y el "siguiente paso" en la ficha del documento) y la velocidad viene de los atajos. El mapa técnico de las 277 rutas pasa a una página de administración.
7. **R7 · Lenguaje de negocio.** No se muestran cantidades de rutas, alias, niveles ni permisos. Sí se muestran folios, estados, montos y vencimientos.
8. **R8 · URL primero.** Cada área, sección y documento tiene su URL. Atrás funciona y los enlaces se pueden compartir. El traspaso de contexto viaja en la consulta (`/cobros/crear?venta=49`).
9. **R9 · El rol filtra lo que se ofrece, no el mapa.** El directorio muestra todas las áreas que el rol tiene permitidas, sin candados. Ningún control lleva a un destino sin permiso.
10. **R10 · Al entrar a un área se cae en la primera sección de su menú local,** y ese menú está ordenado según el proceso.
11. **R11 · Accesibilidad WCAG 2.2 AA:** todo se puede operar con teclado, la etiqueta visible está incluida en el nombre accesible y se usan patrones ARIA correctos o HTML semántico.

---

## 4. Arquitectura V6

### 4.1 Barra global (`#102A3B`, 54 px, una sola línea)
```text
[⊞ Áreas] [⬡ Negocio360] | Ventas · Catálogo · Compras · Stock · Finanzas · Contabilidad · [Rubros de la empresa] |  [🔍 Buscar  ⌘K] [+ Crear ▾] [★] [🔔] [Cuenta ▾]
```
- **Módulos core visibles** (navegación global visible: 48 % de uso contra 27 % de la oculta). Se muestran los que el rol tiene permitidos.
- **Rubros de la empresa:** el administrador los define en *Configuración › Rubros activos*, no cada usuario. Con 1 rubro aparece como ítem directo. Con 2 o más, se muestra un único desplegable **"Rubros ▾"** que lista *solo esos rubros*. Los demás rubros siguen en ⊞ Áreas (0 ocultos).
- **⊞ Áreas** es el **único** disparador visible del directorio (también con `⌘M`). Se elimina "Todas las áreas (⌘M)", "+8 Áreas ▾", "Explorar todas las áreas" y el nodo "16 Áreas ERP".
- **+ Crear ▾** reemplaza a las "acciones rápidas": es un menú de creación filtrado por rol (Venta, Cobro, Compra, Producto, Transferencia…). Al estar cerrado, no duplica las acciones de cada módulo.
- **POS deja de ser un botón aparte en la barra.** Es la primera opción de "+ Crear" para Cajero y Dueño, y en móvil es el botón de rol (§4.6). Con esto, las 4 copias de `/pos` pasan a 1.
- **Empresa · Sucursal** pasa a la cuenta, como chip `Casa Matriz ▾` junto al avatar. Está siempre visible y se libera la franja contextual.
- Sin breadcrumb "Inicio": la marca es el único enlace a Inicio (E10).

### 4.2 Franja contextual (`#FFFFFF`, 46 px): solo navegación local
```text
Ventas  |  Presupuestos y pedidos · Facturación · Caja (POS) · Comisiones · Reportes · Más ▾          [+ Nueva venta]
```
- Muestra **las secciones del área activa, ordenadas según el proceso** (modelo Odoo). No hay pasos numerados ni flechas: el orden ya cuenta el flujo, sin convertirlo en un asistente.
- Al entrar a un área se cae en **la primera sección** (R10).
- Una sola acción principal del área, con el mismo nombre que en "+ Crear" (R1).
- Es HTML semántico: `<nav aria-label="Secciones de Ventas">` con `aria-current="page"`, sin `role="tablist"` (R11).
- **≤ 768 px:** se convierte en un selector `Sección: Facturación ▾` de ancho completo (corrige E14 y H-04).

### 4.3 Inicio por rol: 3 bloques, 3 funciones
| Bloque | Función | Contenido | Qué desaparece de V5 |
| :-- | :-- | :-- | :-- |
| **1. Para hacer ahora** | Acción | Cola priorizada del rol. El primer ítem destaca como "Prioridad" (la NBA es la cabeza de la cola, no un bloque aparte). Cada ítem abre **su subconjunto**: `2 cobros vencidos → /cobros?estado=vencido`. | NBA separada, pendientes duplicados, acciones rápidas |
| **2. Cómo va el negocio** | Estado | 3–4 indicadores **del rol**, con período. Cada uno abre su informe de detalle. | — |
| **3. Volver a lo tuyo** | Retomar | **Recientes** (automático, 5) y **Favoritos** (manual) en una sola lista sin repetidos. | Franja de favoritos, tarjetas de módulos, mapa de ciclos como botones |

- **Primeros pasos** (lista descartable) solo aparece mientras la empresa no completó la configuración inicial, y en lugar del bloque 2.
- **El mapa de ciclos O2C/P2P no se pierde: se convierte en la organización del directorio ⊞ Áreas** (§4.4). Enseña cómo se conectan las áreas sin duplicar botones en Inicio.
- Objetivo medible: **≤ 15 controles con destino y 0 redundantes** en el Inicio del Dueño (V5: 54 y 29).

### 4.4 Directorio ⊞ Áreas (el mapa completo, una sola vez)
- Las **16 áreas siempre visibles**, sin búsqueda ni filtros previos, **agrupadas por ciclo de negocio**: *Vender y cobrar* (Catálogo, Ventas, Finanzas › Cobros), *Comprar y abastecer* (Compras, Stock, Finanzas › Pagos), *Controlar* (Contabilidad, Finanzas, RRHH), *Rubros* (los 8) y *Administración* (Configuración, Tienda+).
- Cada área se puede expandir y muestra **sus secciones y pantallas** (las 277 se alcanzan navegando, no solo buscando: WCAG 2.4.5).
- Sin botones "Fijar en barra" (R5). Tienda+ vuelve a ser solo la tienda comercial de capacidades.

### 4.5 Paleta `⌘K`: el único buscador
- Resultados en 3 grupos: **Pantallas** (con `Área › Sección`), **Acciones** ("Nueva venta", "Registrar cobro") y **Registros** (facturas, clientes y productos por folio, RUC o SKU).
- Hay **sinónimos de búsqueda** en el catálogo ("CxC" → Cobros, "Hechauka" → IVA), así que no hace falta que la etiqueta visible incluya jerga.
- En las listas, un solo campo: **"Filtrar facturas…"**. Se elimina "Filtrar dentro de Ventas…" (E5).

### 4.6 Ficha del documento (OOUX, con URL)
- Al tocar una fila se abre la ficha (`/ventas/{id}`), como panel lateral derecho temporal o como página. La fila contiene un **enlace real** al folio, así que se puede usar con teclado.
- La ficha muestra estado, datos y **acciones del proceso siguiente con el mismo nombre que en "+ Crear"**: `Registrar cobro`, que lleva a `/cobros/crear?venta=49` con los datos precargados. Reemplaza a los "puentes" genéricos al pie del módulo y al stepper.
- Los asistentes paso a paso se reservan para procesos realmente lineales: **Cierre de IVA mensual, liquidación de nómina y puesta en marcha de la empresa**.

### 4.7 Móvil (390 px)
- Barra inferior de 4 botones: **Inicio · Áreas · [Acción del rol] · Buscar**, donde la acción del rol es POS, Nueva venta, Recepción, IVA o Nómina según el caso. "+ Crear" y la cuenta van en el encabezado.
- Navegación local con selector de sección (§4.2). Se puede llegar a cualquier sección en **≤ 2 toques** desde el área.

---

## 5. Fuente única de verdad: `config/navegacion.php`

Elimina la causa raíz de E1 a E4. Cada destino se declara **una sola vez**:
```php
'ventas.facturacion' => [
    'ruta'       => 'ventas.index',            // ruta nombrada real
    'etiqueta'   => 'Facturación',             // ÚNICA etiqueta (R1)
    'area'       => 'ventas', 'orden' => 2,   // orden de proceso (R10)
    'accion'     => ['etiqueta' => 'Nueva venta', 'ruta' => 'ventas.create'],
    'sinonimos'  => ['factura', 'comprobante', 'timbrado'],
    'esencial'   => ['dueno', 'cajero', 'vendedor'],  // N1 por rol, con datos
    'permiso'    => 'ventas.ver',
],
```
Todos los componentes Blade (`<x-barra-global>`, `<x-nav-local>`, `<x-directorio-areas>`, `<x-paleta>`, `<x-crear>`, `<x-inicio-rol>`) **leen solo de aquí**. Ninguno escribe etiquetas ni rutas a mano. Las 277 rutas de `06-mapa-nuevo-menu-ux.csv` se migran a este catálogo.

**Pruebas automáticas (PHPUnit y Dusk) que hacen cumplir el contrato:**
- `NavegacionCatalogoTest`: cada ruta de `routes/web.php` tiene una entrada; no hay dos destinos con la misma etiqueta (E3); no hay entradas sin área.
- `RedundanciaVistaTest` (Dusk): en cada vista principal y para cada rol, **0 destinos duplicados visibles** fuera de las excepciones de R2, y **0 controles hacia áreas sin permiso** (E11). Se basa en el script `crawl.js` de esta investigación.
- `EtiquetaConsistenteTest`: el texto de cada enlace a un destino coincide con la etiqueta canónica o con su acción (E2, E4).
- `HumoRutasTest` (existente): 277/277 siguen respondiendo.

---

## 6. Criterios de aceptación de V6 (medibles con el mismo método de la auditoría)

| Métrica | V5 medido | **Meta V6** |
| :-- | :-: | :-: |
| Controles redundantes en Inicio (Dueño) | 29 de 54 (54 %) | **0** de ≤ 15 |
| Destinos con más de una etiqueta | 27 | **0** |
| Etiquetas con más de un destino | 3 | **0** |
| Secciones con nombre distinto en pestaña y título | 16 | **0** |
| Buscadores simultáneos por vista de módulo | 3 | **1 global + ≤ 1 filtro de lista** |
| Conceptos de "guardar o fijar" | 2 (★ y 📌) | **1** (★) |
| Conmutadores de modo | 3 | **0** |
| Textos con metadatos técnicos | ≥ 11 | **0** |
| Controles sin salida por rol en Inicio | 7–19 | **0** |
| Áreas que no abren en su primera sección | 2 de 7 | **0** |
| Rutas alcanzables desde el directorio (sin buscador) | parcial | **277/277** |
| Atrás y URL compartible | ❌ | ✅ |
| Fallas WCAG de nivel A | 3 criterios | **0** |
| Secciones alcanzables en móvil | 1 de 5 visibles | **todas en ≤ 2 toques** |

---

## 7. Lo que V6 sacrifica, y cómo se valida

- **Menos guía visible permanente** (sin mapa de ciclos en Inicio, sin stepper ni puentes). *Riesgo:* el usuario novato pierde orientación. *Mitigación:* primeros pasos, estados vacíos que enseñan, el ciclo como organización del directorio y el siguiente paso dentro de la ficha. *Validación:* éxito en tareas de usuarios novatos, V5 contra V6.
- **Sin modo Experto.** *Riesgo:* el operador frecuente pierde densidad. *Mitigación:* la interfaz ya no tiene ruido que esconder; `⌘K`, Recientes y Favoritos aceleran. *Validación:* tiempo por tarea de usuarios frecuentes.
- **Rubros en la barra definidos por el administrador y no por cada usuario.** *Riesgo:* menos control individual. *Mitigación:* ★ Favoritos para lo personal.

**Prueba comparativa V5 contra V6** (5 usuarios por rol Dueño, Cajero y Contador, con tareas O2C y P2P reales): éxito sin usar el buscador, tiempo, clics, retrocesos, **dudas entre etiquetas** (pensando en voz alta), SEQ por tarea y SUS. V6 se aprueba si no empeora el éxito de los novatos y mejora el tiempo y los retrocesos.

---

## 8. Plan de construcción

1. **Catálogo** `maqueta-panel-v6/nav-catalog.js`: espejo de `config/navegacion.php`, generado desde `catalog-data.js` con etiquetas canónicas revisadas (resuelve E2, E3 y E4 antes de tocar la interfaz).
2. **Maqueta V6** (HTML + CSS + JS, con rutas reales en la URL mediante `history.pushState` para simular el MPA): barra global, navegación local, Inicio de 3 bloques, directorio por ciclos, paleta, "+ Crear" y ficha del documento.
3. **Arnés de verificación** (`maqueta-panel-v6/tests/`): los scripts de esta auditoría (`crawl.js`, `deadends.js`, `reach.js`) convertidos en comprobaciones de la tabla §6.
4. **Prueba con usuarios** V5 contra V6 (§7).
5. **Traducción a Laravel** por sprints: catálogo y pruebas → barra y navegación local → paleta y "+ Crear" → Inicio por rol → fichas de documento.
