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
│   │   └── pages/
│   ├── stock/
│   │   └── pages/
│   └── stock-movements/
│       └── pages/
├── shared/
│   ├── api/
│   └── components/
├── index.css
└── main.jsx
```

Cada funcionalidad mantiene sus páginas, componentes, hooks y servicios juntos. Los componentes reutilizables y la configuración común permanecen en `shared`.

## Desarrollo

```bash
npm install
npm run dev
```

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

El módulo de Proveedores presenta sus resúmenes analíticos de regiones, provincias,
cantidad y cobertura de contactos, y completitud de perfiles. El directorio y sus
acciones operativas permanecen separados del dashboard.

El módulo de Productos presenta indicadores por categoría, proveedor, rango de
precios, inventario y vencimiento, además de productos próximos a vencer y un
resumen de ventas filtrable por fechas y estado. El directorio conserva la búsqueda,
los filtros y las acciones CRUD; sus cambios actualizan los indicadores.

## Validación

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

- `lint` revisa el código con Oxlint, incluidas las reglas de React Hooks.
- `typecheck` ejecuta TypeScript sin emitir archivos y comprueba los tipos.
- `test` ejecuta pruebas del formulario principal de productos, incluido el caso de validación.
- `build` genera la versión de producción con Vite.
