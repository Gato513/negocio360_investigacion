# Tabla 3 — Matriz CRUD de Propiedad de Datos y Clustering DSM (Aislamiento para 3 Devs + IA)

> **Estado actual:** `[Preliminar — Inferido desde UI y dominio ERP]`.
> **Objetivo de Fase 2:** Verificar cada celda marcada con `¿?` directamente contra los modelos, migraciones y servicios de `/Users/user02/Desktop/negocio360` para convertir este documento en reglas automáticas en CI.

---

## 1. Matriz CRUD Preliminar (Detección de Acoplamiento Oculto en Base de Datos)

**Regla de oro de arquitectura modular:** cada entidad/tabla central debe tener **un único submódulo dueño escritor (`C U D`)**. Si dos o más submódulos escriben directamente sobre la misma tabla, sus desarrolladores (y sus modelos de IA) colisionarán aunque trabajen en menús visuales distintos.

Leyenda: **`C`** = Crea · **`R`** = Lee · **`U`** = Actualiza · **`D`** = Elimina · **`(¿?)`** = Hipótesis a confirmar en el código fuente.

| Entidad / Grupo de Tablas (Dominio) | Dueño Escritor Ideal | `CORE-*` | `CAT-CONT` | `CAT-PROD` | `VEN-POS` / `VEN-FACT` | `COM-OP` | `STK-INV` / `STK-LOG` | `PRD-TALLER` / `PRD-SERV` | `FIN-CXC` / `FIN-CXP` | `FIN-TES` / `FIN-EST` | `CONT-*` | `RRHH-*` | Nivel de Riesgo de Colisión |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `tenants / empresas / sucursales` | `CORE-MULTI` | **C R U D** | R | R | R | R | R | R | R | R | R | R | **Crítico** (Shared Kernel) |
| `usuarios / roles / permisos` | `CORE-MULTI` | **C R U D** | — | — | R | R | R | R | R | R | R | R | **Crítico** (Shared Kernel) |
| `monedas / impuestos / geo` | `CORE-MAESTROS` | **C R U D** | R | R | R | R | R | — | R | R / **U(¿?)** | R | R | **Alto** (ruta `/finanzas/monedas` duplicada) |
| `contactos / clientes / proveedores` | `CAT-CONT` | R | **C R U D** | — | R / **C(¿?)** | R / **C(¿?)** | — | R | R | R | R | — | **Alto** (creación rápida desde ventas/compras) |
| `productos / precios / promociones` | `CAT-PROD` | — | — | **C R U D** | R | R | R | R | — | — | R | — | **Alto** (leído por casi toda operación) |
| `almacenes / stock_movimientos` | `STK-INV` | — | — | R | **C(¿?)** R | **C(¿?)** R | **C R U D** | **C(¿?)** R | — | R | R | — | **CRÍTICO** (mayor fuente de roturas cruzadas) |
| `costos_promedio_ponderado` | `STK-INV` | — | — | R | R / **U(¿?)** | **U(¿?)** | **C R U D** | **U(¿?)** | — | R | R | — | **CRÍTICO** (invariante financiero/fiscal) |
| `timbrados / numeracion_fiscal` | `VEN-FACT` | R | — | — | **C R U D** | — | — | — | — | — | R | — | **Alto** (cumplimiento legal SET/DNIT) |
| `ventas / facturas / nc / nd` | `VEN-FACT` | — | R | R | **C R U D** | — | R | R | R / **U(¿?)** | R | R | — | **Alto** (cobros y contabilidad dependen de esto) |
| `caja_jornadas / arqueos` | `VEN-POS` | R | — | — | **C R U D** | — | — | — | R / **U(¿?)** | R / **U(¿?)** | R | — | **Alto** (frontera POS ↔ Tesorería) |
| `compras / ordenes / importaciones` | `COM-OP` | — | R | R | — | **C R U D** | R | — | R / **U(¿?)** | R | R | — | **Alto** (frontera Compras ↔ Stock ↔ CxP) |
| `cobros / cuentas_cobrar` | `FIN-CXC` | — | R | — | **C(¿?)** R | — | — | — | **C R U D** | R | R | — | **Alto** (duplicado `/cuentas-cobrar` y `/finanzas/...`) |
| `pagos / cuentas_pagar` | `FIN-CXP` | — | R | — | — | **C(¿?)** R | — | — | **C R U D** | R | R | — | **Alto** (duplicado `/cuentas-pagar` y `/finanzas/...`) |
| `cuentas_fondos / bancos / cheques` | `FIN-TES` | R / **U(¿?)** | — | — | R / **U(¿?)** | R | — | — | **U(¿?)** R | **C R U D** | R | — | **Alto** (duplicados en Configuración vs. Finanzas) |
| `asientos / plan_cuentas / periodos` | `CONT-GEN` | R | — | — | **C(¿?)** | **C(¿?)** | **C(¿?)** | — | **C(¿?)** | **C(¿?)** | **C R U D** | **C(¿?)** | **Alto** (si generan asientos vía cola, más sano) |
| `empleados / asistencia / salarios` | `RRHH-*` | R | — | — | — | — | — | R(¿?) | — | — | R | **C R U D** | **Bajo** (el bloque más fácil de aislar hoy) |

