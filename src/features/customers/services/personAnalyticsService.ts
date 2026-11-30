import analyticsApi from '../../../shared/api/analyticsApi'

export interface PersonRoleSummary {
  role: string
  person_count: number
}

export interface PersonLocationSummary {
  location: string
  person_count: number
}

export interface PersonRoleLocationSummary {
  role: string
  location: string
  person_count: number
}

export interface PersonContactSummary {
  contact_status: string
  person_count: number
}

export interface PersonDocumentSummary {
  document_status: string
  person_count: number
}

export interface PersonAnalytics {
  roles: PersonRoleSummary[]
  locations: PersonLocationSummary[]
  rolesByLocation: PersonRoleLocationSummary[]
  contacts: PersonContactSummary[]
  documents: PersonDocumentSummary[]
}

export interface PersonRegistrationMonth {
  year: number
  month: number
  period: string
  person_count: number
}

export interface PersonRegistrationTrend {
  months: PersonRegistrationMonth[]
  excluded_without_created_date: number
}

export interface RoleLocationFilters {
  role?: string
  region?: string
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
      const isCount = field === 'person_count'
      if (isCount ? typeof fieldValue !== 'number' || !Number.isFinite(fieldValue) || fieldValue < 0 : typeof fieldValue !== 'string') {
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

const parseRegistrationTrend = (value: unknown): PersonRegistrationTrend => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Contrato inválido en GET /persons/analytics/registration-trend.')
  }

  const record = value as Record<string, unknown>
  if (!Array.isArray(record.months)) {
    throw new Error('Contrato inválido: months debe ser una lista.')
  }
  if (
    typeof record.excluded_without_created_date !== 'number' ||
    !Number.isInteger(record.excluded_without_created_date) ||
    record.excluded_without_created_date < 0
  ) {
    throw new Error('Contrato inválido: excluded_without_created_date debe ser un entero no negativo.')
  }

  const months = record.months.map((entry, index): PersonRegistrationMonth => {
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      throw new Error(`Contrato inválido en months[${index}].`)
    }

    const item = entry as Record<string, unknown>
    const { year, month, period, person_count: personCount } = item
    if (
      typeof year !== 'number' ||
      !Number.isInteger(year) ||
      year < 1 ||
      typeof month !== 'number' ||
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12 ||
      typeof period !== 'string' ||
      period !== `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}` ||
      typeof personCount !== 'number' ||
      !Number.isInteger(personCount) ||
      personCount < 0
    ) {
      throw new Error(`Contrato inválido en months[${index}].`)
    }

    return { year, month, period, person_count: personCount }
  })

  return {
    months,
    excluded_without_created_date: record.excluded_without_created_date,
  }
}

export const getPersonRegistrationTrend = async (months = 12): Promise<PersonRegistrationTrend> => {
  if (!Number.isInteger(months) || months < 1 || months > 60) {
    throw new RangeError('El rango de meses debe estar entre 1 y 60.')
  }
  const response = await analyticsApi.get<unknown>('/persons/analytics/registration-trend', {
    params: { months },
  })
  return parseRegistrationTrend(response.data)
}

export const getPersonAnalytics = async (
  roleLocationFilters: RoleLocationFilters = {},
): Promise<PersonAnalytics> => {
  const [roles, locations, rolesByLocation, contacts, documents] = await Promise.all([
    getSummary<PersonRoleSummary>('/persons/analytics/role-summary', ['role', 'person_count']),
    getSummary<PersonLocationSummary>('/persons/analytics/location-summary', ['location', 'person_count']),
    (async () => {
      const response = await analyticsApi.get<unknown>('/persons/analytics/role-location-summary', {
        params: roleLocationFilters,
      })
      return parseSummaryList<PersonRoleLocationSummary>(response.data, 'GET /persons/analytics/role-location-summary', [
        'role',
        'location',
        'person_count',
      ])
    })(),
    getSummary<PersonContactSummary>('/persons/analytics/contact-summary', ['contact_status', 'person_count']),
    getSummary<PersonDocumentSummary>('/persons/analytics/document-summary', ['document_status', 'person_count']),
  ])

  return { roles, locations, rolesByLocation, contacts, documents }
}

export const getRoleLocationAnalytics = async (
  filters: RoleLocationFilters,
): Promise<PersonRoleLocationSummary[]> => {
  const response = await analyticsApi.get<unknown>('/persons/analytics/role-location-summary', {
    params: filters,
  })
  return parseSummaryList<PersonRoleLocationSummary>(
    response.data,
    'GET /persons/analytics/role-location-summary',
    ['role', 'location', 'person_count'],
  )
}
