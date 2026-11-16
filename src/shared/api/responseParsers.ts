import type {
  Category,
  EntityId,
  Person,
  Product,
  SaleOrder,
  SaleOrderItem,
  Stock,
  StockMovement,
  Supplier,
  Warehouse,
} from '../types/api'

type JsonObject = Record<string, unknown>
type OptionalStringField = string | null | undefined

const invalidContract = (endpoint: string, path: string, expected: string): never => {
  throw new Error(`Contrato inválido en ${endpoint} (${path}): se esperaba ${expected}.`)
}

const asObject = (value: unknown, endpoint: string, path: string): JsonObject => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return invalidContract(endpoint, path, 'un objeto')
  }
  return value as JsonObject
}

const optionalString = (
  object: JsonObject,
  field: string,
  endpoint: string,
  path: string,
): OptionalStringField => {
  const value = object[field]
  if (typeof value === 'string') return value
  if (value === null) return null
  if (value === undefined) return undefined
  return invalidContract(endpoint, `${path}.${field}`, 'una cadena o null')
}

const optionalId = (
  object: JsonObject,
  field: string,
  endpoint: string,
  path: string,
): EntityId | undefined => {
  const value = object[field]
  if (value === undefined) return undefined
  if (typeof value === 'string' || (typeof value === 'number' && Number.isFinite(value))) return value
  return invalidContract(endpoint, `${path}.${field}`, 'un identificador de texto o numérico')
}

const optionalRelatedId = (
  object: JsonObject,
  field: string,
  endpoint: string,
  path: string,
): EntityId | null | undefined => {
  if (object[field] === null) return null
  return optionalId(object, field, endpoint, path)
}

const optionalNumber = (
  object: JsonObject,
  field: string,
  endpoint: string,
  path: string,
): number | undefined => {
  const value = object[field]
  if (value === undefined) return undefined
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) {
    return Number(value)
  }
  return invalidContract(endpoint, `${path}.${field}`, 'un número finito')
}

const optionalNumericId = (
  object: JsonObject,
  field: string,
  endpoint: string,
  path: string,
): number | undefined => {
  const value = object[field]
  if (value === undefined) return undefined
  if (typeof value === 'number' && Number.isInteger(value)) return value
  if (typeof value === 'string' && /^\d+$/.test(value)) return Number(value)
  return invalidContract(endpoint, `${path}.${field}`, 'un identificador numérico')
}

const ensureIdentified = (
  object: JsonObject,
  id: EntityId | undefined,
  endpoint: string,
  path: string,
): void => {
  const mongoId = optionalString(object, '_id', endpoint, path)
  if (
    (id === undefined || (typeof id === 'string' && id.trim() === '')) &&
    (typeof mongoId !== 'string' || mongoId.length === 0)
  ) {
    invalidContract(endpoint, path, 'un objeto con id o _id')
  }
}

const parseProduct = (value: unknown, endpoint: string, path: string): Product => {
  const object = asObject(value, endpoint, path)
  const id = optionalId(object, 'id', endpoint, path)
  const mongoId = optionalString(object, '_id', endpoint, path)
  ensureIdentified(object, id, endpoint, path)

  return {
    id,
    _id: mongoId ?? undefined,
    categoryId: optionalRelatedId(object, 'categoryId', endpoint, path),
    supplierId: optionalRelatedId(object, 'supplierId', endpoint, path),
    name: optionalString(object, 'name', endpoint, path),
    description: optionalString(object, 'description', endpoint, path),
    mediaUnit: optionalString(object, 'mediaUnit', endpoint, path),
    unitPrice: optionalNumber(object, 'unitPrice', endpoint, path),
    quantity: optionalNumber(object, 'quantity', endpoint, path),
    expirationDate: optionalString(object, 'expirationDate', endpoint, path),
    state: optionalString(object, 'state', endpoint, path),
  }
}

const parseSupplier = (value: unknown, endpoint: string, path: string): Supplier => {
  const object = asObject(value, endpoint, path)
  const id = optionalId(object, 'id', endpoint, path)
  const mongoId = optionalString(object, '_id', endpoint, path)
  ensureIdentified(object, id, endpoint, path)

  return {
    id,
    _id: mongoId ?? undefined,
    commercialName: optionalString(object, 'commercialName', endpoint, path),
    commercialname: optionalString(object, 'commercialname', endpoint, path),
    nombrecomercial: optionalString(object, 'nombrecomercial', endpoint, path),
    name: optionalString(object, 'name', endpoint, path),
    nombre: optionalString(object, 'nombre', endpoint, path),
    ruc: optionalString(object, 'ruc', endpoint, path),
    phone: optionalString(object, 'phone', endpoint, path),
    email: optionalString(object, 'email', endpoint, path),
    'correo electrónico': optionalString(object, 'correo electrónico', endpoint, path),
    ubigeoCode: optionalString(object, 'ubigeoCode', endpoint, path),
    address: optionalString(object, 'address', endpoint, path),
    state: optionalString(object, 'state', endpoint, path),
  }
}

