import { useCallback, useEffect, useRef, useState } from 'react'
import {
  createStock as createStockRequest,
  getProducts,
  getStocks,
  getWarehouses,
} from '../services/stockService'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import type { Product, Stock, StockPayload, Warehouse } from '../../../shared/types/api'

export const useStock = () => {
  const [stocks, setStocks] = useState<Stock[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const requestId = useRef(0)

  const loadData = useCallback(async () => {
    const currentRequestId = ++requestId.current
    setLoading(true)
    setError('')
    try {
      const [stockData, productData, warehouseData] = await Promise.all([
        getStocks(),
        getProducts(),
        getWarehouses(),
      ])
      if (currentRequestId !== requestId.current) return false
      setStocks(stockData)
      setProducts(productData)
      setWarehouses(warehouseData)
      return true
    } catch (loadError) {
      if (currentRequestId !== requestId.current) return false
      console.error('Error al cargar los registros de stock:', loadError)
      setError(getApiErrorMessage(loadError, 'No se pudo cargar el stock desde la API.'))
      return false
    } finally {
      if (currentRequestId === requestId.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadData()
    return () => {
      requestId.current += 1
    }
  }, [loadData])

  return {
    stocks,
    products,
    warehouses,
    loading,
    error,
    loadData,
    createStock: (payload: StockPayload) => createStockRequest(payload),
  }
}
