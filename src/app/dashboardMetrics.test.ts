import { describe, expect, it } from 'vitest'
import { summarizeDashboard } from './dashboardMetrics'
import type { DashboardData } from './hooks/useDashboardData'

const createDashboardData = (): DashboardData => ({
  products: {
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
    error: null,
    loading: false,
  },
  people: {
    data: {
      roles: [{ role: 'ADM', person_count: 2 }, { role: 'CLI', person_count: 2 }],
      locations: [],
      rolesByLocation: [],
      contacts: [],
      documents: [],
    },
    error: null,
    loading: false,
  },
  suppliers: {
    data: {
      regions: [],
      provinces: [],
      contacts: [],
      contactCoverage: [],
      completeness: [{ profile_status: 'completo', supplier_count: 1 }],
    },
    error: null,
    loading: false,
  },
  warehouses: {
    data: [{ state: 'I' }],
    error: null,
    loading: false,
  },
  sales: {
    data: [{ total: 25.5 }, { total: 10 }],
    error: null,
    loading: false,
  },
  movements: {
    data: [{ movementType: 'E' }, { movementType: 'OUT' }, { movementType: 'unknown' }],
    error: null,
    loading: false,
  },
})

describe('summarizeDashboard', () => {
  it('aggregates operational metrics across modules', () => {
    expect(summarizeDashboard(createDashboardData())).toEqual({
      productCount: 2,
      activeProductCount: 1,
      peopleCount: 4,
      adminCount: 2,
      supplierCount: 1,
      completeSupplierCount: 1,
      warehouseCount: 1,
      activeWarehouseCount: 0,
      saleCount: 2,
      salesTotal: 35.5,
      stockUnits: 25,
      inventoryProducts: 2,
      entryCount: 1,
      exitCount: 1,
      movementCount: 3,
    })
  })

  it('does not count missing or non-finite quantities in analytics summaries', () => {
    const data = createDashboardData()
    data.products.data!.inventory = [
      { state: 'A', product_count: 2, total_quantity: Number.NaN, average_quantity: 0 },
      { state: 'I', product_count: 3, total_quantity: 20, average_quantity: 0 },
    ]

    expect(summarizeDashboard(data).stockUnits).toBe(20)
    expect(summarizeDashboard(data).inventoryProducts).toBe(5)
  })
})
