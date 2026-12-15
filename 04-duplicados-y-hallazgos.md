# Hallazgos Críticos, Rutas Duplicadas y Oportunidades UX — Negocio360

Este documento concentra los problemas concretos observados durante la auditoría en vivo de `https://negocio360.tererecode.com/` (`[Confirmado en UI]`) que afectan directamente tanto la **experiencia de usuario para PyMEs** como el **riesgo de colisiones entre los 3 desarrolladores e IAs**.

---

## 1. Inventario de rutas duplicadas o solapadas detectadas (Alto Riesgo de Colisión)

Estas parejas aparecen en **distintos megamenús con URLs diferentes**. Mientras no se verifique en `/Users/user02/Desktop/negocio360` si apuntan al mismo controlador o a implementaciones paralelas, representan la **trampa más peligrosa** para desarrolladores que usan IA de forma aislada:

| # | Concepto | Ruta A (Ubicación) | Ruta B (Ubicación) | Riesgo para el equipo (3 devs + IA) | Acción recomendada |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | **Cuentas a Cobrar** | `/cuentas-cobrar` *(Ventas › Clientes)* | `/finanzas/cuentas-cobrar` *(Finanzas › Resultados)* | Dev 1 (Ventas) y Dev 3 (Finanzas) pueden divergir lógica de saldos/vencimientos | Definir una vista canónica en `FIN-CXC` y dejar la otra como alias/redirección |
| 2 | **Cuentas a Pagar** | `/cuentas-pagar` *(Compras › Proveedores)* | `/finanzas/cuentas-pagar` *(Finanzas › Resultados)* | Dev 2 (Compras) y Dev 3 (Finanzas) pueden tocar las mismas tablas de pasivos | Definir vista canónica en `FIN-CXP` y alias en el router |
| 3 | **Libro de Compras** | `/compras/libro-compras` *(Compras › Reportes)* | `/contabilidad/libro-compras` *(Contabilidad › IVA)* | Riesgo fiscal alto si los totales de IVA difieren entre ambos reportes | Unificar motor de consulta fiscal en `CONT-IVA` y reutilizarlo |
| 4 | **Cuentas de Fondos** | `/cuentas-fondos` *(Configuración › Usuarios y Empresas)* | `/finanzas/cuentas-fondos` *(Finanzas › Resultados)* | Duplicación de alta/edición de cuentas de caja/banco | Unificar controlador/vista en `FIN-TES` y conservar alias |
| 5 | **Bancos** | `/bancos` *(Configuración › Usuarios y Empresas)* | `/finanzas/bancos` *(Finanzas › Más)* | Cambios de maestro en una ruta que no se reflejan o rompen validaciones en la otra | Unificar en `FIN-TES` y dejar alias |
| 6 | **Monedas** | `/monedas` *(Configuración › Usuarios y Empresas)* | `/finanzas/monedas` *(Finanzas › Más)* | Toca el `Núcleo Compartido` (cotizaciones multimoneda) desde dos entradas | Unificar bajo `CORE-MAESTROS` con acceso solo lectura/alias desde Finanzas |
| 7 | **Centros de Producción** | `/centros-produccion` *(Configuración › Usuarios y Empresas)* | `/produccion/centros` *(Producción › Producción)* | Duplicado directo de configuración de manufactura | Unificar en `PRD-TALLER` y sacar de Configuración general |
| 8 | **Recursos de Servicio** | `/recursos-servicio` *(Configuración › Firewall y más)* | `/servicios/recursos` *(Producción › Servicios Técnicos)* | Duplicado directo en un submenú de infraestructura (`Firewall y más`) | Unificar en `PRD-SERV` y mantener alias |
| 9 | **Tipos Recursos Servicio** | `/tipos-recursos-servicio` *(Configuración › Firewall y más)* | `/servicios/tipos-recursos` *(Producción › Servicios Técnicos)* | Mismo problema que #8 | Unificar en `PRD-SERV` y mantener alias |
| 10 | **Servidor de Comandas** | `/servidor-comandas` *(Configuración › Firewall y más)* | `/ventas/servidor-comandas` *(Ventas › Más)* | Doble punto de configuración de un vertical de Gastronomía | Unificar en `VERT-GASTRO` y ocultar salvo rubro Gastronomía activo |
| 11 | **Referers / Referentes** | `/contactos/referentes` *(Configuración › Contactos)* | `/referentes` *(Configuración › Ventas)* | Confusión incluso dentro del mismo megamenú de Configuración | Verificar si son la misma entidad en BD y fusionar |
| 12 | **Retenciones de Clientes** *(solape semántico)* | `/retenciones-ventas` *(Notas Retención Impuestos)* | `/notas-retencion-clientes` *(Notas de Retención)* | Nombres casi idénticos en el mismo subgrupo *Ventas › Clientes* | Clarificar diferencia funcional en UI o consolidar |
| 13 | **Control de Asistencia** *(solape semántico)* | `/servicios/asistencia` *(Producción › Servicios Técnicos)* | `/rrhh/asistencia` *(RRHH › Operaciones)* | Posible confusión entre asistencia de técnicos en campo vs. asistencia laboral RRHH | Renombrar etiqueta en UI (ej. *"Asistencia en Campo"*) |

---

