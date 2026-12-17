# Auditoría de la Maqueta UX V5.1 — ¿Cumple el objetivo para el que fue creada?

> **Objeto auditado:** `maqueta-panel-v5/` (V5.1) y sus documentos de diseño `10-diseno-ux-v5-flujo-organico.md` y `maqueta-panel-v5/README.md`.
> **Fecha:** 17/12/2026 · **Entorno:** Chromium (chrome-devtools), servidor local `python3 -m http.server`, viewports 390×844 (móvil real), 1127×768, 1280×768, 1366×768 y 1920×1080.
> **Método:** investigación de criterios → matriz de objetivos declarados → análisis estático del código → mediciones automatizadas en el navegador (scripts sobre el DOM y el estado `state`) → Lighthouse → inspección visual.

---

## 1. Criterios de auditoría (investigación previa)

Elegí cinco marcos complementarios. Cada uno cubre un ángulo que los otros no cubren:

| # | Marco | Por qué aplica a V5 | Qué mide aquí |
| :-- | :-- | :-- | :-- |
| **C1** | **Objetivos declarados de V5** (doc 10 y README §3–4) | Es la vara principal: *"¿cumple el objetivo por el cual fue creada?"* | 13 objetivos verificables (O1–O13, §2) |
| **C2** | **NN/g, *8 Design Guidelines for Complex Applications*** (Kaplan, 2020) | Un ERP con 277 pantallas es una "aplicación compleja": usuarios con distinto nivel de formación, flujos no lineales y traspasos entre roles | Reducir el ruido sin reducir la capacidad, recorridos flexibles, transición entre información primaria y secundaria, transición entre espacios de trabajo |
| **C3** | **NN/g, *Progressive Disclosure*** (≤ 2 niveles, etiquetas que digan qué esconden) **+ 10 heurísticas de Nielsen** con escala de severidad 0–4 | V5 declara apoyarse explícitamente en el 80/20 de NN/g | Profundidad de divulgación, criterio N1 vs. N2/N3, consistencia y prevención de errores |
| **C4** | **ISO 9241-110:2020** (adecuación a la tarea, autodescripción, conformidad con las expectativas, facilidad de aprendizaje, controlabilidad, robustez ante errores de uso, compromiso del usuario) | Es el estándar internacional de principios de interacción; sirve de control cruzado de las heurísticas | Controlabilidad (botón Atrás, URL), adecuación a la tarea por rol |
| **C5** | **WCAG 2.2 AA + patrones WAI-ARIA APG** (Tabs, Dialog, Disclosure) | V5 se presenta como "100 % accesible" | Teclado (2.1.1), nombre/función/valor (4.1.2), etiqueta en el nombre (2.5.3), foco visible (2.4.7), tamaño de objetivo (2.5.8), contraste (1.4.3) |

**Criterios que descarté o maticé:**
- **Ley de Miller (7 ± 2):** la literatura de HCI (Dix et al., *Human-Computer Interaction*) advierte que se aplica mal cuando se usa para limitar la cantidad de opciones de un menú: mide memoria de trabajo, no anchura de menú. La uso solo como guía de *agrupamiento*, no como tope. La **Ley de Hick** sí aplica, pero con un matiz: para usuarios expertos que ya saben qué buscar, mostrar todo a la vez puede ser más rápido. Por eso pesa más el conmutador Guiado/Experto que la cantidad exacta de ítems.
- **SUS, tasa de éxito por tarea, *first-click*, *tree testing*:** son los criterios correctos para validar un *flujo orgánico*, pero **requieren usuarios reales**. En esta auditoría no se pueden medir; los dejo como siguiente paso obligatorio (§7).
- **Fidelidad al código de producción** (tokens `--n360-*`, líneas de `menu-principal.blade.php`): **no la pude verificar**. El clon local `negocio360` no existe en esta máquina y el repositorio de GitHub devuelve 404 a un acceso anónimo.

**Escala de veredicto:** ✅ Cumple · 🟡 Cumple parcialmente · ❌ No cumple. **Severidad de hallazgos (NN/g):** 1 cosmético · 2 menor · 3 mayor · 4 catastrófico.

---

## 2. Resultado por objetivo declarado (C1)

