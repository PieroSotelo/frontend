import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, FocusEvent, FormEvent } from 'react'
import { X } from 'lucide-react'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import { ACTIVE_STATE, STOCK_MOVEMENT_OPTIONS } from '../../../shared/constants/domain'
import { useAccessibleDialog } from '../../../shared/hooks/useAccessibleDialog'
import {
  primaryActionButtonClass,
  secondaryActionButtonClass,
} from '../../../shared/styles/controlClasses'
import type {
  Person,
  Product,
  StockMovementPayload,
  Warehouse,
} from '../../../shared/types/api'
import {
  buildStockMovementPayload,
  createInitialStockMovementFormState,
  stockMovementFormFields,
  validateStockMovementField,
  validateStockMovementForm,
} from '../utils/stockMovementForm'
import type {
  StockMovementFormField,
  StockMovementFormState,
} from '../utils/stockMovementForm'

type SubmitState =
  | { status: 'idle' }
  | { status: 'saving' }
  | { status: 'error'; message: string }

type StockMovementModalProps = {
  isOpen: boolean
  onClose: () => void
  onSave: (payload: StockMovementPayload) => void | Promise<void>
  people: Person[]
  products: Product[]
  warehouses: Warehouse[]
}

const getEntityId = (record: { id?: string | number; _id?: string }): string =>
  String(record.id ?? record._id ?? '')

const getPersonLabel = (person: Person): string =>
  [person.name, person.last_name || person.lastName].filter(Boolean).join(' ')
  || person.email
  || `Persona ${getEntityId(person)}`

