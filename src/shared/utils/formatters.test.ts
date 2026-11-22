import { describe, expect, it } from 'vitest'
import { formatCurrency, formatDateUTC, formatMediumDateUTC, formatQuantity } from './formatters'

describe('shared formatters', () => {
  it('formats currency and quantities consistently for Peru', () => {
    expect(formatCurrency(12.5)).toContain('12.50')
    expect(formatQuantity(1200.5)).toBe('1,200.5')
    expect(formatQuantity(Number.NaN)).toBe('—')
  })

  it('formats valid dates and handles invalid analytics dates', () => {
    expect(formatMediumDateUTC('2025-01-15')).toContain('15')
    expect(formatMediumDateUTC('not-a-date')).toBe('—')
  })

  it('formats expiration dates consistently in UTC', () => {
    expect(formatDateUTC('2025-01-15T00:00:00.000Z')).toBe(formatDateUTC('2025-01-15'))
    expect(formatDateUTC('not-a-date')).toBe('—')
  })
})
