# VEN-POS — Punto de Venta (POS) y Jornadas de Caja

| Campo | Valor |
| :--- | :--- |
| **ID** | `VEN-POS` |
| **Tipo** | App Core PyME |
| **Cluster / Owner** | `Bloque Dev 1` |
| **Rol principal** | Cajero |
| **Nivel UX** | `N1` (terminal y jornadas) / `N2`–`N3` (cola offline, pantalla clientes, estaciones remotas y configuración) |
| **Rutas totales** | 6 (ruta principal: `/pos`) |
| **Capacidades Tienda** | — (core habilitado por defecto; add-ons candidatos para estaciones remotas y pantalla de clientes) |
| **Estado** | Verificado en código — Hotspot Multi-Escritor (`FondosJornadaService` → `TransaccionFondos`) |

---

## 1. Propósito de Negocio y Valor para PyMEs

`VEN-POS` concentra la operación de mostrador de alta velocidad y el ciclo completo de control de caja en Negocio360. Resuelve el cobro ágil con múltiples medios de pago y monedas, la apertura y cierre de jornadas con arqueo exacto por denominaciones de billetes, la continuidad operativa mediante cola de sincronización offline y el soporte de periféricos de mostrador (pantalla interactiva para clientes y estaciones remotas).

- **Para qué PyME / rubro aplica:** Comercios minoristas, minimercados, ferreterías, farmacias, tiendas de ropa, locales gastronómicos (cuando activan `modo_restaurante` en el punto de venta) y cualquier empresa con cobro presencial en mostrador.
- **Cuándo mostrarlo:** Activo de forma predeterminada en `N1` para toda PyME con ventas presenciales (accesos directos `/pos` y `/caja/jornadas/seleccionar`).
- **Cuándo ocultarlo o degradarlo:** Las pantallas técnicas o de hardware específico (`/ventas/estaciones-remotas` en `N3`, `/pantalla-clientes` y `/pos/cola-sincronizacion` en `N2`) deben quedar replegadas en submenús de POS o configuración avanzada para no recargar el menú de comercios de caja única. En empresas puramente B2B sin mostrador físico puede ocultarse la barra de terminal POS mediante permisos (`ventas.crear` / `jornadas_ventas.gestionar`).

---

## 2. Flujo Operativo Principal

1. **Configuración previa (`N3`):** El administrador define el punto de venta en `/puntos-venta`, vinculando sucursal, almacén principal y de devolución, cuentas de fondos (`cuenta_caja_id`, `cuenta_banco_id`, `cuenta_recaudaciones_id`), timbrado, formas de pago y método de impresión.
2. **Selección y apertura de jornada (`N1`):** El cajero ingresa a `/caja/jornadas/seleccionar` y abre una `PosSesion` declarando el fondo inicial multimoneda. `FondosJornadaService::abrir()` registra los movimientos de apertura en `TransaccionFondos`.
3. **Cobro en mostrador (`N1`):** Desde `/pos`, el cajero carga productos o recupera pedidos de preventa (`PedidoPreventa`), visualiza el detalle al cliente en `/pantalla-clientes` si aplica, y liquida el cobro con `MediosCobroPos::liquidar()`. Si existe pérdida de conectividad o estaciones desconectadas, las operaciones se encolan y supervisan en `/pos/cola-sincronizacion` y `/ventas/estaciones-remotas`.
4. **Arqueo y cierre de jornada (`N1`):** Al finalizar el turno, `ArqueoCajaService::calcular()` determina el efectivo esperado por moneda (`fondo inicial + pagos vigentes de la sesión cuyo destino es la cuenta de fondos de la sesión`). El cajero declara billetes (`Billete`) y valores; `RendicionJornadaService::preparar()` arma la rendición y `FondosJornadaService::cerrar()` asienta el cierre y depósito en `TransaccionFondos`.

