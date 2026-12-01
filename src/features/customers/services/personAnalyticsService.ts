import analyticsApi from '../../../shared/api/analyticsApi'
import {
  isAnalyticsRecord,
  parseAnalyticsArray,
  readAnalyticsNumber,
  readAnalyticsString,
  type JsonRecord,
} from '../../../shared/api/analyticsParsers'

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

const getSummary = async <T>(
  path: string,
  mapEntry: (record: JsonRecord, endpoint: string, index: number) => T,
  params?: RoleLocationFilters,
): Promise<T[]> => {
  const response = await analyticsApi.get<unknown>(path, params ? { params } : undefined)
  return parseAnalyticsArray(response.data, `GET ${path}`, mapEntry)
}

const parseRoleSummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): PersonRoleSummary => ({
  role: readAnalyticsString(record, 'role', endpoint, index),
  person_count: readAnalyticsNumber(record, 'person_count', endpoint, index),
})

const parseLocationSummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): PersonLocationSummary => ({
  location: readAnalyticsString(record, 'location', endpoint, index),
  person_count: readAnalyticsNumber(record, 'person_count', endpoint, index),
})

const parseRoleLocationSummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): PersonRoleLocationSummary => ({
  role: readAnalyticsString(record, 'role', endpoint, index),
  location: readAnalyticsString(record, 'location', endpoint, index),
  person_count: readAnalyticsNumber(record, 'person_count', endpoint, index),
})

const parseContactSummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): PersonContactSummary => ({
  contact_status: readAnalyticsString(record, 'contact_status', endpoint, index),
  person_count: readAnalyticsNumber(record, 'person_count', endpoint, index),
})

const parseDocumentSummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): PersonDocumentSummary => ({
  document_status: readAnalyticsString(record, 'document_status', endpoint, index),
  person_count: readAnalyticsNumber(record, 'person_count', endpoint, index),
})

const parseRegistrationTrend = (value: unknown): PersonRegistrationTrend => {
  if (!isAnalyticsRecord(value)) {
    throw new Error('Contrato inválido en GET /persons/analytics/registration-trend.')
  }

  if (!Array.isArray(value.months)) {
    throw new Error('Contrato inválido: months debe ser una lista.')
  }
  if (
    typeof value.excluded_without_created_date !== 'number' ||
    !Number.isInteger(value.excluded_without_created_date) ||
    value.excluded_without_created_date < 0
  ) {
    throw new Error('Contrato inválido: excluded_without_created_date debe ser un entero no negativo.')
  }

  const months = value.months.map((entry, index): PersonRegistrationMonth => {
    if (!isAnalyticsRecord(entry)) {
      throw new Error(`Contrato inválido en months[${index}].`)
    }

    const { year, month, period, person_count: personCount } = entry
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
    excluded_without_created_date: value.excluded_without_created_date,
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
    getSummary('/persons/analytics/role-summary', parseRoleSummaryEntry),
    getSummary('/persons/analytics/location-summary', parseLocationSummaryEntry),
    getSummary('/persons/analytics/role-location-summary', parseRoleLocationSummaryEntry, roleLocationFilters),
    getSummary('/persons/analytics/contact-summary', parseContactSummaryEntry),
    getSummary('/persons/analytics/document-summary', parseDocumentSummaryEntry),
  ])

  return { roles, locations, rolesByLocation, contacts, documents }
}

export const getRoleLocationAnalytics = async (
  filters: RoleLocationFilters,
): Promise<PersonRoleLocationSummary[]> =>
  getSummary('/persons/analytics/role-location-summary', parseRoleLocationSummaryEntry, filters)
