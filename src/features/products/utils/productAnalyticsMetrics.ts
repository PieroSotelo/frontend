import type { Product } from '../../../shared/types/api'
import type {
  ProductAnalytics,
  ProductExpirationSummary,
  ProductInventorySummary,
  ProductPriceRangeSummary,
  ProductSalesFilters,
  ProductSalesSummary,
} from '../services/productAnalyticsService'

export interface SalesFilterState {
  date_from: string
  date_to: string
  status: string
}

export interface ProductInventoryChartItem extends ProductInventorySummary {
  label: string
}

export interface ProductPriceRangeChartItem extends ProductPriceRangeSummary {
  label: string
}

export interface ProductDonutSegment extends ProductExpirationSummary {
  start: number
  end: number
  color: string
}

export const ANALYTICS_CHART_COLORS = [
  '#245b31',
  '#4d8c46',
  '#82b977',
  '#b6d77c',
  '#668d32',
  '#9cbd56',
  '#a8a29e',
] as const

export const EXPIRATION_LABEL_MAP: Record<string, string> = {
  vigente: 'Vigentes',
  vencido: 'Vencidos',
  sin_fecha: 'Sin fecha',
}

const stateLabelMap: Record<string, string> = {
  A: 'Activos',
  I: 'Inactivos',
}

export const getProductId = (product: Product): string => String(product?.id ?? product?._id ?? '')

export const buildProductNameResolver = (products: readonly Product[]): ((id: string) => string) => {
  const productById = new Map(products.map((product) => [getProductId(product), product]))
  return (id: string) => productById.get(id)?.name || `Producto ${id.slice(0, 8)}`
}

export const buildProductSalesFilters = (
  salesFilters: SalesFilterState,
): { error: string; filters: ProductSalesFilters | null } => {
  if (salesFilters.date_from && salesFilters.date_to && salesFilters.date_from > salesFilters.date_to) {
    return {
      error: 'La fecha inicial debe ser anterior o igual a la fecha final.',
      filters: null,
    }
  }

  const filters: ProductSalesFilters = {}
  if (salesFilters.date_from) filters.date_from = `${salesFilters.date_from}T00:00:00`
  if (salesFilters.date_to) {
    const exclusiveDate = new Date(`${salesFilters.date_to}T00:00:00Z`)
    exclusiveDate.setUTCDate(exclusiveDate.getUTCDate() + 1)
    filters.date_to = exclusiveDate.toISOString()
  }
  if (salesFilters.status.trim()) filters.status = salesFilters.status.trim().toUpperCase()

  return { error: '', filters }
}

export const buildExpirationDonutSegments = (
  items: readonly ProductExpirationSummary[],
  total: number,
): ProductDonutSegment[] =>
  items.reduce<{ accumulated: number; segments: ProductDonutSegment[] }>(
    (result, item, index) => {
      const start = result.accumulated
      const end = start + (total ? (item.product_count / total) * 100 : 0)
      return {
        accumulated: end,
        segments: [
          ...result.segments,
          {
            ...item,
            start,
            end,
            color: ANALYTICS_CHART_COLORS[index % ANALYTICS_CHART_COLORS.length],
          },
        ],
      }
    },
    { accumulated: 0, segments: [] },
  ).segments

export const summarizeProductAnalytics = (
  analytics: ProductAnalytics | null,
  sales: readonly ProductSalesSummary[],
) => {
  const inventory = analytics?.inventory || []
  const expiration = analytics?.expiration || []
  const priceRanges = analytics?.priceRanges || []

  const productCount = inventory.reduce((total, item) => total + item.product_count, 0)
  const totalQuantity = inventory.reduce((total, item) => total + item.total_quantity, 0)
  const expiredCount = expiration.find((item) => item.status === 'vencido')?.product_count || 0
  const expirationTotal = expiration.reduce((total, item) => total + item.product_count, 0)

  const inventoryItems: ProductInventoryChartItem[] = inventory.map((item) => ({
    ...item,
    label: stateLabelMap[item.state] || `Estado ${item.state}`,
  }))
  const priceRangeItems: ProductPriceRangeChartItem[] = priceRanges.map((item) => ({
    ...item,
    label: item.price_range === '500 a mas' ? 'S/ 500 a más' : `S/ ${item.price_range}`,
  }))

  const topSales = [...sales].sort((a, b) => b.sales_total - a.sales_total).slice(0, 8)
  const totalSales = sales.reduce((total, item) => total + item.sales_total, 0)
  const totalUnitsSold = sales.reduce((total, item) => total + item.units_sold, 0)
  const totalOrderCount = sales.reduce((total, item) => total + item.order_count, 0)

  return {
    productCount,
    totalQuantity,
    expiredCount,
    expirationTotal,
    inventoryItems,
    priceRangeItems,
    maxInventory: Math.max(1, ...inventoryItems.map((item) => item.total_quantity)),
    topSales,
    maxSales: Math.max(1, ...topSales.map((item) => item.sales_total)),
    totalSales,
    totalUnitsSold,
    totalOrderCount,
  }
}
