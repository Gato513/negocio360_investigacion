# VEN-ALQ — Alquileres

| Campo | Valor |
| :--- | :--- |
| **ID** | `VEN-ALQ` |
| **Tipo** | Vertical / Add-on |
| **Cluster / Owner** | `Bloque Dev 1` |
| **Rol principal** | Operaciones / Ventas |
| **Nivel UX** | `N2` (solo rubro) |
| **Rutas totales** | 1 (ruta principal: `/alquileres`) |
| **Capacidades Tienda** | `alquileres` |
| **Estado** | Verificado en código — Controlador Ampliado (`VentasAmpliadasController`) sin servicio dedicado |

---

## 1. Propósito de Negocio y Valor para PyMEs

`VEN-ALQ` gestiona la entrega temporal de bienes, equipos o activos en régimen de alquiler a clientes, controlando plazos de vigencia, seguimiento de ítems en poder del cliente y su posterior retorno al inventario.

- **Para qué PyME / rubro aplica:** Empresas de alquiler de maquinaria y herramientas de construcción, equipos audiovisuales o de eventos, mobiliario, vehículos o equipamiento médico/industrial.
- **Cuándo mostrarlo:** Solo cuando el negocio activa la capacidad `alquileres` en `Tienda Negocio360+`.
- **Cuándo ocultarlo:** Oculto por defecto en el 100% de las PyMEs de venta minorista, gastronomía o servicios sin préstamo/alquiler de bienes físicos. Al tener su única ruta protegida por `alquileres`, puede ocultarse sin afectar ningún otro flujo.

---

## 2. Flujo Operativo Principal

1. **Registro del alquiler (`N2`):** Desde `/alquileres`, el operador selecciona el cliente (`Contacto`), el bien/producto (`Producto`), las fechas de inicio y devolución comprometida, y guarda el registro `Alquiler`.
2. **Control de bienes en calle (`N2`):** Durante la vigencia del contrato, los ítems alquilados quedan vinculados al seguimiento logístico de stock (`STK-LOG`) para evitar comprometer o vender unidades que no están físicamente disponibles.
3. **Retorno y cierre (`N2`):** Al finalizar el plazo, se registra la devolución del bien en `/alquileres` para liberar la disponibilidad y, de corresponder, se factura el servicio o cargos adicionales mediante `VEN-FACT`.

```mermaid
flowchart LR
    A["Seleccionar Cliente y Bien (/alquileres)"] --> B["Registrar Contrato de Alquiler (Modelo Alquiler)"]
    B --> C["Reservar o Descontar Disponibilidad (STK-LOG)"]
    C --> D["Control de Plazos y Seguimiento de Retorno"]
    D --> E["Registrar Devolucion del Bien y Facturar en VEN-FACT"]
```

---

## 3. Pantallas y Rutas del Submódulo

