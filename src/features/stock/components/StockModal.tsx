import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, FocusEvent, FormEvent } from 'react'
import { X } from 'lucide-react'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import { ACTIVE_STATE } from '../../../shared/constants/domain'
import { useAccessibleDialog } from '../../../shared/hooks/useAccessibleDialog'
import {
  primaryActionButtonClass,
  secondaryActionButtonClass,
} from '../../../shared/styles/controlClasses'
import type { Product, StockPayload, Warehouse } from '../../../shared/types/api'
import {
  buildStockPayload,
  createInitialStockFormState,
  STOCK_FORM_STATUSES,
  stockFormFields,
  validateStockField,
  validateStockForm,
} from '../utils/stockForm'
import type { StockFormField, StockFormState } from '../utils/stockForm'

type SubmitState =
  | { status: 'idle' }
  | { status: 'saving' }
  | { status: 'error'; message: string }

type StockModalProps = {
  isOpen: boolean
  onClose: () => void
  onSave: (payload: StockPayload) => void | Promise<void>
  products: Product[]
  warehouses: Warehouse[]
}

const getEntityId = (record: { id?: string | number; _id?: string }): string =>
  String(record.id ?? record._id ?? '')

export const StockModal = ({
  isOpen,
  onClose,
  onSave,
  products,
  warehouses,
}: StockModalProps) => {
  const [formData, setFormData] = useState<StockFormState>(createInitialStockFormState)
  const [errors, setErrors] = useState<Partial<Record<StockFormField, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<StockFormField, boolean>>>({})
  const [submitState, setSubmitState] = useState<SubmitState>({ status: 'idle' })
  const savingRef = useRef(false)
  const dialogRef = useAccessibleDialog(isOpen, onClose)

  const saving = submitState.status === 'saving'
  const submitError = submitState.status === 'error' ? submitState.message : ''

  const activeProducts = useMemo(
    () => products.filter((product) => product.state === ACTIVE_STATE && getEntityId(product) !== ''),
    [products],
  )
  const activeWarehouses = useMemo(
    () => warehouses.filter((warehouse) => warehouse.state === ACTIVE_STATE && getEntityId(warehouse) !== ''),
    [warehouses],
  )

  useEffect(() => {
    if (!isOpen) return
    setFormData(createInitialStockFormState())
    setErrors({})
    setTouched({})
    setSubmitState({ status: 'idle' })
    savingRef.current = false
  }, [isOpen])

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target
    const field = stockFormFields.find((candidate) => candidate === name)
    if (!field) return

    setFormData((previous) => ({ ...previous, [field]: value }))
    setTouched((previous) => ({ ...previous, [field]: true }))
    setErrors((previous) => ({ ...previous, [field]: validateStockField(field, value) }))
    setSubmitState((current) => (current.status === 'error' ? { status: 'idle' } : current))
  }

  const handleBlur = (event: FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target
    const field = stockFormFields.find((candidate) => candidate === name)
    if (!field) return

    setTouched((previous) => ({ ...previous, [field]: true }))
    setErrors((previous) => ({ ...previous, [field]: validateStockField(field, value) }))
  }

  const validateAll = () => {
    const nextErrors = validateStockForm(formData)
    setErrors(nextErrors)
    setTouched(Object.fromEntries(stockFormFields.map((field) => [field, true])))
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (savingRef.current || !validateAll()) return

    savingRef.current = true
    setSubmitState({ status: 'saving' })
    try {
      await onSave(buildStockPayload(formData))
      setSubmitState({ status: 'idle' })
    } catch (error) {
      setSubmitState({
        status: 'error',
        message: getApiErrorMessage(
          error,
          'No se pudo registrar el stock. Verifica los datos e inténtalo nuevamente.',
        ),
      })
    } finally {
      savingRef.current = false
      setSubmitState((current) => (current.status === 'saving' ? { status: 'idle' } : current))
    }
  }

  if (!isOpen) return null

  const fieldClassName = (field: StockFormField) =>
    `w-full text-xs p-2.5 rounded-lg border bg-white ${
      touched[field] && errors[field] ? 'border-red-500 bg-red-50' : 'border-gray-200'
    } focus:outline-none focus:border-[#609b2e]`

  const hasRequiredOptions = activeProducts.length > 0 && activeWarehouses.length > 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="stock-modal-title"
        tabIndex={-1}
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-xl border border-gray-100 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 id="stock-modal-title" className="text-base font-bold text-gray-800">
            Registrar Stock
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario de stock"
            className="text-gray-400 transition-colors hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        <form noValidate onSubmit={handleSubmit} className="space-y-4 p-6">
          {submitError && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="stock-product" className="mb-1 block text-xs font-bold text-gray-700">
                Producto *
              </label>
              <select
                id="stock-product"
                name="productId"
                required
                value={formData.productId}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.productId && errors.productId)}
                aria-describedby={touched.productId && errors.productId ? 'stock-product-error' : undefined}
                className={fieldClassName('productId')}
              >
                <option value="">-- Seleccionar producto --</option>
                {activeProducts.map((product) => {
                  const id = getEntityId(product)
                  return (
                    <option key={id} value={id}>
                      {product.name || `Producto ${id}`}
                    </option>
                  )
                })}
              </select>
              {touched.productId && errors.productId && (
                <p id="stock-product-error" className="mt-1 text-[10px] font-bold text-red-500">
                  {errors.productId}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="stock-warehouse" className="mb-1 block text-xs font-bold text-gray-700">
                Almacén *
              </label>
              <select
                id="stock-warehouse"
                name="warehouseId"
                required
                value={formData.warehouseId}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.warehouseId && errors.warehouseId)}
                aria-describedby={touched.warehouseId && errors.warehouseId ? 'stock-warehouse-error' : undefined}
                className={fieldClassName('warehouseId')}
              >
                <option value="">-- Seleccionar almacén --</option>
                {activeWarehouses.map((warehouse) => {
                  const id = getEntityId(warehouse)
                  return (
                    <option key={id} value={id}>
                      {warehouse.name || `Almacén ${id}`}
                    </option>
                  )
                })}
              </select>
              {touched.warehouseId && errors.warehouseId && (
                <p id="stock-warehouse-error" className="mt-1 text-[10px] font-bold text-red-500">
                  {errors.warehouseId}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="stock-quantity" className="mb-1 block text-xs font-bold text-gray-700">
                Cantidad *
              </label>
              <input
                id="stock-quantity"
                name="quantity"
                type="number"
                min="0"
                step="1"
                required
                placeholder="0"
                value={formData.quantity}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.quantity && errors.quantity)}
                aria-describedby={touched.quantity && errors.quantity ? 'stock-quantity-error' : undefined}
                className={fieldClassName('quantity')}
              />
              {touched.quantity && errors.quantity && (
                <p id="stock-quantity-error" className="mt-1 text-[10px] font-bold text-red-500">
                  {errors.quantity}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="stock-status" className="mb-1 block text-xs font-bold text-gray-700">
                Estado *
              </label>
              <select
                id="stock-status"
                name="status"
                required
                value={formData.status}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.status && errors.status)}
                aria-describedby={touched.status && errors.status ? 'stock-status-error' : undefined}
                className={fieldClassName('status')}
              >
                {STOCK_FORM_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
              {touched.status && errors.status && (
                <p id="stock-status-error" className="mt-1 text-[10px] font-bold text-red-500">
                  {errors.status}
                </p>
              )}
            </div>
          </div>

          {!hasRequiredOptions && (
            <p className="text-[11px] text-amber-700">
              Se requiere al menos un producto y un almacén activo para registrar stock.
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className={secondaryActionButtonClass}
            >
              Descartar cambios
            </button>
            <button
              type="submit"
              disabled={saving || !hasRequiredOptions}
              className={primaryActionButtonClass}
            >
              {saving ? 'Guardando...' : 'Guardar Stock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