| # | Objetivo declarado | Veredicto | Evidencia medida |
| :-- | :-- | :-- | :-- |
| O1 | 0 px de menú lateral (escritorio y móvil) | ✅ | Ningún elemento con forma de barra lateral en ninguno de los 5 viewports. |
| O2 | 0 módulos eliminados u ocultos; 277/277 rutas | ✅ con matices | `catalog-data.js` tiene 277 rutas (N1 30 · N2 133 · N3 114 · 11 alias). Navegando la UI con el rol Dueño se alcanzan **272/277** desde las vistas de módulo (con alias) y el resto desde Inicio, la cabecera o `⌘K`. `/asistente/ventas` (alias) solo es accesible desde `⌘K`. Ver H-09 sobre el mensaje "0 ocultas" con RBAC. |
| O3 | Barra global de 1 sola línea, sin recorte a 1127 px o más | ✅ | Matriz de 3 presets × 6 roles × 2 anchos (36 combinaciones): la cabecera mide siempre **54 px**, sin desborde horizontal y sin elementos fuera de pantalla. A 1127 px se oculta el texto de la marca y queda solo el hexágono (es intencional y no hay recorte). |
| O4 | Inicio: 1 *Next Best Action* + ≤ 5 acciones rápidas + KPIs sin scroll | ✅ | 6/6 roles con NBA propia; acciones rápidas 3–5 (≤ 5). KPIs: borde inferior a **544 px desde el inicio del shell** (606 px absolutos con la barra del simulador) a 1280×768. El README dice 528 px: la diferencia es menor, pero el dato publicado no coincide con lo medido. |
| O5 | Mapa interactivo de 3 ciclos (O2C / P2P / Dirección) | 🟡 | Hay 3 ciclos y 15 nodos clicables. **No filtran por rol** (ver H-01). |
| O6 | Inicio *guiado por rol* sin callejones sin salida | ❌ | **Entre 7 y 19 controles sin salida por rol** en Inicio (H-01). |
| O7 | Stepper de flujo en cada módulo | 🟡 | Stepper numerado solo en **7 de 15** módulos (`MODULE_FLOW_TABS`). Los otros 8 muestran "3 primeras pestañas + Más ▾" sin flujo. |
| O8 | 80/20 "Lo esencial del día (N1)" + acordeón "Más herramientas" | 🟡 | La reducción medida es de **52 %** de tarjetas visibles (127 de 262), no el "~70 %" que se declara. En **18 de 38 pestañas** no hay ninguna ruta N1 y lo "esencial" son simplemente *las 4 primeras* (`slice(0, 4)`); 11 pestañas no tienen separación. Contabilidad y RRHH tienen **0 rutas N1** (H-03). |
| O9 | Filtros progresivos en 2 niveles; tabla visible sin scroll | ✅ (en la maqueta) | 7/7 tablas tienen 3 controles básicos más "Filtros avanzados", y la primera fila queda visible sin scroll en las 7 a 1280×768. El nivel 2 es una nota de texto, no controles reales: el caso real de `/stock/inventario` (27 controles) **no está demostrado**, solo descripto. |
| O10 | Inspector OOUX + *handoff* precargado al módulo siguiente | 🟡 | El inspector abre en 7/7 tablas, pero el *handoff* precargado existe solo en **3/7** (Ventas→Cobros, Stock→OC, Compras→Recepción). En las otras 4 solo navega. Las filas **no son operables con teclado** (H-02). |
| O11 | Puentes orgánicos "¿Cómo seguís después?" | 🟡 | Hay puentes en **8 de 15** módulos. Faltan en Producción, Servicios, Proyectos/CRM, Suscripciones/E-Com, Créditos, Turismo y Configuración. Los puentes sí se filtran por rol (0 sin salida). |
| O12 | Empresa·Sucursal y ★ Favoritos persistentes en todo el ERP | ✅ durante la sesión | El selector está presente en Inicio y en todos los módulos; `Alt+F` funciona globalmente. Nada se guarda: ni `localStorage` ni URL (es esperable en una maqueta, pero ver H-05). |
| O13 | Modo Guiado ↔ Experto | ✅ | En Inicio baja de **31 a 10** controles y de **1031 a 760 px** de alto. En los módulos el modo Experto quita el stepper numerado, el 80/20 y los puentes. |
| O14 | Móvil 390 px adaptado por rol | 🟡 | Barra inferior con 4 objetivos de **44 px** y 3.er botón por rol correcto en 6/6 roles (POS/Ventas/Stock/IVA/RRHH/POS). Pero **las pestañas y el stepper del módulo quedan inaccesibles** a 390 px (H-04). |
| O15 | Lista para traducir a Laravel/Blade sin regresiones | 🟡 riesgo | Sin estado en la URL, inyección de HTML sin escapar y botones conectados a rutas equivocadas (H-05, H-06, H-10). |

