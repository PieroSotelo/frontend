import { STOCK_MOVEMENT_OPTIONS } from '../../../shared/constants/domain'
import type { StockMovementPayload } from '../../../shared/types/api'
import { MAX_ITEM_QUANTITY, parsePositiveInteger } from '../../../shared/utils/money'

export type StockMovementFormState = {
  movementType: string
  productId: string
  warehouseId: string
  personId: string
  quantity: string
  reason: string
}

export type StockMovementFormField = keyof StockMovementFormState

export const stockMovementFormFields: StockMovementFormField[] = [
  'movementType',
  'productId',
  'warehouseId',
  'personId',
  'quantity',
  'reason',
]

export const createInitialStockMovementFormState = (): StockMovementFormState => ({
  movementType: '',
  productId: '',
  warehouseId: '',
  personId: '',
  quantity: '1',
  reason: '',
})

const validMovementTypes = new Set<string>(STOCK_MOVEMENT_OPTIONS.map((option) => option.value))

export const validateStockMovementField = (
  field: StockMovementFormField,
  value: string,
): string => {
  const trimmed = value.trim()

  if (field === 'movementType') {
    return validMovementTypes.has(trimmed) ? '' : 'Selecciona un tipo de movimiento.'
  }

  if (field === 'productId') {
    return trimmed ? '' : 'Selecciona un producto.'
  }

  if (field === 'warehouseId') {
    return trimmed ? '' : 'Selecciona un almacén.'
  }

  if (field === 'personId') {
    return trimmed ? '' : 'Selecciona una persona responsable.'
  }

  if (field === 'quantity') {
    return parsePositiveInteger(trimmed, MAX_ITEM_QUANTITY) === null
      ? `Ingresa una cantidad entera entre 1 y ${MAX_ITEM_QUANTITY}.`
      : ''
  }

  if (field === 'reason') {
    if (!trimmed) return 'El motivo del movimiento es obligatorio.'
    if (trimmed.length < 3) return 'El motivo debe tener al menos 3 caracteres.'
    if (trimmed.length > 200) return 'El motivo no puede superar los 200 caracteres.'
    return ''
  }

  return ''
}

export const validateStockMovementForm = (
  formData: StockMovementFormState,
): Partial<Record<StockMovementFormField, string>> =>
  stockMovementFormFields.reduce<Partial<Record<StockMovementFormField, string>>>((errors, field) => {
    const error = validateStockMovementField(field, formData[field])
    if (error) errors[field] = error
    return errors
  }, {})

export const buildStockMovementPayload = (
  formData: StockMovementFormState,
): StockMovementPayload => {
  const quantity = parsePositiveInteger(formData.quantity, MAX_ITEM_QUANTITY)
  if (quantity === null) {
    throw new RangeError(`La cantidad debe ser un entero entre 1 y ${MAX_ITEM_QUANTITY}.`)
  }
  return {
    movementType: formData.movementType.trim(),
    quantity,
    reason: formData.reason.trim(),
    personId: formData.personId.trim(),
    productId: formData.productId.trim(),
    warehouseId: formData.warehouseId.trim(),
  }
}
