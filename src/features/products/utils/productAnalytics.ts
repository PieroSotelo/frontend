import type { ProductAnalytics } from '../services/productAnalyticsService'

export interface SalesFilterValues {
  date_from: string
  date_to: string
  status: string
}

export interface NormalizedSalesFilters {
  date_from?: string
  date_to?: string
  status?: string
}

export const buildSalesRequestFilters = (
  salesFilters: SalesFilterValues,
): { error: string; filters: NormalizedSalesFilters | null } => {
  if (salesFilters.date_from && salesFilters.date_to && salesFilters.date_from > salesFilters.date_to) {
    return {
      error: 'La fecha inicial debe ser anterior o igual a la fecha final.',
      filters: null,
    }
  }

  const filters: NormalizedSalesFilters = {}
  if (salesFilters.date_from) {
    filters.date_from = `${salesFilters.date_from}T00:00:00`
  }
  if (salesFilters.date_to) {
    const exclusiveDate = new Date(`${salesFilters.date_to}T00:00:00Z`)
    exclusiveDate.setUTCDate(exclusiveDate.getUTCDate() + 1)
    filters.date_to = exclusiveDate.toISOString()
  }
  if (salesFilters.status.trim()) {
    filters.status = salesFilters.status.trim().toUpperCase()
  }

  return { error: '', filters }
}

export const mapInventoryChartItems = (
  inventory: ProductAnalytics['inventory'] | undefined,
  stateLabelMap: Record<string, string>,
) =>
  (inventory || []).map((item) => ({
    ...item,
    label: stateLabelMap[item.state] || `Estado ${item.state}`,
  }))

export const mapPriceRangeChartItems = (
  priceRanges: ProductAnalytics['priceRanges'] | undefined,
) =>
  (priceRanges || []).map((item) => ({
    ...item,
    label: item.price_range === '500 a mas' ? 'S/ 500 a más' : `S/ ${item.price_range}`,
  }))
