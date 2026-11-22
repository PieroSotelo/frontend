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
