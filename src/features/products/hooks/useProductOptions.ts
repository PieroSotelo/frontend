import { useCallback, useEffect, useRef, useState } from 'react'
import { getCategories, getSuppliers } from '../services/productsService'
import type { Category, Supplier } from '../../../shared/types/api'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'

export const useProductOptions = (isOpen: boolean) => {
  const [categories, setCategories] = useState<Category[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loadingOptions, setLoadingOptions] = useState(isOpen)
  const [error, setError] = useState<string | null>(null)
  const requestId = useRef(0)

  const fetchOptions = useCallback(async () => {
    if (!isOpen) return

    const currentRequestId = ++requestId.current
    setLoadingOptions(true)
    setError(null)
    try {
      const [categoryResult, supplierResult] = await Promise.allSettled([
        getCategories(),
        getSuppliers(),
      ])
      if (currentRequestId !== requestId.current) return

      const errors: string[] = []

      if (categoryResult.status === 'fulfilled') {
        setCategories(categoryResult.value)
      } else {
        console.error('Error al cargar categorías:', categoryResult.reason)
        setCategories([])
        errors.push(getApiErrorMessage(categoryResult.reason, 'No se pudieron cargar las categorías.'))
      }

      if (supplierResult.status === 'fulfilled') {
        setSuppliers(supplierResult.value)
      } else {
        console.error('Error al cargar proveedores:', supplierResult.reason)
        setSuppliers([])
        errors.push(getApiErrorMessage(supplierResult.reason, 'No se pudieron cargar los proveedores.'))
      }

      if (errors.length > 0) setError(errors.join(' '))
    } finally {
      if (currentRequestId === requestId.current) setLoadingOptions(false)
    }
  }, [isOpen])

  useEffect(() => {
    void fetchOptions()
    return () => {
      requestId.current += 1
    }
  }, [fetchOptions])

  return { categories, suppliers, loadingOptions, error, retry: fetchOptions }
}
