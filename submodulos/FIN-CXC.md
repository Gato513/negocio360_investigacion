# FIN-CXC — Cobranzas, Cuentas a Cobrar y Billeteras

| Campo | Valor |
| :--- | :--- |
| **ID** | `FIN-CXC` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Bloque Dev 1` *(por código real en `Ventas/`)* o migrar a `Dev 3` |
| **Rol principal** | Finanzas / Cobranzas (`N1`) |
| **Nivel UX** | `N1` (Operación diaria) con extensiones `N2` y `N3` |
| **Rutas totales** | `11` (principal: `/cobros/crear`) |
| **Capacidades Tienda** | `agendas_cobros`, `billeteras`, `creditos_autorizados` |
| **Estado** | Verificado en código — Hotspot de acoplamiento y carpeta alojada en `Ventas/` |

## 1. Propósito de Negocio y Valor para PyMEs

`FIN-CXC` administra el ciclo completo de recuperación de ingresos de la empresa: registro de cobros contra facturas y cuotas a crédito, seguimiento de saldos de cuentas a cobrar, notas de retención de impuestos recibidas de clientes, agendas de cobranzas, líneas de créditos autorizados, billeteras virtuales, metas de cobro y declaraciones juradas de clientes.

- **Qué resuelve:** evita la pérdida de liquidez por facturas impagas o mal imputadas, controla cobros parciales y anticipos/créditos de clientes, y da visibilidad inmediata del saldo pendiente por cliente y vencimiento.
- **Para qué PyME / rubro aplica:** las funciones core (`Registrar Cobro`, `Cuentas a Cobrar`, `Reportes de Cobros` y `Notas de Retención`) aplican a **toda PyME** que vende a crédito, en cuotas o con retenciones fiscales (distribuidoras, servicios B2B, comercio mayorista/minorista). Las capacidades `agendas_cobros`, `creditos_autorizados`, `billeteras`, `metas-cobros` y `declaraciones-clientes` aplican a empresas con cobradores en calle, cartera comercial estructurada o programas de saldo prepago/billetera.
- **Cuándo mostrarlo / ocultarlo:**
  - **Mostrar por defecto (`N1`):** `/cobros/crear` y `/cuentas-cobrar` (consolidado sin duplicar menú).
  - **Mostrar bajo demanda (`N2`):** reportes de cobros y retenciones; activar `agendas_cobros`, `creditos_autorizados` y `billeteras` solo si el perfil del rubro o la `Tienda Negocio360+` las habilita.
  - **Ocultar en nivel avanzado (`N3`):** `/declaraciones-clientes` (operación legal) y `/metas-cobros` (control avanzado de cobranzas).

## 2. Flujo Operativo Principal

1. **Origen de la deuda:** una factura a crédito emitida en `VEN-FACT` genera cuotas pendientes en `Venta` / `VentaCuota` asociadas a un cliente (`Contacto`).
2. **Seguimiento de cartera:** el responsable de cobranzas revisa vencimientos en `/cuentas-cobrar` (o `/finanzas/cuentas-cobrar`) y, si aplica, organiza visitas en `/agendas-cobros` y controla topes en `/creditos-autorizados`.
3. **Registro del cobro:** en `/cobros/crear`, el usuario selecciona cliente, facturas/cuotas a imputar (total o parcialmente), formas de pago (efectivo, banco, billetera, etc.) y retenciones si corresponden.
4. **Impacto atómico:** `CobrosService::registrarCobro()` genera el recibo correlativo vía `NumeradorDocumentoService`, registra `Cobro`, `CobroDetalle`, `CobroFormaPago`, actualiza `CreditoCliente` si corresponde, impacta tesorería escribiendo `TransaccionFondos` y dispara la contabilización automática vía `ContabilizadorDocumentos`.
5. **Control fiscal y analítico:** las retenciones recibidas se gestionan en `/notas-retencion-clientes` y `/retenciones-ventas`, el histórico se audita en `/cobros` y el cumplimiento del equipo en `/metas-cobros`, alimentando finalmente los tableros de `FIN-EST`.

```mermaid
flowchart LR
    A["Venta a credito (VEN-FACT)"] --> B["Cartera pendiente (/cuentas-cobrar)"]
    B --> C["Agenda y limite (/agendas-cobros /creditos-autorizados)"]
    C --> D["Registrar cobro (/cobros/crear)"]
    D --> E["CobrosService: imputacion parcial o total"]
    E --> F["Impacto en TransaccionFondos (FIN-TES)"]
    E --> G["Asiento via ContabilizadorDocumentos (CONT-GEN)"]
    D --> H["Retenciones (/notas-retencion-clientes)"]
    F --> I["Estados financieros y flujo (FIN-EST)"]