---

## 2. Clustering DSM Preliminar: Cómo dividir Negocio360 en 3 Bloques + 1 Núcleo

En lugar de repartir tareas "por pantalla" o "por lo que pida el cliente", la **Design Structure Matrix (DSM)** agrupa los submódulos que comparten más datos y flujos en **bloques cohesivos**, minimizando las fronteras entre las 3 personas:

```mermaid
flowchart TD
    CORE["NUCLEO PROTEGIDO (Shared Kernel): CORE-MULTI, CORE-MAESTROS, CORE-INFRA, PLAT-INICIO, CAT-CONT"]
    D1["BLOQUE DEV 1 - Comercial y Atencion: VEN-POS, VEN-FACT, VEN-PREPED, VEN-COMIS, VEN-SUSC, VEN-ALQ, VEN-ECOM, VERT-GASTRO, CRM-MKT"]
    D2["BLOQUE DEV 2 - Operaciones, Stock y Produccion: CAT-PROD, COM-OP, COM-REP, STK-INV, STK-LOG, STK-TUR, PRD-TALLER, PRD-SERV, PRD-PROY"]
    D3["BLOQUE DEV 3 - Finanzas, Contabilidad y RRHH: FIN-CXC, FIN-CXP, FIN-TES, FIN-EST, FIN-CRED, CONT-IVA, CONT-GEN, RRHH-BASE, RRHH-ASIST, RRHH-NOM"]

    D1 -->|"1. Contrato Stock (descontar / reservar)"| D2
    D1 -->|"2. Contrato Fiscal/CxC (factura emitida, cobro POS)"| D3
    D2 -->|"3. Contrato CxP/Costo (compra ingresada, valor inventario)"| D3
    D1 --> CORE
    D2 --> CORE
    D3 --> CORE
```

### Resumen de asignación sugerida

