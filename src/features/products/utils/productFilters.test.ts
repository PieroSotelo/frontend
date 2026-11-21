import { describe, expect, it } from 'vitest'
import { filterProducts } from './productFilters'

describe('filterProducts', () => {
  const products = [
    { id: 1, name: 'Fertilizante orgánico', mediaUnit: 'KG', state: 'A' },
    { id: 2, name: 'Fungicida', description: 'Control de hongos', state: 'I' },
  ]

  it('filters by normalized text and active state', () => {
    expect(filterProducts(products, ' FERTI ', 'Activo')).toEqual([products[0]])
    expect(filterProducts(products, 'hongos', 'Inactivo')).toEqual([products[1]])
  })

  it('returns all products for an empty search and all-status filter', () => {
    expect(filterProducts(products, '', 'Todos')).toEqual(products)
  })
})
