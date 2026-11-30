import api from './axiosConfig'
import type {
  Person,
  PersonPayload,
  Product,
  ProductPayload,
  SaleOrder,
  SaleOrderPayload,
  Supplier,
  SupplierPayload,
  Stock,
  StockMovement,
  StockMovementPayload,
  StockPayload,
  Warehouse,
  WarehousePayload,
} from '../types/api'
import {
  parseCategories,
  parsePersonResponse,
  parsePersons,
  parseProductResponse,
  parseProducts,
  parseSaleOrderResponse,
  parseSaleOrders,
  parseSupplierResponse,
  parseSuppliers,
  parseStockMovementResponse,
  parseStockMovements,
  parseStockResponse,
  parseStocks,
  parseWarehouseResponse,
  parseWarehouses,
} from './responseParsers'
import { encodePathSegment } from './pathSegments'
import { ACTIVE_STATE, PERSON_ROLE } from '../constants/domain'

// Endpoints de Productos
const toProductApiPayload = (productData: ProductPayload): ProductPayload => ({
  ...productData,
  expirationDate: /^\d{4}-\d{2}-\d{2}$/.test(productData.expirationDate)
    ? `${productData.expirationDate}T00:00:00`
    : productData.expirationDate,
})

export const getProducts = async (): Promise<Product[]> => {
  const response = await api.get<unknown>('/api/products')
  return parseProducts(response.data, 'GET /api/products')
}

export const createProduct = async (productData: ProductPayload): Promise<Product> => {
  const response = await api.post<unknown>('/api/products', toProductApiPayload(productData))
  return parseProductResponse(response.data, 'POST /api/products')
}

export const updateProduct = async (id: string | number, productData: ProductPayload): Promise<Product> => {
  const pathId = encodePathSegment(id)
  const response = await api.put<unknown>(`/api/products/${pathId}`, toProductApiPayload(productData))
  return parseProductResponse(response.data, `PUT /api/products/${pathId}`)
}

export const deleteProduct = async (id: string | number): Promise<Product> => {
  const pathId = encodePathSegment(id)
  const response = await api.patch<unknown>(`/api/products/${pathId}/delete`)
  return parseProductResponse(response.data, `PATCH /api/products/${pathId}/delete`)
}

export const restoreProduct = async (id: string | number): Promise<Product> => {
  const pathId = encodePathSegment(id)
  const response = await api.patch<unknown>(`/api/products/${pathId}/restore`)
  return parseProductResponse(response.data, `PATCH /api/products/${pathId}/restore`)
}

// Endpoints dinámicos de MongoDB para Categorías y Proveedores
export const getCategories = async () => {
  const response = await api.get<unknown>('/api/categories')
  return parseCategories(response.data, 'GET /api/categories')
}

export const getSuppliers = async (): Promise<Supplier[]> => {
  const response = await api.get<unknown>('/api/suppliers')
  return parseSuppliers(response.data, 'GET /api/suppliers')
}

export const createSupplier = async (supplierData: SupplierPayload): Promise<Supplier> => {
  const response = await api.post<unknown>('/api/suppliers', supplierData)
  return parseSupplierResponse(response.data, 'POST /api/suppliers')
}

export const updateSupplier = async (id: string | number, supplierData: SupplierPayload): Promise<Supplier> => {
  const pathId = encodePathSegment(id)
  const response = await api.put<unknown>(`/api/suppliers/${pathId}`, supplierData)
  return parseSupplierResponse(response.data, `PUT /api/suppliers/${pathId}`)
}

export const deleteSupplier = async (id: string | number): Promise<Supplier> => {
  const pathId = encodePathSegment(id)
  const response = await api.patch<unknown>(`/api/suppliers/${pathId}/delete`)
  return parseSupplierResponse(response.data, `PATCH /api/suppliers/${pathId}/delete`)
}

export const restoreSupplier = async (id: string | number): Promise<Supplier> => {
  const pathId = encodePathSegment(id)
  const response = await api.patch<unknown>(`/api/suppliers/${pathId}/restore`)
  return parseSupplierResponse(response.data, `PATCH /api/suppliers/${pathId}/restore`)
}

// Endpoints de Almacenes
export const getWarehouses = async (): Promise<Warehouse[]> => {
  const response = await api.get<unknown>('/api/warehouses')
  return parseWarehouses(response.data, 'GET /api/warehouses')
}

export const createWarehouse = async (warehouseData: WarehousePayload): Promise<Warehouse> => {
  const response = await api.post<unknown>('/api/warehouses', warehouseData)
  return parseWarehouseResponse(response.data, 'POST /api/warehouses')
}