| Zona de Aislamiento | Submódulos incluidos (`ID`) | Cantidad de rutas aprox. | Regla de trabajo para el equipo e IAs |
| :--- | :--- | :---: | :--- |
| **Núcleo Protegido (No asignado a cambios libres)** | `CORE-MULTI`, `CORE-MAESTROS`, `CORE-INFRA`, `PLAT-INICIO`, `CAT-CONT` | ~35 | **Prohibido editar en PRs de features.** Cualquier cambio aquí va en un PR exclusivo, revisado al menos por otro dev y con tests de regresión. |
| **Bloque Dev 1 — Comercial, POS y Atención** | `VEN-POS`, `VEN-FACT`, `VEN-PREPED`, `VEN-COMIS`, `VEN-SUSC`, `VEN-ALQ`, `VEN-ECOM`, `VERT-GASTRO`, `CRM-MKT` | ~69 | Dueño exclusivo de flujos de venta, mostrador, gastronomía y canales comerciales. Nunca modifica tablas de stock/finanzas directamente; consume los contratos de Dev 2 y Dev 3. |
| **Bloque Dev 2 — Operaciones, Stock y Producción** | `CAT-PROD`, `COM-OP`, `COM-REP`, `STK-INV`, `STK-LOG`, `STK-TUR`, `PRD-TALLER`, `PRD-SERV`, `PRD-PROY` | ~79 | Dueño exclusivo de inventario, costo promedio ponderado, compras y talleres/servicios. Expone un servicio único para movimientos de stock. |
| **Bloque Dev 3 — Finanzas, Contabilidad y RRHH** | `FIN-CXC`, `FIN-CXP`, `FIN-TES`, `FIN-EST`, `FIN-CRED`, `CONT-IVA`, `CONT-GEN`, `RRHH-BASE`, `RRHH-ASIST`, `RRHH-NOM` | ~94 | Dueño exclusivo de tesorería, cartera CxC/CxP, libros fiscales, contabilidad y RRHH. Consume comprobantes de Dev 1 y Dev 2 en modo lectura o vía cola de eventos/asientos. |

---

## 3. Las 3 Fronteras Críticas a encapsular primero (mayor retorno contra errores de IA)

Si solo puedes invertir esfuerzo técnico en blindar **3 contratos internos** en `/Users/user02/Desktop/negocio360`, que sean estos:

1. **Frontera `StockService` (`Dev 1` ↔ `Dev 2`):**
   - Ninguna IA trabajando en Ventas, POS, Comandas o Producción debería hacer `UPDATE` directo a tablas de inventario o recalcular costo promedio por su cuenta.
   - Debe existir una única interfaz/servicio de `STK-INV` (p. ej. `registrarMovimientoStock(...)`) con tests automáticos del costo promedio ponderado.
2. **Frontera `Cartera / Contabilidad` (`Dev 1 & Dev 2` → `Dev 3`):**
   - Ventas y Compras emiten comprobantes confirmados; `FIN-CXC`, `FIN-CXP` y `CONT-*` los procesan (idealmente aprovechando la `Cola Sincronización` ya visible en `/contabilidad/cola-sincronizacion`).
   - Unificar las pantallas duplicadas (`/cuentas-cobrar` vs. `/finanzas/cuentas-cobrar`, `/cuentas-pagar` vs. `/finanzas/cuentas-pagar`, `/compras/libro-compras` vs. `/contabilidad/libro-compras`) para que no existan dos códigos paralelos tocando los mismos saldos.
3. **Frontera `Tenant & RBAC` (`Todos` → `Núcleo`):**
   - Toda consulta y ruta debe heredar el middleware/contexto único de `empresa` (`tenant`), `sucursal` y `permiso`, nunca reimplementado ad-hoc por una IA dentro de un controlador.

---

## 4. Protocolo de verificación en Fase 2 (cuando conectemos `/Users/user02/Desktop/negocio360`)

Cuando el repositorio de código esté disponible en el workspace, ejecutaremos automáticamente 4 comprobaciones para pasar esta matriz de `[Preliminar]` a `[Verificado en código]`:

1. **Mapa de rutas → controladores/vistas:** verificar a qué archivo real apunta cada una de las 277 rutas (especialmente los 10 pares duplicados).
2. **Grafo estático de dependencias:** correr análisis estático (`dependency-cruiser`, `Deptrac`, `pydeps` o equivalente según el lenguaje del proyecto) para medir dependencias reales entre carpetas.
3. **Escaneo de escritura en BD:** buscar todos los `INSERT / UPDATE / DELETE` (o llamadas ORM `.save()`, `.create()`, `.update()`, `.destroy()`) por submódulo y completar las celdas `(¿?)` de la Matriz CRUD.
4. **Refinamiento DSM + generación de `CODEOWNERS` real:** ajustar los 3 bloques con rutas exactas de carpetas y activar el linter arquitectónico en CI.
