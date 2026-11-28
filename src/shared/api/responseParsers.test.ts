import { describe, expect, it } from 'vitest'
import {
  parseCategories,
  parseProducts,
  parseSuppliers,
} from './responseParsers'

describe('responseParsers', () => {
  it('parses valid product and supplier lists and normalizes legacy supplier aliases', () => {
    const products = parseProducts(
      [{ id: 1, name: 'Fertilizante', unitPrice: 25.5, quantity: 10, state: 'A' }],
      'GET /api/products',
    )
    expect(products).toHaveLength(1)
    expect(products[0].name).toBe('Fertilizante')

    const suppliers = parseSuppliers(
      [{ id: 2, nombrecomercial: 'Agro Norte', nombre: 'Agro', 'correo electrónico': 'ventas@agro.pe' }],
      'GET /api/suppliers',
    )
    expect(suppliers).toHaveLength(1)
    expect(suppliers[0].commercialName).toBe('Agro Norte')
    expect(suppliers[0].name).toBe('Agro')
    expect(suppliers[0].email).toBe('ventas@agro.pe')
  })

  it('accepts empty arrays and missing optional fields', () => {
    expect(parseProducts([], 'GET /api/products')).toEqual([])
    const categories = parseCategories([{ id: 3 }], 'GET /api/categories')
    expect(categories).toEqual([{ id: 3, _id: undefined, name: undefined, description: undefined }])
  })

  it('throws a clear error when required fields are missing or types are invalid', () => {
    expect(() => parseProducts('invalid', 'GET /api/products')).toThrow()
    expect(() => parseProducts([{}], 'GET /api/products')).toThrow()
    expect(() => parseProducts([{ id: 1, unitPrice: 'abc' }], 'GET /api/products')).toThrow()
  })
})
