import analyticsApi from '../../../shared/api/analyticsApi'
import {
  isAnalyticsRecord,
  parseAnalyticsArray,
  readAnalyticsNumber,
  readAnalyticsString,
  readAnalyticsStringList,
  type JsonRecord,
} from '../../../shared/api/analyticsParsers'

export interface ProductCategorySummary {
  category_name: string
  product_count: number
  average_unit_price: number
}

export interface ProductSupplierSummary {
  supplier_commercial_name: string
  supplier_ruc: string
  product_count: number
  average_unit_price: number
  products: string[]
}

export interface ProductPriceRangeSummary {
  price_range: string
  product_count: number
}

export interface ProductInventorySummary {
  state: string
  product_count: number
  total_quantity: number
  average_quantity: number
}

export interface ProductExpirationSummary {
  status: string
  product_count: number
}

export interface ExpiringProduct {
  id: string
  name: string
  unit_price: number
  quantity: number
  expiration_date: string
  state: string
  category_name: string
  supplier_name: string
}

export interface ProductSalesSummary {
  product_id: string
  order_count: number
  units_sold: number
  sales_total: number
  first_sale_date: string | null
  last_sale_date: string | null
}

export interface ProductAnalytics {
  categories: ProductCategorySummary[]
  suppliers: ProductSupplierSummary[]
  priceRanges: ProductPriceRangeSummary[]
  inventory: ProductInventorySummary[]
  expiration: ProductExpirationSummary[]
}

export interface ProductSalesFilters {
  status?: string
  date_from?: string
  date_to?: string
}

const getSummary = async <T>(
  path: string,
  mapEntry: (record: JsonRecord, endpoint: string, index: number) => T,
): Promise<T[]> => {
  const response = await analyticsApi.get<unknown>(path)
  return parseAnalyticsArray(response.data, `GET ${path}`, mapEntry)
}

const parseCategorySummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): ProductCategorySummary => ({
  category_name: readAnalyticsString(record, 'category_name', endpoint, index),
  product_count: readAnalyticsNumber(record, 'product_count', endpoint, index),
  average_unit_price: readAnalyticsNumber(record, 'average_unit_price', endpoint, index),
})

const parseSupplierSummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): ProductSupplierSummary => ({
  supplier_commercial_name: readAnalyticsString(record, 'supplier_commercial_name', endpoint, index),
  supplier_ruc: readAnalyticsString(record, 'supplier_ruc', endpoint, index),
  product_count: readAnalyticsNumber(record, 'product_count', endpoint, index),
  average_unit_price: readAnalyticsNumber(record, 'average_unit_price', endpoint, index),
  products: readAnalyticsStringList(record, 'products', endpoint, index),
})

const parsePriceRangeSummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): ProductPriceRangeSummary => ({
  price_range: readAnalyticsString(record, 'price_range', endpoint, index),
  product_count: readAnalyticsNumber(record, 'product_count', endpoint, index),
})

const parseInventorySummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): ProductInventorySummary => ({
  state: readAnalyticsString(record, 'state', endpoint, index),
  product_count: readAnalyticsNumber(record, 'product_count', endpoint, index),
  total_quantity: readAnalyticsNumber(record, 'total_quantity', endpoint, index),
  average_quantity: readAnalyticsNumber(record, 'average_quantity', endpoint, index),
})

const parseExpirationSummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): ProductExpirationSummary => ({
  status: readAnalyticsString(record, 'status', endpoint, index),
  product_count: readAnalyticsNumber(record, 'product_count', endpoint, index),
})

