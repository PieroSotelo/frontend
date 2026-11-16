import { describe, expect, it } from 'vitest'
import {
  buildProductPayload,
  createInitialFormState,
  validateProductField,
  validateProductForm,
} from './productForm'

describe('product form helpers', () => {
  it('initializes optional values when creating or editing', () => {
    expect(createInitialFormState(null)).toMatchObject({
      name: '',
      description: '',
      unitPrice: '',
      expirationDate: '',
    })
    expect(createInitialFormState({
      name: 'Fertilizante',
      description: null,
      unitPrice: 12.5,
      quantity: 3,
      expirationDate: '2099-12-31T00:00:00',
    })).toMatchObject({
      name: 'Fertilizante',
      description: '',
      unitPrice: '12.5',
      expirationDate: '2099-12-31',
    })
  })

  it('validates form fields and accepts an empty optional description', () => {
    const form = {
      categoryId: '4',
      supplierId: '5',
      name: 'Fertilizante',
      description: '',
      mediaUnit: 'KG',
      unitPrice: '12.5',
      quantity: '0',
      expirationDate: '2099-12-31',
    }

    expect(validateProductForm(form)).toEqual({})
    expect(validateProductField('name', '')).toContain('obligatorio')
    expect(validateProductField('quantity', '-1')).toContain('stock válido')
  })

  it('builds a typed payload with numeric ids and stock state', () => {
    const payload = buildProductPayload({
      categoryId: '',
      supplierId: '',
      name: 'Fertilizante',
      description: '',
      mediaUnit: 'KG',
      unitPrice: '12.5',
      quantity: '0',
      expirationDate: '2099-12-31',
    }, [{ id: 4 }], [{ id: 'supplier-a' }])

    expect(payload).toMatchObject({
      categoryId: 4,
      supplierId: 'supplier-a',
      unitPrice: 12.5,
      quantity: 0,
      state: 'I',
      expirationDate: '2099-12-31T00:00:00',
    })
  })
})
