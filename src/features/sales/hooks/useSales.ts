import { useCallback, useEffect, useRef, useState } from 'react'
import {
  getPersons,
  getProducts,
  getSaleOrders,
  getWarehouses,
  createSaleOrder,
} from '../services/salesService'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import type { Person, Product, SaleOrder, SaleOrderPayload, Warehouse } from '../../../shared/types/api'

export type RegisterSaleResult =
  | { ok: true; refreshed: boolean }
  | { ok: false; message: string }

export const useSales = () => {
  const [sales, setSales] = useState<SaleOrder[]>([])
  const [people, setPeople] = useState<Person[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saveError, setSaveError] = useState('')
  const requestId = useRef(0)

  const loadData = useCallback(async () => {
    const currentRequestId = ++requestId.current
    setLoading(true)
    setError('')
    try {
      const [saleData, peopleData, productData, warehouseData] = await Promise.all([
        getSaleOrders(),
        getPersons(),
        getProducts(),
        getWarehouses(),
      ])
      if (currentRequestId !== requestId.current) return false
      setSales(saleData)
      setPeople(peopleData)
      setProducts(productData)
      setWarehouses(warehouseData)
      return true
    } catch (loadError) {
      if (currentRequestId !== requestId.current) return false
      console.error('Error al cargar las ventas y sus opciones:', loadError)
      setError(getApiErrorMessage(loadError, 'No se pudieron cargar las ventas.'))
      return false
    } finally {
      if (currentRequestId === requestId.current) setLoading(false)
    }
  }, [])

  const registerSale = useCallback(async (payload: SaleOrderPayload): Promise<RegisterSaleResult> => {
    setSaveError('')
    try {
      await createSaleOrder(payload)
      const refreshed = await loadData()
      return { ok: true, refreshed }
    } catch (err) {
      const message = getApiErrorMessage(err, 'No se pudo registrar la venta.')
      setSaveError(message)
      return { ok: false, message }
    }
  }, [loadData])

  useEffect(() => {
    void loadData()
    return () => {
      requestId.current += 1
    }
  }, [loadData])

  return { sales, people, products, warehouses, loading, error, saveError, loadData, registerSale }
}
