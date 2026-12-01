import { describe, expect, it } from 'vitest'
import {
  centsToAmount,
  MAX_ITEM_QUANTITY,
  multiplyCents,
  parseMoneyToCents,
  parseNonNegativeInteger,
  parsePositiveInteger,
  sumCents,
} from './money'

describe('money utilities', () => {
  it('avoids binary floating-point drift for 0.1 + 0.2', () => {
    const first = parseMoneyToCents('0.1')
    const second = parseMoneyToCents('0.2')

    expect(first).toBe(10)
    expect(second).toBe(20)
    expect(centsToAmount(sumCents([first ?? 0, second ?? 0]))).toBe(0.3)
  })

  it('multiplies unit cents by integer quantity accurately (19.99 x 3)', () => {
    const unitCents = parseMoneyToCents('19.99')

    expect(unitCents).toBe(1999)
    expect(centsToAmount(multiplyCents(unitCents ?? 0, 3))).toBe(59.97)
  })

  it('rejects invalid monetary inputs', () => {
    expect(parseMoneyToCents('')).toBeNull()
    expect(parseMoneyToCents('   ')).toBeNull()
    expect(parseMoneyToCents('-10.50')).toBeNull()
    expect(parseMoneyToCents('10.123')).toBeNull()
    expect(parseMoneyToCents('1e2')).toBeNull()
    expect(parseMoneyToCents('NaN')).toBeNull()
    expect(parseMoneyToCents('abc')).toBeNull()
  })

  it('validates non-negative and positive integer quantities with upper bounds', () => {
    expect(parsePositiveInteger('1')).toBe(1)
    expect(parsePositiveInteger('25')).toBe(25)
    expect(parsePositiveInteger('0')).toBeNull()
    expect(parsePositiveInteger('-3')).toBeNull()
    expect(parsePositiveInteger('1.5')).toBeNull()
    expect(parsePositiveInteger(String(MAX_ITEM_QUANTITY + 1))).toBeNull()

    expect(parseNonNegativeInteger('0')).toBe(0)
    expect(parseNonNegativeInteger(String(MAX_ITEM_QUANTITY))).toBe(MAX_ITEM_QUANTITY)
    expect(parseNonNegativeInteger('-1')).toBeNull()
    expect(parseNonNegativeInteger('10abc')).toBeNull()
    expect(parseNonNegativeInteger(String(MAX_ITEM_QUANTITY + 1))).toBeNull()
  })
})