```

## 3. Pantallas y Rutas del Submódulo

Todas las 11 rutas verificadas en `routes/web.php` para `FIN-CXC`:

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/cobros/crear` | Registrar Cobro | `Ventas\CobroController@create` (`routes/web.php:641`) | `cobros.crear` | — | `N1` | Conservar acceso rápido en Ventas y Finanzas |
| `/cobros` | Reportes de Cobros | `Ventas\CobroController@index` (`routes/web.php:637`) | `cobros.ver` | — | `N2` | Conservar en Cobranzas |
| `/agendas-cobros` | Agendas de Cobros | `Ventas\VentasAmpliadasController@agendasCobros` (`routes/web.php:1300`) | `cobros.agendas` | `agendas_cobros` | `N2` | Agrupar en Cobranzas |
| `/cuentas-cobrar` | Cuentas a Cobrar | `Ventas\CobroController@cuentasCobrar` (`routes/web.php:649`) | `cuentas_cobrar.ver` | — | `N1` | Fusionar duplicado con Finanzas (solape con `/finanzas/cuentas-cobrar`) |
| `/retenciones-ventas` | Notas Retención Impuestos | `Ventas\NotaRetencionVentaController@reporteVentas` (`routes/web.php:1552`) | `retenciones_empresa.ver` | — | `N2` | Aclarar diferencia vs Notas de Retención (solape con `/notas-retencion-clientes`) |
| `/notas-retencion-clientes` | Notas de Retención | `Ventas\NotaRetencionVentaController@index` (`routes/web.php:1549`) | `retenciones_empresa.ver` | — | `N2` | Aclarar diferencia vs Notas Retención Impuestos (solape con `/retenciones-ventas`) |
| `/declaraciones-clientes` | Declaraciones Juradas Clientes | `Ventas\DeclaracionJuradaClienteController@index` (`routes/web.php:1497`) | `cobros.plantillas_ddjj` | — | `N3` | Ocultar en Créditos/Legal |
| `/creditos-autorizados` | Créditos Autorizados | `Ventas\VentasAmpliadasController@creditosAutorizados` (`routes/web.php:1305`) | `creditos_autorizados.administrar` | `creditos_autorizados` | `N2` | Agrupar en Cartera/Créditos |
| `/billeteras-virtuales` | Billeteras Virtuales | `Ventas\VentasAmpliadasController@billeterasVirtuales` (`routes/web.php:1310`) | `vouchers.ver` | `billeteras` | `N2` | Ocultar por vertical / activar en Tienda |
| `/metas-cobros` | Metas de Cobros | `Ventas\MetaCobroController@index` (`routes/web.php:1478`) | `indicadores.cobros` | — | `N3` | Agrupar en Cobranzas Avanzado |
| `/finanzas/cuentas-cobrar` | Cuentas a Cobrar | `Ventas\CobroController@cuentasCobrar` (`routes/web.php:668`) | `cuentas_cobrar.ver` | — | `N1` | Fusionar duplicado con Ventas (solape con `/cuentas-cobrar`) |

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales y líneas
- `app/Http/Controllers/Ventas/CobroController.php` (**422 líneas**) — métodos usados: `create`, `cuentasCobrar`, `index`.
- `app/Http/Controllers/Ventas/DeclaracionJuradaClienteController.php` (**108 líneas**) — métodos usados: `index`.
- `app/Http/Controllers/Ventas/MetaCobroController.php` (**164 líneas**) — métodos usados: `index`.
- `app/Http/Controllers/Ventas/NotaRetencionVentaController.php` (**217 líneas**) — métodos usados: `index`, `reporteVentas`.
- `app/Http/Controllers/Ventas/VentasAmpliadasController.php` (**551 líneas**, controlador compartido con otros submódulos de Ventas) — métodos usados por `FIN-CXC`: `agendasCobros`, `billeterasVirtuales`, `creditosAutorizados`.

