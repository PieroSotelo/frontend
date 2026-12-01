export const appRoutes = {
  home: '/',
  products: '/products',
  persons: '/persons',
  suppliers: '/suppliers',
  warehouses: '/warehouses',
  sales: '/sales',
  stock: '/stock',
  stockMovements: '/stock-movements',
} as const

export type AppView = keyof typeof appRoutes

const routeViews = Object.fromEntries(
  Object.entries(appRoutes).map(([view, path]) => [path, view]),
) as Record<string, AppView>

export const getViewFromPath = (pathname: string): AppView | null =>
  routeViews[pathname.replace(/\/+$/, '') || '/'] ?? null
