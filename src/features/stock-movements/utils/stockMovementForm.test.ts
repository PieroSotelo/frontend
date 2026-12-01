import { describe, expect, it } from 'vitest'
import { STOCK_MOVEMENT_TYPE } from '../../../shared/constants/domain'
import {
  buildStockMovementPayload,
  createInitialStockMovementFormState,
  validateStockMovementField,
  validateStockMovementForm,
} from './stockMovementForm'

describe('stockMovementForm', () => {
  it('validates and builds a StockMovementPayload for entry or exit', () => {
    expect(createInitialStockMovementFormState()).toEqual({
      movementType: '',
      productId: '',
      warehouseId: '',
      personId: '',
      quantity: '1',
      reason: '',
    })

    const form = {
      movementType: STOCK_MOVEMENT_TYPE.ENTRY_ES,
      productId: 'prod-1',
      warehouseId: 'wh-1',
      personId: 'per-1',
      quantity: '12',
      reason: ' Ingreso de mercadería ',
    }
    expect(validateStockFormOrFields(form)).toEqual({})
    expect(buildStockMovementPayload(form)).toEqual({
      movementType: 'E',
      productId: 'prod-1',
      warehouseId: 'wh-1',
      personId: 'per-1',
      quantity: 12,
      reason: 'Ingreso de mercadería',
    })
  })

  it('rejects missing fields, non-positive quantities, and short reasons', () => {
    expect(validateStockMovementField('movementType', '')).toContain('tipo')
    expect(validateStockMovementField('productId', '')).toContain('producto')
    expect(validateStockMovementField('warehouseId', '')).toContain('almacén')
    expect(validateStockMovementField('personId', '')).toContain('persona')
    expect(validateStockMovementField('quantity', '0')).toContain('cantidad entera')
    expect(validateStockMovementField('reason', 'ab')).toContain('al menos 3')
  })
})

function validateStockFormOrFields(form: Parameters<typeof validateStockMovementForm>[0]) {
  return validateStockMovementForm(form)
}
