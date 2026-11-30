import { describe, expect, it } from 'vitest'
import { summarizeDashboard } from './dashboardMetrics'
import type { DashboardData } from './hooks/useDashboardData'

const createDashboardData = (): DashboardData => ({
  products: {
    status: 'success',
    data: {
      categories: [{ category_name: 'Fertilizantes', product_count: 2, average_unit_price: 10 }],
      suppliers: [],
      priceRanges: [],
      inventory: [
        { state: 'A', product_count: 1, total_quantity: 5, average_quantity: 5 },
        { state: 'I', product_count: 1, total_quantity: 20, average_quantity: 20 },
      ],
      expiration: [],
    },
  },
  productCatalog: {
    status: 'success',
    data: [],
  },
  productSales: {
    status: 'success',
    data: [],
  },
  people: {
    status: 'success',
    data: {
      roles: [{ role: 'ADM', person_count: 2 }, { role: 'CLI', person_count: 2 }],
      locations: [],
      rolesByLocation: [],
      contacts: [],
      documents: [],
    },
  },
  suppliers: {
    status: 'success',
    data: {
      regions: [],
      provinces: [],
      contacts: [],
      contactCoverage: [],
      completeness: [{ profile_status: 'completo', supplier_count: 1 }],
    },
  },
  warehouses: {
    status: 'success',
    data: [{ state: 'I' }],
  },
  sales: {
    status: 'success',
    data: [{ total: 25.5 }, { total: 10 }],
  },
  salesAnalytics: {
    status: 'success',
    data: {
      monthly: [
        { period: '2026-01', order_count: 2, sales_total: 25.5 },
        { period: '2026-02', order_count: 1, sales_total: 10 },
      ],
      paymentMethods: [],
    },
  },
  stockAnalytics: {
    status: 'success',
    data: [{ warehouse_id: 'one', product_count: 4, total_quantity: 25 }],
  },
  movementAnalytics: {
    status: 'success',
    data: [
      { movement_type: 'E', movement_count: 1, total_quantity: 4 },
      { movement_type: 'OUT', movement_count: 1, total_quantity: 3 },
      { movement_type: 'unknown', movement_count: 1, total_quantity: 1 },
    ],
  },
})

describe('summarizeDashboard', () => {
  it('aggregates indicators across modules', () => {
    expect(summarizeDashboard(createDashboardData())).toEqual({
      productCount: 2,
      activeProductCount: 1,
      peopleCount: 4,
      adminCount: 2,
      supplierCount: 1,
      completeSupplierCount: 1,
      warehouseCount: 1,
      activeWarehouseCount: 0,
      saleCount: 3,
      salesTotal: 35.5,
      stockUnits: 25,
      inventoryProducts: 4,
      movementCount: 3,
      movementQuantity: 8,
    })
  })

  it('does not count missing or non-finite quantities in analytics summaries', () => {
    const data = createDashboardData()
    data.stockAnalytics = {
      status: 'success',
      data: [
        { warehouse_id: 'one', product_count: 2, total_quantity: Number.NaN },
        { warehouse_id: 'two', product_count: 3, total_quantity: 20 },
      ],
    }

    expect(summarizeDashboard(data).stockUnits).toBe(20)
    expect(summarizeDashboard(data).inventoryProducts).toBe(5)
  })
})
