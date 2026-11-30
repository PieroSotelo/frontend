import analyticsApi from '../../../shared/api/analyticsApi'

export interface SupplierRegionSummary {
  region: string
  supplier_count: number
}

export interface SupplierProvinceSummary {
  province: string
  supplier_count: number
}

export interface SupplierContactsSummary {
  contacts_count: number
  supplier_count: number
}

export interface SupplierContactCoverageSummary {
  contact_status: string
  supplier_count: number
}

export interface SupplierCompletenessSummary {
  profile_status: string
  supplier_count: number
}

export interface SupplierAnalytics {
  regions: SupplierRegionSummary[]
  provinces: SupplierProvinceSummary[]
  contacts: SupplierContactsSummary[]
  contactCoverage: SupplierContactCoverageSummary[]
  completeness: SupplierCompletenessSummary[]
}

const parseSummaryList = <T extends object>(
  value: unknown,
  endpoint: string,
  fields: Array<keyof T>,
): T[] => {
  if (!Array.isArray(value)) {
    throw new Error(`Contrato inválido en ${endpoint}: se esperaba una lista.`)
  }

  return value.map((entry, index) => {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      throw new Error(`Contrato inválido en ${endpoint}[${index}]: se esperaba un objeto.`)
    }

    const record = entry as Record<string, unknown>
    const result: Record<string, unknown> = {}
    for (const field of fields) {
      const key = String(field)
      const fieldValue = record[key]
      const isCount = field === 'supplier_count' || field === 'contacts_count'
      if (
        isCount
          ? typeof fieldValue !== 'number' || !Number.isInteger(fieldValue) || fieldValue < 0
          : typeof fieldValue !== 'string'
      ) {
        throw new Error(`Contrato inválido en ${endpoint}[${index}].${key}.`)
      }
      result[key] = fieldValue
    }
    return result as T
  })
}

const getSummary = async <T extends object>(path: string, fields: Array<keyof T>): Promise<T[]> => {
  const response = await analyticsApi.get<unknown>(path)
  return parseSummaryList(response.data, `GET ${path}`, fields)
}

export const getSupplierAnalytics = async (): Promise<SupplierAnalytics> => {
  const [regions, provinces, contacts, contactCoverage, completeness] = await Promise.all([
    getSummary<SupplierRegionSummary>('/suppliers/analytics/region-summary', ['region', 'supplier_count']),
    getSummary<SupplierProvinceSummary>('/suppliers/analytics/province-summary', ['province', 'supplier_count']),
    getSummary<SupplierContactsSummary>('/suppliers/analytics/contacts-summary', ['contacts_count', 'supplier_count']),
    getSummary<SupplierContactCoverageSummary>(
      '/suppliers/analytics/contact-coverage-summary',
      ['contact_status', 'supplier_count'],
    ),
    getSummary<SupplierCompletenessSummary>(
      '/suppliers/analytics/completeness-summary',
      ['profile_status', 'supplier_count'],
    ),
  ])

  return { regions, provinces, contacts, contactCoverage, completeness }
}
