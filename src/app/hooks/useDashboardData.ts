import { useCallback, useEffect, useRef, useState } from 'react'
import { getSaleOrders, getStockMovements, getWarehouses } from '../../shared/api/clientApi'
import { getApiErrorMessage } from '../../shared/api/getApiErrorMessage'
import { getProductAnalytics, type ProductAnalytics } from '../../features/products/services/productAnalyticsService'
import { getPersonAnalytics, type PersonAnalytics } from '../../features/customers/services/personAnalyticsService'
import { getSupplierAnalytics, type SupplierAnalytics } from '../../features/suppliers/services/supplierAnalyticsService'
import type {
  SaleOrder,
  StockMovement,
  Warehouse,
} from '../../shared/types/api'

type DashboardResource<T> = {
  data: T | null
  error: string | null
  loading: boolean
}

export type DashboardData = {
  products: DashboardResource<ProductAnalytics>
  people: DashboardResource<PersonAnalytics>
  suppliers: DashboardResource<SupplierAnalytics>
  warehouses: DashboardResource<Warehouse[]>
  sales: DashboardResource<SaleOrder[]>
  movements: DashboardResource<StockMovement[]>
}

const emptyResource = <T,>(): DashboardResource<T> => ({ data: null, error: null, loading: false })

const emptyDashboardData = (): DashboardData => ({
  products: emptyResource(),
  people: emptyResource(),
  suppliers: emptyResource(),
  warehouses: emptyResource(),
  sales: emptyResource(),
  movements: emptyResource(),
})

export const useDashboardData = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData>(emptyDashboardData)
  const [loading, setLoading] = useState(true)
  const requestId = useRef(0)

  const refresh = useCallback(async () => {
    const currentRequestId = ++requestId.current
    setLoading(true)
    setDashboardData((current) => ({
      products: { ...current.products, loading: true },
      people: { ...current.people, loading: true },
      suppliers: { ...current.suppliers, loading: true },
      warehouses: { ...current.warehouses, loading: true },
      sales: { ...current.sales, loading: true },
      movements: { ...current.movements, loading: true },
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
          [key]: { data, error: null, loading: false },
        }) as DashboardData)
      } catch (error) {
        if (currentRequestId !== requestId.current) return
        console.error(`Error al cargar ${label} para el dashboard:`, error)
        setDashboardData((current) => ({
          ...current,
          [key]: {
            data: null,
            error: getApiErrorMessage(error, fallback),
            loading: false,
          },
        }) as DashboardData)
      }
    }

    const requests = [
      loadResource('products', 'indicadores analíticos de productos', 'No se pudieron cargar los indicadores de productos.', getProductAnalytics),
      loadResource('people', 'indicadores analíticos de personas', 'No se pudieron cargar los indicadores de personas.', getPersonAnalytics),
      loadResource('suppliers', 'indicadores analíticos de proveedores', 'No se pudieron cargar los indicadores de proveedores.', getSupplierAnalytics),
      loadResource('warehouses', 'almacenes', 'No se pudieron cargar los almacenes.', getWarehouses),
      loadResource('sales', 'ventas', 'No se pudieron cargar las ventas.', getSaleOrders),
      loadResource('movements', 'movimientos', 'No se pudieron cargar los movimientos.', getStockMovements),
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
