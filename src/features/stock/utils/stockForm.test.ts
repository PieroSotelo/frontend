import { describe, expect, it } from 'vitest'
import { ACTIVE_STATE } from '../../../shared/constants/domain'
import {
  buildStockPayload,
  createInitialStockFormState,
  validateStockField,
  validateStockForm,
} from './stockForm'

describe('stockForm', () => {
  it('creates default initial state and builds a valid StockPayload', () => {
    const initial = createInitialStockFormState()
    expect(initial).toEqual({
      productId: '',
      warehouseId: '',
      quantity: '',
      status: ACTIVE_STATE,
    })

    const form = {
      productId: 'prod-1',
      warehouseId: 'wh-1',
      quantity: '25',
      status: ACTIVE_STATE,
    }
    expect(validateStockForm(form)).toEqual({})
    expect(buildStockPayload(form)).toEqual({
      productId: 'prod-1',
      warehouseId: 'wh-1',
      quantity: 25,
      status: ACTIVE_STATE,
    })
  })

  it('rejects missing references and invalid quantities', () => {
    expect(validateStockField('productId', '')).toContain('producto')
    expect(validateStockField('warehouseId', '')).toContain('almacén')
    expect(validateStockField('quantity', '-5')).toContain('cantidad válida')
    expect(validateStockField('quantity', '12.5')).toContain('cantidad válida')
    expect(validateStockField('status', 'AVAILABLE')).toContain('estado válido')
    expect(validateStockField('status', 'UNKNOWN')).toContain('estado válido')
  })
})
