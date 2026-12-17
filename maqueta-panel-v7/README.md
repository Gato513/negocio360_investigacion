# Negocio360 — Maqueta UX V7 · «El trabajo guía, el catálogo da acceso»

> **Qué es:** la maqueta interactiva que lleva a la práctica las conclusiones de la [auditoría de V5](../11-auditoria-maqueta-v5.md), el [diseño V6](../12-diseno-ux-v6.md) y la [auditoría de V6](../reports/Auditoría%20del%20diseño%20V6.md).
> **Objetivo:** un ERP **sin menú lateral**, con **todas las funciones autorizadas al alcance** (277 rutas preservadas), que una persona nueva pueda usar sin perderse y un operador frecuente sin perder velocidad.
> **Idea central:** separar dos necesidades que V5 mezclaba en Inicio: **encontrar** cualquier función (Áreas y Buscar) y **saber qué hacer ahora** (la cola de Inicio y el estado de cada documento).

---

## 1. Cómo ejecutarla

```bash
python3 -m http.server 8087 --directory maqueta-panel-v7
```
Abrir **http://localhost:8087/**. No necesita compilación ni dependencias.

El botón **Configurar demo**, en el pie de página, abre los controles del simulador. Desde ahí podés:
- elegir el **rol**;
- marcar **Empresa en puesta en marcha**;
- usar **Persona nueva en el puesto**, que borra recientes, favoritos y ayudas vistas;
- cambiar el **ancho** (pantalla completa, 1280, 1127 o 390 px);
- **reiniciar los datos**;
- abrir el **Mapa técnico** con las 277 rutas.

Los datos de demostración se guardan en `localStorage`, así que el flujo continúa entre pantallas, recargas y pestañas.

