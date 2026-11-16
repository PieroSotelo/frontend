// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createSaleOrder,
  getPersons,
  getProducts,
  getSaleOrders,
  getWarehouses,
} from '../services/salesService'
import { useSales } from './useSales'

vi.mock('../services/salesService', () => ({
  createSaleOrder: vi.fn(),
  getPersons: vi.fn(),
  getProducts: vi.fn(),
  getSaleOrders: vi.fn(),
  getWarehouses: vi.fn(),
}))

describe('useSales', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getSaleOrders).mockResolvedValue([])
    vi.mocked(getPersons).mockResolvedValue([])
    vi.mocked(getProducts).mockResolvedValue([])
    vi.mocked(getWarehouses).mockResolvedValue([])
  })

  it('registers a sale and reloads the sales data', async () => {
    vi.mocked(createSaleOrder).mockResolvedValue({ id: 1 })
    const payload = {
      personId: '10',
      warehouseId: '20',
      deliveryType: 'DO',
      paymentMethod: 'EF',
      notes: '',
      items: [{ productId: '30', quantity: 2 }],
    }
    const { result } = renderHook(() => useSales())
    await waitFor(() => expect(result.current.loading).toBe(false))
    vi.mocked(getSaleOrders).mockResolvedValue([{ id: 1 }])

    let refreshed = false
    await act(async () => {
      refreshed = await result.current.registerSale(payload)
    })

    expect(createSaleOrder).toHaveBeenCalledWith(payload)
    expect(getSaleOrders).toHaveBeenCalledTimes(2)
    expect(refreshed).toBe(true)
    expect(result.current.sales).toEqual([{ id: 1 }])
  })

  it('does not reload data when sale creation fails', async () => {
    vi.mocked(createSaleOrder).mockRejectedValue(new Error('save failed'))
    const { result } = renderHook(() => useSales())
    await waitFor(() => expect(result.current.loading).toBe(false))

    await expect(result.current.registerSale({
      personId: '10',
      warehouseId: '20',
      deliveryType: 'DO',
      paymentMethod: 'EF',
      notes: '',
      items: [{ productId: '30', quantity: 1 }],
    })).rejects.toThrow('save failed')

    expect(getSaleOrders).toHaveBeenCalledTimes(1)
  })
})