export const updateWarehouse = async (
  id: string | number,
  warehouseData: WarehousePayload,
): Promise<Warehouse> => {
  const pathId = encodePathSegment(id)
  const response = await api.put<unknown>(`/api/warehouses/${pathId}`, warehouseData)
  return parseWarehouseResponse(response.data, `PUT /api/warehouses/${pathId}`)
}

export const deleteWarehouse = async (id: string | number): Promise<Warehouse> => {
  const pathId = encodePathSegment(id)
  const response = await api.patch<unknown>(`/api/warehouses/${pathId}/delete`)
  return parseWarehouseResponse(response.data, `PATCH /api/warehouses/${pathId}/delete`)
}

export const restoreWarehouse = async (id: string | number): Promise<Warehouse> => {
  const pathId = encodePathSegment(id)
  const response = await api.patch<unknown>(`/api/warehouses/${pathId}/restore`)
  return parseWarehouseResponse(response.data, `PATCH /api/warehouses/${pathId}/restore`)
}

// Endpoints transaccionales
export const getSaleOrders = async (): Promise<SaleOrder[]> => {
  const response = await api.get<unknown>('/api/sale-orders')
  return parseSaleOrders(response.data, 'GET /api/sale-orders')
}

export const createSaleOrder = async (payload: SaleOrderPayload): Promise<SaleOrder> => {
  const response = await api.post<unknown>('/api/sale-orders', payload)
  return parseSaleOrderResponse(response.data, 'POST /api/sale-orders')
}

export const getStocks = async (): Promise<Stock[]> => {
  const response = await api.get<unknown>('/api/stocks')
  return parseStocks(response.data, 'GET /api/stocks')
}

export const createStock = async (payload: StockPayload): Promise<Stock> => {
  const response = await api.post<unknown>('/api/stocks', payload)
  return parseStockResponse(response.data, 'POST /api/stocks')
}

export const updateStock = async (id: number, payload: StockPayload): Promise<Stock> => {
  const pathId = encodePathSegment(id)
  const response = await api.put<unknown>(`/api/stocks/${pathId}`, payload)
  return parseStockResponse(response.data, `PUT /api/stocks/${pathId}`)
}

export const getStockMovements = async (): Promise<StockMovement[]> => {
  const response = await api.get<unknown>('/api/v1/stock-movements')
  return parseStockMovements(response.data, 'GET /api/v1/stock-movements')
}

export const createStockMovement = async (payload: StockMovementPayload): Promise<StockMovement> => {
  const response = await api.post<unknown>('/api/v1/stock-movements', payload)
  return parseStockMovementResponse(response.data, 'POST /api/v1/stock-movements')
}

// Endpoints de Personas
const toPersonApiPayload = (personData: PersonPayload): Omit<Person, 'id' | '_id'> => ({
  ubigeoCode: personData.ubigeo_code ?? personData.ubigeoCode ?? '',
  name: personData.name,
  lastName: personData.last_name ?? personData.lastName ?? '',
  documentType: personData.document_type ?? personData.documentType ?? 'DNI',
  documentNumber: personData.document_number ?? personData.documentNumber ?? '',
  phone: personData.phone ?? '',
  email: personData.email ?? '',
  role: personData.role ?? PERSON_ROLE.CLIENT,
  street: personData.street ?? '',
  state: personData.state ?? ACTIVE_STATE,
  ...(personData.password ? { password: personData.password } : {}),
});

export const getPersons = async (): Promise<Person[]> => {
  const response = await api.get<unknown>('/api/people')
  return parsePersons(response.data, 'GET /api/people')
}

export const exportPersonsExcel = async (): Promise<Blob> => {
  const response = await api.get<Blob>('/api/people/export/excel', { responseType: 'blob' })
  return response.data
}

export const createPerson = async (personData: PersonPayload): Promise<Person> => {
  const response = await api.post<unknown>('/api/people/save', toPersonApiPayload(personData))
  return parsePersonResponse(response.data, 'POST /api/people/save')
}

export const updatePerson = async (id: string | number, personData: PersonPayload): Promise<Person> => {
  const pathId = encodePathSegment(id)
  const response = await api.put<unknown>(`/api/people/update/${pathId}`, toPersonApiPayload(personData))
  return parsePersonResponse(response.data, `PUT /api/people/update/${pathId}`)
}

export const deletePerson = async (id: string | number): Promise<Person> => {
  const pathId = encodePathSegment(id)
  const response = await api.patch<unknown>(`/api/people/delete/${pathId}`)
  return parsePersonResponse(response.data, `PATCH /api/people/delete/${pathId}`)
}

export const restorePerson = async (id: string | number): Promise<Person> => {
  const pathId = encodePathSegment(id)
  const response = await api.patch<unknown>(`/api/people/restore/${pathId}`)
  return parsePersonResponse(response.data, `PATCH /api/people/restore/${pathId}`)
}