La maqueta usa localmente el tema, la marca y las fuentes del [ERP original (`2a456d3`)](https://github.com/alanduartee/negocio360/tree/2a456d3be477f0231ae37b123dfdf08e5651559a), junto con las mismas versiones de Bootstrap (5.3.3) y Bootstrap Icons (1.11.3). `styles.css` adapta ese tema a la navegación V6. La maqueta se puede usar sin cargar recursos de Internet.

## 2. Recorridos para probar

| Recorrido | Pasos |
| :-- | :-- |
| **Compra → Recepción parcial → Diferencia → Pago** | 1. Rol **Depósito**: en Inicio, «Recibir OC-0087» → Registrar recepción → escribir **60** (aparece una ayuda única sobre la recepción parcial) → la orden queda «Recepción parcial · 60 de 100».<br>2. Abrir la factura del proveedor desde «Documentos vinculados»: muestra la diferencia y **quién sigue** («Lo hace Administración y finanzas»), sin un botón inútil.<br>3. Rol **Administración y finanzas**: «Revisar diferencia» → aprobar lo recibido → Registrar pago (Gs. 1.110.000) → la factura queda retenida y **le toca a Depósito**.<br>4. Depósito recibe las 40 u. restantes → Finanzas ve el resto liberado → pagar → **Pagada**. |
| **Pedido → Factura → Cobro parcial** | 1. Rol **Vendedor**: «Facturar PED-0231» → Emitir factura. La ficha indica que el cobro lo hace Administración y finanzas.<br>2. Rol **Administración y finanzas**: «2 facturas vencidas» abre **solo esas dos** → filtrar → abrir 001-001-0004821 → cobrar Gs. 1.000.000 → el saldo restante queda visible.<br>3. Con **Atrás** se vuelve a la ficha y, con otro Atrás, a la lista **con el mismo filtro y el foco en el folio** de origen. |
| **Caja** | Rol **Cajero**: «Abrir caja» → agregar productos → Cobrar → Inicio cambia a «Continuar en punto de venta» → Cerrar caja con un conteo distinto: la diferencia queda registrada. |
| **Contexto y permisos** | Selector **Retail S.A. · Casa Matriz**: las dos empresas tienen una sucursal «Casa Matriz» y se distinguen siempre. Un enlace a un documento de otra empresa pide confirmar el cambio. Un rol sin permiso ve «No disponible con tu acceso», sin datos. |
| **Móvil 390 px** | Barra inferior **Inicio · Áreas · acción del rol · Buscar**. Las secciones del área pasan a un botón «Sección: …». |

## 3. Arquitectura

### Tres caminos, cada uno con un propósito
| Si quiero… | Voy a… | Cómo funciona |
| :-- | :-- | :-- |
| **Resolver mi trabajo de hoy** | **Inicio** | Tres bloques con funciones distintas. **Para hacer ahora** es una cola priorizada por rol, en la que cada pendiente abre exactamente su subconjunto o su documento. **Cómo va el negocio** muestra indicadores con período. **Retomar** reúne Favoritos y Recientes, y para una persona nueva sugiere una primera tarea. |
| **Encontrar cualquier función** | **Áreas** o **Buscar** (Ctrl K) | **Áreas** es el directorio completo (área → sección → pantalla) y no exige saber qué escribir. **Buscar** es el único buscador y encuentra pantallas, acciones, documentos y productos, con sinónimos (CxC, Hechauka, timbrado…). |
| **Seguir con un documento** | **Su ficha** | El encabezado muestra el estado, el dato clave, empresa y sucursal, y **una** acción principal cuando corresponde. |

### La guía vive en el estado del documento (sin paneles permanentes)
Cada ficha resuelve cuatro casos sin agregar una capa de interfaz nueva:
1. **Puedo actuar:** un botón principal con el nombre exacto de la acción («Registrar cobro») abre el formulario ya precargado. Al confirmar, se vuelve a la ficha actualizada.
2. **Le toca a otro:** «**Siguiente paso:** registrar el cobro. Lo hace Administración y finanzas.» No se muestran botones deshabilitados.
3. **Hay una excepción:** se explica el motivo donde se decide («Se facturaron 100 u. y se recibieron 60…»). El aviso sigue visible mientras la excepción exista.
4. **Ya terminó:** «Pagada completa. No quedan pasos pendientes.»

Las **ayudas** aparecen **una sola vez, junto al campo** al que se refieren (cobro parcial, recepción parcial, cierre de caja). Dejan de mostrarse cuando la persona las descarta o completa esa operación, y siguen disponibles siempre en «Ayuda sobre…». Nunca bloquean ni mueven el foco, y dependen de la **persona**, no de la antigüedad de la cuenta.

### Barra y secciones
- **Barra global:** ⊞ Áreas · marca (Inicio) · áreas principales permitidas · Rubros (uno directo; con dos o más, un desplegable con **solo esos**) · Buscar · + Crear · Favoritos · **Empresa · Sucursal** · cuenta.
- **Franja de secciones** del área activa, en orden de proceso. **Entrar a un área lleva a la primera sección que el rol tiene permitida**: el Cajero entra a Ventas por «Facturación».
- **URL en cada vista** (rutas con `#`): Atrás, recargar y compartir funcionan. Los filtros de las listas viajan en la URL y la lista se actualiza sin rehacer la página.

### Fuente única de destinos: `nav-catalog.js`
Cada destino se declara **una vez**, con nombre, área, sección, URL y permiso. Todas las superficies (barra, directorio, Buscar, Crear, Inicio, fichas) leen de ahí, así que los sinónimos y los nombres duplicados no pueden aparecer por accidente. Es el espejo de lo que en Laravel sería `config/navegacion.php`.
- **277/277 rutas cubiertas:** 265 destinos navegables, 11 alias heredados que redirigen a su destino y Inicio.
- **Tres ejes separados:** **rol** (qué se prioriza), **capacidad de la empresa** (rubros activos) y **permiso** (acceso por sección y por operación, como `cobro.registrar`). Un destino solo se ofrece si se cumplen los tres.
- **Nombres corregidos** respecto del menú heredado: «Facturas de venta» (`/ventas`, que figuraba como «Reportes de Ventas»), «Pedidos de venta», «Canjes de ventas» / «Canjes de compras» y «Jornadas de caja». Todas las etiquetas están normalizadas a minúscula de oración.

## 4. Verificación (resultados medidos en Chromium)

| Prueba | Resultado |
| :-- | :-- |
| **Verificador del contrato** (`verificar.js`): 7 roles × 2 empresas × 2 anchos = 28 combinaciones, **592 vistas** | **0** destinos repetidos en una misma vista · **0** enlaces sin permiso · **0** nombres distintos al del catálogo · **0** metadatos técnicos visibles · cada área entra por su primera sección permitida |
| **Alcance del directorio** | **100 %** de los destinos autorizados en las 28 combinaciones (por ejemplo, 243/243 para el Dueño de Retail y 29/29 para el Cajero) |
| **Buscar** | Encuentra por su nombre el **100 %** de los destinos autorizados |
| **Inicio del Dueño** (1366 px) | **6** controles en el contenido (21 contando la barra). En V5 eran 54 controles para 25 destinos |
| **Flujos de punta a punta** (clics reales, 3 recorridos más contexto y permisos) | **35/35** controles correctos, incluidos Atrás sin entradas duplicadas, restauración del filtro y del foco, validaciones y cambio de responsable |
| **Barra superior** de 390 a 1920 px, 14 combinaciones de rol y empresa | Sin encimamientos ni desborde horizontal (también a 320 px) |
| **Lighthouse, accesibilidad** | **100** en Inicio, ficha, formulario, Áreas, lista, caja y móvil |
| **axe-core tras aplicar el tema original** | **0** infracciones automatizadas en Inicio, Áreas, lista, ficha, formulario, caja, Buscar, simulador e Inicio y ficha en móvil |
| **Teclado** | Ctrl K abre Buscar con el foco en el campo; las flechas y Enter navegan; Escape cierra y devuelve el foco; los desplegables siguen el patrón *disclosure* de APG |

Para repetir la verificación, en la consola del navegador ejecutá `await N360_VERIFY()` (o `N360_VERIFY({detalle:true})`). El verificador guarda y restaura el estado de la maqueta.

## 5. Límites (leer antes de concluir)
- **Es una maqueta con datos ficticios.** Las pantallas interactivas son las de los flujos de ventas, compras, cobros, pagos y caja. Las demás funciones muestran **cómo se llega a ellas y con qué nombre**; en producción abren su vista Blade real.
- **Los permisos de los 7 roles son un modelo de demostración**, no la matriz real de Negocio360. Hay que reconciliarlos con la matriz real de `can:` (por ejemplo, quién registra cobros: el inventario de rutas indica Finanzas/Dueño).
- **Las capacidades se modelan por rubro.** Las capacidades finas de Tienda+ dentro de las áreas principales (140 rutas tienen capacidad declarada) se consideran activas.
- **Lighthouse 100 no es una declaración de conformidad WCAG 2.2 AA.** Falta una revisión manual con lector de pantalla (NVDA y VoiceOver), zoom al 400 % y contraste de todos los estados.
- **Solo se probó en Chromium.**
- **No hubo pruebas con usuarios.** Las cifras miden el cumplimiento del contrato de diseño, no la facilidad de uso real. La validación pendiente es la de la [auditoría de V6](../reports/Auditoría%20del%20diseño%20V6.md): una ronda formativa por rol y una comparación V5.1 contra V7 con tareas equivalentes.

## 6. Archivos
```text
maqueta-panel-v7/
├── index.html        Shell: simulador, barra, secciones, contenido, barra inferior, diálogo Buscar
├── assets/           Tema Negocio360, Inter, marca, Bootstrap y Bootstrap Icons
├── styles.css        Adaptación del tema a V6 y al marco de ancho simulado
├── catalog-data.js   Inventario de las 277 rutas (copiado de V5, sin cambios)
├── nav-catalog.js    Fuente única: áreas, secciones, nombres, roles, empresas, permisos
├── demo-data.js      Datos ficticios persistentes (facturas, pedidos, órdenes, caja)
├── app.js            Rutas por URL, Inicio por rol, directorio, Buscar, fichas, formularios, caja
└── verificar.js      Verificador automático del contrato (N360_VERIFY)
```

## 7. Cómo se traduce a Laravel
1. Crear `config/navegacion.php` a partir de `nav-catalog.js`, con rutas nombradas reales y las pruebas `NavegacionCatalogoTest` y `RedundanciaVistaTest` (equivalente a `verificar.js` en Dusk).
2. Componentes Blade `<x-barra-global>`, `<x-nav-seccion>`, `<x-directorio-areas>` y `<x-buscar>` (un único endpoint para pantallas, acciones y documentos).
3. `<x-ficha-encabezado>`: el estado y la acción principal se calculan en el servidor con las mismas políticas (`Gate`/`Policy`) que validan la operación al confirmar.
4. Las ayudas únicas se guardan en `usuario_preferencias_nav.ayudas_vistas`; Favoritos y Recientes, en la misma tabla.
5. `HumoRutasTest` sigue cubriendo 277/277 URLs. Los 11 alias redirigen a su destino canónico.
