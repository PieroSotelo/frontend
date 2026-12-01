import { MAX_SALE_ITEMS } from '../../../shared/constants/domain'
import type { Product, SaleOrderPayload } from '../../../shared/types/api'
import {
  centsToAmount,
  MAX_ITEM_QUANTITY,
  multiplyCents,
  parseMoneyToCents,
  parsePositiveInteger,
  sumCents,
} from '../../../shared/utils/money'

export interface SaleDraftItem {
  clientId: string
  productId: string
  quantity: string
}

export interface SaleDraft {
  personId: string
  warehouseId: string
  deliveryType: string
  paymentMethod: string
  notes: string
  items: SaleDraftItem[]
}

export const createEmptySaleItem = (clientId: string): SaleDraftItem => ({
  clientId,
  productId: '',
  quantity: '1',
})

export const createInitialSaleDraft = (firstItemId: string): SaleDraft => ({
  personId: '',
  warehouseId: '',
  deliveryType: '',
  paymentMethod: '',
  notes: '',
  items: [createEmptySaleItem(firstItemId)],
})

export const validateSaleDraft = (
  form: SaleDraft,
): { valid: boolean; errors: Record<string, string>; formError: string } => {
  const errors: Record<string, string> = {}

  if (!form.personId) errors.personId = 'Selecciona un cliente.'
  if (!form.warehouseId) errors.warehouseId = 'Selecciona un almacén.'
  if (!form.deliveryType) errors.deliveryType = 'Selecciona el tipo de entrega.'
  if (!form.paymentMethod) errors.paymentMethod = 'Selecciona el método de pago.'

  if (form.items.length === 0 || form.items.length > MAX_SALE_ITEMS) {
    return {
      valid: false,
      errors,
      formError: `La venta debe incluir entre 1 y ${MAX_SALE_ITEMS} productos.`,
    }
  }

  form.items.forEach((item) => {
    if (!item.productId) {
      errors[`item-${item.clientId}-productId`] = 'Selecciona un producto.'
    }
    const quantity = parsePositiveInteger(item.quantity, MAX_ITEM_QUANTITY)
    if (quantity === null) {
      errors[`item-${item.clientId}-quantity`] = `Ingresa una cantidad entera entre 1 y ${MAX_ITEM_QUANTITY}.`
    }
  })

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    formError: Object.keys(errors).length === 0 ? '' : 'Revisa los campos marcados antes de guardar.',
  }
}

export const calculateSaleDraftTotalCents = (
  items: readonly SaleDraftItem[],
  productsById: Map<string, Product>,
): number => {
  const lineTotals = items.map((item) => {
    const product = productsById.get(String(item.productId))
    const quantity = parsePositiveInteger(item.quantity, MAX_ITEM_QUANTITY) ?? 0
    const unitPrice = product?.unitPrice ?? 0
    const unitCents = Number.isFinite(unitPrice) ? parseMoneyToCents(unitPrice.toFixed(2)) ?? 0 : 0
    return multiplyCents(unitCents, quantity)
  })

  return sumCents(lineTotals)
}

export const buildSaleOrderPayload = (
  form: SaleDraft,
  productsById?: Map<string, Product>,
): SaleOrderPayload => {
  const items = form.items.map((item) => {
    const quantity = parsePositiveInteger(item.quantity, MAX_ITEM_QUANTITY)
    if (quantity === null) {
      throw new RangeError(`La cantidad debe ser un entero entre 1 y ${MAX_ITEM_QUANTITY}.`)
    }
    return {
      productId: item.productId,
      quantity,
    }
  })
  const totalCents = productsById ? calculateSaleDraftTotalCents(form.items, productsById) : undefined

  return {
    personId: form.personId,
    warehouseId: form.warehouseId,
    deliveryType: form.deliveryType,
    paymentMethod: form.paymentMethod,
    notes: form.notes.trim(),
    ...(totalCents !== undefined ? { total: centsToAmount(totalCents) } : {}),
    items,
  }
}
