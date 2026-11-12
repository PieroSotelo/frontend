export type EntityId = string | number

export interface Product {
  id?: EntityId
  _id?: string
  categoryId?: EntityId | null
  supplierId?: EntityId | null
  name?: string | null
  description?: string | null
  mediaUnit?: string | null
  unitPrice?: number
  quantity?: number
  expirationDate?: string | null
  state?: string | null
}

export interface ProductPayload {
  categoryId: EntityId | ''
  supplierId: EntityId | ''
  name: string
  description: string
  mediaUnit: string
  unitPrice: number
  quantity: number
  expirationDate: string
  state: string
}

export interface Supplier {
  id?: EntityId
  _id?: string
  commercialName?: string | null
  /** Backend compatibility aliases are retained as external contract fields. */
  commercialname?: string | null
  nombrecomercial?: string | null
  name?: string | null
  nombre?: string | null
  ruc?: string | null
  phone?: string | null
  email?: string | null
  'correo electrónico'?: string | null
  ubigeoCode?: string | null
  address?: string | null
  state?: string | null
}

export interface SupplierPayload {
  commercialName: string
  phone: string
  email: string
  ubigeoCode: string
  ruc: string
  address: string
}

export interface Person {
  id?: EntityId
  _id?: string
  ubigeo_code?: string | null
  ubigeoCode?: string | null
  name?: string | null
  last_name?: string | null
  lastName?: string | null
  document_type?: string | null
  documentType?: string | null
  document_number?: string | null
  documentNumber?: string | null
  phone?: string | null
  email?: string | null
  role?: string | null
  street?: string | null
  state?: string | null
  password?: string | null
}

export interface PersonPayload {
  ubigeo_code: string
  ubigeoCode?: string
  name: string
  last_name: string
  lastName?: string
  document_type: string
  documentType?: string
  document_number: string
  documentNumber?: string
  phone: string
  email: string
  role: string
  street: string
  state: string
  password?: string
}

export interface Category {
  id?: EntityId
  _id?: string
  name?: string | null
  /** Backend compatibility alias; internal identifiers remain in English. */
  nombre?: string | null
  description?: string | null
}
