# STK-TUR — Stock Régimen Turismo

| Campo | Valor |
| :--- | :--- |
| **ID** | `STK-TUR` |
| **Tipo** | Vertical / Add-on |
| **Cluster / Owner** | `Bloque Dev 2` |
| **Rol principal** | Contador / Comercio |
| **Nivel UX** | `N2` (solo rubro Régimen Turismo) |
| **Rutas totales** | 2 |
| **Capacidades Tienda** | — *(candidato a capacidad)* |
| **Estado** | Verificado en código — Downstream (Especializado) |

---

## 1. Propósito de Negocio y Valor para PyMEs

`STK-TUR` proporciona trazabilidad fiscal separada del inventario y los movimientos de mercadería alcanzada por el **Régimen de Turismo** (comercio fronterizo / importadores habilitados bajo régimen tributario especial), separando claramente existencias y kardex turísticos del régimen general.

- **Qué resuelve:**
  - Permite al comercio y al contador verificar en todo momento el saldo físico y valorizado de mercadería bajo Régimen Turismo (`/stock/turismo-inventario`).
  - Ofrece un kardex dedicado de entradas y salidas bajo el régimen (`/stock/turismo-movimientos`) para auditorías fiscales y conciliación con libros de IVA.
- **Para qué PyME / rubro aplica:**
  - **Aplica exclusivamente** a comercios e importadores habilitados en el Régimen de Turismo (p. ej. comercio de frontera, electrónica, perfumería o retail turístico bajo régimen fiscal especial).
  - **No aplica** al 95%+ de PyMEs locales de régimen general, servicios, gastronomía o manufactura tradicional.
- **Cuándo mostrarlo / ocultarlo:**
  - **Ocultar por defecto** en toda PyME estándar para evitar confusión fiscal en el submenú `Stock > Más`.
  - **Mostrar en `N2`** únicamente cuando la empresa tenga activo el Régimen Turismo (candidato prioritario a capacidad activable en `Tienda Negocio360+` o ligada a la configuración fiscal de la empresa).

---

## 2. Flujo Operativo Principal

1. **Ingreso de mercadería bajo Régimen Turismo:** Desde `COM-OP` (compras/importaciones) se reciben productos marcados o asociados al régimen, generando movimientos mediante `StockService::registrarMovimiento`.
2. **Egreso por facturación turística:** Al emitir ventas en `VEN-FACT` bajo Régimen Turismo, `StockService` descuenta las existencias correspondientes conservando la trazabilidad en `movimientos_stock` y `existencias`.
3. **Consulta de inventario fiscal separado:** El encargado de comercio o contador consulta `/stock/turismo-inventario` (`ReporteStockController@__invoke`) filtrando por empresa, sucursal, almacén, categoría o marca.
4. **Auditoría de movimientos del régimen:** Para respaldar declaraciones fiscales ante `CONT-IVA`, se revisan todas las entradas y salidas en `/stock/turismo-movimientos` (`RegimenTurismoController@movimientos`).

```mermaid
flowchart LR
    A["Compras e Importaciones COM-OP"] --> B["StockService: Existencias y Movimientos"]
    C["Facturacion Regimen Turismo VEN-FACT"] --> B
    B --> D["Inventario Regimen Turismo /stock/turismo-inventario"]
    B --> E["Movimientos Regimen Turismo /stock/turismo-movimientos"]
    D --> F["Control Comercial y Conciliacion CONT-IVA"]
    E --> F
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/stock/turismo-inventario` | Inventario Régimen Turismo | `Stock\ReporteStockController@__invoke` (`routes/web.php:1640`) | `stock.inventario` | — *(candidato)* | `N2` | Ocultar salvo Régimen Turismo activo |
| `/stock/turismo-movimientos` | Movimientos Régimen Turismo | `Stock\RegimenTurismoController@movimientos` (`routes/web.php:1644`) | `stock.traza` | — *(candidato)* | `N2` | Ocultar salvo Régimen Turismo activo |