| Ruta | Nombre visible | Controlador@método | Permiso `can:` | Capacidad | Nivel UX | Acción UX propuesta |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/alquileres` | Registrar / Listar Alquileres | `Ventas\VentasAmpliadasController@alquileres` (`routes/web.php:1325`) | `alquileres.ver` | `alquileres` | `N2` | Ocultar por vertical Alquileres |

---

## 4. Arquitectura Técnica y Propiedad de Datos

### Controladores reales
- `app/Http/Controllers/Ventas/VentasAmpliadasController.php` (551 líneas — controlador ampliado compartido) — método de ruta usado por `VEN-ALQ`: `alquileres`.

### Vistas Blade
- Propia de `VEN-ALQ`: `modulos.ventas.ampliados.alquileres`.
- Co-ubicadas en el mismo archivo `VentasAmpliadasController`: `modulos.ventas.ampliados.{agendas_cobros,billeteras_virtuales,campanas,canjes,categorias_planes,creditos_autorizados,jornadas_repartidores,menus_programados,ordenes_listas,planes_suscripcion,prospectos,suscripciones,suscripciones_cuotas,suscripciones_pendientes}`.

### Servicios y FormRequests
- **Servicios dedicados:** Ninguno registrado en el perfil (`services: []`); la lógica vive actualmente en `VentasAmpliadasController`.
- **FormRequests dedicados:** Ninguno registrado en el perfil (`requests: {}`).

### Propiedad de Datos (Tablas y Modelos)

| Modo | Modelos y Tablas |
| :--- | :--- |
| **Escritura propia de `VEN-ALQ` (C/U/D)** | `Alquiler` (`alquileres`) |
| **Escrituras co-ubicadas en `VentasAmpliadasController` (C/U/D)** | `AgendaCobro` (`agendas_cobros`), `BilleteraVirtual` (`billeteras_virtuales`), `CampanaComercial` (`campanas_comerciales`), `Canje` (`canjes`), `CategoriaPlanSuscripcion` (`categorias_planes_suscripcion`), `CreditoAutorizado` (`creditos_autorizados`), `CuotaSuscripcion` (`cuotas_suscripcion`), `JornadaRepartidor` (`jornadas_repartidores`), `MenuProgramado` (`menus_programados`), `PlanSuscripcion` (`planes_suscripcion`), `ProspectoPipeline` (`prospectos_pipeline`), `Suscripcion` (`suscripciones`) |
| **Lectura (R)** | `Contacto` (`contactos`), `Empresa` (`empresas`), `OrdenServicio` (`ordenes_servicio`), `PedidoPreventa` (`pedidos_preventa`), `Producto` (`productos`), `Usuario` (`usuarios`) |

---

## 5. Dependencias, Contratos y Reglas de Aislamiento (3 Devs + IA)

- **Qué consume (`Upstream`):** `CAT-CONT` (`Contacto`), `CAT-PROD` (`Producto`) y `STK-LOG` (consistencia de stock disponible para bienes alquilados).
- **Quién lo consume (`Downstream`):** `VEN-FACT` (facturación del alquiler) y consultas de inventario/ítems alquilados en Stock.
- **Alertas de acoplamiento y hotspots:**
  - **Controlador Ampliado compartido (`VentasAmpliadasController`):** aunque `VEN-ALQ` tiene una sola ruta y una sola tabla propia (`alquileres`), comparte un archivo de 551 líneas con otros 12 modelos de ventas ampliadas, creando riesgo de colisión de commits.
  - **Falta de servicio de dominio:** no existe un `AlquilerService` dedicado que encapsule la transición de estados y el contrato con `StockService`.

### Reglas de aislamiento para 3 Devs + IA
1. **SÍ puede tocar:** el método `alquileres` y sus acciones asociadas en `VentasAmpliadasController` (o extraerlo a un controlador/servicio dedicado conservando `/alquileres`) y la vista `modulos.ventas.ampliados.alquileres`.
2. **NO puede modificar métodos ajenos en `VentasAmpliadasController`:** prohibido tocar suscripciones, canjes, agendas, repartidores, menús programados o campañas al intervenir `VEN-ALQ`.
3. **NO puede alterar existencias directamente en `Existencia` ni `MovimientoStock`:** cualquier movimiento físico de salida/retorno de bienes alquilados debe integrarse mediante el contrato de `STK-LOG` / `StockService`.
4. **NO puede eliminar el control de capacidad `alquileres` ni el permiso `alquileres.ver`:** la ruta `/alquileres` debe seguir condicionada para no filtrarse a rubros que no alquilan bienes.

---

## 6. Invariantes Críticas y Cobertura de Pruebas

### Invariantes de negocio
- **Consistencia de ítems alquilados y stock disponible:** un bien registrado en `Alquiler` activo debe reflejar consistencia frente a las existencias disponibles para evitar sobre-asignación o venta simultánea del mismo ítem.
- **Trazabilidad de plazos y retorno:** cada registro de `Alquiler` debe conservar vínculo válido con `Empresa`, `Contacto` y `Producto` y transicionar ordenadamente hasta su devolución.

### Cobertura de pruebas (`feature_tests` reales)
```bash
php artisan test tests/Feature/Ventas/Bloque3EfectosTest.php
```

---

## 7. Diagnóstico y Recomendaciones UX para PyMEs (Insumo Paso 3)

### Fricciones observadas
- **Agrupación artificial en el menú actual:** `/alquileres` comparte el subgrupo **"Alquileres y Remisiones"** con `/notas-remision` (`VEN-PREPED`), forzando a que los usuarios vean "Alquileres" en el título del subgrupo aunque solo usen remisiones de entrega.
- **Funcionalidad concentrada en una sola vista:** la operación de alta, listado y retorno vive en una sola pantalla (`Registrar / Listar Alquileres`), adecuada para un vertical acotado pero que requiere filtros claros de estado (Vigente / Vencido / Devuelto).

### Plan concreto de UX y `Tienda Negocio360+`
- **Separación de menú:** desligar `/alquileres` de Notas de Remisión (que pasan a **Pedidos y Entregas**) y darle una entrada independiente **Alquileres** en `N2` dentro de Ventas solo cuando el vertical esté activo.
- **Activación en `Tienda Negocio360+`:** mantener la capacidad `alquileres` desactivada por defecto en PyMEs estándar y ofrecerla como add-on vertical **Gestión de Alquileres** (idealmente emparejada con la vista de ítems alquilados en Stock).
