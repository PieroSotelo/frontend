# Los Queens Agro - Frontend

Frontend de React + Vite para la gestión de productos, clientes/personas y proveedores.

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
│   └── suppliers/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       └── services/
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

## Validación

```bash
npm run lint
npm run typecheck
npm run build
```

- `lint` revisa el código con Oxlint, incluidas las reglas de React Hooks.
- `typecheck` ejecuta TypeScript sin emitir archivos y comprueba los tipos.
- `build` genera la versión de producción con Vite.