const parseExpiringProducts = (value: unknown): ExpiringProduct[] => {
  if (!Array.isArray(value)) {
    throw new Error('Contrato inválido en GET /products/analytics/expiring-soon.')
  }

  return value.map((entry, index) => {
    if (!isAnalyticsRecord(entry)) {
      throw new Error(`Contrato inválido en expiring-soon[${index}].`)
    }
    const category = isAnalyticsRecord(entry.category) ? entry.category : {}
    const supplier = isAnalyticsRecord(entry.supplier) ? entry.supplier : {}
    const id = entry.id ?? entry._id
    if (
      typeof id !== 'string' ||
      typeof entry.name !== 'string' ||
      typeof entry.unit_price !== 'number' ||
      typeof entry.quantity !== 'number' ||
      typeof entry.expiration_date !== 'string' ||
      typeof entry.state !== 'string'
    ) {
      throw new Error(`Contrato inválido en expiring-soon[${index}].`)
    }

    return {
      id,
      name: entry.name,
      unit_price: entry.unit_price,
      quantity: entry.quantity,
      expiration_date: entry.expiration_date,
      state: entry.state,
      category_name: typeof category.name === 'string' ? category.name : 'Sin categoría',
      supplier_name: typeof supplier.commercial_name === 'string'
        ? supplier.commercial_name
        : 'Sin proveedor',
    }
  })
}

const parseSalesSummary = (value: unknown): ProductSalesSummary[] => {
  if (!Array.isArray(value)) {
    throw new Error('Contrato inválido en GET /products/analytics/sales-summary.')
  }
  return value.map((entry, index) => {
    if (!isAnalyticsRecord(entry)) {
      throw new Error(`Contrato inválido en sales-summary[${index}].`)
    }
    const { product_id: productId, order_count: orderCount, units_sold: unitsSold, sales_total: salesTotal } = entry
    if (
      typeof productId !== 'string' ||
      typeof orderCount !== 'number' ||
      typeof unitsSold !== 'number' ||
      typeof salesTotal !== 'number' ||
      ![orderCount, unitsSold, salesTotal].every((number) => Number.isFinite(number) && number >= 0)
    ) {
      throw new Error(`Contrato inválido en sales-summary[${index}].`)
    }
    const firstSaleDate = entry.first_sale_date
    const lastSaleDate = entry.last_sale_date
    if (
      (firstSaleDate !== null && typeof firstSaleDate !== 'string') ||
      (lastSaleDate !== null && typeof lastSaleDate !== 'string')
    ) {
      throw new Error(`Contrato inválido en sales-summary[${index}]: fechas de venta inválidas.`)
    }
    return {
      product_id: productId,
      order_count: orderCount,
      units_sold: unitsSold,
      sales_total: salesTotal,
      first_sale_date: typeof firstSaleDate === 'string' ? firstSaleDate : null,
      last_sale_date: typeof lastSaleDate === 'string' ? lastSaleDate : null,
    }
  })
}

export const getProductAnalytics = async (): Promise<ProductAnalytics> => {
  const [categories, suppliers, priceRanges, inventory, expiration] = await Promise.all([
    getSummary('/products/analytics/category-summary', parseCategorySummaryEntry),
    getSummary('/products/analytics/supplier-summary', parseSupplierSummaryEntry),
    getSummary('/products/analytics/price-range-summary', parsePriceRangeSummaryEntry),
    getSummary('/products/analytics/inventory-summary', parseInventorySummaryEntry),
    getSummary('/products/analytics/expiration-summary', parseExpirationSummaryEntry),
  ])
  return { categories, suppliers, priceRanges, inventory, expiration }
}

export const getExpiringProducts = async (daysAhead = 30): Promise<ExpiringProduct[]> => {
  if (!Number.isInteger(daysAhead) || daysAhead < 1 || daysAhead > 3650) {
    throw new RangeError('El rango de días debe estar entre 1 y 3650.')
  }
  const response = await analyticsApi.get<unknown>('/products/analytics/expiring-soon', {
    params: { days_ahead: daysAhead },
  })
  return parseExpiringProducts(response.data)
}

export const getProductSalesSummary = async (
  filters: ProductSalesFilters = {},
): Promise<ProductSalesSummary[]> => {
  const response = await analyticsApi.get<unknown>('/products/analytics/sales-summary', {
    params: filters,
  })
  return parseSalesSummary(response.data)
}