export const StockMovementModal = ({
  isOpen,
  onClose,
  onSave,
  people,
  products,
  warehouses,
}: StockMovementModalProps) => {
  const [formData, setFormData] = useState<StockMovementFormState>(createInitialStockMovementFormState)
  const [errors, setErrors] = useState<Partial<Record<StockMovementFormField, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<StockMovementFormField, boolean>>>({})
  const [submitState, setSubmitState] = useState<SubmitState>({ status: 'idle' })
  const savingRef = useRef(false)
  const dialogRef = useAccessibleDialog(isOpen, onClose)

  const saving = submitState.status === 'saving'
  const submitError = submitState.status === 'error' ? submitState.message : ''

  const activePeople = useMemo(
    () => people.filter((person) => person.state === ACTIVE_STATE && getEntityId(person) !== ''),
    [people],
  )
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
    setFormData(createInitialStockMovementFormState())
    setErrors({})
    setTouched({})
    setSubmitState({ status: 'idle' })
    savingRef.current = false
  }, [isOpen])

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target
    const field = stockMovementFormFields.find((candidate) => candidate === name)
    if (!field) return

    setFormData((previous) => ({ ...previous, [field]: value }))
    setTouched((previous) => ({ ...previous, [field]: true }))
    setErrors((previous) => ({ ...previous, [field]: validateStockMovementField(field, value) }))
    setSubmitState((current) => (current.status === 'error' ? { status: 'idle' } : current))
  }

  const handleBlur = (event: FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = event.target
    const field = stockMovementFormFields.find((candidate) => candidate === name)
    if (!field) return

    setTouched((previous) => ({ ...previous, [field]: true }))
    setErrors((previous) => ({ ...previous, [field]: validateStockMovementField(field, value) }))
  }

  const validateAll = () => {
    const nextErrors = validateStockMovementForm(formData)
    setErrors(nextErrors)
    setTouched(Object.fromEntries(stockMovementFormFields.map((field) => [field, true])))
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (savingRef.current || !validateAll()) return

    savingRef.current = true
    setSubmitState({ status: 'saving' })
    try {
      await onSave(buildStockMovementPayload(formData))
      setSubmitState({ status: 'idle' })
    } catch (error) {
      setSubmitState({
        status: 'error',
        message: getApiErrorMessage(
          error,
          'No se pudo registrar el movimiento de stock. Verifica los datos e inténtalo nuevamente.',
        ),
      })
    } finally {
      savingRef.current = false
      setSubmitState((current) => (current.status === 'saving' ? { status: 'idle' } : current))
    }
  }

  if (!isOpen) return null

  const fieldClassName = (field: StockMovementFormField) =>
    `w-full text-xs p-2.5 rounded-lg border bg-white ${
      touched[field] && errors[field] ? 'border-red-500 bg-red-50' : 'border-gray-200'
    } focus:outline-none focus:border-[#609b2e]`

  const hasRequiredOptions =
    activePeople.length > 0 && activeProducts.length > 0 && activeWarehouses.length > 0

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="stock-movement-modal-title"
        tabIndex={-1}
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-gray-100 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 id="stock-movement-modal-title" className="text-base font-bold text-gray-800">
            Registrar Movimiento de Stock
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario de movimiento"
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
              <label htmlFor="movement-type" className="mb-1 block text-xs font-bold text-gray-700">
                Tipo de movimiento *
              </label>
              <select
                id="movement-type"
                name="movementType"
                required
                value={formData.movementType}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.movementType && errors.movementType)}
                aria-describedby={touched.movementType && errors.movementType ? 'movement-type-error' : undefined}
                className={fieldClassName('movementType')}
              >
                <option value="">-- Seleccionar tipo --</option>
                {STOCK_MOVEMENT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              {touched.movementType && errors.movementType && (
                <p id="movement-type-error" className="mt-1 text-[10px] font-bold text-red-500">
                  {errors.movementType}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="movement-quantity" className="mb-1 block text-xs font-bold text-gray-700">
                Cantidad *
              </label>
              <input
                id="movement-quantity"
                name="quantity"
                type="number"
                min="1"
                step="1"
                required
                placeholder="1"
                value={formData.quantity}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.quantity && errors.quantity)}
                aria-describedby={touched.quantity && errors.quantity ? 'movement-quantity-error' : undefined}
                className={fieldClassName('quantity')}
              />
              {touched.quantity && errors.quantity && (
                <p id="movement-quantity-error" className="mt-1 text-[10px] font-bold text-red-500">
                  {errors.quantity}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="movement-product" className="mb-1 block text-xs font-bold text-gray-700">
                Producto *
              </label>
              <select
                id="movement-product"
                name="productId"
                required
                value={formData.productId}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.productId && errors.productId)}
                aria-describedby={touched.productId && errors.productId ? 'movement-product-error' : undefined}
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
                <p id="movement-product-error" className="mt-1 text-[10px] font-bold text-red-500">
                  {errors.productId}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="movement-warehouse" className="mb-1 block text-xs font-bold text-gray-700">
                Almacén *
              </label>
              <select
                id="movement-warehouse"
                name="warehouseId"
                required
                value={formData.warehouseId}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={Boolean(touched.warehouseId && errors.warehouseId)}
                aria-describedby={touched.warehouseId && errors.warehouseId ? 'movement-warehouse-error' : undefined}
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
                <p id="movement-warehouse-error" className="mt-1 text-[10px] font-bold text-red-500">
                  {errors.warehouseId}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="movement-person" className="mb-1 block text-xs font-bold text-gray-700">
              Persona responsable *
            </label>
            <select
              id="movement-person"
              name="personId"
              required
              value={formData.personId}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(touched.personId && errors.personId)}
              aria-describedby={touched.personId && errors.personId ? 'movement-person-error' : undefined}
              className={fieldClassName('personId')}
            >
              <option value="">-- Seleccionar persona --</option>
              {activePeople.map((person) => {
                const id = getEntityId(person)
                return (
                  <option key={id} value={id}>
                    {getPersonLabel(person)}
                  </option>
                )
              })}
            </select>
            {touched.personId && errors.personId && (
              <p id="movement-person-error" className="mt-1 text-[10px] font-bold text-red-500">
                {errors.personId}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="movement-reason" className="mb-1 block text-xs font-bold text-gray-700">
              Motivo *
            </label>
            <input
              id="movement-reason"
              name="reason"
              type="text"
              maxLength={200}
              required
              placeholder="Ej: Ingreso de mercadería por compra"
              value={formData.reason}
              onChange={handleChange}
              onBlur={handleBlur}
              aria-invalid={Boolean(touched.reason && errors.reason)}
              aria-describedby={touched.reason && errors.reason ? 'movement-reason-error' : undefined}
              className={fieldClassName('reason')}
            />
            {touched.reason && errors.reason && (
              <p id="movement-reason-error" className="mt-1 text-[10px] font-bold text-red-500">
                {errors.reason}
              </p>
            )}
          </div>

          {!hasRequiredOptions && (
            <p className="text-[11px] text-amber-700">
              Se requiere al menos una persona, un producto y un almacén activo para registrar el movimiento.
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
              {saving ? 'Guardando...' : 'Guardar Movimiento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
