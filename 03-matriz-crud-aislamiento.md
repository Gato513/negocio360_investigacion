# Tabla 3 — Matriz CRUD Verificada y Clustering DSM Real (`[Verificado en código — Fase 2]`)

> **Fuente analizada:** `/Users/user02/Desktop/negocio360` (`627` archivos PHP en `app/`, `270` modelos Eloquent, `119` migraciones, `4` archivos de rutas).
> **Resultado clave:** A diferencia de la hipótesis inicial, **Stock (`MovimientoStock`) y Contabilidad (`AsientoContable`) YA están correctamente encapsulados** detrás de servicios dueños únicos. El **verdadero cuello de botella de colisiones** del ERP resultó ser **`TransaccionFondos` (`transacciones_fondos`)**, escrito directamente por **17 archivos repartidos en 6 dominios distintos**.

---

## 1. Matriz CRUD Verificada en Código (Modelos Clave y Hotspots Multi-Escritor)

| Modelo Eloquent (`tabla BD`) | Dominio Dueño | # Escritores (archivos) | # Lectores | Dominios que ESCRIBEN directamente (`C/U/D`) | Veredicto Arquitectónico |
| :--- | :--- | :-: | :-: | :--- | :--- |
| **`MovimientoStock`** (`movimientos_stock`) | `Stock` | **1** | 8 | Solo `Services/Stock/StockService.php` *(13 callers vía servicio)* | **EJEMPLAR (Encapsulado)** — Mantener regla en Deptrac |
| **`AsientoContable`** (`asientos_contables`) | `Contabilidad` | **2** | 8 | Solo `Contabilidad/{AsientoContableService,AsientoContableController}` *(22 callers vía `ContabilizadorDocumentos`)* | **EJEMPLAR (Encapsulado)** — Mantener regla en Deptrac |
| **`TransaccionFondos`** (`transacciones_fondos`) | `Finanzas` | **17** | 4 | **`Ventas` (5)**, **`Finanzas` (5)**, **`Compras` (4)**, `Configuracion` (1), `Contabilidad` (1), `Rrhh` (1) | **CRÍTICO (#1 Hotspot del ERP)** — Sin servicio dueño único; alto riesgo de rotura cruzada |
| **`Venta`** (`ventas`) | `Ventas` | **4** | 37 | `Ventas` (2), **`Finanzas` (`PrestamoService`)**, **`Infraestructura` (`IntegracionOperativaController`)** | **ALERTA (Escritura cruzada)** — Finanzas e Infraestructura escriben directo en `Venta` |
| **`Contacto`** (`contactos`) | `Comercial` | **5** | 46 | `Comercial` (3), **`Ventas` (`VentaController`)**, **`Rrhh` (`EmpleadoController`)** | **ALERTA (Shared Kernel)** — Centralizar alta rápida en `ContactoService` |
| **`ProductoCostoHistorico`** (`producto_costos_historico`) | `Stock` / `Comercial` | **3** | 0 | `Stock` (`StockService`, `AjusteCostoService`), **`Comercial` (`ProductoController`)** | **ALERTA** — `ProductoController` escribe directo; delegar a `AjusteCostoService`/`StockService` |
| **`RegistroAsistencia`** (`registros_asistencia`) | `Rrhh` | **3** | 2 | `Rrhh` (`AsistenciaController`, `ClockService`), **`Infraestructura` (`IntegracionOperativaController`)** | **ALERTA (Escritura cruzada)** — Servicios técnicos escribe directo en asistencia RRHH |
| **`CuentaFondos`** (`cuentas_fondos`) | `Finanzas` | **2** | 51 | `Configuracion` (`CuentaFondosController`), **`Comercial` (`ContactoService`)** | **ALERTA** — `ContactoService` crea/edita `CuentaFondos` directamente |
| **`Moneda`** (`monedas`) | `Finanzas` / `Núcleo` | **2** | 30+ | `Configuracion` (`MonedaController`), **`Comercial` (2 archivos)** | **ALERTA** — Proteger bajo `Núcleo` (solo lectura fuera de Configuración) |
| **`CentroProduccion`** (`centros_produccion`) | `Produccion` | **2** | 7 | `Produccion` (`CentroProduccionController`), **`Ventas` (`VentasService`)** | **ALERTA (Escritura cruzada)** — `VentasService` modifica un modelo de Producción |
| **`Canje`** (`canjes`) | `Ventas` | **2** | 0 | `Ventas` (`VentasAmpliadasController`), **`Stock` (`ComprasStockAmpliadoController`)** | **ALERTA** — Dos controladores ampliados escriben sobre el mismo modelo |
| **`TransferenciaFondos`** (`transferencias_fondos`) | `Finanzas` | **2** | — | `Finanzas` (`TransferenciaFondosController`), `Configuracion` (`CuentaFondosController`) | **Medio** — Consolidar en `Finanzas` |
| **`Usuario`** (`usuarios`) | `Plataforma` | **2** | — | `Plataforma` (`UsuarioController`), **`Comercial` (1 archivo)** | **ALERTA (Seguridad)** — Solo `Plataforma` debe mutar `Usuario` |

### Detalle exacto de los 17 escritores de `TransaccionFondos` (Prioridad #1 de encapsulación)
- **Bloque Ventas (5):** `Services/Ventas/{VentasService, CobrosService, CreditoClienteService, DevolucionVentaService, FondosJornadaService}.php`
- **Bloque Compras (4):** `Services/Compras/{ComprasService, PagosService, AnticipoProveedorService, DevolucionCompraService}.php`
- **Bloque Finanzas (5):** `Services/Finanzas/{CajaOperativaService, PrestamoService, PrestamoRecibidoService}.php`, `Controllers/Finanzas/{TransferenciaFondosController, FinanzasFiscalAmpliadoController}.php`
- **Otros (3):** `Controllers/Configuracion/CuentaFondosController.php`, `Services/Contabilidad/LiquidacionIvaService.php`, `Services/Rrhh/LiquidacionSalarioService.php`

> **Acción recomendada:** Crear `App\Services\Finanzas\TransaccionFondosService` (siguiendo exactamente el patrón que ya les funcionó con `StockService` y `ContabilizadorDocumentos`) y prohibir vía Deptrac que otros dominios instancien o muten `Models\Finanzas\TransaccionFondos` directamente.

---

## 2. Top Dependencias Reales entre Dominios (Importaciones Estáticas en `app/`)

| Origen | Destino | Imports estáticos | Lectura arquitectónica |
| :--- | :--- | :-: | :--- |
| `Ventas` | `Configuracion` | 55 | Dependencia esperable hacia el Núcleo (sucursales, timbrados, formas de pago) |
| `Ventas` | `Finanzas` | 43 | **Alta fricción:** `Ventas` importa modelos de `Finanzas` (cobros, monedas, cajas, `TransaccionFondos`) |
| `Configuracion` | `Finanzas` | 40 | Controladores de `Bancos`, `Monedas`, `CuentasFondos`, `FormasPago`, `Timbrados` viven en `Configuracion/` pero operan modelos en `Models/Finanzas/` |
| `Compras` | `Finanzas` | 33 | Pagos a proveedores (`Compras/PagosService`) escriben directo en modelos de `Finanzas` |
| `Ventas` | `Comercial` | 32 | Lectura de `Producto`, `Contacto`, `PerfilPrecio` |
| `Contabilidad` | `Finanzas` / `Compras` / `Ventas` | 31 / 26 / 20 | Consumidor downstream sano (lee documentos para contabilizar y armar libros IVA/Hechauka) |
| `Stock` | `Comercial` | 20 | Lectura de `Producto` y escritura en `ProductoCostoHistorico` |

### Servicios transversales que ya funcionan como "contratos" del ERP
- `App\Services\Numeracion\NumeradorDocumentoService` (**27 callers**)
- `App\Services\Contabilidad\ContabilizadorDocumentos` (**22 callers**)
- `App\Services\Stock\StockService` (**13 callers**)
- `App\Services\Parametros\ParametrosService` (**10 callers**)
- `App\Services\Impuestos\CalculadoraIva` (**9 callers**)
- `App\Services\Configuracion\AlcanceEmpresa` (**9 callers**)

---

## 3. Partición DSM Real Ajustada a las Carpetas de Laravel (Cero Solapamiento en `CODEOWNERS`)

La auditoría reveló un detalle crucial: **la estructura real de carpetas en `app/` no coincide al 100 % con los megamenús**:
- `CobroController` / `CobrosService` (CxC) viven físicamente en `Ventas/`, no en `Finanzas/`.
- `PagoProveedorController` / `PagosService` (CxP) viven físicamente en `Compras/`, no en `Finanzas/`.
- `MarketingCampanaController` y `ProduccionAmpliadaController` (CRM/Proyectos/Atención) viven físicamente en `Produccion/`.
- `BancoController`, `CuentaFondosController`, `MonedaController`, `AlmacenController`, `TimbradoController` viven en `Configuracion/`.

Para que el aislamiento entre los 3 desarrolladores funcione **desde hoy mismo sin conflictos de Git**, la partición DSM debe asignarse por **carpetas reales no solapadas**:

```mermaid
flowchart TD
    CORE["NUCLEO PROTEGIDO (Revision cruzada obligatoria): Plataforma, Configuracion, Infraestructura, Maestros, Support, Numeracion, Impuestos, Parametros, Analisis, Asistente, routes/web.php, config/menu.php"]
    D1["BLOQUE DEV 1: Ventas, Comunicaciones, Encuestas (incl. POS, Facturacion, Cobros/CxC, Suscripciones, Alquileres, WhatsApp)"]
    D2["BLOQUE DEV 2: Comercial, Compras, Stock, Produccion, Servicios, Importacion (incl. Productos, Contactos*, Compras, Pagos/CxP, Inventario/CPP, Taller, Servicios, Proyectos)"]
    D3["BLOQUE DEV 3: Finanzas, Contabilidad, Rrhh (incl. Tesoreria, Estados Financieros, Creditos, IVA/Hechauka, Asientos, Nomina, Asistencia)"]

    D1 -->|"StockService (ya encapsulado)"| D2
    D1 -->|"ContabilizadorDocumentos + [Pendiente: TransaccionFondosService]"| D3
    D2 -->|"ContabilizadorDocumentos + [Pendiente: TransaccionFondosService]"| D3
    D1 --> CORE
    D2 --> CORE
    D3 --> CORE
```

| Bloque | Carpetas exactas bajo `app/` (`Controllers`, `Services`, `Models`, `Reportes`, `Requests`) | Archivos aprox. | Contratos obligatorios |
| :--- | :--- | :---: | :--- |
| **Núcleo Protegido** | `Plataforma/`, `Configuracion/`, `Infraestructura/`, `Maestros/`, `Support/`, `Providers/`, `Http/Middleware/`, `Services/{Numeracion,Impuestos,Parametros,Analisis,Asistente}/`, `Models/{Catalogos,Concerns}/`, `routes/`, `config/menu.php`, `database/migrations/` | ~140 | **PR dedicado + revisión obligatoria.** Nadie lo edita dentro de una tarea de feature de otro bloque. |
| **Bloque Dev 1** | `Ventas/`, `Comunicaciones/`, `Encuestas/` | ~110 | Usa `StockService` y `ContabilizadorDocumentos`. Deja de escribir directo en `Contacto`, `CentroProduccion` y (próximamente) `TransaccionFondos`. |
| **Bloque Dev 2** | `Comercial/`, `Compras/`, `Stock/`, `Produccion/`, `Servicios/`, `Importacion/`, `Jobs/Stock/` | ~195 | Dueño exclusivo de `StockService` y `ContactoService` (interfaz pública protegida). Deja de escribir directo en `TransaccionFondos`, `CuentaFondos`, `Moneda` y `Canje`. |
| **Bloque Dev 3** | `Finanzas/`, `Contabilidad/`, `Rrhh/` | ~180 | Dueño exclusivo de `ContabilizadorDocumentos`, `AsientoContableService` y del futuro `TransaccionFondosService`. Elimina escritura directa de `PrestamoService` sobre `Venta` y de `EmpleadoController` sobre `Contacto`. |

---

## 4. Controladores "Imán de Colisiones" (*God / Ampliado Controllers*) a dividir gradualmente

Estos 7 controladores superan las 400 líneas o tocan más de 15 modelos en un solo archivo; si dos devs o IAs los tocan en paralelo, generarán conflictos frecuentes:

| Controlador | Líneas | Modelos importados | Escrituras directas | Riesgo principal |
| :--- | :-: | :-: | :-: | :--- |
| `app/Http/Controllers/Plataforma/AsistenteController.php` | 707 | 11 | 2 | Mezcla voz, chat y consultas transversales en el Núcleo |
| `app/Http/Controllers/Compras/PagoProveedorController.php` | 643 | 15 | 0 | Lógica muy densa de pagos/CxP/reportes en un controlador |
| `app/Http/Controllers/Ventas/VentasAmpliadasController.php` | 551 | 19 | **13** | Agrupa Suscripciones, Alquileres, Canjes, Billeteras y Menús Programados en 1 archivo |
| `app/Http/Controllers/Rrhh/SalarioController.php` | 548 | 9 | 0 | Liquidación salarial extensa |
| `app/Http/Controllers/Rrhh/AsistenciaController.php` | 508 | 8 | 1 | Asistencia + filtros + exportación |
| `app/Http/Controllers/Configuracion/ConfiguracionAmpliadaController.php` | 503 | 19 | **10** | Mezcla Gastronomía (`Carta QR`), Proyectos, Ventas y Maestros en el Núcleo |
| `app/Http/Controllers/Ventas/VentaController.php` | 399 | **24** | 1 | Mayor abanico de modelos importados en todo el proyecto |
| `app/Http/Controllers/Stock/ComprasStockAmpliadoController.php` | 393 | 16 | **6** | Mezcla Licitaciones, Consignaciones, Importaciones, Canjes y Reposiciones |
