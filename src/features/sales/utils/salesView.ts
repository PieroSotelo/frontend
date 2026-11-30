import type { Person, Product, SaleOrder } from '../../../shared/types/api'

type Identifiable = { id?: string | number; _id?: string }

export const getEntityId = (record: Identifiable | null | undefined): string | number | '' =>
  record?.id ?? record?._id ?? ''

export const getPersonName = (person: Person | null | undefined): string =>
  [person?.name, person?.lastName || person?.last_name].filter(Boolean).join(' ') ||
  `ID: ${getEntityId(person)}`

export const getProductName = (product: Product | null | undefined): string =>
  product?.name || `ID: ${getEntityId(product)}`

export const createSaleLookupMaps = (
  people: Person[],
  products: Product[],
  warehouses: Array<{ id?: string | number; _id?: string; name?: string | null }>,
) => ({
  peopleById: new Map(people.map((person) => [String(getEntityId(person)), person])),
  productsById: new Map(products.map((product) => [String(getEntityId(product)), product])),
  warehousesById: new Map(warehouses.map((warehouse) => [String(getEntityId(warehouse)), warehouse])),
})

export const filterSales = (
  sales: SaleOrder[],
  search: string,
  peopleById: Map<string, Person>,
  productsById: Map<string, Product>,
): SaleOrder[] => {
  const term = search.trim().toLowerCase()
  if (!term) return sales

  return sales.filter((sale) => {
    const itemNames = (sale.items || [])
      .map((item) => getProductName(productsById.get(String(item.productId))))
      .join(' ')
    const customer = getPersonName(peopleById.get(String(sale.personId)))
    return [
      sale.id,
      customer,
      itemNames,
      sale.saleOrderDate,
      sale.paymentMethod,
      sale.deliveryType,
    ].some((value) => String(value ?? '').toLowerCase().includes(term))
  })
}
