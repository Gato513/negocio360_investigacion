# Tabla 3 — Matriz CRUD Verificada y Clustering DSM Real (`[Auditado en profundidad — v2]`)

> **Fuente analizada:** `/Users/user02/Desktop/negocio360` (commit local `2a456d3`, `627` archivos PHP en `app/`, `270` modelos Eloquent, `119` migraciones, `4` archivos de rutas).
> **Corrección crítica de auditoría:** El segundo barrido (incluyendo escrituras de instancia `$modelo->update()/save()/increment()/decrement()`, hooks `booted()` y `DB::table(...)`) reveló que **`CuentaFondos` (`cuentas_fondos`) es un Hotspot Gemelo de `TransaccionFondos` (17 archivos escritores en 7 dominios)**, que `Contacto` tiene **12 escritores en 4 dominios**, y que **`AsientoContable` tiene 1 único escritor real** (`AsientoContableService.php`).

---

## 1. Matriz CRUD Verificada en Código (Modelos Clave y Hotspots Multi-Escritor)

| Modelo Eloquent (`tabla BD`) | Dominio Dueño | # Escritores reales | # Lectores | Dominios que ESCRIBEN directamente (`C/U/D`) | Veredicto Arquitectónico |
| :--- | :--- | :-: | :-: | :--- | :--- |
| **`MovimientoStock`** (`movimientos_stock`) | `Stock` | **1** | 8 | Solo `Services/Stock/StockService.php` *(13 callers vía servicio)* | **EJEMPLAR (Encapsulado)** — Mantener regla en Deptrac |
| **`Existencia`** (`existencias`) | `Stock` | **2** | 12+ | Solo `Services/Stock/{StockService,AjusteCostoService}` | **EJEMPLAR (Encapsulado)** — Todo dentro de `Services/Stock/` |
| **`AsientoContable`** (`asientos_contables`) | `Contabilidad` | **1** | 8 | Solo `Services/Contabilidad/AsientoContableService.php` *(22 callers vía `ContabilizadorDocumentos`)* | **EJEMPLAR (Encapsulado)** — `AsientoContableController` solo instancia sin guardar |
| **`CuentaFondos`** (`cuentas_fondos`) | `Finanzas` | **17** | 51 | **`Ventas` (5)**, **`Finanzas` (4)**, **`Compras` (4)**, `Configuracion` (1), `Comercial` (1), `Contabilidad` (1), `Rrhh` (1) | **CRÍTICO (#1 Hotspot Gemelo)** — 7 dominios bloquean (`lockForUpdate`) y mutan `saldo_actual` directo |
| **`TransaccionFondos`** (`transacciones_fondos`) | `Finanzas` | **17** | 4 | **`Ventas` (5)**, **`Finanzas` (5)**, **`Compras` (4)**, `Configuracion` (1), `Contabilidad` (1), `Rrhh` (1) | **CRÍTICO (#1 Hotspot Gemelo)** — Encapsular junto con `CuentaFondos.saldo_actual` en `TransaccionFondosService` |
| **`Contacto`** (`contactos`) | `Comercial` | **12** | 46 | `Comercial` (3), **`Ventas` (6)**, **`Compras` (2)**, **`Rrhh` (1)** | **CRÍTICO (Maestro + Saldos)** — Ventas y Compras mutan `saldo_deuda` y `puntos_fidelidad` directo |
| **`Venta`** (`ventas`) | `Ventas` | **8** | 37 | `Ventas` (6), **`Finanzas` (`PrestamoService`)**, **`Infraestructura` (`IntegracionOperativaController`)** | **ALERTA + HOOK OCULTO** — Ver `Venta::booted()` (D-187) abajo |
| **`Moneda`** (`monedas`) | `Núcleo` / `Finanzas` | **4** | 30+ | `Configuracion` (2), **`Comercial` (2: `ContactoService`, `ModeloProductoController`)** | **ALERTA** — Proteger bajo `Núcleo`; solo lectura fuera de Configuración |
| **`ProductoCostoHistorico`** (`producto_costos_historico`) | `Stock` | **3** | 0 | `Stock` (`StockService`, `AjusteCostoService`), **`Comercial` (`ProductoController`)** | **ALERTA** — Delegar escritura de `ProductoController` a `StockService` |
| **`RegistroAsistencia`** (`registros_asistencia`) | `Rrhh` | **3** | 2 | `Rrhh` (`AsistenciaController`, `ClockService`), **`Infraestructura` (`IntegracionOperativaController`)** | **ALERTA (Escritura cruzada)** — Servicios técnicos escribe directo en asistencia RRHH |
| **`Usuario`** (`usuarios`) | `Plataforma` | **3** | — | `Plataforma` (`AuthController`, `UsuarioController`), **`Comercial` (`ContactoService`)** | **ALERTA (Seguridad)** — `ContactoService` crea `Usuario` directamente |
| **`CentroProduccion`** (`centros_produccion`) | `Produccion` | **2** | 7 | `Produccion` (`CentroProduccionController`), **`Ventas` (`VentasService`)** | **ALERTA (Escritura cruzada)** — `VentasService` modifica modelo de Producción |
| **`Canje`** (`canjes`) | `Ventas` | **2** | 0 | `Ventas` (`VentasAmpliadasController`), **`Stock` (`ComprasStockAmpliadoController`)** | **ALERTA** — Dos controladores ampliados escriben sobre el mismo modelo |
| **`TransferenciaFondos`** (`transferencias_fondos`) | `Finanzas` | **2** | — | `Finanzas` (`TransferenciaFondosController`), `Configuracion` (`CuentaFondosController`) | **Medio** — Consolidar en `Finanzas` |

---

## 2. Mecanismos de Acoplamiento Oculto (Hooks de Modelo y `DB::table` Directos)

Además de los modelos anteriores, la auditoría profunda detectó **dos mecanismos invisibles en grafos estáticos de controladores**:

### A. Hook `Venta::booted()` (`app/Models/Ventas/Venta.php:174` — Decisión D-187)
- `static::saved` detecta `$venta->wasChanged('saldo_pendiente')` y ejecuta automáticamente `$venta->sincronizarCuotas()`, recalculando `VentaCuota.saldo` de la cuota más antigua a la más nueva.
- **Trampa letal para IAs:** si un agente actualiza `saldo_pendiente` mediante una consulta masiva (`Venta::where(...)->update(['saldo_pendiente' => ...])`) en vez de `$venta->update(...)` o `$venta->save()`, **Laravel no dispara `static::saved` y las cuotas quedan silenciosamente desincronizadas**.
- Otros hooks activos: `PerteneceAlTenant::creating` (asigna `tenant_id`), `Auditable` (`created`/`updated`/`deleted` → bitácora), `CuentaContable::creating` y `LinkSuscripcion::creating`.

### B. 5 Escrituras Directas con `DB::table(...)` (sin modelo Eloquent)
1. `app/Http/Controllers/Ventas/MostradorPosController.php:233` → `DB::table('operaciones_pos')->insert(...)`
2. `app/Services/Compras/ComprasService.php:265` → `DB::table('compra_cuotas')->insert(...)`
3. `app/Services/Comunicaciones/MensajeriaWhatsappService.php:21, 38` → `whatsapp_saldos` y `whatsapp_movimientos_saldo`
4. `app/Services/Numeracion/NumeradorDocumentoService.php:30` → `DB::table('contadores_documentos')->insertOrIgnore(...)`

### Detalle exacto del Hotspot Gemelo (`TransaccionFondos` + `CuentaFondos.saldo_actual`)
- **Bloque Ventas (5):** `Services/Ventas/{VentasService, CobrosService, CreditoClienteService, DevolucionVentaService, FondosJornadaService}.php`
- **Bloque Compras (4):** `Services/Compras/{ComprasService, PagosService, AnticipoProveedorService, DevolucionCompraService}.php`
- **Bloque Finanzas (5):** `Services/Finanzas/{CajaOperativaService, PrestamoService, PrestamoRecibidoService}.php`, `Controllers/Finanzas/{TransferenciaFondosController, FinanzasFiscalAmpliadoController}.php`
- **Otros (4):** `Controllers/Configuracion/CuentaFondosController.php`, `Services/Comercial/ContactoService.php` (solo `CuentaFondos`), `Services/Contabilidad/LiquidacionIvaService.php`, `Services/Rrhh/LiquidacionSalarioService.php`

> **Acción #1 (Paso 2):** Crear `App\Services\Finanzas\TransaccionFondosService` que encapsule **en la misma transacción atómica** el bloqueo `lockForUpdate()` de `CuentaFondos`, la actualización de `saldo_actual` y el `TransaccionFondos::create(...)`. Con eso se reduce el mayor riesgo de colisión de **17 archivos en 7 dominios** a **1 único servicio dueño**.

---

## 3. Top Dependencias Reales entre Dominios (Importaciones Estáticas en `app/`)

| Origen | Destino | Imports estáticos | Lectura arquitectónica |
| :--- | :--- | :-: | :--- |
| `Ventas` | `Configuracion` | 55 | Dependencia esperable hacia el Núcleo (sucursales, timbrados, formas de pago) |
| `Ventas` | `Finanzas` | 43 | **Alta fricción:** `Ventas` muta `TransaccionFondos` y `CuentaFondos` directamente |
| `Configuracion` | `Finanzas` | 40 | Controladores de `Bancos`, `Monedas`, `CuentasFondos`, `FormasPago`, `Timbrados` en `Configuracion/` |
| `Compras` | `Finanzas` | 33 | Pagos a proveedores mutan `TransaccionFondos` y `CuentaFondos` directamente |
| `Ventas` | `Comercial` | 32 | Lectura de `Producto`/`PerfilPrecio` + mutación directa de `Contacto.saldo_deuda` |
| `Contabilidad` | `Finanzas` / `Compras` / `Ventas` | 31 / 26 / 20 | Consumidor downstream sano (libros IVA/Hechauka y asientos) |
| `Stock` | `Comercial` | 20 | Lectura de `Producto` y escritura en `ProductoCostoHistorico` |

### Servicios transversales que ya funcionan como "contratos" del ERP
- `App\Services\Numeracion\NumeradorDocumentoService` (**27 callers**)
- `App\Services\Contabilidad\ContabilizadorDocumentos` (**22 callers**)
- `App\Services\Stock\StockService` (**13 callers**)
- `App\Services\Parametros\ParametrosService` (**10 callers**)
- `App\Services\Impuestos\CalculadoraIva` (**9 callers**)
- `App\Services\Configuracion\AlcanceEmpresa` (**9 callers**)

---

## 4. Partición DSM Real Ajustada a las Carpetas de Laravel (Cero Solapamiento en `CODEOWNERS`)

Para evitar conflictos de propiedad en Git, los bloques siguen las **carpetas físicas exactas** de `app/` (anotando explícitamente las 2 excepciones temporales donde un submódulo lógico toca dos carpetas: `CRM-MKT` reparte `Comunicaciones/` en Dev 1 y `Produccion/MarketingCampana*` en Dev 2; `VEN-ECOM` reside hoy en `Infraestructura/IntegracionOperativaController` dentro del Núcleo):

```mermaid
flowchart TD
    CORE["NUCLEO PROTEGIDO (Revision cruzada obligatoria): Plataforma, Configuracion, Infraestructura, Maestros, Support, Numeracion, Impuestos, Parametros, Analisis, Asistente, Api, routes/, config/menu.php"]
    D1["BLOQUE DEV 1: Ventas, Comunicaciones, Encuestas (incl. POS, Facturacion, Cobros/CxC, Suscripciones, Alquileres, WhatsApp)"]
    D2["BLOQUE DEV 2: Comercial, Compras, Stock, Produccion, Servicios, Importacion (incl. Productos, Contactos, Compras, Pagos/CxP, Inventario/CPP, Taller, Servicios, Proyectos)"]
    D3["BLOQUE DEV 3: Finanzas, Contabilidad, Rrhh (incl. Tesoreria, Estados Financieros, Creditos, IVA/Hechauka, Asientos, Nomina, Asistencia)"]

    D1 -->|"StockService (ya encapsulado)"| D2
    D1 -->|"ContabilizadorDocumentos + [Paso 2: TransaccionFondosService]"| D3
    D2 -->|"ContabilizadorDocumentos + [Paso 2: TransaccionFondosService]"| D3
    D1 --> CORE
    D2 --> CORE
    D3 --> CORE
```

| Bloque | Carpetas exactas bajo `app/` | Archivos aprox. | Contratos obligatorios |
| :--- | :--- | :---: | :--- |
| **Núcleo Protegido** | `Plataforma/`, `Configuracion/`, `Infraestructura/`, `Maestros/`, `Support/`, `Providers/`, `Http/Middleware/`, `Http/Controllers/Api/`, `Services/{Numeracion,Impuestos,Parametros,Analisis,Asistente}/`, `Models/{Catalogos,Concerns}/`, `routes/`, `config/menu.php`, `database/migrations/` | ~145 | **PR dedicado + revisión cruzada.** Incluye `routes/api.php` (12 endpoints REST v1). |
| **Bloque Dev 1** | `Ventas/`, `Comunicaciones/`, `Encuestas/` | ~110 | Usa `StockService` y `ContabilizadorDocumentos`. Migrar escrituras de `TransaccionFondos`/`CuentaFondos`, `Contacto.saldo_deuda` y `CentroProduccion` a servicios contrato. |
| **Bloque Dev 2** | `Comercial/`, `Compras/`, `Stock/`, `Produccion/`, `Servicios/`, `Importacion/`, `Jobs/Stock/` | ~195 | Dueño exclusivo de `StockService` y `ContactoService`. Migrar escrituras de `TransaccionFondos`/`CuentaFondos`, `Moneda` y `Canje`. |
| **Bloque Dev 3** | `Finanzas/`, `Contabilidad/`, `Rrhh/` | ~180 | Dueño exclusivo de `AsientoContableService`, `ContabilizadorDocumentos` y del futuro `TransaccionFondosService`. Eliminar escritura directa de `PrestamoService` sobre `Venta` y de `EmpleadoController` sobre `Contacto`. |

---

## 5. Controladores "Imán de Colisiones" (*God / Ampliado Controllers*) a dividir gradualmente

| Controlador | Líneas | Modelos importados | Escrituras directas | Riesgo principal |
| :--- | :-: | :-: | :-: | :--- |
| `app/Http/Controllers/Plataforma/AsistenteController.php` | 707 | 11 | 2 | Mezcla voz, chat y consultas transversales en el Núcleo |
| `app/Http/Controllers/Compras/PagoProveedorController.php` | 643 | 15 | 0 | Lógica muy densa de pagos/CxP/reportes en un controlador |
| `app/Http/Controllers/Ventas/VentasAmpliadasController.php` | 551 | 19 | **13** | Agrupa Suscripciones, Alquileres, Canjes, Billeteras y Menús Programados |
| `app/Http/Controllers/Rrhh/SalarioController.php` | 548 | 9 | 0 | Liquidación salarial extensa |
| `app/Http/Controllers/Rrhh/AsistenciaController.php` | 508 | 8 | 1 | Asistencia + filtros + exportación |
| `app/Http/Controllers/Configuracion/ConfiguracionAmpliadaController.php` | 503 | 19 | **10** | Mezcla Gastronomía (`Carta QR`), Proyectos, Ventas y Maestros en el Núcleo |
| `app/Http/Controllers/Ventas/VentaController.php` | 399 | **24** | 1 | Mayor abanico de modelos importados en todo el proyecto |
| `app/Http/Controllers/Stock/ComprasStockAmpliadoController.php` | 393 | 16 | **6** | Mezcla Licitaciones, Consignaciones, Importaciones, Canjes y Reposiciones |