*Verificación de código: `Verificado` y estado `Mantener URL exacta` en ambas rutas.*

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Stock/RegimenTurismoController.php` (104 líneas) — método usado en ruta: `movimientos`.
- `app/Http/Controllers/Stock/ReporteStockController.php` (136 líneas) — método `__invoke` (sirve `/stock/turismo-inventario` reutilizando el motor de reportes de stock).

### Vistas Blade
- `modulos.stock.turismo.inventario` (declarada en `RegimenTurismoController`)
- `modulos.stock.turismo.movimientos` (renderizada por `RegimenTurismoController@movimientos`)
- `modulos.compras.reportes.reporte` (vista compartida usada por `ReporteStockController@__invoke` para `/stock/turismo-inventario`)

### Servicios y métodos públicos clave
- `app/Services/Stock/StockService.php` (269 líneas):
  - `registrarMovimiento(int|array $almacenId, ?int $productoId = null, ...)`
  - `calcularDiasRestantesStock(int $productoId, ?int $almacenId = null)`

### FormRequests
- No cuenta con clases `FormRequest` dedicadas (son pantallas de consulta y reporte fiscal).

### Propiedad de datos (Tablas / Modelos)
- **Escritura (`C/U/D`):**
  - *Los controladores `RegimenTurismoController` y `ReporteStockController` tienen **0 escrituras directas**.*
  - *Tablas de escritura asociadas al servicio subyacente `StockService` (propiedad de `STK-INV`):* `Existencia (existencias)`, `MovimientoStock (movimientos_stock)`, `ProductoCostoHistorico (producto_costos_historico)`.
- **Lectura (`R`):**
  - `Almacen (almacenes)`, `Catalogo (catalogos)`, `CategoriaProducto (categorias_productos)`, `CentroProduccion (centros_produccion)`, `Contacto (contactos)`, `Empresa (empresas)`, `Existencia (existencias)`, `Marca (marcas)`, `MovimientoStock (movimientos_stock)`, `Producto (productos)`, `Subcatalogo (subcatalogos)`, `Sucursal (sucursales)`, `Usuario (usuarios)`.

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `STK-INV` (`Existencia`, `MovimientoStock`, `StockService`), `COM-OP` (compras/importaciones de ítems bajo régimen) y `VEN-FACT` (salidas fiscales de turismo).
- **Quién lo consume (`Downstream`):** `CONT-IVA` (conciliación tributaria del Régimen de Turismo).
- **Alertas de acoplamiento y hotspots:**
  1. **Downstream especializado limpio:** No introduce escrituras cruzadas propias; consume la fuente única de verdad de `STK-INV`.
  2. **Asimetría leve entre sus 2 rutas:** `/stock/turismo-inventario` pasa por `ReporteStockController@__invoke` (renderizando `modulos.compras.reportes.reporte`), mientras `/stock/turismo-movimientos` pasa por `RegimenTurismoController@movimientos` (`modulos.stock.turismo.movimientos`). Además, `RegimenTurismoController` referencia la vista `modulos.stock.turismo.inventario`.
  3. **Reutilización de permisos generales (`stock.inventario`, `stock.traza`):** Sin una capacidad dedicada de Tienda o flag fiscal de empresa, cualquier usuario con permiso general de inventario ve ambas entradas en el menú.

### Reglas concretas para trabajo asistido por IA (3 Devs + IA)
- **SÍ puede tocar:** Consultas, filtros y presentación dentro de `RegimenTurismoController` y las vistas `modulos.stock.turismo.*`, verificando `FaseP6TurismoCampanasFeedTest`.
- **SÍ puede encapsular como capacidad:** Agregar el gating de visibilidad en menú mediante una capacidad de `Tienda Negocio360+` (ej. `regimen_turismo`) sin alterar las URLs `/stock/turismo-inventario` y `/stock/turismo-movimientos`.
- **NO puede crear tablas duplicadas de inventario:** El stock de turismo debe seguir derivándose de `Existencia` y `MovimientoStock` gestionados por `StockService`.
- **NO puede modificar `modulos.compras.reportes.reporte` para ajustes exclusivos de turismo** sin evaluar el impacto en Compras, Stock y Producción.
- **NO puede romper los criterios de segregación fiscal** entre mercadería de régimen general y mercadería de Régimen Turismo.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
1. **Trazabilidad fiscal separada:** Los movimientos y saldos de mercadería de Régimen Turismo deben mostrarse estrictamente segregados del inventario general sin mezclar productos ajenos al régimen.
2. **Coherencia con el kardex maestro:** Todo saldo reflejado en `/stock/turismo-inventario` debe cuadrar con la suma acumulada de `/stock/turismo-movimientos` y con `Existencia` / `MovimientoStock`.
3. **Solo lectura en reportes fiscales:** Consultar inventario o movimientos de turismo nunca debe modificar registros de stock ni costos.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/FaseP6/FaseP6TurismoCampanasFeedTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- Las dos pantallas aparecen en `Stock > Más` para todos los usuarios con permisos `stock.inventario` o `stock.traza`, generando ruido visual en comercios que no operan bajo Régimen de Turismo.
- Al no existir aún una capacidad formal en `Tienda Negocio360+` (el perfil la marca como *candidato a capacidad*), no hay un interruptor simple para activarla/ocultarla por empresa.

### Plan concreto de ubicación, divulgación progresiva y Tienda Negocio360+
- **Nivel `N1`:** Ninguna entrada (no forma parte de la operación base de una PyME general).
- **Nivel `N2` (solo rubro habilitado):** Ubicar `Inventario Régimen Turismo` (`/stock/turismo-inventario`) y `Movimientos Régimen Turismo` (`/stock/turismo-movimientos`) agrupados dentro de `Reportes de Stock > Régimen Turismo` únicamente cuando la empresa active el vertical.
- **Nivel `N3`:** No aplica.
- **Tienda Negocio360+:** Crear la capacidad dedicada (candidata) vinculada al perfil fiscal de comercio de turismo/frontera para ocultar ambas pantallas por defecto y activarlas en un clic cuando corresponda, manteniendo intactas sus URLs exactas.
