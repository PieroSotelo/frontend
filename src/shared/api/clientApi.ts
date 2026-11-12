import api from './axiosConfig'
import type {
  Person,
  PersonPayload,
  Product,
  ProductPayload,
  Supplier,
  SupplierPayload,
} from '../types/api'
import {
  parseCategories,
  parsePersonResponse,
  parsePersons,
  parseProductResponse,
  parseProducts,
  parseSupplierResponse,
  parseSuppliers,
} from './responseParsers'

// Endpoints de Productos
export const getProducts = async (): Promise<Product[]> => {
  const response = await api.get<unknown>('/api/products')
  return parseProducts(response.data, 'GET /api/products')
}

export const createProduct = async (productData: ProductPayload): Promise<Product> => {
  const response = await api.post<unknown>('/api/products', productData)
  return parseProductResponse(response.data, 'POST /api/products')
}

export const updateProduct = async (id: string | number, productData: ProductPayload): Promise<Product> => {
  const response = await api.put<unknown>(`/api/products/${id}`, productData)
  return parseProductResponse(response.data, `PUT /api/products/${id}`)
}

export const deleteProduct = async (id: string | number): Promise<Product> => {
  const response = await api.patch<unknown>(`/api/products/${id}/delete`)
  return parseProductResponse(response.data, `PATCH /api/products/${id}/delete`)
}

export const restoreProduct = async (id: string | number): Promise<Product> => {
  const response = await api.patch<unknown>(`/api/products/${id}/restore`)
  return parseProductResponse(response.data, `PATCH /api/products/${id}/restore`)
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
  const response = await api.put<unknown>(`/api/suppliers/${id}`, supplierData)
  return parseSupplierResponse(response.data, `PUT /api/suppliers/${id}`)
}

export const deleteSupplier = async (id: string | number): Promise<Supplier> => {
  const response = await api.patch<unknown>(`/api/suppliers/${id}/delete`)
  return parseSupplierResponse(response.data, `PATCH /api/suppliers/${id}/delete`)
}

export const restoreSupplier = async (id: string | number): Promise<Supplier> => {
  const response = await api.patch<unknown>(`/api/suppliers/${id}/restore`)
  return parseSupplierResponse(response.data, `PATCH /api/suppliers/${id}/restore`)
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
  role: personData.role ?? 'CLI',
  street: personData.street ?? '',
  state: personData.state ?? 'A',
  ...(personData.password ? { password: personData.password } : {}),
});

export const getPersons = async (): Promise<Person[]> => {
  const response = await api.get<unknown>('/api/person')
  return parsePersons(response.data, 'GET /api/person')
}

export const createPerson = async (personData: PersonPayload): Promise<Person> => {
  const response = await api.post<unknown>('/api/person/save', toPersonApiPayload(personData))
  return parsePersonResponse(response.data, 'POST /api/person/save')
}

export const updatePerson = async (id: string | number, personData: PersonPayload): Promise<Person> => {
  const response = await api.put<unknown>(`/api/person/update/${id}`, toPersonApiPayload(personData))
  return parsePersonResponse(response.data, `PUT /api/person/update/${id}`)
}

export const deletePerson = async (id: string | number): Promise<Person> => {
  const response = await api.patch<unknown>(`/api/person/delete/${id}`)
  return parsePersonResponse(response.data, `PATCH /api/person/delete/${id}`)
}

export const restorePerson = async (id: string | number): Promise<Person> => {
  const response = await api.patch<unknown>(`/api/person/restore/${id}`)
  return parsePersonResponse(response.data, `PATCH /api/person/restore/${id}`)
}