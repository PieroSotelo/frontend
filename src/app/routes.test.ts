import { describe, expect, it } from 'vitest'
import { getViewFromPath } from './routes'

describe('getViewFromPath', () => {
  it('resolves every dashboard route and ignores trailing slashes', () => {
    expect(getViewFromPath('/')).toBe('home')
    expect(getViewFromPath('/productos/')).toBe('products')
    expect(getViewFromPath('/movimientos-stock')).toBe('stock_movement')
  })

  it('returns null for paths that do not belong to the application', () => {
    expect(getViewFromPath('/no-existe')).toBeNull()
  })
})
