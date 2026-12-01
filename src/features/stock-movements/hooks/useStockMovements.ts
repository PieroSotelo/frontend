import { useCallback, useEffect, useRef, useState } from 'react'
import {
  createStockMovement as createStockMovementRequest,
  getPersons,
  getProducts,
  getStockMovements,
  getWarehouses,
} from '../services/stockMovementsService'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import type {
  Person,
  Product,
  StockMovement,
  StockMovementPayload,
  Warehouse,
} from '../../../shared/types/api'

export const useStockMovements = () => {
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [people, setPeople] = useState<Person[]>([])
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
      const [movementData, peopleData, productData, warehouseData] = await Promise.all([
        getStockMovements(),
        getPersons(),
        getProducts(),
        getWarehouses(),
      ])
      if (currentRequestId !== requestId.current) return false
      setMovements(movementData)
      setPeople(peopleData)
      setProducts(productData)
      setWarehouses(warehouseData)
      return true
    } catch (loadError) {
      if (currentRequestId !== requestId.current) return false
      console.error('Error al cargar los movimientos de stock:', loadError)
      setError(getApiErrorMessage(loadError, 'No se pudieron cargar los movimientos de stock.'))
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
    movements,
    people,
    products,
    warehouses,
    loading,
    error,
    loadData,
    createStockMovement: (payload: StockMovementPayload) => createStockMovementRequest(payload),
  }
}
