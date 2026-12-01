export type JsonRecord = Record<string, unknown>

export const isAnalyticsRecord = (value: unknown): value is JsonRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const readAnalyticsString = (
  record: JsonRecord,
  key: string,
  endpoint: string,
  index: number,
): string => {
  const value = record[key]
  if (typeof value !== 'string') {
    throw new Error(`Contrato inválido en ${endpoint}[${index}].${key}.`)
  }
  return value
}

export const readAnalyticsNumber = (
  record: JsonRecord,
  key: string,
  endpoint: string,
  index: number,
): number => {
  const value = record[key]
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new Error(`Contrato inválido en ${endpoint}[${index}].${key}.`)
  }
  return value
}

export const readAnalyticsInteger = (
  record: JsonRecord,
  key: string,
  endpoint: string,
  index: number,
): number => {
  const value = readAnalyticsNumber(record, key, endpoint, index)
  if (!Number.isInteger(value)) {
    throw new Error(`Contrato inválido en ${endpoint}[${index}].${key}.`)
  }
  return value
}

export const readAnalyticsStringList = (
  record: JsonRecord,
  key: string,
  endpoint: string,
  index: number,
): string[] => {
  const value = record[key]
  if (!Array.isArray(value) || !value.every((item) => typeof item === 'string')) {
    throw new Error(`Contrato inválido en ${endpoint}[${index}].${key}.`)
  }
  return [...value]
}

export const parseAnalyticsArray = <T>(
  value: unknown,
  endpoint: string,
  mapEntry: (record: JsonRecord, endpoint: string, index: number) => T,
): T[] => {
  if (!Array.isArray(value)) {
    throw new Error(`Contrato inválido en ${endpoint}: se esperaba una lista.`)
  }

  return value.map((entry, index) => {
    if (!isAnalyticsRecord(entry)) {
      throw new Error(`Contrato inválido en ${endpoint}[${index}].`)
    }
    return mapEntry(entry, endpoint, index)
  })
}