const parseWarehouse = (value: unknown, endpoint: string, path: string): Warehouse => {
  const object = asObject(value, endpoint, path)
  const id = optionalId(object, 'id', endpoint, path)
  const mongoId = optionalString(object, '_id', endpoint, path)
  ensureIdentified(object, id, endpoint, path)

  return {
    id,
    _id: mongoId ?? undefined,
    name: optionalString(object, 'name', endpoint, path),
    address: optionalString(object, 'address', endpoint, path),
    ubigeoCode: optionalString(object, 'ubigeoCode', endpoint, path),
    state: optionalString(object, 'state', endpoint, path),
  }
}

const parsePerson = (value: unknown, endpoint: string, path: string): Person => {
  const object = asObject(value, endpoint, path)
  const id = optionalId(object, 'id', endpoint, path)
  const mongoId = optionalString(object, '_id', endpoint, path)
  ensureIdentified(object, id, endpoint, path)

  return {
    id,
    _id: mongoId ?? undefined,
    ubigeo_code: optionalString(object, 'ubigeo_code', endpoint, path),
    ubigeoCode: optionalString(object, 'ubigeoCode', endpoint, path),
    name: optionalString(object, 'name', endpoint, path),
    last_name: optionalString(object, 'last_name', endpoint, path),
    lastName: optionalString(object, 'lastName', endpoint, path),
    document_type: optionalString(object, 'document_type', endpoint, path),
    documentType: optionalString(object, 'documentType', endpoint, path),
    document_number: optionalString(object, 'document_number', endpoint, path),
    documentNumber: optionalString(object, 'documentNumber', endpoint, path),
    phone: optionalString(object, 'phone', endpoint, path),
    email: optionalString(object, 'email', endpoint, path),
    role: optionalString(object, 'role', endpoint, path),
    street: optionalString(object, 'street', endpoint, path),
    state: optionalString(object, 'state', endpoint, path),
    password: optionalString(object, 'password', endpoint, path),
  }
}

const parseCategory = (value: unknown, endpoint: string, path: string): Category => {
  const object = asObject(value, endpoint, path)
  const id = optionalId(object, 'id', endpoint, path)
  const mongoId = optionalString(object, '_id', endpoint, path)
  const name = optionalString(object, 'name', endpoint, path)
  const localizedName = optionalString(object, 'nombre', endpoint, path)
  const description = optionalString(object, 'description', endpoint, path)

  if (
    (id === undefined && (typeof mongoId !== 'string' || mongoId.length === 0)) &&
    !name &&
    !localizedName &&
    !description
  ) {
    invalidContract(endpoint, path, 'una categoría con identificador o nombre')
  }

  return {
    id,
    _id: mongoId ?? undefined,
    name,
    nombre: localizedName,
    description,
  }
}

const parseSaleOrderItem = (value: unknown, endpoint: string, path: string): SaleOrderItem => {
  const object = asObject(value, endpoint, path)
  return {
    id: optionalNumericId(object, 'id', endpoint, path),
    productId: optionalId(object, 'productId', endpoint, path),
    quantity: optionalNumber(object, 'quantity', endpoint, path),
    unitPrice: optionalNumber(object, 'unitPrice', endpoint, path),
    subTotal: optionalNumber(object, 'subTotal', endpoint, path),
  }
}

const parseSaleOrder = (value: unknown, endpoint: string, path: string): SaleOrder => {
  const object = asObject(value, endpoint, path)
  const id = optionalNumericId(object, 'id', endpoint, path)
  if (id === undefined) invalidContract(endpoint, `${path}.id`, 'un identificador numérico')
  const rawItems = object.items
  if (rawItems !== undefined && rawItems !== null && !Array.isArray(rawItems)) {
    invalidContract(endpoint, `${path}.items`, 'un arreglo o null')
  }
  const items: SaleOrderItem[] | null | undefined = Array.isArray(rawItems)
    ? rawItems.map((item, index) => parseSaleOrderItem(item, endpoint, `${path}.items[${index}]`))
    : rawItems === null
      ? null
      : undefined
  return {
    id,
    personId: optionalId(object, 'personId', endpoint, path),
    warehouseId: optionalId(object, 'warehouseId', endpoint, path),
    saleOrderDate: optionalString(object, 'saleOrderDate', endpoint, path),
    status: optionalString(object, 'status', endpoint, path),
    total: optionalNumber(object, 'total', endpoint, path),
    deliveryType: optionalString(object, 'deliveryType', endpoint, path),
    paymentMethod: optionalString(object, 'paymentMethod', endpoint, path),
    notes: optionalString(object, 'notes', endpoint, path),
    items,
  }
}

