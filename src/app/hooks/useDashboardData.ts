import { useCallback, useEffect, useRef, useState } from 'react'
import { getApiErrorMessage } from '../../shared/api/getApiErrorMessage'
import {
  loadDashboardMovementAnalytics,
  loadDashboardPeople,
  loadDashboardProducts,
  loadDashboardProductCatalog,
  loadDashboardProductSales,
  loadDashboardSales,
  loadDashboardSalesAnalytics,
  loadDashboardStockAnalytics,
  loadDashboardSuppliers,
  loadDashboardWarehouses,
  type PersonAnalytics,
  type ProductAnalytics,
  type ProductSalesSummary,
  type SupplierAnalytics,
} from '../services/dashboardService'
import type {
  MovementTypeSummary,
  SalesAnalytics,
  StockWarehouseSummary,
} from '../dashboardAnalyticsService'
import type {
  Product,
  SaleOrder,
  Warehouse,
} from '../../shared/types/api'

export type DashboardResource<T> =
  | { status: 'idle'; data: null }
  | { status: 'loading'; data: T | null }
  | { status: 'success'; data: T }
  | { status: 'error'; data: null; error: string }

export const isDashboardResourceLoading = (resource: DashboardResource<unknown>): boolean =>
  resource.status === 'loading'

export const getDashboardResourceError = (resource: DashboardResource<unknown>): string | null =>
  resource.status === 'error' ? resource.error : null

export type DashboardData = {
  products: DashboardResource<ProductAnalytics>
  productCatalog: DashboardResource<Product[]>
  productSales: DashboardResource<ProductSalesSummary[]>
  people: DashboardResource<PersonAnalytics>
  suppliers: DashboardResource<SupplierAnalytics>
  warehouses: DashboardResource<Warehouse[]>
  sales: DashboardResource<SaleOrder[]>
  salesAnalytics: DashboardResource<SalesAnalytics>
  stockAnalytics: DashboardResource<StockWarehouseSummary[]>
  movementAnalytics: DashboardResource<MovementTypeSummary[]>
}

const initialResource = <T,>(): DashboardResource<T> =>
  ({ status: 'loading', data: null })

const initialDashboardData = (): DashboardData => ({
  products: initialResource(),
  productCatalog: initialResource(),
  productSales: initialResource(),
  people: initialResource(),
  suppliers: initialResource(),
  warehouses: initialResource(),
  sales: initialResource(),
  salesAnalytics: initialResource(),
  stockAnalytics: initialResource(),
  movementAnalytics: initialResource(),
})

export const useDashboardData = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData>(initialDashboardData)
  const requestId = useRef(0)
  const loading = (Object.values(dashboardData) as Array<DashboardResource<unknown>>).some(
    (resource) => isDashboardResourceLoading(resource),
  )

  const refresh = useCallback(async () => {
    const currentRequestId = ++requestId.current
    setDashboardData((current) => ({
      products: { status: 'loading', data: current.products.data },
      productCatalog: { status: 'loading', data: current.productCatalog.data },
      productSales: { status: 'loading', data: current.productSales.data },
      people: { status: 'loading', data: current.people.data },
      suppliers: { status: 'loading', data: current.suppliers.data },
      warehouses: { status: 'loading', data: current.warehouses.data },
      sales: { status: 'loading', data: current.sales.data },
      salesAnalytics: { status: 'loading', data: current.salesAnalytics.data },
      stockAnalytics: { status: 'loading', data: current.stockAnalytics.data },
      movementAnalytics: { status: 'loading', data: current.movementAnalytics.data },
    }))

    const loadResource = async <K extends keyof DashboardData>(
      key: K,
      label: string,
      fallback: string,
      load: () => Promise<NonNullable<DashboardData[K]['data']>>,
    ) => {
      try {
        const data = await load()
        if (currentRequestId !== requestId.current) return
        setDashboardData((current) => ({
          ...current,
          [key]: { status: 'success', data },
        }))
      } catch (error) {
        if (currentRequestId !== requestId.current) return
        console.error(`Error al cargar ${label} para el dashboard:`, error)
        setDashboardData((current) => ({
          ...current,
          [key]: {
            status: 'error',
            data: null,
            error: getApiErrorMessage(error, fallback),
          },
        }))
      }
    }

    const requests = [
      loadResource('products', 'indicadores analíticos de productos', 'No se pudieron cargar los indicadores de productos.', loadDashboardProducts),
      loadResource('productCatalog', 'catálogo de productos', 'No se pudo cargar el catálogo de productos.', loadDashboardProductCatalog),
      loadResource('productSales', 'ventas por producto', 'No se pudo cargar el resumen de ventas por producto.', loadDashboardProductSales),
      loadResource('people', 'indicadores analíticos de personas', 'No se pudieron cargar los indicadores de personas.', loadDashboardPeople),
      loadResource('suppliers', 'indicadores analíticos de proveedores', 'No se pudieron cargar los indicadores de proveedores.', loadDashboardSuppliers),
      loadResource('warehouses', 'almacenes', 'No se pudieron cargar los almacenes.', loadDashboardWarehouses),
      loadResource('sales', 'ventas', 'No se pudieron cargar las ventas.', loadDashboardSales),
      loadResource('salesAnalytics', 'indicadores analíticos de ventas', 'No se pudieron cargar los indicadores de ventas.', loadDashboardSalesAnalytics),
      loadResource('stockAnalytics', 'indicadores analíticos de stock', 'No se pudieron cargar los indicadores de stock.', loadDashboardStockAnalytics),
      loadResource('movementAnalytics', 'indicadores analíticos de movimientos', 'No se pudieron cargar los indicadores de movimientos.', loadDashboardMovementAnalytics),
    ]

    await Promise.all(requests)
  }, [])

  useEffect(() => {
    void refresh()
    return () => {
      requestId.current += 1
    }
  }, [refresh])

  return { dashboardData, loading, refresh }
}