## 2. Diagnóstico de sobrecarga en la navegación actual (por qué se agobia una PyME)

### A. Distribución actual de los 273 ítems en barra de módulos

| Megamenú actual | Ítems | Diagnóstico UX |
| :--- | :-: | :--- |
| **Configuración** | **67** | Crítico: mezcla maestros de uso diario (`Productos`, `Contactos`) con seguridad IT (`Redes de Acceso`, `Backups`) y verticales (`Carta QR`, `RFID`). |
| **Ventas** | **51** | Crítico: mezcla mostrador/facturación básica con Suscripciones, Alquileres, Gastronomía, E-Commerce, EDI, ProNET y Reparto. |
| **Producción** | **28** | Crítico ("cajón de sastre"): agrupa **5 productos distintos** que no deberían compartir menú (*Manufactura/Taller*, *Proyectos/Kanban*, *Marketing/Anuncios*, *Servicios Técnicos* y *WhatsApp/Atención*). |
| **Compras** | **27** | Medio: 13 reportes listados uno debajo del otro en el megamenú en lugar de un centro unificado de reportes. |
| **RRHH** | **27** | Medio-Alto: muy ordenado internamente, pero innecesario a la vista para micro-PyMEs sin módulo laboral activo. |
| **Stock** | **26** | Medio: 15 reportes en lista larga + mezcla de verticales (`Régimen Turismo`, `Despacho Comandas`, `Alquilados`). |
| **Contabilidad** | **24** | Bajo-Medio: bien estructurado para contadores, pero innecesario en el menú de vendedores o cajeros. |
| **Finanzas** | **22** | Medio: mezcla tablero ejecutivo diario con módulo vertical de préstamos/financiera (8 ítems de créditos). |
| **Punto de venta** *(directo)* | **1** | Acierto UX: acceso directo + layout dedicado sin distracciones. |

> **Nota visual observada:** en pantallas medianas (`~1127px`), los 9 elementos de la barra de módulos no caben en una sola fila y hacen *wrap* hacia una segunda línea (`Contabilidad` baja de fila).

### B. Fricción detectada en pantallas internas de ejemplo
- **`/ventas` (Reportes de Ventas):** el botón `Opciones` oculta 26 `<select>` y 25 `<input>`. Ocultarlos detrás de `Opciones` es buena práctica (*Progressive Disclosure*), pero conviene revisar qué filtros son realmente de uso diario vs. avanzados.
- **`/stock/inventario`:** expone de entrada 11 `<select>`, 16 `<input>` y 8 métodos de valorización. Para una PyME estándar, mostrar por defecto solo *Almacén + Categoría + Buscar* y mover el resto a *"Filtros avanzados"* reduciría drásticamente la carga visual.
- **Ausencia de selector global de Sucursal / Punto de Venta en cabecera:** el header permite cambiar de **Empresa** (`tenant`), pero la sucursal y punto de venta se eligen dentro de cada formulario/filtro. Vale evaluar si un selector contextual (o valor predeterminado por usuario) ahorra clics repetitivos.
- **Inconsistencia menor de idioma:** `Distribution Order` en *Ventas › Ventas*, `Referers` en *Configuración › Contactos*, `Clock (Reloj)` en *RRHH*.

---

## 3. Oportunidad estratégica de rediseño UX (sin eliminar módulos ni romper enlaces)

Negocio360 **ya tiene construidas** las 3 piezas clave para resolver el agobio de las PyMEs sin borrar ninguna funcionalidad:

1. **Activación por Rubro / Vertical en `Tienda Negocio360+` (`/tienda`):**
   - Mover los submódulos clasificados como `Vertical / Add-on` y `Conector` en `01-catalogo-submodulos.md` (Gastronomía, Taller/Manufactura, Servicios Técnicos, Suscripciones, Alquileres, Régimen Turismo, Créditos/Préstamos, RFID, EDI, ProNET, Marketing/WhatsApp) para que aparezcan en el menú **solo si la empresa activó ese vertical**.
   - **Impacto estimado:** una PyME comercial estándar pasa de ver **273 ítems** a ver solo el **Core PyME (~65–80 rutas, de las cuales ~20–25 son Nivel 1 diario)**, manteniendo el 100 % de las URLs accesibles y sin eliminar capacidades para clientes grandes.
2. **Menú y Home guiados por Rol (`Tipos de Usuarios y Permisos` `/tipos-usuario`):**
   - Un *Cajero* ve Inicio simplificado + POS/Jornadas.
   - Un *Vendedor* ve Ventas, Presupuestos, Pedidos, Contactos y Productos (solo lectura).
   - Un *Contador* ve Contabilidad, IVA/Hechauka, Libros y Estados Financieros.
   - El *Dueño/Admin* ve Inicio, KPIs, Finanzas y acceso a Configuración + `Tienda Negocio360+`.
3. **Centro de Reportes + `⌘ K` (ya existente):**
   - Comprimir las listas largas de 13–15 reportes en Compras y Stock en una única entrada de *"Reportes"* (con pestañas o tarjetas internas) y potenciar `⌘ K` como atajo oficial para usuarios expertos.
   - Sacar `Productos` (`/productos`) y `Contactos` (`/contactos`) fuera del megamenú de `Configuración`: son maestros operativos diarios, no configuración de sistema.