**Balance:** 6 ✅ · 8 🟡 · 1 ❌ sobre 15 objetivos verificables.

### Veredicto global
**V5.1 cumple su objetivo *estructural*:** no hay menú lateral, no se elimina ningún módulo, la barra queda en una sola línea de 1127 px en adelante, el Inicio prioriza la acción del Dueño y existe un modo Experto real. El *shell* está validado y es una mejora sólida sobre V4.

**Todavía no cumple su objetivo *diferencial*:** el "flujo orgánico guiado" funciona de punta a punta solo para el **rol Dueño, en escritorio, en 7 módulos core y en 3 de 7 tablas**. Para los otros 5 roles, para los 8 módulos de rubro y en móvil, la guía es incompleta o lleva a callejones sin salida. El 80/20 no está respaldado por datos de uso en casi la mitad de las pestañas.

---

## 3. Hallazgos detallados (ordenados por severidad)

### H-01 · Inicio no está filtrado por rol: callejones sin salida · **Severidad 3** · C1-O6, Nielsen #5 (prevención de errores), ISO "adecuación a la tarea"
Los *Pendientes activos* (6 tarjetas fijas en el código) y los 15 nodos del *Mapa de ciclos* se dibujan igual para todos los roles. Al tocarlos aparece el aviso *"Tu rol no tiene permiso…"*.

| Rol | Controles sin salida en Inicio | Ejemplos |
| :-- | :-: | :-- |
| Dueño | 0 | — |
| Contador | 7 | "Stock bajo mínimo" → stock · nodo "Catálogo" · "Personalizar mi barra" → tienda |
| Cajero | 11 | "Libro IVA" → contabilidad · "Orden y Compra" → compras |
| Depósito | 14 | "Cobros vencidos" → finanzas · "Facturar / POS" → ventas |
| Vendedor | 16 | "Cobrar" → finanzas · "Recepción" → stock |
| RRHH | 19 | 5 de 6 pendientes y casi todo el mapa de ciclos |

Además, el pendiente "Sin caja abierta → /pos" se muestra a roles que tienen `showPos: false` (Vendedor, Depósito, Contador, RRHH). Esto contradice la promesa central de V5: *"el usuario sabe en 3 segundos qué hacer"*.
**Corrección:** filtrar `pendientes` y `BUSINESS_CYCLES[].steps` con `ROLE_PRESETS[role].allowed`. En los ciclos, mostrar los pasos ajenos como *"lo hace: Contador"* (contexto sin acción) en lugar de botones.

### H-02 · El Inspector OOUX no es operable con teclado · **Severidad 3** · WCAG 2.1.1 (A) ❌
Las filas `<tr data-inspect-key>` tienen `tabIndex = -1`, no tienen rol y no contienen ningún botón ni enlace. El único acceso al inspector, y por lo tanto al *handoff*, que es la pieza diferencial de V5, es con el mouse. El chip "Cobrar →" de la columna *Flujo* es un `<span>`, no un botón.
**Corrección:** convertir el chip de la columna *Flujo* en `<button>` que abra el inspector. No hace falta volver focusable la fila entera.

### H-03 · El 80/20 no tiene base empírica en el 47 % de las pestañas · **Severidad 3** · NN/g Progressive Disclosure, C1-O8
- Solo **30 de 277** rutas están marcadas como N1. Contabilidad (24 rutas) y RRHH (27) tienen **0 N1**, justamente los módulos principales de los roles Contador y RRHH.
- En 18/38 pestañas, "Lo esencial del día" son las 4 primeras rutas según el orden del catálogo (`renderModuleWorkspace`, `slice(0, 4)`). Ejemplo: en *Contabilidad › IVA y Hechauka*, lo "esencial" no proviene de ningún criterio de uso.
- NN/g es explícito: la divulgación progresiva solo funciona si **la división entre lo primario y lo secundario se basa en datos de frecuencia de uso**. Si no, se esconde justo lo que el usuario necesita.
**Corrección:** derivar N1 de los logs de acceso por ruta en producción (Laravel: `request()->route()->getName()` por usuario y rol durante 2–4 semanas) o, como mínimo, de una encuesta por rol. Asignar N1 por *rol* y no solo por ruta.

