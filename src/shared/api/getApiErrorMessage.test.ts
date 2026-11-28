import { describe, expect, it } from 'vitest'
import { getApiErrorMessage } from './getApiErrorMessage'

describe('getApiErrorMessage', () => {
  const fallback = 'Ocurrió un error inesperado.'

  it('returns safe server string and object messages', () => {
    expect(getApiErrorMessage({ response: { data: '  Stock insuficiente  ' } }, fallback)).toBe(
      'Stock insuficiente',
    )
    expect(
      getApiErrorMessage({ response: { data: { detail: 'El RUC ya existe.' } } }, fallback),
    ).toBe('El RUC ya existe.')
  })

  it('discards HTML, stack traces, file paths, and SQL errors', () => {
    expect(
      getApiErrorMessage({ response: { data: '<html><body>502 Bad Gateway</body></html>' } }, fallback),
    ).toBe(fallback)
    expect(
      getApiErrorMessage({ response: { data: { message: 'Error at processTicks (/app/src/index.ts:12)' } } }, fallback),
    ).toBe(fallback)
    expect(
      getApiErrorMessage({ response: { data: { error: 'SELECT * FROM users WHERE id = 1' } } }, fallback),
    ).toBe(fallback)
  })

  it('truncates overly long messages', () => {
    const longText = 'A'.repeat(250)
    const result = getApiErrorMessage({ response: { data: longText } }, fallback)
    expect(result.length).toBe(200)
    expect(result.endsWith('...')).toBe(true)
  })

  it('handles network errors, timeouts, and unknown values', () => {
    expect(getApiErrorMessage({ code: 'ECONNABORTED' }, fallback)).toContain('tardó demasiado')
    expect(getApiErrorMessage({ request: {} }, fallback)).toContain('No se pudo conectar')
    expect(getApiErrorMessage(null, fallback)).toBe(fallback)
    expect(getApiErrorMessage('unexpected', fallback)).toBe(fallback)
  })
})
