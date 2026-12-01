import { useCallback, useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import { useRequestGeneration } from '../../../shared/hooks/useRequestGeneration'
import {
  getExpiringProducts,
  getProductAnalytics,
  getProductSalesSummary,
} from '../services/productAnalyticsService'
import type {
  ExpiringProduct,
  ProductAnalytics,
  ProductSalesFilters,
  ProductSalesSummary,
} from '../services/productAnalyticsService'
import {
  buildProductSalesFilters,
  type SalesFilterState,
} from '../utils/productAnalyticsMetrics'

export const useProductAnalytics = (refreshKey = 0) => {
  const {
    nextRequestId: nextAnalyticsRequestId,
    isCurrentRequest: isCurrentAnalyticsRequest,
  } = useRequestGeneration()
  const {
    nextRequestId: nextExpiringRequestId,
    isCurrentRequest: isCurrentExpiringRequest,
  } = useRequestGeneration()
  const {
    nextRequestId: nextSalesRequestId,
    isCurrentRequest: isCurrentSalesRequest,
  } = useRequestGeneration()

  const [analytics, setAnalytics] = useState<ProductAnalytics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [expiringProducts, setExpiringProducts] = useState<ExpiringProduct[]>([])
  const [expiringDays, setExpiringDays] = useState(30)
  const [expiringLoading, setExpiringLoading] = useState(true)
  const [expiringError, setExpiringError] = useState('')
  const [sales, setSales] = useState<ProductSalesSummary[]>([])
  const [salesLoading, setSalesLoading] = useState(true)
  const [salesError, setSalesError] = useState('')
  const [salesFilters, setSalesFilters] = useState<SalesFilterState>({
    date_from: '',
    date_to: '',
    status: '',
  })
  const [salesRequestFilters, setSalesRequestFilters] = useState<ProductSalesFilters>({})
  const [salesFilterError, setSalesFilterError] = useState('')

  const loadAnalytics = useCallback(async () => {
    const requestId = nextAnalyticsRequestId()
    setLoading(true)
    setError('')
    try {
      const result = await getProductAnalytics()
      if (!isCurrentAnalyticsRequest(requestId)) return
      setAnalytics(result)
    } catch (loadError) {
      if (!isCurrentAnalyticsRequest(requestId)) return
      console.error('Error al cargar los indicadores analíticos de productos:', loadError)
      setError(getApiErrorMessage(loadError, 'No se pudieron cargar los indicadores de productos.'))
    } finally {
      if (isCurrentAnalyticsRequest(requestId)) setLoading(false)
    }
  }, [isCurrentAnalyticsRequest, nextAnalyticsRequestId])

  const loadExpiringProducts = useCallback(async () => {
    const requestId = nextExpiringRequestId()
    setExpiringLoading(true)
    setExpiringError('')
    try {
      const result = await getExpiringProducts(expiringDays)
      if (!isCurrentExpiringRequest(requestId)) return
      setExpiringProducts(result)
    } catch (loadError) {
      if (!isCurrentExpiringRequest(requestId)) return
      console.error('Error al cargar los productos próximos a vencer:', loadError)
      setExpiringError(getApiErrorMessage(loadError, 'No se pudieron cargar los productos próximos a vencer.'))
    } finally {
      if (isCurrentExpiringRequest(requestId)) setExpiringLoading(false)
    }
  }, [expiringDays, isCurrentExpiringRequest, nextExpiringRequestId])

  const loadSales = useCallback(async () => {
    const requestId = nextSalesRequestId()
    setSalesLoading(true)
    setSalesError('')
    try {
      const result = await getProductSalesSummary(salesRequestFilters)
      if (!isCurrentSalesRequest(requestId)) return
      setSales(result)
    } catch (loadError) {
      if (!isCurrentSalesRequest(requestId)) return
      console.error('Error al cargar el resumen de ventas por producto:', loadError)
      setSalesError(getApiErrorMessage(loadError, 'No se pudo cargar el resumen de ventas.'))
    } finally {
      if (isCurrentSalesRequest(requestId)) setSalesLoading(false)
    }
  }, [isCurrentSalesRequest, nextSalesRequestId, salesRequestFilters])

  useEffect(() => {
    void loadAnalytics()
  }, [loadAnalytics, refreshKey])

  useEffect(() => {
    void loadExpiringProducts()
  }, [loadExpiringProducts, refreshKey])

  useEffect(() => {
    void loadSales()
  }, [loadSales, refreshKey])

  const handleSalesFilterChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setSalesFilters((current) => ({ ...current, [name]: value }))
  }

  const handleSalesSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const { error: validationError, filters } = buildProductSalesFilters(salesFilters)
    setSalesFilterError(validationError)
    if (filters) {
      setSalesRequestFilters(filters)
    }
  }

  const refreshAll = () => {
    void loadAnalytics()
    void loadExpiringProducts()
    void loadSales()
  }

  return {
    analytics,
    loading,
    error,
    expiringProducts,
    expiringDays,
    setExpiringDays,
    expiringLoading,
    expiringError,
    sales,
    salesLoading,
    salesError,
    salesFilters,
    salesFilterError,
    loadAnalytics,
    loadExpiringProducts,
    loadSales,
    refreshAll,
    handleSalesFilterChange,
    handleSalesSearch,
  }
}