### H-04 · En móvil (390 px) desaparecen las pestañas y el stepper del módulo · **Severidad 3** · C1-O14, ISO "controlabilidad"
A 390 px, `.subbar-left` mide **61 px** con `overflow:auto` y contiene el breadcrumb (92 px) y 5 botones de pestaña (x = 127…766 px). Las 5 pestañas y "Más ▾" quedan recortadas, y el breadcrumb se lee "Inicio / Stoc". En móvil no hay forma visible de pasar de *Facturar* a *POS y Caja* dentro de Ventas (solo a través de `⌘K` o `Áreas`). El selector de sucursal de Inicio también aparece recortado.
**Corrección:** en ≤ 768 px, pasar las pestañas a una segunda fila con scroll horizontal visible o a un `<select>` "Paso: 2 · Facturar ▾".

### H-05 · Sin estado en la URL: el botón Atrás sale de la aplicación · **Severidad 3 en producción / 2 en la maqueta** · Nielsen #3, ISO "controlabilidad"
Medido: después de navegar Inicio → Stock → Compras, `history.length` y `location.href` no cambian. Atrás abandona la maqueta, no se puede compartir el enlace de una pestaña y recargar vuelve a Inicio. Favoritos, rubros fijados y el modo Guiado/Experto se pierden al recargar (no hay `localStorage`).
En Laravel MPA esto se resuelve casi solo (cada pestaña es una URL real). El riesgo es copiar la arquitectura SPA de la maqueta. El *handoff* debe viajar por parámetros de URL (`/cobros/crear?venta_id=…`), como ya indica el README §6.4.

### H-06 · Inyección de HTML en los buscadores · **Severidad 3 como patrón / 1 en la maqueta**
`value="${state.tableSearch}"`, `value="${state.wsSearch}"` y `Sin resultados para "${q}"` se insertan con `innerHTML` sin escapar. Medido en el navegador: escribir `"><img src=x onerror=…>` en el buscador de la tabla **inyecta el elemento y ejecuta el script**. También hay un efecto de usabilidad: **escribir una comilla `"` vacía el campo** porque rompe el atributo.
No es explotable en una maqueta estática, pero si estos *templates* se portan a un componente JS de "filtros progresivos", el problema llega a producción. En Blade, `{{ }}` escapa; el riesgo está en el JS de filtrado.

### H-07 · Patrón Tabs incompleto · **Severidad 2** · WCAG 4.1.2 (A) ❌, APG Tabs
`.subbar-tabs` declara `role="tablist"`, pero sus hijos son `<button>` sin `role="tab"`, sin `aria-selected` y sin navegación con flechas (Lighthouse: *aria-required-children*). Hay dos opciones: completar el patrón APG o, más simple y correcto para una navegación entre vistas, quitar `role="tablist"` y usar `<nav>` con `aria-current="page"`.

### H-08 · La etiqueta visible no coincide con el nombre accesible · **Severidad 2** · WCAG 2.5.3 (A) ❌
Hay 4 botones de la cabecera cuyo `aria-label` no contiene el texto visible. Por ejemplo, se ve "Áreas" y el lector anuncia "Abrir todos los módulos"; se ve "Buscar ⌘K" y se anuncia "Buscar en las 277 pantallas". Los otros dos son Favoritos (se ve "3") y Tienda (se ve "0/8"). Un usuario de control por voz que diga "clic Áreas" no encuentra el botón.

### H-09 · Mensajes de cobertura inconsistentes · **Severidad 2** · Nielsen #4 (consistencia)
- El HTML inicial dice **"16/16 áreas accesibles"**. Después del primer render, la misma métrica pasa a **"15/15 áreas + config"**. La Tienda dice **"Fijar todos (16/16)"**, pero fija 8 rubros, y su insignia muestra **"x/8"**.
- Con un rol restringido, la métrica dice **"2/15 áreas · 32/277 rutas · 0 ocultas"**. Restringir por RBAC es correcto (`can:`), pero "0 ocultas" es falso desde la perspectiva del usuario. Conviene decir *"0 ocultas por plan; tu rol habilita 2 áreas"*.
- "Mapa Completo (277)" dentro de un módulo muestra solo las rutas de ese módulo.

