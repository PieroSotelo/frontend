import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { X } from 'lucide-react'
import {
  DELIVERY_TYPES,
  MAX_SALE_ITEMS,
  PAYMENT_METHODS,
} from '../../../shared/constants/domain'
import {
  formFieldClass,
  primaryActionButtonClass,
  secondaryActionButtonClass,
} from '../../../shared/styles/controlClasses'
import type {
  Person,
  Product,
  SaleOrderPayload,
  Warehouse,
} from '../../../shared/types/api'
import type { RegisterSaleResult } from '../hooks/useSales'
import {
  buildSaleOrderPayload,
  createEmptySaleItem,
  createInitialSaleDraft,
  validateSaleDraft,
} from '../utils/salesForm'
import type { SaleDraft } from '../utils/salesForm'
import { getEntityId, getPersonName } from '../utils/salesView'

type SaleOperationState =
  | { status: 'idle' }
  | { status: 'saving' }
  | { status: 'error'; message: string }

type SaleOrderFormProps = {
  activePeople: Person[]
  activeProducts: Product[]
  activeWarehouses: Warehouse[]
  productsById: Map<string, Product>
  onSubmitSale: (payload: SaleOrderPayload) => Promise<RegisterSaleResult>
  onClose: () => void
  onSuccess: (refreshed: boolean) => void
}

