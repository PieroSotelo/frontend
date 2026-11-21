# Los Queens Agro - Frontend

Frontend de React + Vite para la gestión de productos, clientes/personas, proveedores y almacenes.

## Estructura

```text
src/
├── app/
│   ├── providers/
│   ├── HomePage.jsx
│   └── router.jsx
├── features/
│   ├── products/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── services/
│   ├── customers/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── services/
│   ├── suppliers/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── services/
│   ├── warehouses/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── services/
│   ├── sales/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── services/
│   ├── stock/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── services/
│   └── stock-movements/
│       ├── hooks/
│       ├── pages/
│       └── services/
├── shared/
│   ├── api/
│   ├── components/
│   ├── hooks/
│   ├── styles/
│   └── utils/
├── index.css
└── main.jsx
```

Cada funcionalidad mantiene sus páginas, componentes, hooks y servicios juntos. Los componentes reutilizables y la configuración común permanecen en `shared`.

## Desarrollo

```bash
npm install
cp .env.example .env.development
npm run dev
```

Requisitos: Node.js compatible con Vite 8 y npm. El frontend espera el servicio
principal en `http://localhost:8081` y, para los paneles analíticos, el servicio
analítico en `http://localhost:8000`. Puedes configurar la URL principal mediante
`VITE_API_URL` en `.env.development`; `/analytics` se reenvía al servicio analítico
en desarrollo.

Las llamadas analíticas usan `/analytics` y en desarrollo se reenvían a
`http://localhost:8000`. Si el backend analítico está en otro host, configura
`VITE_ANALYTICS_API_URL` con la URL base de esa API. En producción, Nginx
reenvía `/analytics/` al servicio analítico.

El panel de Personas consume los resúmenes analíticos de rol, distrito, contacto,
documentación y rol por región. Las personas sin distrito asociado se muestran en
la categoría `Sin distrito`. El resumen por rol y región admite filtros de rol y
región. La búsqueda, filtros y acciones de personas permanecen en el directorio
operativo para evitar duplicar funcionalidades.

El dashboard también consulta `GET /persons/analytics/registration-trend` para
graficar las altas mensuales y su promedio móvil de tres meses. Permite seleccionar
entre 6 y 60 meses y advierte si existen registros sin una fecha de creación válida.

El dashboard general muestra al menos un indicador de cada módulo: productos por
categoría, personas por rol, proveedores por región, estado de almacenes, ventas
mensuales y método de pago, stock por almacén y unidades por tipo de movimiento.
Incluye cards por módulo y una tabla de ventas recientes. Las agregaciones de
ventas, stock y movimientos se consumen desde el backend analítico.

El módulo de Proveedores presenta sus resúmenes analíticos de regiones, provincias,
cantidad y cobertura de contactos, y completitud de perfiles. El directorio y sus
acciones operativas permanecen separados del dashboard.

El módulo de Productos presenta indicadores por categoría, proveedor, rango de
precios, inventario y vencimiento, además de productos próximos a vencer y un
resumen de ventas filtrable por fechas y estado. El directorio conserva la búsqueda,
los filtros y las acciones CRUD; sus cambios actualizan los indicadores.

## Flujo rápido

1. Inicia los servicios de backend y ejecuta `npm run dev`.
2. Abre `http://localhost:5173` y entra a **Productos**.
3. Selecciona **Nuevo producto**, completa nombre, precio, cantidad y vencimiento,
   y guarda. El producto debe aparecer en el directorio.
4. Usa búsqueda, estado y paginación para localizar el registro; la acción de
   edición permite actualizarlo y guardar los cambios.

## Validación

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

- `lint` revisa el código con Oxlint, incluidas las reglas de React Hooks.
- `typecheck` ejecuta TypeScript sin emitir archivos y comprueba los tipos.
- `test` ejecuta pruebas del formulario de productos, validaciones de personas,
  formateadores y paginación.
- `build` genera la versión de producción con Vite.