### H-10 · Fijar ≥ 2 rubros no ahorra clics · **Severidad 2** · C1-O3/O12
Con un solo rubro fijado aparece como botón directo (Gastronomía). Con 2 o más se colapsa en el chip "+N Rubros ▾", que abre **el lanzador general** (el mismo que se abre sin fijar nada) y no un desplegable con los rubros fijados. Para el perfil *Mediana empresa*, que es el destinatario de esta función, fijar no cambia nada: el acceso sigue siendo chip → lanzador → área.

### H-11 · Contenido genérico en el 82 % de las pestañas · **Severidad 2** · Nielsen #2, *information scent*
31 de 38 pestañas (o 32 de 39 si se cuenta Inicio) muestran tarjetas con `humanSummary()` ("Paso diario principal de …", "Herramienta complementaria en …"). Esas descripciones no ayudan a elegir entre tarjetas. El README ya lo reconoce (§6.1).

### H-13 · Enlaces redundantes al mismo destino en la misma vista · **Severidad 2** · NN/g *Duplicate Links* y *Navigation Cognitive Strain*, Nielsen #8
**Criterio.** No hay que confundir dos cosas distintas:
- *Varias formas de llegar a un contenido*, con **mecanismos distintos** (barra, buscador, mapa o lanzador, enlaces relacionados). Es bueno y además lo exige **WCAG 2.4.5 Multiple Ways (AA)**.
- *El mismo enlace repetido en la misma pantalla.* NN/g lo desaconseja: cada copia suma una opción más que hay que procesar, compite por la atención y obliga a recordar si ya se vio. En estudios de seguimiento ocular, los usuarios leen las dos listas porque no saben que son iguales (Cardello, 2013), y dudan si las copias hacen cosas distintas (Loranger, 2016). Según NN/g, la redundancia solo se justifica si hay evidencia de que distintos grupos buscan en lugares distintos, si las copias están lejos entre sí y si no se ven juntas en la misma pantalla. SAP Fiori usa el modelo *hub-and-spoke*, donde las tarjetas del inicio son el punto de entrada a cada app. Ahí no hay a la vez una barra superior con las mismas apps.

**Medición** (Inicio, rol Dueño, 1280×768): **53 controles con destino que llevan a solo 31 destinos distintos**, es decir, **22 son redundantes (42 %)**. En modo Experto son 34 controles para 23 destinos (11 redundantes).

| Destino | Copias | Etiquetas (todas sin scroll salvo que se indique) |
| :-- | :-: | :-- |
| Lanzador ⊞ | **5** | "Áreas" · "+8 Áreas ▾" · "Todas las áreas (⌘M)" · nodo "16 Áreas ERP" · "Explorar todas las áreas (⊞)" (más abajo) |
| `/pos` | **4** | "Punto de venta" (barra) · "Abrir Punto de venta" (prioridad del día) · "Sin caja abierta" (pendientes) · "Vender en POS" (acción rápida) |
| Finanzas › Cobros y CxC | **4** | "Ir a Cobros vencidos" · "Cobros vencidos 2" · "Cobros y pagos" · nodo "4 Cobrar" |
| Stock › Inventario | **3 (+1)** | "Stock bajo mínimo" · "Revisar stock" · nodo "Inventario CPP" (+ "Stock" de la barra, que abre la misma pestaña) |
| Cada módulo core (raíz) | **2 en Inicio + 1 en el lanzador** | Barra "Ventas" + tarjeta "Ventas" de *Tus áreas de operación diaria* (en Guiado está más abajo; **en Experto se ven juntas sin scroll**) + mosaico en ⊞ |
| Ventas › Facturación | 2 | "Emitir factura" vs. "Facturar / POS": **mismo destino con etiquetas distintas** |
| Contabilidad › IVA | 2 | "Libro IVA" y "Libro Compras" llevan a la misma pestaña con nombres distintos |

**Veredicto por superficie:**
- **Barra global + lanzador ⊞ + ⌘K:** ✅ es una redundancia legítima. Son mecanismos distintos (acceso diario, mapa completo a pedido y búsqueda), no se ven juntos y cubren WCAG 2.4.5.
- **Tarjetas "Tus áreas de operación diaria" en Inicio:** ❌ copian 1 a 1 los 6 ítems de la barra. Es el caso que NN/g pone como ejemplo de lo que no hay que hacer (navegación global idéntica a los bloques de la página).
- **La misma pantalla repetida en la prioridad del día, los pendientes, las acciones rápidas y los ciclos:** ❌ cuatro bloques de Inicio compiten por los mismos destinos. Contradice la Ley de Hick que V5 usa como fundamento: el Inicio no tiene "5 acciones", tiene unos 31 destinos repartidos en 53 controles.

