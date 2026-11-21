import analyticsApi from '../shared/api/analyticsApi'

export interface MonthlySalesSummary {
  period: string
  order_count: number
  sales_total: number
}

export interface PaymentMethodSummary {
  payment_method: string
  order_count: number
  sales_total: number
}

export interface StockWarehouseSummary {
  warehouse_id: string
  product_count: number
  total_quantity: number
}

export interface MovementTypeSummary {
  movement_type: string
  movement_count: number
  total_quantity: number
}

export interface SalesAnalytics {
  monthly: MonthlySalesSummary[]
  paymentMethods: PaymentMethodSummary[]
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const parseSummaryList = <T>(
  value: unknown,
  endpoint: string,
  stringFields: Array<keyof T>,
  numberFields: Array<keyof T>,
  integerFields: Array<keyof T> = [],
): T[] => {
  if (!Array.isArray(value)) {
    throw new Error(`Contrato inválido en ${endpoint}: se esperaba una lista.`)
  }

  return value.map((entry, index) => {
    if (!isRecord(entry)) {
      throw new Error(`Contrato inválido en ${endpoint}[${index}].`)
    }

    for (const field of stringFields) {
      if (typeof entry[String(field)] !== 'string') {
        throw new Error(`Contrato inválido en ${endpoint}[${index}].${String(field)}.`)
      }
    }
    for (const field of numberFields) {
      const fieldValue = entry[String(field)]
      if (typeof fieldValue !== 'number' || !Number.isFinite(fieldValue) || fieldValue < 0) {
        throw new Error(`Contrato inválido en ${endpoint}[${index}].${String(field)}.`)
      }
      if (integerFields.includes(field) && !Number.isInteger(fieldValue)) {
        throw new Error(`Contrato inválido en ${endpoint}[${index}].${String(field)}.`)
      }
    }
    return entry as T
  })
}

const getSummary = async <T>(
  path: string,
  stringFields: Array<keyof T>,
  numberFields: Array<keyof T>,
  integerFields: Array<keyof T> = [],
  params?: Record<string, number>,
): Promise<T[]> => {
  const response = await analyticsApi.get<unknown>(path, { params })
  return parseSummaryList(response.data, `GET ${path}`, stringFields, numberFields, integerFields)
}

export const getSalesAnalytics = async (): Promise<SalesAnalytics> => {
  const [monthly, paymentMethods] = await Promise.all([
    getSummary<MonthlySalesSummary>(
      '/sales/analytics/monthly-summary',
      ['period'],
      ['order_count', 'sales_total'],
      ['order_count'],
      { months: 12 },
    ),
    getSummary<PaymentMethodSummary>(
      '/sales/analytics/payment-method-summary',
      ['payment_method'],
      ['order_count', 'sales_total'],
      ['order_count'],
      { months: 12 },
    ),
  ])
  return { monthly, paymentMethods }
}

export const getStockAnalytics = (): Promise<StockWarehouseSummary[]> =>
  getSummary<StockWarehouseSummary>(
    '/stocks/analytics/warehouse-summary',
    ['warehouse_id'],
    ['product_count', 'total_quantity'],
    ['product_count', 'total_quantity'],
  )

export const getMovementAnalytics = (): Promise<MovementTypeSummary[]> =>
  getSummary<MovementTypeSummary>(
    '/stock-movements/analytics/type-summary',
    ['movement_type'],
    ['movement_count', 'total_quantity'],
    ['movement_count', 'total_quantity'],
  )
