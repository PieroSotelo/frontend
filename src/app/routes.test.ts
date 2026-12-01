import { describe, expect, it } from 'vitest'
import { getViewFromPath } from './routes'

describe('getViewFromPath', () => {
  it('resolves every dashboard route and ignores trailing slashes', () => {
    expect(getViewFromPath('/')).toBe('home')
    expect(getViewFromPath('/products/')).toBe('products')
    expect(getViewFromPath('/persons')).toBe('persons')
    expect(getViewFromPath('/suppliers')).toBe('suppliers')
    expect(getViewFromPath('/warehouses')).toBe('warehouses')
    expect(getViewFromPath('/sales')).toBe('sales')
    expect(getViewFromPath('/stock')).toBe('stock')
    expect(getViewFromPath('/stock-movements')).toBe('stockMovements')
  })

  it('returns null for paths that do not belong to the application', () => {
    expect(getViewFromPath('/non-existent')).toBeNull()
  })
})
