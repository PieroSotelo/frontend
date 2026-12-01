const MONEY_PATTERN = /^\d+(?:\.\d{1,2})?$/
const MAX_SAFE_MONEY_CENTS = 999_999_999_99
export const MAX_ITEM_QUANTITY = 100_000

export const parseMoneyToCents = (input: string): number | null => {
  const trimmed = input.trim()
  if (!trimmed || !MONEY_PATTERN.test(trimmed)) {
    return null
  }

  const [wholePart, fractionalPart = ''] = trimmed.split('.')
  const normalizedCents = Number(wholePart) * 100 + Number(fractionalPart.padEnd(2, '0'))
  if (!Number.isSafeInteger(normalizedCents) || normalizedCents < 0 || normalizedCents > MAX_SAFE_MONEY_CENTS) {
    return null
  }

  return normalizedCents
}

export const centsToAmount = (cents: number): number => Math.round(cents) / 100

export const multiplyCents = (unitCents: number, quantity: number): number =>
  Math.round(unitCents) * Math.round(quantity)

export const sumCents = (list: readonly number[]): number =>
  list.reduce((total, item) => total + Math.round(item), 0)

export const parseIntegerInRange = (
  input: string,
  min: number,
  max = MAX_ITEM_QUANTITY,
): number | null => {
  const trimmed = input.trim()
  if (!/^\d+$/.test(trimmed)) {
    return null
  }

  const parsed = Number(trimmed)
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    return null
  }

  return parsed
}

export const parsePositiveInteger = (input: string, max = MAX_ITEM_QUANTITY): number | null =>
  parseIntegerInRange(input, 1, max)

export const parseNonNegativeInteger = (input: string, max = MAX_ITEM_QUANTITY): number | null =>
  parseIntegerInRange(input, 0, max)
