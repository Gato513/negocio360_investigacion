# VEN-FACT — Facturación, Ventas, Timbrados y Comprobantes

| Campo | Valor |
| :--- | :--- |
| **ID** | `VEN-FACT` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Bloque Dev 1` |
| **Rol principal** | Vendedor / Facturador |
| **Nivel UX** | `N1` (registro, listado y NC) / `N2` (facturación en lote, ND, recaudación, canjes, autorizaciones) / `N3` (timbrados, formas de pago, plantillas y reglas) |
| **Rutas totales** | 19 (ruta principal: `/ventas/crear`) |
| **Capacidades Tienda** | `canjes`, `perfiles_financiamiento`, `plantillas_ddjj`, `terminos_pago` |
| **Estado** | Verificado en código — Hotspot Multi-Escritor + Controladores Ampliados (`VentasService`, `VentaController`, `VentasAmpliadasController`, `ConfiguracionAmpliadaController`) |

---

## 1. Propósito de Negocio y Valor para PyMEs

`VEN-FACT` es el motor comercial y fiscal de ventas de Negocio360. Emite facturas legales ajustadas a la normativa paraguaya (control estricto de rangos y vigencias de timbrado, cálculo de IVA 10%/5%/Exenta y Res. 90/21), gestiona facturación en lote de ventas internas, notas de crédito por devoluciones con reingreso de stock y saldo a favor del cliente, notas de débito, autorizaciones de pago, restricciones comerciales, canjes y plantillas legales (pagarés, contratos y DDJJ).

- **Para qué PyME / rubro aplica:** Universal para el 100% de las PyMEs que facturan bienes o servicios en Paraguay (comercio, distribución, servicios profesionales, industria y crédito financiado).
- **Cuándo mostrarlo:** El núcleo operativo (`/ventas/crear`, `/ventas`, `/notas-credito-ventas`) debe permanecer siempre visible en `N1`. Los parámetros fiscales esenciales (`/timbrados`, `/formas-pago`) deben sobresalir en el onboarding inicial.
- **Cuándo ocultarlo o degradarlo:** Las capacidades especializadas (`canjes`, `perfiles_financiamiento`, `plantillas_ddjj`, `terminos_pago`), junto con `/ventas/facturacion-lote`, `/restricciones-ventas`, `/autorizaciones-pago` y `/plantillas-contratos`, deben permanecer ocultas o replegadas en `N2`/`N3` hasta que la PyME venda a crédito financiado, opere canjes o necesite controles avanzados.

---

## 2. Flujo Operativo Principal

1. **Configuración fiscal y comercial (`N3`):** Se registran timbrados y contadores (`/timbrados`), formas de pago y comisiones (`/formas-pago`), términos y perfiles de financiamiento (`/terminos-pago`, `/perfiles-financiamiento`), canales de venta (`/canales-venta`), motivos de devolución (`/motivos-devolucion`) y plantillas legales (`/plantillas-pagares`, `/plantillas-contratos`, `/plantillas-ddjj`).
2. **Emisión de venta (`N1`):** El facturador accede a `/ventas/crear` (o procesa lotes en `/ventas/facturacion-lote` con vista previa obligatoria vía `FacturacionLoteService`). `NumeradorService::siguiente()` asigna el correlativo del timbrado y `VentasService::registrarVenta()` valida restricciones, calcula IVA, descuenta stock, genera cuotas (`VentaCuota`), pagos (`VentaPago`) y movimientos de fondos (`TransaccionFondos`), además de contabilizar el documento.
3. **Postventa, correcciones y devoluciones (`N1`–`N2`):**
   - Si el cliente devuelve ítems, `/notas-credito-ventas` invoca `DevolucionVentaService::registrar()` y `confirmar()`, reingresando stock al costo original, liquidando IVA por línea, reduciendo cartera o generando `CreditoCliente` (consumible luego mediante `CreditoClienteService::aplicarAVenta()` o `reembolsar()`).
   - Para recargos o ajustes adicionales se emiten comprobantes en `/notas-debito-ventas`.
   - Para anular una factura, `VentasService::anularVenta()` revierte efectos de stock, fondos y contabilidad.
4. **Control y reportería (`N1`–`N2`):** Los listados diarios y de recaudación se consultan en `/ventas` y `/ventas/reporte-recaudacion`.

```mermaid
flowchart LR
    A["Configurar Timbrados y Formas de Pago (/timbrados, /formas-pago)"] --> B["Emitir Venta (/ventas/crear o /ventas/facturacion-lote)"]
    B --> C["Numerar Comprobante (NumeradorService)"]
    C --> D["Registrar Efectos (VentasService: Stock, Fondos, Cuotas, IVA)"]
    D --> E{"Postventa o Ajuste?"}
    E -- "Devolucion" --> F["Nota de Credito (/notas-credito-ventas y DevolucionVentaService)"]
    F --> G["Saldo a Favor o Reembolso (CreditoClienteService)"]
    E -- "Recargo" --> H["Nota de Debito (/notas-debito-ventas)"]
    E -- "Anulacion" --> I["Reversion Total (VentasService::anularVenta)"]
    E -- "Consulta" --> J["Reportes de Ventas y Recaudacion (/ventas, /ventas/reporte-recaudacion)"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/formas-pago` | Formas de Pago | `Configuracion\FormaPagoController@index` (`routes/web.php:306`) | `formas_pago.ver` | — | `N3` | Mantener en Config Ventas |
| `/timbrados` | Timbrados | `Configuracion\TimbradoController@index` (`routes/web.php:294`) | `timbrados.ver` | — | `N3` | Destacar en Config Fiscal |
| `/perfiles-financiamiento` | Perfiles de Financiamiento | `Configuracion\ConfiguracionAmpliadaController@perfilesFinanciamiento` (`routes/web.php:1238`) | `perfiles_financiamiento.administrar` | `perfiles_financiamiento` | `N3` | Ocultar en avanzado de Ventas |
| `/terminos-pago` | Términos de Pago | `Configuracion\ConfiguracionAmpliadaController@terminosPago` (`routes/web.php:1244`) | `contactos.terminos_pago` | `terminos_pago` | `N3` | Mantener en Config Ventas |
| `/tipos-descuentos-tributarios` | Tipos Descuentos Tributarios | `Configuracion\MaestroController@index (tipos-descuentos-tributarios)` (`app/Maestros/Definiciones/TipoDescuentoTributarioMaestro.php`) | `tipos_descuentos_tributarios.administrar` | — | `N3` | Agrupar en Config Fiscal |
| `/canales-venta` | Canales de Entrada | `Configuracion\MaestroController@index (canales-venta)` (`app/Maestros/Definiciones/CanalVentaMaestro.php`) | `ventas.canales` | — | `N3` | Mantener en Config Ventas |
| `/motivos-devolucion` | Motivos de Devoluciones | `Ventas\MotivoDevolucionController@index` (`routes/web.php:511`) | `ventas.motivos_devolucion` | — | `N3` | Mantener en Config Ventas |
| `/plantillas-ddjj` | Plantillas de DDJJ | `Configuracion\ConfiguracionAmpliadaController@plantillasDdjj` (`routes/web.php:1255`) | `cobros.plantillas_ddjj` | `plantillas_ddjj` | `N3` | Agrupar en Plantillas Legales |
| `/plantillas-pagares` | Plantillas de Pagarés | `Configuracion\PlantillaPagareController@index` (`routes/web.php:1180`) | `ventas.pagares` | — | `N3` | Agrupar en Plantillas Legales |
| `/ventas/crear` | Registrar Venta | `Ventas\VentaController@create` (`routes/web.php:602`) | `ventas.crear` | — | `N1` | Conservar (acceso principal) |
| `/ventas/facturacion-lote` | Facturación en Lote | `Ventas\FacturacionLoteController@index` (`routes/web.php:1512`) | `ventas.crear` | — | `N2` | Mantener en submenú Facturación |
| `/ventas` | Reportes de Ventas | `Ventas\VentaController@index` (`routes/web.php:598`) | `ventas.ver` | — | `N1` | Conservar (simplificar filtros por defecto) |
| `/ventas/reporte-recaudacion` | Reportes de Recaudación | `Ventas\ReporteVentaController@__invoke` (`routes/web.php:551`) | `indicadores.recaudacion` | — | `N2` | Mantener en Reportes Ventas |
| `/notas-credito-ventas` | Devoluciones de Ventas (NC) | `Ventas\NotaCreditoVentaController@index` (`routes/web.php:498`) | `ventas.ver` | — | `N1` | Conservar cerca de Ventas |
| `/notas-debito-ventas` | Notas de Débito | `Ventas\NotaDebitoVentaController@index` (`routes/web.php:1563`) | `ventas.ver` | — | `N2` | Agrupar con Comprobantes Ventas |
| `/canjes-ventas` | Canjes | `Ventas\VentasAmpliadasController@canjesVentas` (`routes/web.php:1331`) | `canjes.gestionar` | `canjes` | `N2` | Ocultar en avanzado de Ventas |
| `/restricciones-ventas` | Restricciones de Ventas | `Ventas\RestriccionVentaController@index` (`routes/web.php:1488`) | `ventas.ver` | — | `N3` | Mover a Config Ventas |
| `/autorizaciones-pago` | Autorizaciones de Pago | `Ventas\AutorizacionPagoController@index` (`routes/web.php:1525`) | `formas_pago.ver` | — | `N2` | Agrupar en Control Ventas |
| `/plantillas-contratos` | Plantillas de Contrato | `Configuracion\PlantillaContratoController@index` (`routes/web.php:1189`) | `ventas.ver` | — | `N3` | Agrupar en Plantillas Legales |

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Ventas/VentaController.php` (399 líneas; lee 24 modelos) — métodos de ruta: `create`, `index`.
- `app/Http/Controllers/Ventas/NotaDebitoVentaController.php` (177 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Ventas/NotaCreditoVentaController.php` (157 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Ventas/RestriccionVentaController.php` (114 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Ventas/FacturacionLoteController.php` (101 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Ventas/ReporteVentaController.php` (91 líneas) — método de ruta: `__invoke`.
- `app/Http/Controllers/Ventas/AutorizacionPagoController.php` (88 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Ventas/MotivoDevolucionController.php` (29 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Configuracion/FormaPagoController.php` (163 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Configuracion/PlantillaContratoController.php` (130 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Configuracion/PlantillaPagareController.php` (115 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Configuracion/TimbradoController.php` (110 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Configuracion/MaestroController.php` (176 líneas) — métodos de ruta: `index (canales-venta)`, `index (tipos-descuentos-tributarios)`, respaldado por `app/Maestros/Definiciones/CanalVentaMaestro.php` y `app/Maestros/Definiciones/TipoDescuentoTributarioMaestro.php`.
- `app/Http/Controllers/Configuracion/ConfiguracionAmpliadaController.php` (503 líneas — controlador ampliado compartido) — métodos de ruta usados aquí: `perfilesFinanciamiento`, `plantillasDdjj`, `terminosPago`.
- `app/Http/Controllers/Ventas/VentasAmpliadasController.php` (551 líneas — controlador ampliado compartido) — método de ruta usado aquí: `canjesVentas`.

### Vistas Blade
- Ventas y comprobantes: `modulos.ventas.ventas.create`, `modulos.ventas.ventas.show`, `modulos.ventas.facturacion_lote.index`, `modulos.ventas.notas_credito.create`, `modulos.ventas.notas_credito.show`, `modulos.ventas.notas_credito.motivos`, `modulos.ventas.notas_debito.index`, `modulos.ventas.notas_debito.form`, `modulos.ventas.autorizaciones_pago.index`, `modulos.ventas.restricciones.index`, `modulos.ventas.restricciones.form`, `modulos.ventas.ampliados.canjes`, `modulos.compras.reportes.reporte` *(plantilla compartida de reportes)*.
- Configuración fiscal y comercial: `modulos.configuracion.formas_pago.index`, `modulos.configuracion.formas_pago.create`, `modulos.configuracion.formas_pago.edit`, `modulos.configuracion.timbrados.index`, `modulos.configuracion.timbrados.create`, `modulos.configuracion.timbrados.edit`, `modulos.configuracion.plantillas_contratos.index`, `modulos.configuracion.plantillas_contratos.form`, `modulos.configuracion.plantillas_pagares.index`, `modulos.configuracion.plantillas_pagares.form`, `modulos.configuracion.maestros.index`, `modulos.configuracion.maestros.form`, `modulos.configuracion.maestros.show`, `modulos.configuracion.ampliados.perfiles_financiamiento`, `modulos.configuracion.ampliados.plantillas_ddjj`, `modulos.configuracion.ampliados.terminos_pago`.
- Vistas co-ubicadas en los controladores ampliados compartidos (`ConfiguracionAmpliadaController` / `VentasAmpliadasController`): `modulos.configuracion.ampliados.{carta_qr,carta_qr_vista,categorias_proyectos,metas_categorias,presupuesto_gastos,promociones,unidades_medida,zonas_envio}` y `modulos.ventas.ampliados.{agendas_cobros,alquileres,billeteras_virtuales,campanas,categorias_planes,creditos_autorizados,jornadas_repartidores,menus_programados,ordenes_listas,planes_suscripcion,prospectos,suscripciones,suscripciones_cuotas,suscripciones_pendientes}`.

### Servicios y métodos públicos clave
- `app/Services/Ventas/VentasService.php` (852 líneas): `registrarVenta(array $datos)`, `anularVenta(int $ventaId, string $motivo, ?int $usuarioId = null)`, `convertirPresupuestoEnVenta(int $presupuestoId, array $parametrosVenta)`.
- `app/Services/Ventas/FacturacionLoteService.php` (252 líneas): `ventasElegibles(array $filtros)`, `previsualizar(Collection $ventas, bool $agrupar)`, `emitirLote(array $filtros, bool $agrupar, array $puntosVentaPorSucursal)`.
- `app/Services/Ventas/DevolucionVentaService.php` (218 líneas): `registrar(Venta $venta, array $datos, int $usuarioId, bool $confirmar)`, `confirmar(int $notaId, int $usuarioId)`.
- `app/Services/Ventas/CreditoClienteService.php` (85 líneas): `reembolsar(int $creditoId, string $monto, int $cuentaId, int $usuarioId)`, `aplicarAVenta(int $creditoId, int $ventaId, string $monto, int $usuarioId)`.
- `app/Services/Numeracion/NumeradorService.php` (90 líneas): `siguiente(Timbrado $timbrado, ?Carbon $fecha = null)`, `proximoNumero(Timbrado $timbrado)`.
- `app/Services/Numeracion/NumeradorDocumentoService.php` (43 líneas): `proximo(int $tenantId, string $tipo)`, `siguiente(int $tenantId, string $tipo, string $prefijo, int $ancho = 6)`.
- `app/Services/Parametros/ParametrosService.php` (78 líneas): `resolver(string $seccion, string $clave, ?PuntoVenta)`.
- `app/Services/Importacion/ImportadorPlanilla.php` (187 líneas): `definicion(string $tipo)`, `guardarArchivo(UploadedFile $archivo, string $tipo, int $tenantId)`, `ruta(string $tipo, int $tenantId, string $token)`, `descartar(string $tipo, int $tenantId, string $token)`, `leerFilas(string $ruta)`, `importar(DefinicionImportacion $definicion, array $filas, array $asig)`.

### FormRequests
- `app/Http/Requests/Configuracion/FormaPagoRequest.php`: valida `activo`, `autogenerar_asiento_transferencia`, `codigo_fiscal` (`in`), `comision_por_tramo`, `comision_porcentaje`, `comisiones`, `comisiones.*.{comision,impuesto_comision,retencion_iva,retencion_renta,tipo_aplicacion,valor_minimo}`, `cuenta_fondos_id`, `cuenta_gasto_id`, `cuenta_puente_id`, `dias_deposito`, `empresa_id`, `es_cheque`, `gateway_pagos_qr`.
- `app/Http/Requests/SolicitudCatalogo.php`: catálogo base de reglas de validación (`adjunto.max`, `after_or_equal`, `alpha`, `array`, `between`, `boolean`, `date`, `date_format`, `email`, `exists`, `file`, `gt`, `gte`, `in`, `integer`, `lt`, `max`, `mimes`, `min`, `numeric`).

### Propiedad de Datos (Tablas y Modelos)

| Modo | Modelos y Tablas |
| :--- | :--- |
| **Escritura propia de `VEN-FACT` (C/U/D)** | `Venta` (`ventas`), `VentaDetalle` (`venta_detalles`), `VentaPago` (`venta_pagos`), `VentaCuota` (`venta_cuotas`), `LoteFacturacion` (`lotes_facturacion`), `LoteFacturacionItem` (`lote_facturacion_items`), `NotaCreditoVenta` (`notas_credito_venta`), `NotaDebitoVenta` (`notas_debito_venta`), `MotivoDevolucion` (`motivos_devolucion`), `CreditoCliente` (`creditos_cliente`), `AplicacionCreditoCliente` (`aplicaciones_credito_cliente`), `RestriccionVenta` (`restricciones_ventas`), `SolicitudAutorizacionPago` (`solicitudes_autorizacion_pago`), `Timbrado` (`timbrados`), `ContadorComprobante` (`contadores_comprobantes`), `FormaPago` (`formas_pago`), `FormaPagoComision` (`forma_pago_comisiones`), `PerfilFinanciamiento` (`perfiles_financiamiento`), `TerminoPago` (`terminos_pago`), `PlantillaContrato` (`plantillas_contratos`), `PlantillaPagare` (`plantillas_pagares`), `PlantillaDdjj` (`plantillas_ddjj`), `Canje` (`canjes`) |
| **Escrituras cruzadas / co-ubicadas en controladores compartidos (C/U/D)** | `TransaccionFondos` (`transacciones_fondos` — vía `VentasService`, `DevolucionVentaService`, `CreditoClienteService`), `CentroProduccion` (`centros_produccion` — vía `VentasService`), `Contacto` (`contactos` — vía `VentaController`), además de modelos ajenos escritos en `VentasAmpliadasController` y `ConfiguracionAmpliadaController`: `AgendaCobro` (`agendas_cobros`), `Alquiler` (`alquileres`), `BilleteraVirtual` (`billeteras_virtuales`), `CampanaComercial` (`campanas_comerciales`), `CartaQr` (`cartas_qr`), `CategoriaPlanSuscripcion` (`categorias_planes_suscripcion`), `CategoriaProyecto` (`categorias_proyectos`), `CreditoAutorizado` (`creditos_autorizados`), `CuotaSuscripcion` (`cuotas_suscripcion`), `JornadaRepartidor` (`jornadas_repartidores`), `MenuProgramado` (`menus_programados`), `MetaVentaCategoria` (`metas_ventas_categorias`), `PlanSuscripcion` (`planes_suscripcion`), `PresupuestoGasto` (`presupuestos_gastos`), `Promocion` (`promociones`), `ProspectoPipeline` (`prospectos_pipeline`), `Suscripcion` (`suscripciones`), `UnidadMedidaAlternativa` (`unidades_medida_alternativas`), `ZonaEnvio` (`zonas_envio`) |
| **Lectura (R)** | `Almacen` (`almacenes`), `Barrio` (`barrios`), `Bitacora` (`bitacora`), `CategoriaProducto` (`categorias_productos`), `CentroCosto` (`centros_costos`), `Ciudad` (`ciudades`), `CuentaContable` (`cuentas_contables`), `CuentaFondos` (`cuentas_fondos`), `CuentaGasto` (`cuentas_gastos`), `Empresa` (`empresas`), `Existencia` (`existencias`), `GrupoContacto` (`grupos_contactos`), `Impuesto` (`impuestos`), `Marca` (`marcas`), `Moneda` (`monedas`), `OrdenProduccion` (`ordenes_produccion`), `OrdenServicio` (`ordenes_servicio`), `PedidoPreventa` (`pedidos_preventa`), `PerfilPrecio` (`perfiles_precios`), `PosSesion` (`pos_sesiones`), `Presupuesto` (`presupuestos`), `Producto` (`productos`), `Proyecto` (`proyectos`), `PuntoVenta` (`puntos_venta`), `Sucursal` (`sucursales`) |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `CORE-*` (empresas, sucursales, monedas, parámetros), `CAT-*` (contactos, productos, marcas, categorías, perfiles de precio), `StockService` (egresos y reingresos de stock) y `ContabilizadorDocumentos` (asientos de venta, NC y anulaciones).
- **Quién lo consume (`Downstream`):** `FIN-CXC` (cuotas y cartera de clientes), `CONT-IVA` (libro ventas / Res. 90/21), `CONT-GEN` (asientos contables), `VEN-POS`, `VEN-PREPED`, `VEN-COMIS`, `VEN-SUSC`, `VEN-ALQ` y `VEN-ECOM`.
- **Alertas de acoplamiento y hotspots:**
  - **Hotspot Multi-Escritor + Escritura Cruzada:** `VentasService` (852 líneas) escribe directamente en `TransaccionFondos` y `CentroProduccion`; además, `Venta` (`ventas`) también es escrita desde `Finanzas` e `Infraestructura` (`IntegracionOperativaController`).
  - **Controlador de alta densidad:** `VentaController` lee 24 modelos distintos y escribe en `Contacto`, concentrando dependencias de múltiples dominios.
  - **Controladores ampliados:** comparte `VentasAmpliadasController` (551 líneas) y `ConfiguracionAmpliadaController` (503 líneas) con varios otros submódulos.

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede tocar:** `VentaController`, `NotaCreditoVentaController`, `NotaDebitoVentaController`, `FacturacionLoteController`, `TimbradoController`, `FormaPagoController`, `Plantilla*Controller`, `RestriccionVentaController`, `AutorizacionPagoController`, `MotivoDevolucionController` y los servicios de `Services/Ventas/` pertenecientes a facturación.
2. **NO puede alterar contratos de `StockService`, `ContabilizadorDocumentos` ni `TransaccionFondos`:** toda venta, devolución o anulación debe conservar la firma y los asientos/movimientos esperados por Stock, Tesorería y Contabilidad.
3. **NO puede emitir facturas saltándose `NumeradorService` ni `VentasService`:** prohibido insertar registros directos en `Venta` o `ContadorComprobante` desde controladores o submódulos externos sin pasar por la validación de rango/vigencia de timbrado.
4. **NO puede modificar métodos de otros submódulos en `VentasAmpliadasController` ni `ConfiguracionAmpliadaController`:** al tocar `canjesVentas`, `perfilesFinanciamiento`, `terminosPago` o `plantillasDdjj`, los cambios deben ser quirúrgicos y aislados a esos métodos.
5. **NO puede romper el bloqueo optimista/pesimista de saldos y correlativos:** en `CreditoClienteService` y `NumeradorDocumentoService` se deben preservar los bloqueos transaccionales (`lockForUpdate`) que impiden sobreconsumo de crédito o numeración duplicada.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Rango y vigencia de timbrado:** ningún comprobante fiscal puede emitirse fuera del rango numerado ni con timbrado vencido (`TimbradosRangoTest`).
- **Cálculo exacto de IVA paraguayo:** liquidación consistente para tasas 10%, 5% y Exenta en ventas, lotes y notas de crédito (`CalculadoraIvaParaguayaTest`).
- **Reversión íntegra al anular:** `VentasService::anularVenta()` revierte existencias, fondos, cartera y efectos contables sin dejar saldos huérfanos (`AnulacionVentaReversionTest`).
- **Conservación del saldo a favor del cliente (D-130):** en `CreditoClienteService`, `suma(aplicaciones) + saldo_disponible == monto_original` bajo concurrencia.
- **Facturación en lote sin doble facturación (Duda #32):** `FacturacionLoteService` exige vista previa y evita facturar dos veces una venta interna.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Brechas/DevolucionesVentaTest.php
php artisan test tests/Feature/Configuracion/FormaPagoFichaTest.php
php artisan test tests/Feature/Fase2/TimbradosRangoTest.php
php artisan test tests/Feature/Fase5/AnulacionVentaReversionTest.php
php artisan test tests/Feature/Fase5/CalculadoraIvaParaguayaTest.php
php artisan test tests/Feature/FaseP1/FaseP1ConfiguracionPlantillasMetasTest.php
php artisan test tests/Feature/FaseP2/FaseP2VentasOperativasTest.php
php artisan test tests/Feature/Ventas/DevolucionVentaFichaTest.php
php artisan test tests/Feature/Ventas/ListaVentasTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- **Menú sobrecargado de 19 rutas:** la operativa diaria convive con pantallas de nicho (`/canjes-ventas`, `/perfiles-financiamiento`, `/plantillas-ddjj`, `/restricciones-ventas`, `/autorizaciones-pago`) dentro de **Ventas** y **Configuración → Ventas**.
- **Plantillas legales fragmentadas:** `/plantillas-pagares` y `/plantillas-ddjj` están en **Configuración → Ventas**, mientras `/plantillas-contratos` vive en **Ventas → Más**.
- **Filtros excesivos en el reporte principal:** `/ventas` (`Reportes de Ventas`) expone demasiados filtros técnicos para el dueño de PyME que solo quiere revisar ventas del día/mes.
- **Brecha en `Tienda Negocio360+`:** solo 4 de las 19 rutas tienen capacidad configurada (`canjes`, `perfiles_financiamiento`, `plantillas_ddjj`, `terminos_pago`); otras rutas clasificadas como `Vertical / Add-on` (`/ventas/facturacion-lote`, `/restricciones-ventas`, `/autorizaciones-pago`, `/plantillas-pagares`, `/plantillas-contratos`) siguen visibles sin gate de capacidad.

### Plan concreto de UX y `Tienda Negocio360+`
- **Nivel `N1` (operación diaria Core):** mantener visibles `/ventas/crear`, `/ventas` (con filtros simplificados por defecto y "Filtros avanzados" colapsado) y `/notas-credito-ventas`.
- **Nivel `N2` (submenú Facturación / Comprobantes y Control):** agrupar `/ventas/facturacion-lote`, `/notas-debito-ventas`, `/ventas/reporte-recaudacion`, `/autorizaciones-pago` y `/canjes-ventas` (este último bajo avanzado).
- **Nivel `N3` (Configuración Fiscal y Ventas):** destacar `/timbrados` y `/tipos-descuentos-tributarios` en **Configuración Fiscal**; consolidar `/plantillas-ddjj`, `/plantillas-pagares` y `/plantillas-contratos` en una sola sección **Plantillas Legales**; mover `/restricciones-ventas` desde **Ventas → Más** hacia **Configuración → Ventas** junto a `/formas-pago`, `/terminos-pago`, `/canales-venta` y `/motivos-devolucion`.
- **Activación en `Tienda Negocio360+`:** conservar las capacidades activables `canjes`, `perfiles_financiamiento`, `plantillas_ddjj` y `terminos_pago` (desactivadas por defecto en el perfil PyME Simple) y evaluar nuevas capacidades para `facturacion_lote` y `control_autorizaciones_restricciones`.