const parseStock = (value: unknown, endpoint: string, path: string): Stock => {
  const object = asObject(value, endpoint, path)
  const id = optionalNumericId(object, 'id', endpoint, path)
  if (id === undefined) invalidContract(endpoint, `${path}.id`, 'un identificador numérico')
  return {
    id,
    productId: optionalId(object, 'productId', endpoint, path),
    warehouseId: optionalId(object, 'warehouseId', endpoint, path),
    quantity: optionalNumber(object, 'quantity', endpoint, path),
    lastUpdate: optionalString(object, 'lastUpdate', endpoint, path),
    status: optionalString(object, 'status', endpoint, path),
  }
}

const parseStockMovement = (value: unknown, endpoint: string, path: string): StockMovement => {
  const object = asObject(value, endpoint, path)
  const id = optionalNumericId(object, 'id', endpoint, path)
  if (id === undefined) invalidContract(endpoint, `${path}.id`, 'un identificador numérico')
  const rawOrderDetailsId = object.orderDetailsId
  return {
    id,
    orderDetailsId: rawOrderDetailsId === null
      ? null
      : optionalNumericId(object, 'orderDetailsId', endpoint, path) ?? null,
    movementType: optionalString(object, 'movementType', endpoint, path),
    quantity: optionalNumber(object, 'quantity', endpoint, path),
    reason: optionalString(object, 'reason', endpoint, path),
    movementDate: optionalString(object, 'movementDate', endpoint, path),
    personId: optionalRelatedId(object, 'personId', endpoint, path),
    productId: optionalId(object, 'productId', endpoint, path),
    warehouseId: optionalId(object, 'warehouseId', endpoint, path),
  }
}

const parseList = <T>(
  value: unknown,
  endpoint: string,
  parseItem: (item: unknown, endpoint: string, path: string) => T,
): T[] => {
  if (!Array.isArray(value)) return invalidContract(endpoint, 'response.data', 'un arreglo')
  return value.map((item, index) => parseItem(item, endpoint, `response.data[${index}]`))
}

export const parseProducts = (value: unknown, endpoint: string): Product[] =>
  parseList(value, endpoint, parseProduct)

export const parseProductResponse = (value: unknown, endpoint: string): Product =>
  parseProduct(value, endpoint, 'response.data')

export const parseSuppliers = (value: unknown, endpoint: string): Supplier[] =>
  parseList(value, endpoint, parseSupplier)

export const parseSupplierResponse = (value: unknown, endpoint: string): Supplier =>
  parseSupplier(value, endpoint, 'response.data')

export const parseWarehouses = (value: unknown, endpoint: string): Warehouse[] =>
  parseList(value, endpoint, parseWarehouse)

export const parseWarehouseResponse = (value: unknown, endpoint: string): Warehouse =>
  parseWarehouse(value, endpoint, 'response.data')

export const parseSaleOrders = (value: unknown, endpoint: string): SaleOrder[] =>
  parseList(value, endpoint, parseSaleOrder)

export const parseSaleOrderResponse = (value: unknown, endpoint: string): SaleOrder =>
  parseSaleOrder(value, endpoint, 'response.data')

export const parseStocks = (value: unknown, endpoint: string): Stock[] =>
  parseList(value, endpoint, parseStock)

export const parseStockResponse = (value: unknown, endpoint: string): Stock =>
  parseStock(value, endpoint, 'response.data')

export const parseStockMovements = (value: unknown, endpoint: string): StockMovement[] =>
  parseList(value, endpoint, parseStockMovement)

export const parseStockMovementResponse = (value: unknown, endpoint: string): StockMovement =>
  parseStockMovement(value, endpoint, 'response.data')

export const parsePersons = (value: unknown, endpoint: string): Person[] =>
  parseList(value, endpoint, parsePerson)

export const parsePersonResponse = (value: unknown, endpoint: string): Person =>
  parsePerson(value, endpoint, 'response.data')

export const parseCategories = (value: unknown, endpoint: string): Category[] =>
  parseList(value, endpoint, parseCategory)
