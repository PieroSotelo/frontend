export const ENTITY_STATE = {
  ACTIVE: 'A',
  INACTIVE: 'I',
} as const

export const ACTIVE_STATE = ENTITY_STATE.ACTIVE
export const INACTIVE_STATE = ENTITY_STATE.INACTIVE

export const PERSON_ROLE = {
  ADMIN: 'ADM',
  CLIENT: 'CLI',
  SELLER: 'VEN',
  WAREHOUSE: 'ALM',
} as const

export const PERSON_ROLE_LABELS: Record<string, string> = {
  [PERSON_ROLE.ADMIN]: 'Administración',
  [PERSON_ROLE.CLIENT]: 'Cliente',
  [PERSON_ROLE.SELLER]: 'Vendedor',
  [PERSON_ROLE.WAREHOUSE]: 'Almacenero',
}

export const PERSON_ROLES = [
  { value: PERSON_ROLE.ADMIN, label: PERSON_ROLE_LABELS[PERSON_ROLE.ADMIN] },
  { value: PERSON_ROLE.SELLER, label: PERSON_ROLE_LABELS[PERSON_ROLE.SELLER] },
  { value: PERSON_ROLE.WAREHOUSE, label: PERSON_ROLE_LABELS[PERSON_ROLE.WAREHOUSE] },
  { value: PERSON_ROLE.CLIENT, label: PERSON_ROLE_LABELS[PERSON_ROLE.CLIENT] },
]

export const DELIVERY_TYPE = {
  DELIVERY: 'DO',
  STORE_PICKUP: 'LO',
} as const

export type DeliveryType = (typeof DELIVERY_TYPE)[keyof typeof DELIVERY_TYPE]

export const DELIVERY_TYPE_LABELS: Record<string, string> = {
  [DELIVERY_TYPE.DELIVERY]: 'Delivery',
  [DELIVERY_TYPE.STORE_PICKUP]: 'Recojo en tienda',
}

export const DELIVERY_TYPES = [
  { value: DELIVERY_TYPE.DELIVERY, label: DELIVERY_TYPE_LABELS[DELIVERY_TYPE.DELIVERY] },
  { value: DELIVERY_TYPE.STORE_PICKUP, label: DELIVERY_TYPE_LABELS[DELIVERY_TYPE.STORE_PICKUP] },
] as const

export const PAYMENT_METHOD = {
  CASH: 'EF',
  YAPE: 'YA',
  PLIN: 'PL',
  CARD: 'TR',
} as const

export type PaymentMethod = (typeof PAYMENT_METHOD)[keyof typeof PAYMENT_METHOD]

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  [PAYMENT_METHOD.CASH]: 'Efectivo',
  [PAYMENT_METHOD.YAPE]: 'Yape',
  [PAYMENT_METHOD.PLIN]: 'Plin',
  [PAYMENT_METHOD.CARD]: 'Tarjeta',
}

export const PAYMENT_METHODS = [
  { value: PAYMENT_METHOD.CASH, label: PAYMENT_METHOD_LABELS[PAYMENT_METHOD.CASH] },
  { value: PAYMENT_METHOD.YAPE, label: PAYMENT_METHOD_LABELS[PAYMENT_METHOD.YAPE] },
  { value: PAYMENT_METHOD.PLIN, label: PAYMENT_METHOD_LABELS[PAYMENT_METHOD.PLIN] },
  { value: PAYMENT_METHOD.CARD, label: PAYMENT_METHOD_LABELS[PAYMENT_METHOD.CARD] },
] as const

export const MAX_SALE_ITEMS = 5

export const STOCK_MOVEMENT_TYPE = {
  ENTRY_ES: 'E',
  ENTRY_EN: 'IN',
  EXIT_ES: 'S',
  EXIT_EN: 'OUT',
} as const

export const STOCK_MOVEMENT_ENTRY_TYPES: readonly string[] = [
  STOCK_MOVEMENT_TYPE.ENTRY_ES,
  STOCK_MOVEMENT_TYPE.ENTRY_EN,
]

export const STOCK_MOVEMENT_EXIT_TYPES: readonly string[] = [
  STOCK_MOVEMENT_TYPE.EXIT_ES,
  STOCK_MOVEMENT_TYPE.EXIT_EN,
]

export const STOCK_MOVEMENT_TYPE_LABELS: Record<string, string> = {
  [STOCK_MOVEMENT_TYPE.ENTRY_ES]: 'Entrada',
  [STOCK_MOVEMENT_TYPE.ENTRY_EN]: 'Entrada',
  [STOCK_MOVEMENT_TYPE.EXIT_ES]: 'Salida',
  [STOCK_MOVEMENT_TYPE.EXIT_EN]: 'Salida',
}

export const STOCK_MOVEMENT_OPTIONS = [
  { value: STOCK_MOVEMENT_TYPE.ENTRY_ES, label: STOCK_MOVEMENT_TYPE_LABELS[STOCK_MOVEMENT_TYPE.ENTRY_ES] },
  { value: STOCK_MOVEMENT_TYPE.EXIT_ES, label: STOCK_MOVEMENT_TYPE_LABELS[STOCK_MOVEMENT_TYPE.EXIT_ES] },
] as const

export const isStockMovementEntry = (type: string | null | undefined): boolean =>
  typeof type === 'string' && STOCK_MOVEMENT_ENTRY_TYPES.includes(type)

export const isStockMovementExit = (type: string | null | undefined): boolean =>
  typeof type === 'string' && STOCK_MOVEMENT_EXIT_TYPES.includes(type)
