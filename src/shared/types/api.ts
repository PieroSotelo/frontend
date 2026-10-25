export interface Product {
  id?: string | number
  _id?: string
  name?: string
  quantity?: number
  [key: string]: unknown
}

export interface Supplier {
  id?: string | number
  _id?: string
  state?: string
  name?: string
  [key: string]: unknown
}

export interface Person {
  id?: string | number
  _id?: string
  ubigeo_code?: string
  ubigeoCode?: string
  name?: string
  last_name?: string
  lastName?: string
  document_type?: string
  documentType?: string
  document_number?: string
  documentNumber?: string
  phone?: string
  email?: string
  role?: string
  street?: string
  state?: string
  password?: string
  [key: string]: unknown
}

export type EntityPayload = Record<string, unknown>
