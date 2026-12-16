# Hallazgos Críticos, Veredicto de Duplicados y Oportunidades UX (`[Verificado en código — Fase 2]`)

Este reporte cruza la auditoría en vivo de `https://negocio360.tererecode.com/` con la inspección estática real de `/Users/user02/Desktop/negocio360` (`routes/web.php`, `routes/asistente.php`, `config/menu.php`, `app/Maestros/Definiciones/` y `627` archivos PHP).

---

## 1. Veredicto en Código de los 14 Pares Duplicados o Solapados

**Buena noticia:** de los 14 pares detectados en la interfaz, **10 ya comparten exactamente el mismo controlador y método** (cero código backend duplicado: solo son enlaces repetidos en `config/menu.php`).
**Mala noticia:** hay **1 divergencia fiscal real**, **1 escritura cruzada entre dominios** y **2 confusiones semánticas de nombres**.

### A. Divergencias y Riesgos Reales en Código (Prioridad Alta)

| # | Concepto | Ruta A → Controlador real | Ruta B → Controlador real | Veredicto de Código y Acción |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Libro de Compras** *(Riesgo Fiscal Crítico)* | `/compras/libro-compras` → `Compras\CompraController@libroCompras` *(consulta Eloquent directa sobre `Compra`)* | `/contabilidad/libro-compras` → `Contabilidad\LibroFiscalController@libroCompras` *(usa `LibrosFiscalesService`)* | **DOS IMPLEMENTACIONES DISTINTAS.** Si cambia una regla de IVA o filtro de anuladas, ambos libros pueden dar totales distintos. **Acción:** hacer que `CompraController@libroCompras` delegue en `LibrosFiscalesService` (o redirija). |
| 2 | **Control de Asistencia** *(Escritura Cruzada)* | `/servicios/asistencia` → `Infraestructura\IntegracionOperativaController@serviciosAsistencia` *(permiso `can:rrhh.asistencia`)* | `/rrhh/asistencia` → `Rrhh\AsistenciaController@index` *(permiso `can:rrhh.asistencia`)* | **ESCRITURA CRUZADA.** `IntegracionOperativaController` escribe directamente en `Models\Rrhh\RegistroAsistencia` (cruzando Núcleo → Dev 3). **Acción:** delegar en un servicio de `Rrhh` y renombrar etiqueta a *"Asistencia en Campo"*. |
| 3 | **Referers vs. Referentes** *(Confusión de Entidades)* | `/contactos/referentes` → `Comercial\ContactoRefererController@index` *(usa árbol `Contacto.contacto_referente_id`)* | `/referentes` → `Configuracion\MaestroController@index` vía `ReferenteMaestro.php` *(usa `Models\Configuracion\Referente` + `PerfilPrecio`)* | **SON DOS ENTIDADES DISTINTAS** (ya documentado en código como `D-085`), pero con nombres casi idénticos dentro del mismo menú *Configuración*. **Acción:** diferenciar nombres visibles (ej. *"Red de Referidos"* vs. *"Catálogo de Referentes / Precios"*). |
| 4 | **Retenciones Clientes** *(Confusión de Etiquetas)* | `/retenciones-ventas` (*Notas Retención Impuestos*) → `Ventas\NotaRetencionVentaController@reporteVentas` | `/notas-retencion-clientes` (*Notas de Retención*) → `Ventas\NotaRetencionVentaController@index` | **MISMO CONTROLADOR, DOS VISTAS** (reporte vs. listado CRUD) con etiquetas casi idénticas en *Ventas › Clientes*. **Acción:** renombrar a *"Reporte Retenciones (Ventas)"* vs. *"Gestión Notas de Retención"*. |

### B. Duplicados Únicamente de Menú / URL (Mismo Controlador — Bajo Riesgo Técnico)

Los siguientes **10 pares** ya ejecutan exactamente el mismo método backend; no requieren refactor de lógica, solo elegir una ubicación principal en `config/menu.php` y conservar ambas URLs como alias:

