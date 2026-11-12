import { useCallback, useEffect, useState } from 'react'
import { getCategories, getSuppliers } from '../services/productsService'
import type { Category, Supplier } from '../../../shared/types/api'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'

export const useProductOptions = (isOpen: boolean) => {
  const [categories, setCategories] = useState<Category[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loadingOptions, setLoadingOptions] = useState(isOpen)
  const [error, setError] = useState<string | null>(null)

  const fetchOptions = useCallback(async () => {
    if (!isOpen) return

    setLoadingOptions(true)
    setError(null)
    try {
      const [categoryResult, supplierResult] = await Promise.allSettled([
        getCategories(),
        getSuppliers(),
      ])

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
      setLoadingOptions(false)
    }
  }, [isOpen])

  useEffect(() => {
    void fetchOptions()
  }, [fetchOptions])

  return { categories, suppliers, loadingOptions, error, retry: fetchOptions }
}
