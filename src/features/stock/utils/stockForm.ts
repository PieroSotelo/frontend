import { ACTIVE_STATE, INACTIVE_STATE } from '../../../shared/constants/domain'
import { entityStatusClasses } from '../../../shared/styles/controlClasses'
import type { StockPayload } from '../../../shared/types/api'
import { MAX_ITEM_QUANTITY } from '../../../shared/utils/money'

export type StockFormState = {
  productId: string
  warehouseId: string
  quantity: string
  status: string
}

export type StockFormField = keyof StockFormState

export const STOCK_FORM_STATUSES = [
  { value: ACTIVE_STATE, label: 'Activo', badge: entityStatusClasses.active },
  { value: INACTIVE_STATE, label: 'Inactivo', badge: entityStatusClasses.inactive },
] as const

export const STOCK_STATUSES = [
  ...STOCK_FORM_STATUSES,
  { value: 'AVAILABLE', label: 'Disponible', badge: entityStatusClasses.active },
  { value: 'OUT_OF_STOCK', label: 'Agotado', badge: entityStatusClasses.inactive },
  { value: 'PENDING', label: 'En revisión', badge: 'bg-amber-100 text-amber-700' },
] as const

export const stockFormFields: StockFormField[] = [
  'productId',
  'warehouseId',
  'quantity',
  'status',
]

export const createInitialStockFormState = (): StockFormState => ({
  productId: '',
  warehouseId: '',
  quantity: '',
  status: ACTIVE_STATE,
})

const validStatusValues = new Set<string>(STOCK_FORM_STATUSES.map((item) => item.value))

export const validateStockField = (field: StockFormField, value: string): string => {
  const trimmed = value.trim()

  if (field === 'productId') {
    return trimmed ? '' : 'Selecciona un producto.'
  }

  if (field === 'warehouseId') {
    return trimmed ? '' : 'Selecciona un almacén.'
  }

  if (field === 'quantity') {
    if (!/^\d+$/.test(trimmed)) {
      return 'Ingresa una cantidad válida (entero mayor o igual a 0).'
    }
    const parsed = Number(trimmed)
    if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > MAX_ITEM_QUANTITY) {
      return `Ingresa una cantidad entre 0 y ${MAX_ITEM_QUANTITY}.`
    }
    return ''
  }

  if (field === 'status') {
    return validStatusValues.has(trimmed) ? '' : 'Selecciona un estado válido.'
  }

  return ''
}

export const validateStockForm = (
  formData: StockFormState,
): Partial<Record<StockFormField, string>> =>
  stockFormFields.reduce<Partial<Record<StockFormField, string>>>((errors, field) => {
    const error = validateStockField(field, formData[field])
    if (error) errors[field] = error
    return errors
  }, {})

export const buildStockPayload = (formData: StockFormState): StockPayload => {
  const quantity = Number.parseInt(formData.quantity.trim(), 10)
  return {
    productId: formData.productId.trim(),
    warehouseId: formData.warehouseId.trim(),
    quantity: Number.isSafeInteger(quantity) && quantity >= 0 ? quantity : 0,
    status: formData.status.trim() || ACTIVE_STATE,
  }
}