| # | Concepto | Ruta A | Ruta B | Controlador único compartido |
| :-: | :--- | :--- | :--- | :--- |
| 5 | **Cuentas a Cobrar** | `/cuentas-cobrar` *(Ventas)* | `/finanzas/cuentas-cobrar` *(Finanzas)* | `Ventas\CobroController@cuentasCobrar` |
| 6 | **Cuentas a Pagar** | `/cuentas-pagar` *(Compras)* | `/finanzas/cuentas-pagar` *(Finanzas)* | `Compras\PagoProveedorController@cuentasPagar` |
| 7 | **Cuentas de Fondos** | `/cuentas-fondos` *(Config)* | `/finanzas/cuentas-fondos` *(Finanzas)* | `Configuracion\CuentaFondosController@index` |
| 8 | **Bancos** | `/bancos` *(Config)* | `/finanzas/bancos` *(Finanzas)* | `Configuracion\BancoController@index` |
| 9 | **Monedas** | `/monedas` *(Config)* | `/finanzas/monedas` *(Finanzas)* | `Configuracion\MonedaController@index` |
| 10 | **Centros de Producción** | `/centros-produccion` *(Config)* | `/produccion/centros` *(Producción)* | `Produccion\CentroProduccionController@index` |
| 11 | **Recursos de Servicio** | `/recursos-servicio` *(Config)* | `/servicios/recursos` *(Producción)* | `Servicios\RecursoServicioController@recursos` |
| 12 | **Tipos Recursos Servicio** | `/tipos-recursos-servicio` *(Config)* | `/servicios/tipos-recursos` *(Producción)* | `Servicios\RecursoServicioController@tipos` |
| 13 | **Servidor de Comandas** | `/servidor-comandas` *(Config)* | `/ventas/servidor-comandas` *(Ventas)* | `Infraestructura\ImpresionController@servidorComandas` |
| 14 | **Asistente IA / Voz** | `/asistente/ventas` *(Ventas › Reportes)* | `/asistente-voz` *(Cuenta / Inicio)* | `Plataforma\AsistenteController@index` |

---

## 2. Desfase detectado entre Producción y Clon Local

- **`/seguridad/dos-pasos` (`Verificación en dos pasos`):** aparece en el menú de cuenta de `https://negocio360.tererecode.com/`, pero **no existe** en `routes/web.php` ni en `app/Http/Controllers/Plataforma/` del clon local `/Users/user02/Desktop/negocio360`. Conviene hacer `git pull` o verificar en qué rama está desplegada producción antes de que los 3 devs inicien refactors.

---

## 3. Hallazgos Arquitectónicos Clave para el Equipo de 3 Devs + IA

1. **El repositorio YA tiene excelente base de pruebas y convenciones:**
   - `AGENTS.md` propio con reglas de dinero (`App\Support\Dinero`, bcmath sin `float`), `preventLazyLoading`, `preventAccessingMissingAttributes`, Bootstrap 5.3 sin Vite, `HumoRutasTest`, `AislamientoTenantTest`, `KardexMovimientosCppTest`, `CalculadoraIvaParaguayaTest` y `CicloOperativoCompletoTest`.
   - **Lo que le falta a su `AGENTS.md` actual:** reglas de **aislamiento entre los 3 desarrolladores** (fronteras de bloques, prohibición de escrituras cruzadas en BD y `CODEOWNERS`).
2. **Ya existe infraestructura de `Tienda Negocio360+` con 52 capacidades (`capacidad:*`) cubriendo 66 rutas:**
   - No hay que programar un sistema de *feature flags* desde cero. Las capacidades ya están en `config/menu.php` y `routes/web.php` (`suscripciones`, `alquileres`, `carta_qr`, `menus_programados`, `pipelines`, `formularios_dinamicos`, `whatsapp_integracion`, `atencion_clientes`, `gestion_proyectos`, `billeteras`, `canjes`, `consignaciones`, `importaciones`, `licitaciones_compra`, `prestamos_recibidos`, etc.).
   - **Brecha UX actual:** faltan capacidades para agrupar verticales completos que hoy siguen siempre visibles (**Manufactura/Taller**, **Servicios Técnicos**, **RRHH**, **Régimen Turismo**, **E-Commerce/EDI/ProNET**), y en empresas nuevas conviene arrancar con el **perfil PyME Core** (solo lo esencial encendido) dejando los verticales apagados hasta activarlos en `/tienda`.
3. **Los 5 megamenús que más sobrecargan la UX PyME:**
   - **Configuración (67 ítems):** sacar `Productos` (`/productos`) y `Contactos` (`/contactos`) al menú operativo principal; mover `Carta QR`, `Pasos de Servicio`, `RFID`, `Servidor de Comandas`, `Recursos de Servicio` y `Centros de Producción` a sus respectivos verticales.
   - **Ventas (51 ítems):** ocultar por capacidad `Suscripciones`, `Alquileres`, `Gastronomía`, `EDI/ProNET` y `Reparto` cuando la PyME no los usa.
   - **Producción (28 ítems):** desarmar los 5 dominios mezclados (*Taller*, *Servicios Técnicos*, *Proyectos/Kanban*, *Marketing/Anuncios*, *WhatsApp/Atención*).
   - **Compras (27) y Stock (26):** consolidar los 13–15 reportes listados en columna dentro de una entrada *"Centro de Reportes"* y ocultar detrás de *"Filtros avanzados"* los 11 `<select>` y 8 métodos de valorización de `/stock/inventario`.
   - **Barra superior en 1127px:** al agrupar verticales y sacar duplicados, los 9 botones dejan de hacer *wrap* a dos líneas.