export const SaleOrderForm = ({
  activePeople,
  activeProducts,
  activeWarehouses,
  productsById,
  onSubmitSale,
  onClose,
  onSuccess,
}: SaleOrderFormProps) => {
  const itemIdPrefix = useId()
  const [nextItemId, setNextItemId] = useState(1)
  const [form, setForm] = useState<SaleDraft>(() => createInitialSaleDraft(`${itemIdPrefix}-0`))
  const [operationState, setOperationState] = useState<SaleOperationState>({ status: 'idle' })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const savingRef = useRef(false)

  const saving = operationState.status === 'saving'
  const formError = operationState.status === 'error' ? operationState.message : ''

  const updateItem = (clientId: string, key: 'productId' | 'quantity', value: string) => {
    setForm((current) => ({
      ...current,
      items: current.items.map((item) => (
        item.clientId === clientId ? { ...item, [key]: value } : item
      )),
    }))
    setFieldErrors((current) => {
      const next = { ...current }
      delete next[`item-${clientId}-${key}`]
      return next
    })
  }

  const addItem = () => {
    if (form.items.length >= MAX_SALE_ITEMS) {
      setOperationState({
        status: 'error',
        message: `Máximo ${MAX_SALE_ITEMS} productos por venta.`,
      })
      return
    }
    setOperationState((current) => (current.status === 'error' ? { status: 'idle' } : current))
    const clientId = `${itemIdPrefix}-${nextItemId}`
    setNextItemId((current) => current + 1)
    setForm((current) => ({
      ...current,
      items: [...current.items, createEmptySaleItem(clientId)],
    }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (savingRef.current) return

    const validation = validateSaleDraft(form)
    setFieldErrors(validation.errors)
    if (!validation.valid) {
      setOperationState({ status: 'error', message: validation.formError })
      return
    }

    savingRef.current = true
    setOperationState({ status: 'saving' })
    try {
      const payload = buildSaleOrderPayload(form, productsById)
      const result = await onSubmitSale(payload)
      if (!result.ok) {
        setOperationState({ status: 'error', message: result.message })
        return
      }
      onSuccess(result.refreshed)
    } finally {
      savingRef.current = false
      setOperationState((current) => (current.status === 'saving' ? { status: 'idle' } : current))
    }
  }

  const hasRequiredOptions =
    activePeople.length > 0 && activeWarehouses.length > 0 && activeProducts.length > 0

  return (
    <section
      role="region"
      aria-labelledby="sale-form-title"
      aria-busy={saving}
      className="max-h-[92vh] overflow-y-auto rounded-lg border border-gray-200"
    >
      <header className="flex items-center justify-between border-b border-gray-200 bg-[#f9f9f9] px-5 py-3">
        <h3 id="sale-form-title" className="text-sm font-bold text-gray-900">
          Registrar Venta
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar formulario"
          className="text-lg text-gray-500 hover:text-gray-800"
        >
          <X size={18} />
        </button>
      </header>
      <form noValidate onSubmit={handleSubmit} className="space-y-4 p-5">
        {formError && (
          <p id="sale-form-error" role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
            {formError}
          </p>
        )}
        <div className="grid gap-3 md:grid-cols-2">
          <label className="space-y-1 text-[11px] font-bold uppercase tracking-wide text-gray-600">
            Cliente *
            <select
              required
              value={form.personId}
              aria-invalid={Boolean(fieldErrors.personId)}
              aria-describedby={fieldErrors.personId ? 'sale-person-error' : undefined}
              onChange={(event) => {
                setForm((current) => ({ ...current, personId: event.target.value }))
                setFieldErrors((current) => ({ ...current, personId: '' }))
              }}
              className={formFieldClass}
            >
              <option value="">-- Seleccionar cliente --</option>
              {activePeople.map((person) => (
                <option key={getEntityId(person)} value={getEntityId(person)}>
                  {getPersonName(person)}
                </option>
              ))}
            </select>
            {fieldErrors.personId && (
              <span id="sale-person-error" className="block normal-case text-red-700">
                {fieldErrors.personId}
              </span>
            )}
          </label>
          <label className="space-y-1 text-[11px] font-bold uppercase tracking-wide text-gray-600">
            Almacén *
            <select
              required
              value={form.warehouseId}
              aria-invalid={Boolean(fieldErrors.warehouseId)}
              aria-describedby={fieldErrors.warehouseId ? 'sale-warehouse-error' : undefined}
              onChange={(event) => {
                setForm((current) => ({ ...current, warehouseId: event.target.value }))
                setFieldErrors((current) => ({ ...current, warehouseId: '' }))
              }}
              className={formFieldClass}
            >
              <option value="">-- Seleccionar almacén --</option>
              {activeWarehouses.map((warehouse) => (
                <option key={getEntityId(warehouse)} value={getEntityId(warehouse)}>
                  {warehouse.name}
                </option>
              ))}
            </select>
            {fieldErrors.warehouseId && (
              <span id="sale-warehouse-error" className="block normal-case text-red-700">
                {fieldErrors.warehouseId}
              </span>
            )}
          </label>
          <label className="space-y-1 text-[11px] font-bold uppercase tracking-wide text-gray-600">
            Tipo de entrega *
            <select
              required
              value={form.deliveryType}
              aria-invalid={Boolean(fieldErrors.deliveryType)}
              aria-describedby={fieldErrors.deliveryType ? 'sale-delivery-error' : undefined}
              onChange={(event) => {
                setForm((current) => ({ ...current, deliveryType: event.target.value }))
                setFieldErrors((current) => ({ ...current, deliveryType: '' }))
              }}
              className={formFieldClass}
            >
              <option value="">-- Seleccionar --</option>
              {DELIVERY_TYPES.map((deliveryType) => (
                <option key={deliveryType.value} value={deliveryType.value}>
                  {deliveryType.label}
                </option>
              ))}
            </select>
            {fieldErrors.deliveryType && (
              <span id="sale-delivery-error" className="block normal-case text-red-700">
                {fieldErrors.deliveryType}
              </span>
            )}
          </label>
          <label className="space-y-1 text-[11px] font-bold uppercase tracking-wide text-gray-600">
            Método de pago *
            <select
              required
              value={form.paymentMethod}
              aria-invalid={Boolean(fieldErrors.paymentMethod)}
              aria-describedby={fieldErrors.paymentMethod ? 'sale-payment-error' : undefined}
              onChange={(event) => {
                setForm((current) => ({ ...current, paymentMethod: event.target.value }))
                setFieldErrors((current) => ({ ...current, paymentMethod: '' }))
              }}
              className={formFieldClass}
            >
              <option value="">-- Seleccionar --</option>
              {PAYMENT_METHODS.map((method) => (
                <option key={method.value} value={method.value}>
                  {method.label}
                </option>
              ))}
            </select>
            {fieldErrors.paymentMethod && (
              <span id="sale-payment-error" className="block normal-case text-red-700">
                {fieldErrors.paymentMethod}
              </span>
            )}
          </label>
        </div>
        <label className="block space-y-1 text-[11px] font-bold uppercase tracking-wide text-gray-600">
          Notas
          <input
            value={form.notes}
            onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
            maxLength={500}
            placeholder="Agregue un mensaje..."
            className={formFieldClass}
          />
        </label>
        <div className="rounded-lg border border-[#e8f0e9] bg-[#f9fbf9] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wide text-gray-600">Productos *</h4>
            <button
              type="button"
              onClick={addItem}
              className="rounded-md border border-[#c8e6c9] bg-[#e8f5e9] px-3 py-1.5 text-xs font-semibold text-[#2e7d32] hover:bg-[#c8e6c9]"
            >
              + Agregar producto
            </button>
          </div>
          <div className="space-y-2">
            {form.items.map((item) => {
              const selectedIds = form.items
                .filter((current) => current.clientId !== item.clientId)
                .map((current) => current.productId)
              const productErrorId = `sale-item-${item.clientId}-product-error`
              const quantityErrorId = `sale-item-${item.clientId}-quantity-error`
              return (
                <div
                  key={item.clientId}
                  className="flex flex-col items-end gap-2 rounded-lg border border-[#e0ebe0] bg-white p-3 sm:flex-row"
                >
                  <label className="w-full flex-1 space-y-1 text-[10px] font-bold uppercase text-gray-500">
                    Producto
                    <select
                      required
                      value={item.productId}
                      aria-invalid={Boolean(fieldErrors[`item-${item.clientId}-productId`])}
                      aria-describedby={fieldErrors[`item-${item.clientId}-productId`] ? productErrorId : undefined}
                      onChange={(event) => updateItem(item.clientId, 'productId', event.target.value)}
                      className={formFieldClass}
                    >
                      <option value="">-- Seleccionar producto --</option>
                      {activeProducts
                        .filter((product) => !selectedIds.includes(String(getEntityId(product))))
                        .map((product) => (
                          <option key={getEntityId(product)} value={getEntityId(product)}>
                            {product.name} · Stock: {product.quantity ?? 0}
                          </option>
                        ))}
                    </select>
                    {fieldErrors[`item-${item.clientId}-productId`] && (
                      <span id={productErrorId} className="block normal-case text-red-700">
                        {fieldErrors[`item-${item.clientId}-productId`]}
                      </span>
                    )}
                  </label>
                  <label className="w-full space-y-1 text-[10px] font-bold uppercase text-gray-500 sm:w-36">
                    Cantidad
                    <input
                      required
                      type="number"
                      min="1"
                      step="1"
                      value={item.quantity}
                      aria-invalid={Boolean(fieldErrors[`item-${item.clientId}-quantity`])}
                      aria-describedby={fieldErrors[`item-${item.clientId}-quantity`] ? quantityErrorId : undefined}
                      onChange={(event) => updateItem(item.clientId, 'quantity', event.target.value)}
                      className={formFieldClass}
                    />
                    {fieldErrors[`item-${item.clientId}-quantity`] && (
                      <span id={quantityErrorId} className="block normal-case text-red-700">
                        {fieldErrors[`item-${item.clientId}-quantity`]}
                      </span>
                    )}
                  </label>
                  <button
                    type="button"
                    aria-label={`Quitar producto ${item.productId || 'sin seleccionar'}`}
                    disabled={form.items.length === 1}
                    onClick={() => setForm((current) => ({
                      ...current,
                      items: current.items.filter((currentItem) => currentItem.clientId !== item.clientId),
                    }))}
                    className="rounded-md bg-red-50 px-3 py-2.5 text-sm text-red-700 disabled:opacity-30"
                  >
                    ×
                  </button>
                </div>
              )
            })}
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-[#e8f0e9] pt-4">
          <button type="button" onClick={onClose} className={secondaryActionButtonClass}>
            Descartar cambios
          </button>
          <button
            type="submit"
            disabled={saving || !hasRequiredOptions}
            className={primaryActionButtonClass}
          >
            {saving ? 'Guardando...' : 'Guardar Venta'}
          </button>
        </div>
        {!hasRequiredOptions && (
          <p className="text-right text-[11px] text-amber-700">
            Se requiere al menos un cliente, almacén y producto activo para registrar la venta.
          </p>
        )}
      </form>
    </section>
  )
}
