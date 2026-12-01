import { describe, expect, it } from 'vitest'
import {
  buildProductSalesFilters,
  summarizeProductAnalytics,
} from './productAnalyticsMetrics'

describe('productAnalyticsMetrics', () => {
  it('validates date ranges and builds exclusive UTC end filters', () => {
    expect(buildProductSalesFilters({ date_from: '2026-05-10', date_to: '2026-05-01', status: '' })).toEqual({
      error: 'La fecha inicial debe ser anterior o igual a la fecha final.',
      filters: null,
    })

    expect(buildProductSalesFilters({ date_from: '2026-05-01', date_to: '2026-05-02', status: ' a ' })).toEqual({
      error: '',
      filters: {
        date_from: '2026-05-01T00:00:00',
        date_to: '2026-05-03T00:00:00.000Z',
        status: 'A',
      },
    })
  })

  it('aggregates totals, top sales, and labels from product analytics', () => {
    const summary = summarizeProductAnalytics(
      {
        categories: [],
        suppliers: [],
        priceRanges: [{ price_range: '500 a mas', product_count: 3 }],
        inventory: [{ state: 'A', product_count: 5, total_quantity: 40, average_quantity: 8 }],
        expiration: [
          { status: 'vigente', product_count: 4 },
          { status: 'vencido', product_count: 1 },
        ],
      },
      [
        { product_id: 'p1', order_count: 1, units_sold: 2, sales_total: 30, first_sale_date: null, last_sale_date: null },
        { product_id: 'p2', order_count: 3, units_sold: 4, sales_total: 90, first_sale_date: null, last_sale_date: null },
      ],
    )

    expect(summary.productCount).toBe(5)
    expect(summary.totalQuantity).toBe(40)
    expect(summary.expiredCount).toBe(1)
    expect(summary.expirationTotal).toBe(5)
    expect(summary.priceRangeItems[0].label).toBe('S/ 500 a más')
    expect(summary.topSales.map((item) => item.product_id)).toEqual(['p2', 'p1'])
    expect(summary.totalSales).toBe(120)
  })
})
