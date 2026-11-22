import { ACTIVE_STATE, PERSON_ROLE } from '../shared/constants/domain'
import type { DashboardData } from './hooks/useDashboardData'

const sum = (values: Array<number | undefined>): number =>
  values.reduce<number>(
    (total, value) => total + (typeof value === 'number' && Number.isFinite(value) ? value : 0),
    0,
  )

export const summarizeDashboard = (data: DashboardData) => {
  const movementTypes = data.movementAnalytics.data ?? []
  const movementCount = sum(movementTypes.map((movement) => movement.movement_count))
  const movementQuantity = sum(movementTypes.map((movement) => movement.total_quantity))
  const productAnalytics = data.products.data
  const personAnalytics = data.people.data
  const supplierAnalytics = data.suppliers.data
  const productCount = sum((productAnalytics?.categories ?? []).map((category) => category.product_count))
  const activeProductCount = productAnalytics?.inventory
    .filter((item) => item.state === ACTIVE_STATE)
    .reduce((total, item) => total + item.product_count, 0) ?? 0
  const peopleCount = sum((personAnalytics?.roles ?? []).map((role) => role.person_count))
  const adminCount = personAnalytics?.roles.find((role) => role.role === PERSON_ROLE.ADMIN)?.person_count ?? 0
  const supplierCount = sum((supplierAnalytics?.completeness ?? []).map((item) => item.supplier_count))
  const completeSupplierCount = supplierAnalytics?.completeness
    .find((item) => item.profile_status === 'completo')?.supplier_count ?? 0
  const stockUnits = sum((data.stockAnalytics.data ?? []).map((item) => item.total_quantity))
  const inventoryProducts = sum((data.stockAnalytics.data ?? []).map((item) => item.product_count))
  const salesMonths = data.salesAnalytics.data?.monthly ?? []

  return {
    productCount,
    activeProductCount,
    peopleCount,
    adminCount,
    supplierCount,
    completeSupplierCount,
    warehouseCount: data.warehouses.data?.length ?? 0,
    activeWarehouseCount: (data.warehouses.data ?? []).filter((warehouse) => warehouse.state === ACTIVE_STATE).length,
    saleCount: sum(salesMonths.map((month) => month.order_count)),
    salesTotal: sum(salesMonths.map((month) => month.sales_total)),
    inventoryProducts,
    stockUnits,
    movementCount,
    movementQuantity,
  }
}