### Servicios y métodos públicos clave
- `app/Services/Ventas/CobrosService.php` (**341 líneas**):
  - `registrarCobro(array $datos)`
  - `anularCobro(int $cobroId, string $motivo, int $usuarioId)`
- `app/Services/Numeracion/NumeradorDocumentoService.php` (**43 líneas**):
  - `proximo(int $tenantId, string $tipo)`
  - `siguiente(int $tenantId, string $tipo, string $prefijo, int $ancho = 6)`
- `app/Services/Importacion/ImportadorPlanilla.php` (**187 líneas**):
  - `definicion(string $tipo)`, `guardarArchivo(...)`, `ruta(...)`, `descartar(...)`, `leerFilas(string $ruta)`, `importar(...)`
- *(Nota técnica del perfil)*: también participa `Services/Ventas/CreditoClienteService` en la escritura sobre saldos a favor y fondos.

### FormRequests
- No existen `FormRequest` dedicados registrados para `FIN-CXC` (`requests: {}`); la validación reside en los controladores y servicios.

### Vistas Blade
- **Cobros y cartera:** `modulos.ventas.cobros.create`, `modulos.ventas.cobros.show`, `modulos.compras.reportes.reporte` *(reutilizada desde `CobroController`)*.
- **Retenciones:** `modulos.ventas.notas_retencion.form`, `modulos.ventas.notas_retencion.index`, `modulos.ventas.notas_retencion.reporte_ventas`, `modulos.compras.retenciones.index`.
- **Declaraciones y metas:** `modulos.ventas.declaraciones_clientes.index`, `modulos.ventas.metas_cobros.index`.
- **Ampliados (`FIN-CXC`):** `modulos.ventas.ampliados.agendas_cobros`, `modulos.ventas.ampliados.billeteras_virtuales`, `modulos.ventas.ampliados.creditos_autorizados`. *(El controlador `VentasAmpliadasController` también renderiza vistas de otros submódulos: `alquileres`, `campanas`, `canjes`, `categorias_planes`, `jornadas_repartidores`, `menus_programados`, `ordenes_listas`, `planes_suscripcion`, `prospectos`, `suscripciones`, `suscripciones_cuotas`, `suscripciones_pendientes`.)*

### Propiedad de Datos (Escritura vs. Lectura)
- **Escritura (`C/U/D`) propias de `FIN-CXC` y hotspot financiero:**
  - `Cobro` (`cobros`), `CobroDetalle` (`cobro_detalles`), `CobroFormaPago` (`cobro_formas_pago`)
  - `CreditoCliente` (`creditos_cliente`), `CreditoAutorizado` (`creditos_autorizados`)
  - `AgendaCobro` (`agendas_cobros`), `BilleteraVirtual` (`billeteras_virtuales`)
  - `MetaCobro` (`metas_cobros`), `DeclaracionJuradaCliente` (`declaraciones_juradas_clientes`)
  - `NotaRetencionVenta` (`notas_retencion_venta`)
  - `TransaccionFondos` (`transacciones_fondos`) *(escritura directa en tabla hotspot de `FIN-TES`)*
  - *(Nota: por compartir `VentasAmpliadasController`, el archivo completo también escribe `Alquiler`, `CampanaComercial`, `Canje`, `CategoriaPlanSuscripcion`, `CuotaSuscripcion`, `JornadaRepartidor`, `MenuProgramado`, `PlanSuscripcion`, `ProspectoPipeline` y `Suscripcion`, pertenecientes a otros submódulos de Ventas.)*
