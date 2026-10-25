import api from './axiosConfig'
import type { EntityPayload, Person, Product, Supplier } from '../types/api'

// Endpoints de Productos
export const getProducts = async (): Promise<Product[]> => {
  const response = await api.get<Product[]>('/api/products')
  return response.data
}

export const createProduct = async (productData: EntityPayload): Promise<Product> => {
  const response = await api.post<Product>('/api/products', productData)
  return response.data
}

export const updateProduct = async (id: string | number, productData: EntityPayload): Promise<Product> => {
  const response = await api.put<Product>(`/api/products/${id}`, productData)
  return response.data
}

export const deleteProduct = async (id: string | number): Promise<Product> => {
  const response = await api.patch<Product>(`/api/products/${id}/delete`)
  return response.data
}

export const restoreProduct = async (id: string | number): Promise<Product> => {
  const response = await api.patch<Product>(`/api/products/${id}/restore`)
  return response.data
}

// Endpoints dinámicos de MongoDB para Categorías y Proveedores
export const getCategories = async (): Promise<unknown[]> => {
  const response = await api.get<unknown[]>('/api/categories')
  return response.data
}

export const getSuppliers = async (): Promise<Supplier[]> => {
  const response = await api.get<Supplier[]>('/api/suppliers')
  return response.data
}

export const createSupplier = async (supplierData: EntityPayload): Promise<Supplier> => {
  const response = await api.post<Supplier>('/api/suppliers', supplierData)
  return response.data
}

export const updateSupplier = async (id: string | number, supplierData: EntityPayload): Promise<Supplier> => {
  const response = await api.put<Supplier>(`/api/suppliers/${id}`, supplierData)
  return response.data
}

export const deleteSupplier = async (id: string | number): Promise<Supplier> => {
  const response = await api.patch<Supplier>(`/api/suppliers/${id}/delete`)
  return response.data
}

export const restoreSupplier = async (id: string | number): Promise<Supplier> => {
  const response = await api.patch<Supplier>(`/api/suppliers/${id}/restore`)
  return response.data
}

// Endpoints de Personas
const toPersonApiPayload = (personData: Person): EntityPayload => ({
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
  const response = await api.get<Person[]>('/api/person')
  return response.data
}

export const createPerson = async (personData: Person): Promise<Person> => {
  const response = await api.post<Person>('/api/person/save', toPersonApiPayload(personData))
  return response.data
}

export const updatePerson = async (id: string | number, personData: Person): Promise<Person> => {
  const response = await api.put<Person>(`/api/person/update/${id}`, toPersonApiPayload(personData))
  return response.data
}

export const deletePerson = async (id: string | number): Promise<Person> => {
  const response = await api.patch<Person>(`/api/person/delete/${id}`)
  return response.data
}

export const restorePerson = async (id: string | number): Promise<Person> => {
  const response = await api.patch<Person>(`/api/person/restore/${id}`)
  return response.data
}