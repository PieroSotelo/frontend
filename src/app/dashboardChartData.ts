import {
  ACTIVE_STATE,
  INACTIVE_STATE,
  isStockMovementEntry,
  isStockMovementExit,
  PERSON_ROLE,
} from '../shared/constants/domain'
import type { DashboardData } from './hooks/useDashboardData'

export interface DashboardChartPoint {
  label: string
  value: number
}

const roleLabels: Record<string, string> = {
  [PERSON_ROLE.ADMIN]: 'Administradores',
  [PERSON_ROLE.CLIENT]: 'Clientes',
  [PERSON_ROLE.SELLER]: 'Vendedores',
  [PERSON_ROLE.WAREHOUSE]: 'Almaceneros',
}

const paymentMethodLabels: Record<string, string> = {
  EF: 'Efectivo',
  YA: 'Yape',
  PL: 'Plin',
  TR: 'Tarjeta',
  TC: 'Tarjeta',
  TD: 'Tarjeta de débito',
  NA: 'Sin especificar',
}

const monthLabels = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

const formatMonthLabel = (period: string) => {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(period)
  if (!match) return period
  return `${monthLabels[Number(match[2]) - 1]} ${match[1].slice(-2)}`
}

const periodToMonthIndex = (period: string) => {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(period)
  return match ? Number(match[1]) * 12 + Number(match[2]) - 1 : null
}

export const getDashboardChartData = (data: DashboardData) => {
  const productCategories = (data.products.data?.categories ?? [])
    .map((category) => ({
      label: category.category_name || 'Sin categoría',
      value: category.product_count,
    }))
    .sort((left, right) => right.value - left.value || left.label.localeCompare(right.label))

  const inventoryStates = new Map<string, number>()
  for (const item of data.products.data?.inventory ?? []) {
    const label = item.state === ACTIVE_STATE
      ? 'Activos'
      : item.state === INACTIVE_STATE
        ? 'Inactivos'
        : item.state || 'Sin estado'
    inventoryStates.set(label, (inventoryStates.get(label) ?? 0) + item.product_count)
  }
  const inventoryStatus = [...inventoryStates].map(([label, value]) => ({ label, value }))

  const peopleByRole = (data.people.data?.roles ?? [])
    .map(({ role, person_count: value }) => ({
      label: roleLabels[role] ?? role,
      value,
    }))
    .sort((left, right) => right.value - left.value)

  const suppliersByRegion = (data.suppliers.data?.regions ?? [])
    .map(({ region, supplier_count: value }) => ({ label: region, value }))
    .sort((left, right) => right.value - left.value || left.label.localeCompare(right.label))
    .slice(0, 8)

  const warehouses = data.warehouses.data ?? []
  const warehouseStatusCounts = new Map<string, number>([
    ['Activos', 0],
    ['Inactivos', 0],
  ])
  for (const warehouse of warehouses) {
    const label = warehouse.state === ACTIVE_STATE
      ? 'Activos'
      : warehouse.state === INACTIVE_STATE
        ? 'Inactivos'
        : 'Otros estados'
    warehouseStatusCounts.set(label, (warehouseStatusCounts.get(label) ?? 0) + 1)
  }
  const warehouseStatus = [...warehouseStatusCounts]
    .filter(([label, value]) => value > 0 || label !== 'Otros estados')
    .map(([label, value]) => ({ label, value }))

  const monthlyData = data.salesAnalytics.data?.monthly ?? []
  const monthlySalesByPeriod = new Map(
    monthlyData.map(({ period, sales_total }) => [period, sales_total]),
  )
  const latestMonth = monthlyData.reduce<number | null>((latest, item) => {
    const index = periodToMonthIndex(item.period)
    return index === null ? latest : Math.max(latest ?? index, index)
  }, null)
  const monthlySales = latestMonth === null
    ? [...monthlyData]
      .sort((left, right) => left.period.localeCompare(right.period))
      .map(({ period, sales_total: value }) => ({ label: formatMonthLabel(period), value }))
    : Array.from({ length: 12 }, (_, index) => {
      const monthIndex = latestMonth - 11 + index
      const year = Math.floor(monthIndex / 12)
      const month = monthIndex % 12 + 1
      const period = `${year}-${String(month).padStart(2, '0')}`
      return {
        label: formatMonthLabel(period),
        value: monthlySalesByPeriod.get(period) ?? 0,
      }
    })

  const paymentMethods = (data.salesAnalytics.data?.paymentMethods ?? [])
    .map(({ payment_method: method, order_count: value }) => ({
      label: paymentMethodLabels[method] ?? `Otro (${method})`,
      value,
    }))
    .sort((left, right) => right.value - left.value)

  const warehousesById = new Map(
    warehouses.map((warehouse) => [
      String(warehouse.id ?? warehouse._id ?? ''),
      warehouse.name || `Almacén ${warehouse.id ?? warehouse._id ?? ''}`,
    ]),
  )
  const stockByWarehouse = (data.stockAnalytics.data ?? [])
    .map(({ warehouse_id: id, total_quantity: value }) => ({
      label: warehousesById.get(id) ?? `Almacén ${id}`,
      value,
    }))
    .sort((left, right) => right.value - left.value || left.label.localeCompare(right.label))
    .slice(0, 8)

  const productNames = new Map(
    (data.productCatalog.data ?? []).map((product) => [
      String(product.id ?? product._id ?? ''),
      product.name || `Producto ${String(product.id ?? product._id ?? '').slice(0, 8)}`,
    ]),
  )
  const productSalesByProduct = [...(data.productSales.data ?? [])]
    .sort((left, right) => right.sales_total - left.sales_total)
    .slice(0, 6)
    .map((item) => ({
      label: productNames.get(item.product_id) ?? `Producto ${item.product_id.slice(0, 8)}`,
      value: item.sales_total,
    }))

  const movementsByType = (data.movementAnalytics.data ?? [])
    .map(({ movement_type: type, total_quantity: value }) => ({
      label: isStockMovementEntry(type)
        ? 'Entradas'
        : isStockMovementExit(type)
          ? 'Salidas'
          : `Otro (${type})`,
      value,
    }))
    .sort((left, right) => right.value - left.value)

  return {
    productCategories,
    inventoryStatus,
    peopleByRole,
    suppliersByRegion,
    warehouseStatus,
    monthlySales,
    paymentMethods,
    stockByWarehouse,
    productSalesByProduct,
    movementsByType,
  }
}