- **Lectura (`R`):**
  - `Contacto` (`contactos`), `GrupoContacto` (`grupos_contactos`), `Venta` (`ventas`), `VentaCuota` (`venta_cuotas`)
  - `CuentaFondos` (`cuentas_fondos`), `FormaPago` (`formas_pago`), `Moneda` (`monedas`), `CotizacionMoneda` (`cotizaciones_moneda`)
  - `Empresa` (`empresas`), `Sucursal` (`sucursales`), `PuntoVenta` (`puntos_venta`), `Proyecto` (`proyectos`), `PosSesion` (`pos_sesiones`)
  - `TipoCredito` (`tipos_credito`), `Usuario` (`usuarios`), `PagoProveedor` (`pagos_proveedores`)
  - *(Lecturas compartidas en `VentasAmpliadasController`: `OrdenServicio`, `PedidoPreventa`, `Producto`.)*

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume:** `VEN-FACT` (`Venta`, `VentaCuota`), `CAT-CONT` (`Contacto`, `GrupoContacto`), `FIN-TES` (`CuentaFondos`, `TransaccionFondos`), `ContabilizadorDocumentos` (`CONT-GEN`), `NumeradorDocumentoService`.
- **Quién lo consume:** `FIN-EST` (lee cartera y flujos de cobranza), `CONT-GEN` (recibe asientos de cobros y anulaciones) y `FIN-CXP` (que reutiliza `Ventas\NotaRetencionVentaController@reporteCompras`).
- **Alertas críticas de acoplamiento y hotspots:**
  1. **Ubicación real de código en `Ventas/`:** aunque funcionalmente es Finanzas (`FIN-CXC`), todos sus controladores (`CobroController`, `NotaRetencionVentaController`, `DeclaracionJuradaClienteController`, `MetaCobroController`, `VentasAmpliadasController`) y servicios (`CobrosService`, `CreditoClienteService`) viven bajo `app/Http/Controllers/Ventas/` y `app/Services/Ventas/`. Esto genera solape de propiedad entre `Bloque Dev 1` (Ventas) y `Bloque Dev 3` (Finanzas).
  2. **Hotspot `TransaccionFondos` (17 escritores en el ERP):** `CobrosService` y `CreditoClienteService` insertan directo en `TransaccionFondos` sin pasar aún por un servicio dueño único en `FIN-TES`.
  3. **Controlador monolítico compartido (`VentasAmpliadasController`, 551 líneas):** mezcla `FIN-CXC` con suscripciones, alquileres, CRM y reparto.
  4. **Duplicado de rutas ya unificado en controlador:** `/cuentas-cobrar` y `/finanzas/cuentas-cobrar` apuntan ambas a `Ventas\CobroController@cuentasCobrar`.

### Reglas de aislamiento para trabajo con 3 Devs + IA
1. **SÍ puede tocar una IA:** lógica interna de `CobrosService` (imputación parcial, anulación), vistas `modulos.ventas.cobros.*`, `MetaCobroController`, `DeclaracionJuradaClienteController` y los 3 métodos de `FIN-CXC` en `VentasAmpliadasController`, manteniendo las URLs existentes.
2. **NO puede mover carpetas ni namespaces unilateralmente:** prohibido mover `Controllers/Ventas/CobroController` o `Services/Ventas/CobrosService` hacia `Finanzas/` sin coordinación explícita entre `Dev 1` y `Dev 3` (rompe rutas, imports y tests).
3. **NO puede modificar el contrato de `TransaccionFondos` ni saltarse `CobrosService`:** toda mutación de cobros y fondos debe pasar por `CobrosService` hasta que `Dev 3` entregue `TransaccionFondosService`; nunca escribir `Cobro` o `TransaccionFondos` desde vistas o controladores nuevos.
4. **NO puede tocar métodos ajenos en `VentasAmpliadasController` ni `reporteCompras` en `NotaRetencionVentaController`:** este último pertenece a `FIN-CXP` (`/retenciones-compras`) y los demás métodos de `VentasAmpliadasController` pertenecen a otros submódulos de Ventas.
5. **NO puede emitir asientos contables directos:** cualquier cambio contable debe pasar estrictamente por `ContabilizadorDocumentos::cobroRegistrado()` / `cobroAnulado()` bajo contrato de `CONT-GEN`.

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Imputación parcial exacta:** la suma de `CobroDetalle` aplicados a facturas y cuotas jamás puede exceder el monto cobrado ni el saldo pendiente de la `Venta` / `VentaCuota`, dejando el saldo de cuentas a cobrar consistente tras cobros parciales, totales y anulaciones.
- **Consistencia entre formas de pago y tesorería:** la suma de `CobroFormaPago` debe coincidir con el monto imputado + crédito a favor generado y reflejarse exactamente en `TransaccionFondos`.
- **Numeración atómica por tenant:** los recibos emitidos con `NumeradorDocumentoService` no pueden duplicarse bajo concurrencia (`lockForUpdate`).
- **Aislamiento de anulaciones:** `anularCobro()` debe revertir saldo de facturas/cuotas, créditos de cliente, movimiento de fondos y asiento contable en una sola transacción.

