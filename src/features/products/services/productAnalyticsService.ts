import analyticsApi from '../../../shared/api/analyticsApi'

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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const parseSummaryList = <T extends object>(
  value: unknown,
  endpoint: string,
  stringFields: Array<keyof T>,
  numericFields: Array<keyof T>,
  arrayFields: Array<keyof T> = [],
): T[] => {
  if (!Array.isArray(value)) {
    throw new Error(`Contrato inválido en ${endpoint}: se esperaba una lista.`)
  }

  return value.map((entry, index) => {
    if (!isRecord(entry)) {
      throw new Error(`Contrato inválido en ${endpoint}[${index}].`)
    }

    const result: Record<string, unknown> = {}
    for (const field of stringFields) {
      const key = String(field)
      if (typeof entry[key] !== 'string') {
        throw new Error(`Contrato inválido en ${endpoint}[${index}].${key}.`)
      }
      result[key] = entry[key]
    }
    for (const field of numericFields) {
      const key = String(field)
      const fieldValue = entry[key]
      if (typeof fieldValue !== 'number' || !Number.isFinite(fieldValue) || fieldValue < 0) {
        throw new Error(`Contrato inválido en ${endpoint}[${index}].${key}.`)
      }
      result[key] = fieldValue
    }
    for (const field of arrayFields) {
      const key = String(field)
      const fieldValue = entry[key]
      if (!Array.isArray(fieldValue) || !fieldValue.every((item) => typeof item === 'string')) {
        throw new Error(`Contrato inválido en ${endpoint}[${index}].${key}.`)
      }
      result[key] = [...fieldValue]
    }
    return result as T
  })
}

const getSummary = async <T extends object>(
  path: string,
  stringFields: Array<keyof T>,
  numericFields: Array<keyof T>,
  arrayFields: Array<keyof T> = [],
): Promise<T[]> => {
  const response = await analyticsApi.get<unknown>(path)
  return parseSummaryList(response.data, `GET ${path}`, stringFields, numericFields, arrayFields)
}

const parseExpiringProducts = (value: unknown): ExpiringProduct[] => {
  if (!Array.isArray(value)) {
    throw new Error('Contrato inválido en GET /products/analytics/expiring-soon.')
  }

  return value.map((entry, index) => {
    if (!isRecord(entry)) {
      throw new Error(`Contrato inválido en expiring-soon[${index}].`)
    }
    const category = isRecord(entry.category) ? entry.category : {}
    const supplier = isRecord(entry.supplier) ? entry.supplier : {}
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
    if (!isRecord(entry)) {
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
    getSummary<ProductCategorySummary>(
      '/products/analytics/category-summary',
      ['category_name'],
      ['product_count', 'average_unit_price'],
    ),
    getSummary<ProductSupplierSummary>(
      '/products/analytics/supplier-summary',
      ['supplier_commercial_name', 'supplier_ruc'],
      ['product_count', 'average_unit_price'],
      ['products'],
    ),
    getSummary<ProductPriceRangeSummary>(
      '/products/analytics/price-range-summary',
      ['price_range'],
      ['product_count'],
    ),
    getSummary<ProductInventorySummary>(
      '/products/analytics/inventory-summary',
      ['state'],
      ['product_count', 'total_quantity', 'average_quantity'],
    ),
    getSummary<ProductExpirationSummary>(
      '/products/analytics/expiration-summary',
      ['status'],
      ['product_count'],
    ),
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
