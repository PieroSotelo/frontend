import analyticsApi from '../shared/api/analyticsApi'
import {
  parseAnalyticsArray,
  readAnalyticsInteger,
  readAnalyticsNumber,
  readAnalyticsString,
  type JsonRecord,
} from '../shared/api/analyticsParsers'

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

const getAnalyticsSummary = async <T>(
  path: string,
  mapEntry: (record: JsonRecord, endpoint: string, index: number) => T,
  params?: Record<string, number>,
): Promise<T[]> => {
  const response = await analyticsApi.get<unknown>(path, { params })
  return parseAnalyticsArray(response.data, `GET ${path}`, mapEntry)
}

const parseMonthlySalesEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): MonthlySalesSummary => ({
  period: readAnalyticsString(record, 'period', endpoint, index),
  order_count: readAnalyticsInteger(record, 'order_count', endpoint, index),
  sales_total: readAnalyticsNumber(record, 'sales_total', endpoint, index),
})

const parsePaymentMethodEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): PaymentMethodSummary => ({
  payment_method: readAnalyticsString(record, 'payment_method', endpoint, index),
  order_count: readAnalyticsInteger(record, 'order_count', endpoint, index),
  sales_total: readAnalyticsNumber(record, 'sales_total', endpoint, index),
})

const parseStockWarehouseEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): StockWarehouseSummary => ({
  warehouse_id: readAnalyticsString(record, 'warehouse_id', endpoint, index),
  product_count: readAnalyticsInteger(record, 'product_count', endpoint, index),
  total_quantity: readAnalyticsInteger(record, 'total_quantity', endpoint, index),
})

const parseMovementTypeEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): MovementTypeSummary => ({
  movement_type: readAnalyticsString(record, 'movement_type', endpoint, index),
  movement_count: readAnalyticsInteger(record, 'movement_count', endpoint, index),
  total_quantity: readAnalyticsInteger(record, 'total_quantity', endpoint, index),
})

export const getSalesAnalytics = async (): Promise<SalesAnalytics> => {
  const [monthly, paymentMethods] = await Promise.all([
    getAnalyticsSummary('/sales/analytics/monthly-summary', parseMonthlySalesEntry, { months: 12 }),
    getAnalyticsSummary('/sales/analytics/payment-method-summary', parsePaymentMethodEntry, { months: 12 }),
  ])
  return { monthly, paymentMethods }
}

export const getStockAnalytics = (): Promise<StockWarehouseSummary[]> =>
  getAnalyticsSummary('/stocks/analytics/warehouse-summary', parseStockWarehouseEntry)

export const getMovementAnalytics = (): Promise<MovementTypeSummary[]> =>
  getAnalyticsSummary('/stock-movements/analytics/type-summary', parseMovementTypeEntry)
