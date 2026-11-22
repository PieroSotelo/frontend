const parseDate = (value: string | Date | null | undefined): Date | null => {
  if (!value) return null

  const date = value instanceof Date
    ? new Date(value.getTime())
    : /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? new Date(`${value}T00:00:00`)
      : new Date(value)

  return Number.isNaN(date.getTime()) ? null : date
}

export const formatDate = (value: string | Date | null | undefined): string => {
  const date = parseDate(value)
  return date
    ? new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date)
    : '—'
}

export const formatDateTime = (value: string | Date | null | undefined): string => {
  const date = parseDate(value)
  return date
    ? new Intl.DateTimeFormat('es-PE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date)
    : '—'
}

export const formatCurrency = (value: number | null | undefined): string => {
  if (value == null || !Number.isFinite(value)) return '—'

  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

export const formatQuantity = (value: number): string =>
  Number.isFinite(value)
    ? new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 }).format(value)
    : '—'

export const formatMediumDateUTC = (value: string | Date | null | undefined): string => {
  const date = parseDate(value)
  return date
    ? new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'UTC' }).format(date)
    : '—'
}

export const formatDateUTC = (value: string | Date | null | undefined): string => {
  const date = parseDate(value)
  return date
    ? new Intl.DateTimeFormat('es-PE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(date)
    : '—'
}
