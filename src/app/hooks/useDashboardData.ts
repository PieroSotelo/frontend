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
} from '../services/dashboardService'
import type {
  MovementTypeSummary,
  SalesAnalytics,
  StockWarehouseSummary,
} from '../dashboardAnalyticsService'
import type {
  ProductAnalytics,
  ProductSalesSummary,
} from '../../features/products/services/productAnalyticsService'
import type { PersonAnalytics } from '../../features/customers/services/personAnalyticsService'
import type { SupplierAnalytics } from '../../features/suppliers/services/supplierAnalyticsService'
import type {
  Product,
  SaleOrder,
  Warehouse,
} from '../../shared/types/api'

export type DashboardResource<T> =
  | { status: 'idle'; data: null; error: null; loading: false }
  | { status: 'loading'; data: T | null; error: null; loading: true }
  | { status?: 'success'; data: T; error: null; loading: false }
  | { status: 'error'; data: null; error: string; loading: false }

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

const emptyResource = <T,>(): DashboardResource<T> =>
  ({ status: 'idle', data: null, error: null, loading: false })

const emptyDashboardData = (): DashboardData => ({
  products: emptyResource(),
  productCatalog: emptyResource(),
  productSales: emptyResource(),
  people: emptyResource(),
  suppliers: emptyResource(),
  warehouses: emptyResource(),
  sales: emptyResource(),
  salesAnalytics: emptyResource(),
  stockAnalytics: emptyResource(),
  movementAnalytics: emptyResource(),
})

export const useDashboardData = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData>(emptyDashboardData)
  const [loading, setLoading] = useState(true)
  const requestId = useRef(0)

  const refresh = useCallback(async () => {
    const currentRequestId = ++requestId.current
    setLoading(true)
    setDashboardData((current) => ({
      products: { status: 'loading', data: current.products.data, error: null, loading: true },
      productCatalog: { status: 'loading', data: current.productCatalog.data, error: null, loading: true },
      productSales: { status: 'loading', data: current.productSales.data, error: null, loading: true },
      people: { status: 'loading', data: current.people.data, error: null, loading: true },
      suppliers: { status: 'loading', data: current.suppliers.data, error: null, loading: true },
      warehouses: { status: 'loading', data: current.warehouses.data, error: null, loading: true },
      sales: { status: 'loading', data: current.sales.data, error: null, loading: true },
      salesAnalytics: { status: 'loading', data: current.salesAnalytics.data, error: null, loading: true },
      stockAnalytics: { status: 'loading', data: current.stockAnalytics.data, error: null, loading: true },
      movementAnalytics: { status: 'loading', data: current.movementAnalytics.data, error: null, loading: true },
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
          [key]: { status: 'success', data, error: null, loading: false },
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
            loading: false,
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
    if (currentRequestId === requestId.current) setLoading(false)
  }, [])

  useEffect(() => {
    void refresh()
    return () => {
      requestId.current += 1
    }
  }, [refresh])

  return { dashboardData, loading, refresh }
}
