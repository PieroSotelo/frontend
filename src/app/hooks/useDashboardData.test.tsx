// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getProducts, getSaleOrders, getWarehouses } from '../../shared/api/clientApi'
import { getPersonAnalytics } from '../../features/customers'
import {
  getProductAnalytics,
  getProductSalesSummary,
} from '../../features/products'
import { getSupplierAnalytics } from '../../features/suppliers'
import {
  getDashboardResourceError,
  isDashboardResourceLoading,
  useDashboardData,
} from './useDashboardData'
import {
  getMovementAnalytics,
  getSalesAnalytics,
  getStockAnalytics,
} from '../dashboardAnalyticsService'

vi.mock('../../shared/api/clientApi', () => ({
  getProducts: vi.fn(),
  getSaleOrders: vi.fn(),
  getWarehouses: vi.fn(),
}))
vi.mock('../dashboardAnalyticsService', () => ({
  getMovementAnalytics: vi.fn(),
  getSalesAnalytics: vi.fn(),
  getStockAnalytics: vi.fn(),
}))
vi.mock('../../features/customers', () => ({
  getPersonAnalytics: vi.fn(),
}))
vi.mock('../../features/products', () => ({
  getProductAnalytics: vi.fn(),
  getProductSalesSummary: vi.fn(),
}))
vi.mock('../../features/suppliers', () => ({
  getSupplierAnalytics: vi.fn(),
}))

const deferred = <T,>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise
  })
  return { promise, resolve }
}

describe('useDashboardData', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('updates each module as soon as its request resolves', async () => {
    const productsRequest = deferred<Awaited<ReturnType<typeof getProductAnalytics>>>()
    const peopleRequest = deferred<Awaited<ReturnType<typeof getPersonAnalytics>>>()
    vi.mocked(getProductAnalytics).mockReturnValue(productsRequest.promise)
    vi.mocked(getProductSalesSummary).mockResolvedValue([])
    vi.mocked(getPersonAnalytics).mockReturnValue(peopleRequest.promise)
    vi.mocked(getSupplierAnalytics).mockResolvedValue({
      regions: [],
      provinces: [],
      contacts: [],
      contactCoverage: [],
      completeness: [],
    })
    vi.mocked(getWarehouses).mockResolvedValue([])
    vi.mocked(getProducts).mockResolvedValue([])
    vi.mocked(getSaleOrders).mockResolvedValue([])
    vi.mocked(getMovementAnalytics).mockResolvedValue([])
    vi.mocked(getSalesAnalytics).mockResolvedValue({ monthly: [], paymentMethods: [] })
    vi.mocked(getStockAnalytics).mockResolvedValue([])

    const { result } = renderHook(() => useDashboardData())

    await act(async () => {
      productsRequest.resolve({
        categories: [],
        suppliers: [],
        priceRanges: [],
        inventory: [],
        expiration: [],
      })
    })
    await waitFor(() => expect(result.current.dashboardData.products.data).not.toBeNull())

    expect(result.current.dashboardData.products.status).toBe('success')
    expect(isDashboardResourceLoading(result.current.dashboardData.products)).toBe(false)
    expect(result.current.dashboardData.people.status).toBe('loading')
    expect(isDashboardResourceLoading(result.current.dashboardData.people)).toBe(true)

    await act(async () => {
      peopleRequest.resolve({
        roles: [],
        locations: [],
        rolesByLocation: [],
        contacts: [],
        documents: [],
      })
    })
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.dashboardData.people.data).not.toBeNull()
  })

  it('shows an error for a failed resource without discarding other results', async () => {
    vi.mocked(getProductAnalytics).mockRejectedValue(new Error('products offline'))
    vi.mocked(getProductSalesSummary).mockResolvedValue([])
    vi.mocked(getPersonAnalytics).mockResolvedValue({
      roles: [{ role: 'CLI', person_count: 1 }],
      locations: [],
      rolesByLocation: [],
      contacts: [],
      documents: [],
    })
    vi.mocked(getSupplierAnalytics).mockResolvedValue({
      regions: [],
      provinces: [],
      contacts: [],
      contactCoverage: [],
      completeness: [],
    })
    vi.mocked(getWarehouses).mockResolvedValue([])
    vi.mocked(getProducts).mockResolvedValue([])
    vi.mocked(getSaleOrders).mockResolvedValue([])
    vi.mocked(getMovementAnalytics).mockResolvedValue([])
    vi.mocked(getSalesAnalytics).mockResolvedValue({ monthly: [], paymentMethods: [] })
    vi.mocked(getStockAnalytics).mockResolvedValue([])

    const { result } = renderHook(() => useDashboardData())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.dashboardData.products.status).toBe('error')
    expect(getDashboardResourceError(result.current.dashboardData.products)).toBeTruthy()
    expect(result.current.dashboardData.people.data?.roles).toHaveLength(1)
  })
})
