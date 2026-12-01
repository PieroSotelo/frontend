import analyticsApi from '../../../shared/api/analyticsApi'
import {
  parseAnalyticsArray,
  readAnalyticsInteger,
  readAnalyticsString,
  type JsonRecord,
} from '../../../shared/api/analyticsParsers'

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

const getSummary = async <T>(
  path: string,
  mapEntry: (record: JsonRecord, endpoint: string, index: number) => T,
): Promise<T[]> => {
  const response = await analyticsApi.get<unknown>(path)
  return parseAnalyticsArray(response.data, `GET ${path}`, mapEntry)
}

const parseRegionSummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): SupplierRegionSummary => ({
  region: readAnalyticsString(record, 'region', endpoint, index),
  supplier_count: readAnalyticsInteger(record, 'supplier_count', endpoint, index),
})

const parseProvinceSummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): SupplierProvinceSummary => ({
  province: readAnalyticsString(record, 'province', endpoint, index),
  supplier_count: readAnalyticsInteger(record, 'supplier_count', endpoint, index),
})

const parseContactsSummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): SupplierContactsSummary => ({
  contacts_count: readAnalyticsInteger(record, 'contacts_count', endpoint, index),
  supplier_count: readAnalyticsInteger(record, 'supplier_count', endpoint, index),
})

const parseContactCoverageSummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): SupplierContactCoverageSummary => ({
  contact_status: readAnalyticsString(record, 'contact_status', endpoint, index),
  supplier_count: readAnalyticsInteger(record, 'supplier_count', endpoint, index),
})

const parseCompletenessSummaryEntry = (
  record: JsonRecord,
  endpoint: string,
  index: number,
): SupplierCompletenessSummary => ({
  profile_status: readAnalyticsString(record, 'profile_status', endpoint, index),
  supplier_count: readAnalyticsInteger(record, 'supplier_count', endpoint, index),
})

export const getSupplierAnalytics = async (): Promise<SupplierAnalytics> => {
  const [regions, provinces, contacts, contactCoverage, completeness] = await Promise.all([
    getSummary('/suppliers/analytics/region-summary', parseRegionSummaryEntry),
    getSummary('/suppliers/analytics/province-summary', parseProvinceSummaryEntry),
    getSummary('/suppliers/analytics/contacts-summary', parseContactsSummaryEntry),
    getSummary('/suppliers/analytics/contact-coverage-summary', parseContactCoverageSummaryEntry),
    getSummary('/suppliers/analytics/completeness-summary', parseCompletenessSummaryEntry),
  ])

  return { regions, provinces, contacts, contactCoverage, completeness }
}
