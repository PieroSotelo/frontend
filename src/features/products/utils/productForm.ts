import type { Category, Product, ProductPayload, Supplier } from '../../../shared/types/api'
import { ACTIVE_STATE, INACTIVE_STATE } from '../../../shared/constants/domain'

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

  if (field === 'unitPrice' && (!value || Number.isNaN(Number(value)) || Number(value) <= 0)) {
    return 'El precio debe ser un número positivo mayor a 0.'
  }

  if (field === 'quantity' && (value === '' || Number.isNaN(Number(value)) || Number(value) < 0)) {
    return 'Ingrese un stock válido (0 o mayor).'
  }

  if (field === 'expirationDate') {
    if (!value) return 'La fecha de vencimiento es obligatoria.'
    const selectedDate = new Date(`${value}T00:00:00`)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (Number.isNaN(selectedDate.getTime()) || selectedDate <= today) {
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
  const stock = Number(formData.quantity)
  const categoryId = formData.categoryId || categories[0]?.id || categories[0]?._id || ''
  const supplierId = formData.supplierId || suppliers[0]?.id || suppliers[0]?._id || ''

  return {
    ...formData,
    categoryId: resolveId(categoryId),
    supplierId: resolveId(supplierId),
    unitPrice: Number(formData.unitPrice),
    quantity: stock,
    state: stock === 0 ? INACTIVE_STATE : ACTIVE_STATE,
    expirationDate: formData.expirationDate.includes('T')
      ? formData.expirationDate
      : `${formData.expirationDate}T00:00:00`,
  }
}
