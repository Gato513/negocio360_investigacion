# VEN-ECOM — E-Commerce e Integraciones Comerciales (EDI / ProNET)

| Campo | Valor |
| :--- | :--- |
| **ID** | `VEN-ECOM` |
| **Tipo** | Conector |
| **Cluster / Owner** | `Bloque Dev 1` *(sacar de `Infraestructura/`)* |
| **Rol principal** | Operaciones / IT |
| **Nivel UX** | `N2` (órdenes e-commerce) / `N3` (importar EDI y ProNET) |
| **Rutas totales** | 3 (ruta principal: `/ordenes-ecommerce`) |
| **Capacidades Tienda** | — *(candidato prioritario a nuevas capacidades en Tienda)* |
| **Estado** | Verificado en código — Escritura Cruzada (`IntegracionOperativaController` escribe directo en `Models\Ventas\Venta`) |

---

## 1. Propósito de Negocio y Valor para PyMEs

`VEN-ECOM` centraliza los conectores externos de entrada de pedidos y pasarelas comerciales de Negocio360: recepción y procesamiento de órdenes provenientes de tiendas online (`/ordenes-ecommerce`), importación masiva de pedidos electrónicos bajo estándar EDI (`/ventas/importar-edi`) e integración con la red/pasarela local **ProNET** (`/integraciones/pronet`).

- **Para qué PyME / rubro aplica:** Comercios con tienda online (WooCommerce, Shopify o e-commerce propio vía API), proveedores de grandes cadenas o supermercados que intercambian pedidos por EDI y negocios que cobran o concilian operaciones mediante ProNET en Paraguay.
- **Cuándo mostrarlo:** Exclusivamente cuando el cliente contrata o habilita alguno de los tres conectores (E-Commerce, EDI o ProNET).
- **Cuándo ocultarlo:** Oculto por defecto para toda PyME que vende únicamente en mostrador o facturación directa; hoy sus 3 rutas carecen de capacidad en `Tienda Negocio360+` y generan ruido técnico en **Ventas → Más**.

---

## 2. Flujo Operativo Principal

1. **Ingesta desde canal externo (`N2`–`N3`):**
   - Las compras online ingresan como `OrdenEcommerce` y se gestionan en `/ordenes-ecommerce`.
   - Los archivos de cadenas comerciales se suben y procesan en `/ventas/importar-edi` generando registros `ImportacionEdi`.
   - La configuración y seguimiento de pasarela se administran en `/integraciones/pronet`.
2. **Validación de idempotencia y numeración (`N2`–`N3`):** `IntegracionOperativaController` valida empresa, sucursal, punto de venta, timbrado y contacto, apoyándose en `NumeradorDocumentoService` y `NumeradorService` para asignar correlativos sin colisión.
3. **Conversión a venta / despacho (`N2`):** Al confirmar o importar el pedido, el conector persiste la venta (`Venta`) y queda disponible para facturación/entrega en `VEN-FACT` y `STK-LOG`. *(Nota técnica: actualmente esta escritura ocurre directo desde `IntegracionOperativaController`, lo que constituye un foco de acoplamiento a refactorizar hacia `VentasService`.)*

```mermaid
flowchart LR
    A["Canal Externo: Tienda Online, Archivo EDI o ProNET"] --> B{"Tipo de Conector"}
    B -- "E-Commerce" --> C["Gestionar Ordenes (/ordenes-ecommerce -> OrdenEcommerce)"]
    B -- "EDI" --> D["Importar Pedidos (/ventas/importar-edi -> ImportacionEdi)"]
    B -- "ProNET" --> E["Integracion Pasarela (/integraciones/pronet)"]
    C --> F["Verificar Idempotencia y Numerar (NumeradorService)"]
    D --> F
    F --> G["Generar Venta (VEN-FACT) y Despacho (STK-LOG)"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/ordenes-ecommerce` | Órdenes E-Commerce | `Infraestructura\IntegracionOperativaController@ecommerceIndex` (`routes/web.php:1711`) | `ventas.ver` | — | `N2` | Activar solo si E-Commerce está habilitado |
