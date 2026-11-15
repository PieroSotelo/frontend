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

export interface Warehouse {
  id?: EntityId
  _id?: string
  name?: string | null
  address?: string | null
  ubigeoCode?: string | null
  state?: string | null
}

export interface WarehousePayload {
  name: string
  address: string
  ubigeoCode: string
}

export interface SaleOrderItem {
  id?: number
  productId?: EntityId
  quantity?: number
  unitPrice?: number
  subTotal?: number
}

export interface SaleOrder {
  id?: number
  personId?: EntityId
  warehouseId?: EntityId
  saleOrderDate?: string | null
  status?: string | null
  total?: number
  deliveryType?: string | null
  paymentMethod?: string | null
  notes?: string | null
  items?: SaleOrderItem[] | null
}

export interface SaleOrderPayload {
  personId: string
  warehouseId: string
  deliveryType: string
  paymentMethod: string
  notes: string
  items: Array<{ productId: string; quantity: number }>
}

export interface Stock {
  id?: number
  productId?: EntityId
  warehouseId?: EntityId
  quantity?: number
  lastUpdate?: string | null
  status?: string | null
}

export interface StockPayload {
  productId: string
  warehouseId: string
  quantity: number
  status: string
}

export interface StockMovement {
  id?: number
  orderDetailsId?: number | null
  movementType?: string | null
  quantity?: number
  reason?: string | null
  movementDate?: string | null
  personId?: EntityId | null
  productId?: EntityId
  warehouseId?: EntityId
}

export interface StockMovementPayload {
  movementType: string
  quantity: number
  reason: string
  personId: string
  productId: string
  warehouseId: string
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
