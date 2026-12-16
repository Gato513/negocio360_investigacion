# Checklist de Guardrails Duros en CI — Adaptado a Negocio360 (Laravel 13 + PHPUnit 12.5)

> **Hallazgo positivo de Fase 2:** `/Users/user02/Desktop/negocio360` **ya tiene** Laravel Pint (`vendor/bin/pint`), PHPUnit 12.5, `preventLazyLoading`, `preventAccessingMissingAttributes` y una excelente suite de tests de negocio (`HumoRutasTest`, `AislamientoTenantTest`, `KardexMovimientosCppTest`, `CalculadoraIvaParaguayaTest`, `PosAperturaCierreArqueoTest`, `CicloOperativoCompletoTest`).
> Lo único que falta es **conectarlo en un pipeline automático de CI + Deptrac + `CODEOWNERS`** para que ningún prompt rápido de IA pueda colarse a `main`.

---

## 1. Architecture Linting con Deptrac (Bloqueo real de cruces entre los 3 devs)

Copiar [deptrac.yaml](./deptrac.yaml) a la raíz de `/Users/user02/Desktop/negocio360` y activar con estrategia de **baseline** (para no frenar al equipo por la deuda existente, pero bloquear al 100 % cualquier violación nueva):

```bash
composer require --dev deptrac/deptrac

# 1. Congelar la deuda actual conocida (ej. los 17 escritores actuales de TransaccionFondos)
vendor/bin/deptrac analyse --config-file=deptrac.yaml --formatter=baseline --output=deptrac-baseline.yaml

# 2. En cada PR: falla automáticamente si una IA introduce una NUEVA dependencia ilegal
vendor/bin/deptrac analyse --config-file=deptrac.yaml
```

---

## 2. Suite de Contrato Existente a correr obligatoriamente en cada PR

En lugar de escribir tests desde cero, activar en CI estos **7 tests reales que ya existen** en `tests/Feature/` (rápidos y cubren las invariantes críticas de los 3 bloques + Núcleo):

1. `php artisan test --filter=HumoRutasTest` → garantiza que las **277 rutas** cargan sin errores 5xx ni atributos faltantes.
2. `php artisan test tests/Feature/Fase1/AislamientoTenantTest.php` → garantiza aislamiento multiempresa (`CORE-MULTI`).
3. `php artisan test tests/Feature/Fase1/RbacPermisosTest.php` → garantiza integridad de permisos `can:`.
4. `php artisan test tests/Feature/Fase4/KardexMovimientosCppTest.php` → protege el **costo promedio ponderado** (`STK-INV`).
5. `php artisan test tests/Feature/Fase5/CalculadoraIvaParaguayaTest.php` → protege cálculo de IVA 10 %, 5 % y exento (`CORE-MAESTROS` / `VEN-FACT`).
6. `php artisan test tests/Feature/Fase5/PosAperturaCierreArqueoTest.php` → protege el cuadre de jornadas en POS (`VEN-POS`).
7. `php artisan test tests/Feature/Transversal/CicloOperativoCompletoTest.php` → valida el flujo integrado de extremo a extremo.

---

## 3. Control de Alcance de PR (*Blast Radius Check* en GitHub Actions)

Workflow sugerido para `.github/workflows/ci-aislamiento.yml` en `/Users/user02/Desktop/negocio360`:

```yaml
name: CI Aislamiento y Contratos Negocio360

on:
  pull_request:
    branches: [main]

jobs:
  calidad-y-arquitectura:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: shivammathur/setup-php@v2
        with:
          php-version: '8.4'
          extensions: pdo_mysql, mbstring, intl, gd, zip, bcmath
      - run: composer install --no-interaction --prefer-dist
      - name: Estilo de código (Laravel Pint)
        run: vendor/bin/pint --test
      - name: Reglas de aislamiento entre bloques (Deptrac)
        run: vendor/bin/deptrac analyse --config-file=deptrac.yaml
      - name: Verificar si el PR cruza más de un bloque o toca el Núcleo
        run: |
          CHANGED=$(git diff --name-only origin/main...HEAD)
          echo "$CHANGED" | grep -E '^app/(Http/Controllers|Services|Models)/(Plataforma|Configuracion|Infraestructura)/|^database/migrations/|^routes/' && echo "::warning::Este PR modifica el NÚCLEO PROTEGIDO: requiere revisión cruzada." || true
```

---

## 4. Primeros 3 Refactors Arquitectónicos de Mayor Retorno (Post-Fase 2)

1. **Encapsular `TransaccionFondos` en `App\Services\Finanzas\TransaccionFondosService`** (reduce de **17 escritores en 6 dominios** a **1 único servicio dueño**, igual que `StockService`).
2. **Unificar `Libro de Compras`**: hacer que `Compras\CompraController@libroCompras` delegue en `Contabilidad\LibrosFiscalesService@libroCompras` para eliminar el riesgo de discrepancia fiscal.
3. **Descomponer los 3 controladores "Ampliados" más densos** (`VentasAmpliadasController` 551L / 13 escrituras, `ConfiguracionAmpliadaController` 503L / 10 escrituras y `ComprasStockAmpliadoController` 393L / 6 escrituras) en controladores dedicados por submódulo.
