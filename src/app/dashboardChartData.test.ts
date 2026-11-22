import { describe, expect, it } from 'vitest'
import { getDashboardChartData } from './dashboardChartData'
import type { DashboardData } from './hooks/useDashboardData'

const createDashboardData = (): DashboardData => ({
  products: {
    data: {
      categories: [
        { category_name: 'Fungicidas', product_count: 3, average_unit_price: 10 },
        { category_name: 'Fertilizantes', product_count: 5, average_unit_price: 20 },
      ],
      suppliers: [],
      priceRanges: [],
      inventory: [
        { state: 'A', product_count: 4, total_quantity: 10, average_quantity: 2.5 },
        { state: 'I', product_count: 2, total_quantity: 4, average_quantity: 2 },
      ],
      expiration: [],
    },
    error: null,
    loading: false,
  },
  productCatalog: {
    data: [{ id: 'p-1', name: 'Fertilizante premium' }],
    error: null,
    loading: false,
  },
  productSales: {
    data: [{
      product_id: 'p-1',
      order_count: 2,
      units_sold: 5,
      sales_total: 75,
      first_sale_date: null,
      last_sale_date: null,
    }],
    error: null,
    loading: false,
  },
  people: {
    data: {
      roles: [{ role: 'CLI', person_count: 7 }, { role: 'ADM', person_count: 1 }],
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
      regions: [{ region: 'Lima', supplier_count: 4 }, { region: 'Ica', supplier_count: 2 }],
      provinces: [],
      contacts: [],
      contactCoverage: [],
      completeness: [],
    },
    error: null,
    loading: false,
  },
  warehouses: {
    data: [
      { id: 1, name: 'Almacén Central', state: 'A' },
      { id: 2, name: 'Almacén Norte', state: 'I' },
    ],
    error: null,
    loading: false,
  },
  sales: {
    data: [],
    error: null,
    loading: false,
  },
  salesAnalytics: {
    data: {
      monthly: [
        { period: '2026-02', order_count: 2, sales_total: 60 },
        { period: '2026-01', order_count: 3, sales_total: 40 },
      ],
      paymentMethods: [
        { payment_method: 'EF', order_count: 2, sales_total: 50 },
        { payment_method: 'YA', order_count: 3, sales_total: 50 },
      ],
    },
    error: null,
    loading: false,
  },
  stockAnalytics: {
    data: [
      { warehouse_id: '1', product_count: 3, total_quantity: 20 },
      { warehouse_id: '2', product_count: 2, total_quantity: 8 },
    ],
    error: null,
    loading: false,
  },
  movementAnalytics: {
    data: [
      { movement_type: 'E', movement_count: 2, total_quantity: 10 },
      { movement_type: 'S', movement_count: 1, total_quantity: 4 },
    ],
    error: null,
    loading: false,
  },
})

describe('getDashboardChartData', () => {
  it('prepares indicators from every dashboard module', () => {
    expect(getDashboardChartData(createDashboardData())).toEqual({
      productCategories: [
        { label: 'Fertilizantes', value: 5 },
        { label: 'Fungicidas', value: 3 },
      ],
      inventoryStatus: [
        { label: 'Activos', value: 4 },
        { label: 'Inactivos', value: 2 },
      ],
      peopleByRole: [
        { label: 'Clientes', value: 7 },
        { label: 'Administradores', value: 1 },
      ],
      suppliersByRegion: [
        { label: 'Lima', value: 4 },
        { label: 'Ica', value: 2 },
      ],
      warehouseStatus: [
        { label: 'Activos', value: 1 },
        { label: 'Inactivos', value: 1 },
      ],
      monthlySales: [
        { label: 'mar 25', value: 0 },
        { label: 'abr 25', value: 0 },
        { label: 'may 25', value: 0 },
        { label: 'jun 25', value: 0 },
        { label: 'jul 25', value: 0 },
        { label: 'ago 25', value: 0 },
        { label: 'sep 25', value: 0 },
        { label: 'oct 25', value: 0 },
        { label: 'nov 25', value: 0 },
        { label: 'dic 25', value: 0 },
        { label: 'ene 26', value: 40 },
        { label: 'feb 26', value: 60 },
      ],
      paymentMethods: [
        { label: 'Yape', value: 3 },
        { label: 'Efectivo', value: 2 },
      ],
      stockByWarehouse: [
        { label: 'Almacén Central', value: 20 },
        { label: 'Almacén Norte', value: 8 },
      ],
      productSalesByProduct: [{ label: 'Fertilizante premium', value: 75 }],
      movementsByType: [
        { label: 'Entradas', value: 10 },
        { label: 'Salidas', value: 4 },
      ],
    })
  })

  it('keeps empty warehouse states visible and ignores unknown payment methods safely', () => {
    const data = createDashboardData()
    data.warehouses.data = []
    data.salesAnalytics.data!.paymentMethods = [{ payment_method: 'XX', order_count: 1, sales_total: 10 }]

    const charts = getDashboardChartData(data)
    expect(charts.warehouseStatus).toEqual([
      { label: 'Activos', value: 0 },
      { label: 'Inactivos', value: 0 },
    ])
    expect(charts.stockByWarehouse).toEqual([
      { label: 'Almacén 1', value: 20 },
      { label: 'Almacén 2', value: 8 },
    ])
    expect(charts.paymentMethods).toEqual([{ label: 'Otro (XX)', value: 1 }])
  })
})