```mermaid
flowchart LR
    A["Configurar Punto de Venta (/puntos-venta)"] --> B["Abrir Jornada de Caja (/caja/jornadas/seleccionar)"]
    B --> C["Registrar Fondo Inicial (FondosJornadaService)"]
    C --> D["Cobro en Mostrador (/pos y /pantalla-clientes)"]
    D --> E{"Conexion activa?"}
    E -- "Si" --> F["Liquidar Medios de Cobro (MediosCobroPos)"]
    E -- "No" --> G["Encolar Sync (/pos/cola-sincronizacion)"]
    G --> F
    F --> H["Calcular Arqueo Exacto (ArqueoCajaService)"]
    H --> I["Rendicion y Cierre de Jornada (RendicionJornadaService)"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/puntos-venta` | Puntos de Venta | `Configuracion\PuntoVentaController@index` (`routes/web.php:246`) | `puntos_venta.ver` | — | `N3` | Mantener en Config Ventas/POS |
| `/pos` | Punto de venta | `Ventas\PosController@index` (`routes/web.php:615`) | `ventas.crear` | — | `N1` | Conservar (terminal dedicado) |
| `/pos/cola-sincronizacion` | Cola de Sincronización | `Infraestructura\SincronizacionController@colaPos` (`routes/web.php:1701`) | `ventas.crear` | — | `N2` | Mover a submenú POS |
| `/caja/jornadas/seleccionar` | Jornadas | `Ventas\PosController@jornadas` (`routes/web.php:466`) | `jornadas_ventas.gestionar` | — | `N1` | Conservar junto a POS |
| `/ventas/estaciones-remotas` | Ventas Estaciones Remotas | `Infraestructura\SincronizacionController@estacionesRemotas` (`routes/web.php:1707`) | `ventas.ver` | — | `N3` | Agrupar en POS Avanzado |
| `/pantalla-clientes` | Pantalla Interactiva Clientes | `Infraestructura\ImpresionController@pantallaClientes` (`routes/web.php:1697`) | `pantalla_cliente.usar` | — | `N2` | Agrupar en POS |

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Ventas/PosController.php` (473 líneas) — métodos de ruta: `index`, `jornadas`.
- `app/Http/Controllers/Configuracion/PuntoVentaController.php` (192 líneas) — método de ruta: `index`.
- `app/Http/Controllers/Infraestructura/ImpresionController.php` (154 líneas) — método de ruta: `pantallaClientes` *(controlador compartido con impresión y servidor de comandas)*.
- `app/Http/Controllers/Infraestructura/SincronizacionController.php` (93 líneas) — métodos de ruta: `colaPos`, `estacionesRemotas`.

### Vistas Blade
- POS y jornadas: `modulos.ventas.pos.index`, `modulos.ventas.pos.cierre`, `modulos.ventas.jornadas.selector`.
- Configuración de puntos de venta: `modulos.configuracion.puntos_venta.index`, `modulos.configuracion.puntos_venta.create`, `modulos.configuracion.puntos_venta.edit`, `modulos.configuracion.puntos_venta.show`.
- Periféricos y sincronización (compartidos en `Infraestructura`): `modulos.infraestructura.pantalla_clientes`, `modulos.infraestructura.sincronizacion`, `modulos.infraestructura.impresion_desatendida`, `modulos.infraestructura.plantillas_comprobantes`, `modulos.infraestructura.servidor_comandas`.

### Servicios y métodos públicos clave
- `app/Services/Ventas/ArqueoCajaService.php` (311 líneas) — única fuente del arqueo de sesión (D-068): `calcular(PosSesion $sesion)`, `efectivoEsperadoMoneda(PosSesion $sesion, string $codigo, int $cuentaId)`.
- `app/Services/Ventas/FondosJornadaService.php` (126 líneas) — apertura y cierre de fondos de caja: `abrir(PosSesion $jornada, int $empresaId, array $importes)`, `cerrar(PosSesion $jornada, int $empresaId, array $conteo, ?int $dep)`.
- `app/Services/Ventas/MediosCobroPos.php` (200 líneas) — catálogo y liquidación de cobros en POS: `opciones(PosSesion $sesion)`, `liquidar(PosSesion $sesion, array $entradas, Dinero $total, ?array $p)`.
- `app/Services/Ventas/RendicionJornadaService.php` (169 líneas) — rendición, auditoría e informes de cierre: `preparar(array $arqueo, string $rendido, array $divisas, array $decla)`, `movimientos(PosSesion $jornada)`, `eventos(PosSesion $jornada)`, `descargar(PosSesion $jornada, string $informe)`.
- `app/Services/Parametros/ParametrosService.php` (78 líneas) — resolución de parámetros por punto de venta: `resolver(string $seccion, string $clave, ?PuntoVenta)`.

### FormRequests
- `app/Http/Requests/Configuracion/PuntoVentaRequest.php`: valida `activo`, `almacen_devolucion_id`, `almacen_principal_id`, `almacenes`, `almacenes.*`, `bloquear_sin_stock`, `codigo_fiscal` (`required`, `unique`), `cuenta_banco_id`, `cuenta_caja_id`, `cuenta_recaudaciones_id`, `empresa_id` (`required`), `metodo_impresion` (`required`), `modo_restaurante`, `nombre` (`required`), `parametros`.

### Propiedad de Datos (Tablas y Modelos)

| Modo | Modelos y Tablas |
| :--- | :--- |
| **Escritura (C/U/D)** | `PosSesion` (`pos_sesiones`), `PuntoVenta` (`puntos_venta`), `RegistroSincronizacion` (`registros_sincronizacion`), `TransaccionFondos` (`transacciones_fondos` — vía `FondosJornadaService`), `ConfiguracionImpresion` (`configuraciones_impresion` — vía `ImpresionController`), `PlantillaComprobante` (`plantillas_comprobantes` — vía `ImpresionController`) |
| **Lectura (R)** | `Almacen` (`almacenes`), `Billete` (`billetes`), `Catalogo` (`catalogos`), `CategoriaProducto` (`categorias_productos`), `Comanda` (`comandas`), `CuentaFondos` (`cuentas_fondos`), `Empresa` (`empresas`), `EventoContable` (`eventos_contables`), `FormaPago` (`formas_pago`), `Moneda` (`monedas`), `PedidoPreventa` (`pedidos_preventa`), `PerfilPrecio` (`perfiles_precios`), `Sucursal` (`sucursales`), `TenantLimite` (`tenant_limites`), `Timbrado` (`timbrados`), `Usuario` (`usuarios`), `Venta` (`ventas`) |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `CORE-MULTI` (`Empresa`, `Sucursal`, `Moneda`, `TenantLimite`, `Usuario`), `CAT-PROD` (`Catalogo`, `CategoriaProducto`, `PerfilPrecio`), `VEN-FACT` (`Venta`, `FormaPago`, `Timbrado`), `STK-INV` (`Almacen`).
- **Quién lo consume (`Downstream`):** `FIN-TES` (recibe los movimientos de apertura/cierre de caja en `TransaccionFondos`), `PLAT-INICIO` (indicadores de jornadas activas y acceso rápido a mostrador) y `VERT-GASTRO` (opera sobre `PuntoVenta` con `modo_restaurante`).
- **Alertas de acoplamiento y hotspots:**
  - **Hotspot Multi-Escritor en `TransaccionFondos`:** `FondosJornadaService` escribe directamente sobre `TransaccionFondos` (`transacciones_fondos`), tabla compartida con `VEN-FACT` (`VentasService`, `DevolucionVentaService`, `CreditoClienteService`) y Tesorería (`FIN-TES`).
  - **Controlador compartido en `Infraestructura`:** `ImpresionController` sirve tanto a `/pantalla-clientes` (`VEN-POS`) como a `/servidor-comandas` (`VERT-GASTRO`) y plantillas de impresión; `SincronizacionController` mezcla cola POS con estaciones remotas.
  - **Fuente única de arqueo (D-068):** `ArqueoCajaService` es consumido simultáneamente por la pantalla de cierre, el cierre efectivo y la vista de jornada.

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede tocar:** vistas de `modulos.ventas.pos.*`, `modulos.ventas.jornadas.*`, `modulos.configuracion.puntos_venta.*`, `PosController`, `PuntoVentaController`, `PuntoVentaRequest`, `MediosCobroPos` y `RendicionJornadaService` dentro del alcance de `Bloque Dev 1`.
2. **NO puede tocar sin contrato inter-bloque:** el esquema o la semántica de los registros insertados en `TransaccionFondos` desde `FondosJornadaService::abrir()` / `cerrar()`; cualquier cambio debe coordinarse con el dueño de `FIN-TES`.
3. **NO puede duplicar lógica de arqueo:** toda consulta de efectivo esperado o diferencia de caja debe pasar por `ArqueoCajaService::calcular()` y `efectivoEsperadoMoneda()`; prohibido recalcular saldos en `PosController` o Blade.
4. **NO puede modificar métodos ajenos en `ImpresionController`:** al intervenir `/pantalla-clientes`, la IA no debe alterar `servidorComandas` ni escrituras de `ConfiguracionImpresion`/`PlantillaComprobante` usadas por `VERT-GASTRO` y `CORE-INFRA`.
5. **NO puede romper idempotencia de sincronización ni URLs:** las 6 rutas mantienen su URL exacta y cualquier ajuste en `SincronizacionController` debe preservar el registro idempotente en `RegistroSincronizacion`.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Arqueo exacto por denominaciones (D-068):** el efectivo esperado de una `PosSesion` equivale estrictamente a `fondo inicial + pagos de ventas vigentes de la sesión cuyo destino es la cuenta de fondos de la sesión`, validado por denominación (`Billete`) y moneda.
- **Consistencia de apertura y cierre de fondos:** toda apertura y cierre de `PosSesion` genera su contrapartida exacta en `TransaccionFondos` sin descuadrar la cuenta de caja ni la cuenta de recaudaciones.
- **Idempotencia de sincronización POS:** el reprocesamiento de entradas en `/pos/cola-sincronizacion` y `/ventas/estaciones-remotas` no puede duplicar ventas ni movimientos de caja en `RegistroSincronizacion`.
- **Integración con producción automática desde POS:** cuando una venta POS dispara producción automática, el flujo de mostrador mantiene intacto el cierre de cobro y existencias.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Brechas/ArqueoCajaTest.php
php artisan test tests/Feature/Fase5/MostradorPosTest.php
php artisan test tests/Feature/Fase5/PosAperturaCierreArqueoTest.php
php artisan test tests/Feature/Produccion/ProduccionAutomaticaVentaPosTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- Las rutas de soporte POS están dispersas entre tres menús distintos: `/pos` y `/caja/jornadas/seleccionar` en **Ventas**, `/ventas/estaciones-remotas` y `/pantalla-clientes` escondidas en **Ventas → Más**, y `/puntos-venta` en **Configuración → Ventas**.
- `/pos/cola-sincronizacion` aparece al mismo nivel visual que la operación diaria de Ventas, exponiendo terminología de infraestructura IT a cajeros que operan siempre online.
- `/ventas/estaciones-remotas` y `/pantalla-clientes` figuran como `Vertical / Add-on` en clasificación, pero hoy no tienen capacidad en `Tienda Negocio360+` (`capacidades: []`), por lo que aparecen para cualquier comercio.

### Plan concreto de UX y `Tienda Negocio360+`
- **Nivel `N1` (visible por defecto en barra principal / Ventas):** conservar `/pos` como terminal dedicado y `/caja/jornadas/seleccionar` inmediatamente al lado como flujo inseparable de apertura/cierre.
- **Nivel `N2` (submenú contextual dentro de POS):** agrupar `/pos/cola-sincronizacion` (mostrar badge solo si hay registros pendientes/error) y `/pantalla-clientes` dentro del menú interno del terminal POS.
- **Nivel `N3` (Configuración y POS Avanzado):** mantener `/puntos-venta` en **Configuración → Ventas/POS** y agrupar `/ventas/estaciones-remotas` bajo **POS Avanzado**.
- **Activación en `Tienda Negocio360+`:** mantener `VEN-POS` core siempre activo para comercios minoristas y crear capacidades opcionales para `estaciones_remotas` y `pantalla_clientes` para ocultar esas dos rutas a PyMEs de caja simple.
