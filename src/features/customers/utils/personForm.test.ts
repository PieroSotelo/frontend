import { describe, expect, it } from 'vitest'
import {
  createInitialPersonFormState,
  getPersonFormFields,
  getPersonServerErrorMessage,
  validatePersonField,
} from './personForm'

describe('person form helpers', () => {
  it('creates independent default form states and omits password while editing', () => {
    const first = createInitialPersonFormState(null)
    first.name = 'Ana'
    expect(createInitialPersonFormState(null).name).toBe('')
    expect(getPersonFormFields(false)).toContain('password')
    expect(getPersonFormFields(true)).not.toContain('password')
  })

  it('validates document fields using the selected document type', () => {
    expect(validatePersonField('document_number', '12345678', 'DNI')).toBe('')
    expect(validatePersonField('document_number', '12345678', 'CARNET')).toContain('12 números')
    expect(validatePersonField('ubigeo_code', '123', 'DNI')).toContain('6 dígitos')
  })

  it('translates duplicate server responses into a useful field-specific message', () => {
    expect(getPersonServerErrorMessage({
      response: { status: 409, data: { message: 'email already exists' } },
    })).toBe('Ya existe una persona registrada con ese correo electrónico.')
  })
})
