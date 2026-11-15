import type { EntityId } from '../types/api'

export const encodePathSegment = (id: EntityId | null | undefined): string => {
  if (id == null || String(id).trim() === '') {
    throw new TypeError('Se requiere un identificador válido para construir la ruta.')
  }

  return encodeURIComponent(String(id))
}
