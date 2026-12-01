import type { Category, Product, ProductPayload, Supplier } from '../../../shared/types/api'
import { ACTIVE_STATE, INACTIVE_STATE } from '../../../shared/constants/domain'
import {
  centsToAmount,
  MAX_ITEM_QUANTITY,
  parseMoneyToCents,
  parseNonNegativeInteger,
} from '../../../shared/utils/money'

export type ProductFormState = {
  categoryId: string
  supplierId: string
  name: string
  description: string
  mediaUnit: string
  unitPrice: string
  quantity: string
  expirationDate: string
}

export type ProductFormField = keyof ProductFormState

export const validationFields: ProductFormField[] = [
  'name',
  'description',
  'unitPrice',
  'quantity',
  'expirationDate',
]

export const productFormFields: ProductFormField[] = [
  'categoryId',
  'supplierId',
  'name',
  'description',
  'mediaUnit',
  'unitPrice',
  'quantity',
  'expirationDate',
]

export const createInitialFormState = (productToEdit: Product | null): ProductFormState => ({
  categoryId: String(productToEdit?.categoryId ?? ''),
  supplierId: String(productToEdit?.supplierId ?? ''),
  name: productToEdit?.name || '',
  description: productToEdit?.description || '',
  mediaUnit: productToEdit?.mediaUnit || 'KG',
  unitPrice: productToEdit?.unitPrice == null ? '' : String(productToEdit.unitPrice),
  quantity: String(productToEdit?.quantity ?? 0),
  expirationDate: productToEdit?.expirationDate ? productToEdit.expirationDate.split('T')[0] : '',
})

export const validateProductField = (field: ProductFormField, value: string): string => {
  const nameRegex = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s.%-]+$/

  if (field === 'name') {
    if (!value.trim()) return 'El nombre del producto es obligatorio.'
    if (!nameRegex.test(value)) return 'No se permiten caracteres especiales como &&, "", °, !, |.'
  }

  if (field === 'description' && value && !nameRegex.test(value)) {
    return 'La descripción contiene caracteres no permitidos.'
  }

  if (field === 'unitPrice') {
    const unitCents = parseMoneyToCents(value)
    if (unitCents === null || unitCents <= 0) {
      return 'El precio debe ser un monto válido mayor a 0 (máximo 2 decimales).'
    }
  }

  if (field === 'quantity') {
    if (parseNonNegativeInteger(value, MAX_ITEM_QUANTITY) === null) {
      return `Ingrese un stock válido (entero entre 0 y ${MAX_ITEM_QUANTITY}).`
    }
  }

  if (field === 'expirationDate') {
    if (!value) return 'La fecha de vencimiento es obligatoria.'
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return 'La fecha de vencimiento debe tener formato válido.'
    }
    const selectedDate = new Date(`${value}T00:00:00Z`)
    const today = new Date()
    const todayCivil = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    if (Number.isNaN(selectedDate.getTime()) || value <= todayCivil) {
      return 'La fecha de vencimiento debe ser posterior al día de hoy.'
    }
  }

  return ''
}

export const validateProductForm = (
  formData: ProductFormState,
): Partial<Record<ProductFormField, string>> =>
  validationFields.reduce<Partial<Record<ProductFormField, string>>>((errors, field) => {
    const error = validateProductField(field, formData[field])
    if (error) errors[field] = error
    return errors
  }, {})

const resolveId = (id: string | number | undefined): string | number | '' => {
  if (id === undefined || id === '') return ''
  const numericId = Number(id)
  return Number.isNaN(numericId) ? id : numericId
}

export const buildProductPayload = (
  formData: ProductFormState,
  categories: Category[],
  suppliers: Supplier[],
): ProductPayload => {
  const stock = parseNonNegativeInteger(formData.quantity, MAX_ITEM_QUANTITY)
  if (stock === null) {
    throw new RangeError(`El stock debe ser un entero entre 0 y ${MAX_ITEM_QUANTITY}.`)
  }
  const unitCents = parseMoneyToCents(formData.unitPrice)
  if (unitCents === null || unitCents <= 0) {
    throw new RangeError('El precio unitario debe ser un monto válido mayor a 0.')
  }
  const categoryId = formData.categoryId || categories[0]?.id || categories[0]?._id || ''
  const supplierId = formData.supplierId || suppliers[0]?.id || suppliers[0]?._id || ''

  return {
    ...formData,
    categoryId: resolveId(categoryId),
    supplierId: resolveId(supplierId),
    unitPrice: centsToAmount(unitCents),
    quantity: stock,
    state: stock === 0 ? INACTIVE_STATE : ACTIVE_STATE,
    expirationDate: formData.expirationDate,
  }
}