| `/ventas/importar-edi` | Importar Pedidos EDI | `Infraestructura\IntegracionOperativaController@ediIndex` (`routes/web.php:1702`) | `ventas.crear` | — | `N3` | Ocultar por conector EDI |
| `/integraciones/pronet` | ProNET | `Infraestructura\IntegracionOperativaController@pronetIndex` (`routes/web.php:1715`) | `ventas.ver` | — | `N3` | Ocultar por conector ProNET |

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Infraestructura/IntegracionOperativaController.php` (349 líneas — controlador multipropósito compartido con conexiones bancarias y asistencia) — métodos de ruta usados por `VEN-ECOM`: `ecommerceIndex`, `ediIndex`, `pronetIndex`.

### Vistas Blade
- Propias de `VEN-ECOM`: `modulos.infraestructura.ordenes_ecommerce`, `modulos.infraestructura.importar_edi`, `modulos.infraestructura.pronet`.
- Co-ubicadas en el mismo archivo `IntegracionOperativaController`: `modulos.infraestructura.conectar_banco`, `modulos.infraestructura.servicios_asistencia`.

### Servicios y métodos públicos clave
- `app/Services/Numeracion/NumeradorDocumentoService.php` (43 líneas): `proximo(int $tenantId, string $tipo)`, `siguiente(int $tenantId, string $tipo, string $prefijo, int $ancho = 6)`.
- `app/Services/Numeracion/NumeradorService.php` (90 líneas): `siguiente(Timbrado $timbrado, ?Carbon $fecha = null)`, `proximoNumero(Timbrado $timbrado)`.

### FormRequests
- No se registran clases `FormRequest` dedicadas en el perfil de `VEN-ECOM` (`requests: {}`).

### Propiedad de Datos (Tablas y Modelos)

| Modo | Modelos y Tablas |
| :--- | :--- |
| **Escritura propia de `VEN-ECOM` (C/U/D)** | `OrdenEcommerce` (`ordenes_ecommerce`), `ImportacionEdi` (`importaciones_edi`) |
| **Escritura cruzada / co-ubicada en `IntegracionOperativaController` (C/U/D)** | `Venta` (`ventas` — **escritura cruzada directa** fuera de `VentasService`), además de modelos de otros dominios en el mismo controlador: `ConexionBancaria` (`conexiones_bancarias`) y `RegistroAsistencia` (`registros_asistencia`) |
| **Lectura (R)** | `Banco` (`bancos`), `Contacto` (`contactos`), `ContadorComprobante` (`contadores_comprobantes`), `CuentaFondos` (`cuentas_fondos`), `Empleado` (`empleados`), `Empresa` (`empresas`), `Moneda` (`monedas`), `OrdenServicio` (`ordenes_servicio`), `PuntoVenta` (`puntos_venta`), `Sucursal` (`sucursales`), `Timbrado` (`timbrados`) |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `CAT-CONT` (`Contacto`), `CAT-PROD` (productos/ítems de órdenes), `VEN-FACT` (`Timbrado`, `PuntoVenta`, `NumeradorService`, `Venta`).
- **Quién lo consume (`Downstream`):** `STK-LOG` (preparación y entrega de órdenes confirmadas) y `VEN-FACT` (facturación/reportes de ventas originadas en canales digitales).
- **Alertas de acoplamiento y hotspots:**
  - **Escritura Cruzada crítica en `Venta`:** `IntegracionOperativaController` (349 líneas, en carpeta `Infraestructura/`) escribe directamente sobre `Models\Ventas\Venta`, saltándose potencialmente reglas de `VentasService` (stock, fondos, contabilidad).
  - **Controlador heterogéneo (`IntegracionOperativaController`):** mezcla conectores comerciales de `Bloque Dev 1` (E-Commerce, EDI, ProNET) con `ConexionBancaria` (Finanzas) y `RegistroAsistencia` (RRHH/Servicios). Debe separarse de `Infraestructura/` hacia controladores/servicios bajo `Ventas/`.

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede tocar:** los métodos `ecommerceIndex`, `ediIndex`, `pronetIndex` (y sus acciones de guardado/importación asociadas) más las vistas `modulos.infraestructura.{ordenes_ecommerce,importar_edi,pronet}` o extraerlos a controladores propios de `Ventas\` manteniendo intactas las URLs.
2. **NO puede modificar métodos bancarios ni de asistencia en `IntegracionOperativaController`:** prohibido tocar lógica de `ConexionBancaria`, `RegistroAsistencia`, `conectar_banco` o `servicios_asistencia`.
3. **NO puede agregar nuevas escrituras directas en `Venta`:** toda evolución de conversión de `OrdenEcommerce` o `ImportacionEdi` a factura debe converger al contrato de `VentasService::registrarVenta()` en `VEN-FACT` en lugar de insertar directo en `ventas`.
4. **NO puede romper la idempotencia de importación EDI / E-Commerce:** reintentar el mismo archivo EDI o webhook/orden de e-commerce jamás debe duplicar registros en `ordenes_ecommerce`, `importaciones_edi` ni `ventas`.
5. **NO puede saltarse `NumeradorService` / `NumeradorDocumentoService`:** los correlativos generados deben mantener bloqueo atómico por tenant/timbrado.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Idempotencia en importación EDI y E-Commerce:** procesar dos veces la misma referencia externa de orden o lote EDI no debe crear pedidos ni facturas duplicadas.
- **Numeración atómica y segura:** toda emisión de documentos desde los conectores respeta `NumeradorService` y `NumeradorDocumentoService` con `lockForUpdate`.
- **Integración API / Sanctum segura:** las integraciones externas de órdenes operan aisladas por tenant y credenciales autenticadas (`ApiRestSanctumTest`).

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Fase10/ApiRestSanctumTest.php
php artisan test tests/Feature/FaseP7/FaseP7InfraestructuraIntegracionesTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- **Cero filtrado por `Tienda Negocio360+`:** las 3 rutas (`capacidades: []`) aparecen en **Ventas → Más** para cualquier usuario con `ventas.ver` o `ventas.crear`, confundiendo a PyMEs que nunca escucharon hablar de EDI ni ProNET.
- **Mezcla de niveles operativos y de setup:** `/ordenes-ecommerce` es operación diaria (`N2`) para quien vende online, mientras `/ventas/importar-edi` y `/integraciones/pronet` son conectores técnicos (`N3`).
- **Desalineación entre menú y código:** en el menú viven en **Ventas → Más**, pero técnicamente están enterradas en `Infraestructura\IntegracionOperativaController` junto a bancos y asistencia.

### Plan concreto de UX y `Tienda Negocio360+`
- **Crear 3 capacidades independientes en `Tienda Negocio360+`:** `conector_ecommerce`, `conector_edi` y `conector_pronet` (todas desactivadas por defecto en PyME estándar).
- **Nivel `N2` (cuando `conector_ecommerce` está activo):** promover `/ordenes-ecommerce` al menú de **Ventas → Pedidos y Canales** para operación diaria.
- **Nivel `N3` (Integraciones / Conectores):** alojar `/ventas/importar-edi` y `/integraciones/pronet` dentro de **Integraciones Comerciales**, visibles únicamente si el cliente activó el conector correspondiente.
