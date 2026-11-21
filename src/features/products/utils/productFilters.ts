import { ACTIVE_STATE } from '../../../shared/constants/domain'
import type { Product } from '../../../shared/types/api'

export type ProductStatusFilter = 'Todos' | 'Activo' | 'Inactivo'

export const filterProducts = (
  products: Product[],
  searchTerm: string,
  statusFilter: ProductStatusFilter,
): Product[] => {
  const term = searchTerm.trim().toLowerCase()
  return products.filter((product) => {
    const matchesSearch = !term || [
      product.name,
      product.description,
      product.mediaUnit,
    ].some((value) => value?.toLowerCase().includes(term))
    const isActive = product.state === ACTIVE_STATE
    const matchesStatus = statusFilter === 'Todos'
      || (statusFilter === 'Activo' && isActive)
      || (statusFilter === 'Inactivo' && !isActive)
    return matchesSearch && matchesStatus
  })
}
