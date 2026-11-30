export const appRoutes = {
  home: '/',
  products: '/productos',
  persons: '/personas',
  suppliers: '/proveedores',
  warehouses: '/almacenes',
  sales: '/ventas',
  stock: '/stock',
  stockMovements: '/movimientos-stock',
} as const

export type AppView = keyof typeof appRoutes

const routeViews = Object.fromEntries(
  Object.entries(appRoutes).map(([view, path]) => [path, view]),
) as Record<string, AppView>

export const getViewFromPath = (pathname: string): AppView | null =>
  routeViews[pathname.replace(/\/+$/, '') || '/'] ?? null