**Corrección:**
1. Quitar las tarjetas de módulos de Inicio y dejar solo la franja de "áreas especializadas" (rubros no fijados, que no están en la barra).
2. Que cada bloque de Inicio tenga un papel propio y sin solaparse. La **prioridad del día** es *la* acción. Los **pendientes** son estado, con números, y solo enlazan a lo que la prioridad del día no cubre. Las **acciones rápidas** son tareas de creación ("Registrar venta", "Cargar compra") y no repiten ni la prioridad del día ni la barra. Los **ciclos** son orientación y deben pasar a modo informativo o a una ayuda de "¿cómo funciona?" que se pueda descartar.
3. Excluir de las acciones rápidas cualquier destino que ya esté en la barra o en la prioridad del día (por ejemplo, "Vender en POS" cuando ya existe el botón POS).
4. Dejar un solo disparador visible del lanzador (el botón "⊞ Áreas" y el atajo ⌘M). El chip "+N Áreas ▾" debería abrir solo los rubros, y hay que quitar "Todas las áreas (⌘M)" de la franja contextual.
5. Unificar las etiquetas: el mismo destino debe llamarse igual en todos lados ("Facturar", no "Emitir factura" en un lado y "Facturar / POS" en otro).

### H-12 · Detalles menores · **Severidad 1–2**
- "Exportar Excel" está conectado a `wsObj.cta.route` (por ejemplo, abre `/ventas/crear`).
- `Alt+F` choca con el atajo del menú de Chrome y Edge en Windows y Linux; conviene verificarlo o elegir otro.
- No hay enlace para saltar al contenido: con el teclado hacen falta ~20 Tab (15 en la cabecera y 5 en la franja contextual) hasta llegar al contenido. 2.4.1 se cumple por *landmarks*, pero conviene agregar el enlace.
- 4 objetivos miden 21–23 px de alto (chips de favoritos y "✓ 3 al día"). Probablemente cumplen 2.5.8 por la excepción de espaciado, pero conviene llevarlos a 24 px o más.
- No hay "Recientes" ni historial de trabajo (NN/g Complex Apps #4: *help users track actions*).
- Cada tecla escrita en un buscador vuelve a renderizar todo `<main>` (7 teclas ≈ 92 ms en la maqueta). Es tolerable en la maqueta, pero no hay que trasladarlo así (README §6.3).

---

## 4. Lo que funciona bien (para conservar)

- **Arquitectura de 3 capas estable**: 54 + 46 px en las 36 combinaciones probadas, sin *wrap* ni desborde horizontal de 390 a 1920 px.
- **NBA por rol** bien redactada, accionable y con lenguaje de negocio (Guaraníes, SET/DNIT, MTESS).
- **Handoff OOUX** donde existe (3 flujos): cierra el ciclo de verdad. Al confirmar el cobro, la factura `001-001-0004821` pasa a "Cobrada" en Ventas.
- **Puentes filtrados por rol** (0 sin salida), al contrario que Inicio.
- **Modo Experto** con efecto real (−68 % de controles en Inicio).
- **Accesibilidad base**: `lang="es"`, foco visible de 2 px en todos los controles recorridos, `prefers-reduced-motion`, *landmarks* (`header`/`nav`/`main`), toasts con `role="status"`, contraste aprobado por Lighthouse. Lighthouse Accesibilidad da **100** en Inicio y **95** en un módulo. Ojo: las pruebas automáticas cubren solo una parte de WCAG; H-02, H-04 y H-07 no las detecta ese puntaje.
- **Móvil**: barra inferior con objetivos de 44 px y 3.er botón por rol correcto en 6/6 roles.

---

## 5. Contraste de afirmaciones documentadas vs. medición

| Afirmación (README / doc 10) | Medido | Estado |
| :-- | :-- | :-- |
| "16/16 áreas y 277/277 rutas siempre accesibles (0 ocultas)" | 277 en el catálogo y alcanzables con el rol Dueño; con RBAC, de 2 a 7 áreas según el rol | ✅ / redacción engañosa (H-09) |
| "KPIs visibles a `y = 528px` a 1280×768" | 544 px relativos al shell / 606 px absolutos | Dentro del pliegue; el dato publicado no coincide |
| "Reduce ~70 % el ruido visual inmediato" | 52 % menos tarjetas visibles | ❌ sobreestimado |
| "Stepper visual del flujo del módulo" (en cada módulo) | 7 de 15 módulos | 🟡 |
| "Puentes orgánicos al pie de cada espacio" | 8 de 15 | 🟡 |
| "Handoff precargado" | 3 de 7 tablas | 🟡 |
| "Móvil 390px adaptado por rol" | Barra inferior ✅; pestañas del módulo inaccesibles | 🟡 |
| "0 recorte en 1127px/1280px" | Confirmado | ✅ |
| "100 % Accesible" (título del doc 10) | 3 incumplimientos de nivel A (2.1.1, 4.1.2, 2.5.3) | ❌ |
| Fidelidad a `negocio360.css` y a las líneas de `menu-principal.blade.php` | No verificable (sin acceso al repo de producción) | — |

---

## 6. Recomendaciones priorizadas

**P0: antes de pasar a Laravel (bloquean el objetivo "flujo guiado por rol"):**
1. Filtrar Pendientes y Ciclos de Inicio por rol (H-01).
2. Hacer el inspector operable con teclado y arreglar el patrón de pestañas (H-02, H-07, H-08). Con esto se cierran los 3 incumplimientos de nivel A.
3. Rediseñar la franja contextual en ≤ 768 px (H-04).
4. Establecer como regla de traducción que cada pestaña es una URL, el *handoff* viaja por *query string* y las preferencias se guardan en `usuario_preferencias_nav` (H-05). No portar *templates* con `innerHTML` sin escapar (H-06).

**P1: para que el 80/20 y el flujo sean creíbles:**
5. Definir N1 por rol a partir de datos de uso reales; priorizar Contabilidad y RRHH (H-03).
6. Completar el stepper y los puentes en los 8 módulos de rubro, y el *handoff* en las 4 tablas restantes (O7, O10, O11).
7. Con ≥ 2 rubros fijados, que el chip abra un desplegable con solo esos rubros (H-10).
8. Eliminar la redundancia de Inicio: quitar las tarjetas de módulos que repiten la barra, asignar a cada bloque un papel propio, dejar un solo disparador del lanzador y unificar las etiquetas (H-13).
9. Unificar el vocabulario de cobertura (16 áreas / 8 rubros / RBAC) (H-09) y corregir en el doc 10 y el README las cifras que no coinciden (70 %, 528 px, "100 % accesible").

**P2: pulido:**
10. Descripciones reales por pantalla en lugar de `humanSummary()`, enlace para saltar al contenido, "Recientes", revisar `Alt+F`, corregir "Exportar Excel" y llevar los objetivos chicos a 24 px o más.

---

## 7. Validación pendiente (fuera del alcance de una auditoría experta)

Una auditoría heurística detecta problemas, pero **no demuestra** que el flujo orgánico sea más eficiente que V4. Para afirmarlo hace falta:
- **Pruebas de tareas con 5 usuarios por rol** (Dueño, Cajero, Contador como mínimo), con tareas O2C/P2P reales (por ejemplo: *"cobrá la factura vencida de Distribuidora del Este"*). Métricas: éxito, tiempo, clics y SEQ por tarea.
- **Prueba A/B V4 vs. V5** con las mismas tareas, para validar la reducción de *swivel-chair fatigue* (4–7 clics según el diagnóstico del README).
- **SUS** al final de cada sesión (objetivo ≥ 68; ≥ 80 para considerarlo excelente).
- **Prueba de primer clic** sobre el Inicio de cada rol, para validar la NBA y las acciones rápidas.
- **Prueba con lector de pantalla** (NVDA + Firefox y VoiceOver + Safari) del lanzador, el inspector y `⌘K`.

---

## 8. Limitaciones de esta auditoría

- Solo se probó en Chromium. No se probaron Firefox, Safari ni dispositivos táctiles físicos.
- La "barra del simulador" (`.sim-bar`, 35–62 px en escritorio y ~210 px en móvil) no forma parte del producto. Las medidas relativas al shell la excluyen.
- No hubo acceso al código de producción, así que no pude contrastar la paridad de tokens ni las referencias de líneas de Blade.
- Los hallazgos H-05 y H-06 son *riesgos de traducción* a producción más que defectos de la maqueta, y así se clasificaron.
