import { describe, expect, it } from 'vitest'
import {
  buildSaleOrderPayload,
  calculateSaleDraftTotalCents,
  createInitialSaleDraft,
  validateSaleDraft,
} from './salesForm'
import type { Product } from '../../../shared/types/api'

describe('salesForm utilities', () => {
  it('validates required fields and integer quantities', () => {
    const draft = createInitialSaleDraft('item-0')
    draft.items[0].quantity = '1.5'

    const result = validateSaleDraft(draft)
    expect(result.valid).toBe(false)
    expect(result.errors.personId).toBeTruthy()
    expect(result.errors['item-item-0-quantity']).toBeTruthy()
  })

  it('computes exact total in cents and builds payload', () => {
    const productsById = new Map<string, Product>([
      ['10', { id: 10, name: 'Abono', unitPrice: 19.99 }],
    ])
    const draft = {
      personId: '1',
      warehouseId: '2',
      deliveryType: 'DO',
      paymentMethod: 'EF',
      notes: '  Entregar en puerta  ',
      items: [{ clientId: 'item-0', productId: '10', quantity: '3' }],
    }

    expect(calculateSaleDraftTotalCents(draft.items, productsById)).toBe(5997)
    expect(buildSaleOrderPayload(draft, productsById)).toEqual({
      personId: '1',
      warehouseId: '2',
      deliveryType: 'DO',
      paymentMethod: 'EF',
      notes: 'Entregar en puerta',
      total: 59.97,
      items: [{ productId: '10', quantity: 3 }],
    })
  })
})
