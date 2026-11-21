import { getPersonAnalytics, type PersonAnalytics } from '../../features/customers/services/personAnalyticsService'
import { getProductAnalytics, type ProductAnalytics } from '../../features/products/services/productAnalyticsService'
import { getSupplierAnalytics, type SupplierAnalytics } from '../../features/suppliers/services/supplierAnalyticsService'
import { getSaleOrders, getWarehouses } from '../../shared/api/clientApi'
import type { SaleOrder, Warehouse } from '../../shared/types/api'
import {
  getMovementAnalytics,
  getSalesAnalytics,
  getStockAnalytics,
  type MovementTypeSummary,
  type SalesAnalytics,
  type StockWarehouseSummary,
} from '../dashboardAnalyticsService'

export const loadDashboardProducts = (): Promise<ProductAnalytics> => getProductAnalytics()
export const loadDashboardPeople = (): Promise<PersonAnalytics> => getPersonAnalytics()
export const loadDashboardSuppliers = (): Promise<SupplierAnalytics> => getSupplierAnalytics()
export const loadDashboardWarehouses = (): Promise<Warehouse[]> => getWarehouses()
export const loadDashboardSales = (): Promise<SaleOrder[]> => getSaleOrders()
export const loadDashboardSalesAnalytics = (): Promise<SalesAnalytics> => getSalesAnalytics()
export const loadDashboardStockAnalytics = (): Promise<StockWarehouseSummary[]> => getStockAnalytics()
export const loadDashboardMovementAnalytics = (): Promise<MovementTypeSummary[]> => getMovementAnalytics()