### Cobertura de pruebas verificada
```bash
php artisan test tests/Feature/Fase5/CobrosImputacionParcialTest.php
php artisan test tests/Feature/FaseP3/FaseP3FiscalRetencionesProcesadorasTest.php
php artisan test tests/Feature/FaseP5/CuentasCobrarPagarFichaTest.php
php artisan test tests/Feature/Ventas/CobroFichaTest.php
php artisan test tests/Feature/Ventas/CuentasCobrarFichaTest.php
```

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones específicas observadas
- **Menú duplicado y confuso:** `Cuentas a Cobrar` aparece en dos menús distintos (`/cuentas-cobrar` en Ventas y `/finanzas/cuentas-cobrar` en Finanzas) apuntando al mismo controlador.
- **Ambigüedad en retenciones:** coexisten `Notas Retención Impuestos` (`/retenciones-ventas`) y `Notas de Retención` (`/notas-retencion-clientes`) dentro del mismo subgrupo `Ventas > Clientes` sin distinguir visualmente cuál es carga/listado y cuál es reporte consolidado.
- **Sobrecarga del subgrupo `Ventas > Clientes`:** concentra 10 entradas mezclando operación diaria (`N1`) con funciones especializadas de nicho (`Declaraciones Juradas`, `Billeteras Virtuales`, `Metas de Cobros`, `Créditos Autorizados`).
- **Permiso inconsistente en Billeteras:** `/billeteras-virtuales` usa el permiso `vouchers.ver`, lo que dificulta delegar permisos a roles de cobranzas.

### Plan concreto de UX y Tienda Negocio360+
- **Ubicación recomendada:** consolidar la experiencia de Cobranzas bajo **Finanzas > Cobranzas** (dejando un acceso rápido a `/cobros/crear` desde Ventas y manteniendo `/cuentas-cobrar` como alias sin duplicarlo en el sidebar). Unificar las dos pantallas de retenciones en pestañas (`Gestión de notas` y `Reporte fiscal`).
- **Divulgación progresiva (`N1` / `N2` / `N3`):**
  - `N1` (visible siempre): `Registrar Cobro` (`/cobros/crear`), `Cuentas a Cobrar` (`/finanzas/cuentas-cobrar`, alias `/cuentas-cobrar`).
  - `N2` (menú secundario o al activar capacidad): `Reportes de Cobros` (`/cobros`), `Notas de Retención` (`/notas-retencion-clientes` + pestaña `/retenciones-ventas`), `Agendas de Cobros` (`/agendas-cobros`), `Créditos Autorizados` (`/creditos-autorizados`), `Billeteras Virtuales` (`/billeteras-virtuales`).
  - `N3` (avanzado / colapsado): `Metas de Cobros` (`/metas-cobros`) y `Declaraciones Juradas Clientes` (`/declaraciones-clientes`).
- **Activación en `Tienda Negocio360+`:** mantener core CxC incluido en el plan base y gestionar mediante capacidades activables `agendas_cobros` (cobradores en calle), `creditos_autorizados` (gestión de cartera y límites) y `billeteras` (saldo prepago/vouchers), ocultándolas por defecto para PyMEs simples.
