import { ACTIVE_STATE, PERSON_ROLE } from '../../../shared/constants/domain'
import type { Person } from '../../../shared/types/api'

export type PersonFormState = {
  ubigeo_code: string
  name: string
  last_name: string
  document_type: string
  document_number: string
  phone: string
  email: string
  role: string
  street: string
  password: string
  state: string
}

export type PersonFormField = keyof PersonFormState

const initialFormState: PersonFormState = {
  ubigeo_code: '',
  name: '',
  last_name: '',
  document_type: 'DNI',
  document_number: '',
  phone: '',
  email: '',
  role: PERSON_ROLE.CLIENT,
  street: '',
  password: '',
  state: ACTIVE_STATE,
}

export const getPersonFormFields = (isEditing: boolean): PersonFormField[] => [
  'ubigeo_code',
  'name',
  'last_name',
  'document_number',
  'phone',
  'email',
  'street',
  ...(!isEditing ? ['password' as const] : []),
]

export const createInitialPersonFormState = (person: Person | null): PersonFormState =>
  person
    ? {
        ...initialFormState,
        ubigeo_code: person.ubigeo_code ?? person.ubigeoCode ?? '',
        name: person.name ?? '',
        last_name: person.last_name ?? person.lastName ?? '',
        document_type: person.document_type ?? person.documentType ?? 'DNI',
        document_number: person.document_number ?? person.documentNumber ?? '',
        phone: person.phone ?? '',
        email: person.email ?? '',
        role: person.role ?? PERSON_ROLE.CLIENT,
        street: person.street ?? '',
        state: person.state ?? ACTIVE_STATE,
        password: '',
      }
    : { ...initialFormState }

const namePattern = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/
const streetPattern = /^[a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s.,#-]+$/

export const validatePersonField = (
  name: PersonFormField,
  value: string,
  documentType: string,
): string => {
  const trimmedValue = value.trim()

  if (name === 'ubigeo_code' && !/^\d{6}$/.test(trimmedValue)) {
    return 'El Ubigeo es requerido y debe tener exactamente 6 dígitos.'
  }
  if (name === 'name' || name === 'last_name') {
    const label = name === 'name' ? 'nombre' : 'apellido'
    if (trimmedValue.length < 2) return `El ${label} debe tener al menos 2 caracteres.`
    if (!namePattern.test(trimmedValue)) return `El ${label} solo puede contener letras y espacios.`
  }
  if (name === 'document_number') {
    const length = documentType === 'DNI' ? 8 : 12
    const documentLabel = documentType === 'DNI' ? 'DNI' : 'Carnet de Extranjería'
    if (!/^\d+$/.test(trimmedValue)) return 'El número de documento solo puede contener números.'
    if (trimmedValue.length !== length) return `${documentLabel} debe tener exactamente ${length} números.`
  }
  if (name === 'phone' && trimmedValue && !/^9\d{8}$/.test(trimmedValue)) {
    return 'El teléfono debe tener 9 dígitos y comenzar con 9.'
  }
  if (name === 'email' && trimmedValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) {
    return 'Debe ingresar un correo electrónico válido.'
  }
  if (name === 'street' && trimmedValue) {
    if (trimmedValue.length < 2) return 'La dirección debe tener al menos 2 caracteres.'
    if (!streetPattern.test(trimmedValue)) {
      return 'La dirección solo puede contener letras, números, espacios y los caracteres ., #, -.'
    }
  }
  if (name === 'password' && value.length < 6) {
    return 'La contraseña debe tener al menos 6 caracteres.'
  }

  return ''
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const getPersonServerErrorMessage = (error: unknown): string => {
  const errorRecord = isRecord(error) ? error : {}
  const response = isRecord(errorRecord.response) ? errorRecord.response : {}
  const data = response.data
  const dataRecord = isRecord(data) ? data : {}
  const responseText = typeof data === 'string'
    ? data
    : Object.entries(dataRecord).map(([key, value]) => `${key} ${JSON.stringify(value)}`).join(' ')
  const message = dataRecord.message ?? dataRecord.detail ?? dataRecord.error ?? (typeof data === 'string' ? data : '')
  const normalizedText = `${responseText} ${typeof errorRecord.message === 'string' ? errorRecord.message : ''}`
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]/g, ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  const isDuplicate =
    /\b(duplicate|duplicad|already exists|already registered|already in use|already taken|ya existe|ya se encuentra registrado|ya esta registrado|ya registrado|unique constraint|unique violation|must be unique|e11000|23505|er dup entry)\b/.test(
      normalizedText,
    ) ||
    /\b(11000|23505)\b/.test(normalizedText) ||
    response.status === 409

  if (isDuplicate) {
    if (/\b(email|e mail|correo)\b/.test(normalizedText)) {
      return 'Ya existe una persona registrada con ese correo electrónico.'
    }
    if (/\b(phone|telefono|celular)\b/.test(normalizedText)) {
      return 'Ya existe una persona registrada con ese número de teléfono.'
    }
    if (/\b(dni|document|documento|identity)\b/.test(normalizedText)) {
      return 'Ya existe una persona registrada con ese DNI o número de documento.'
    }
    return 'Ya existe una persona con alguno de los datos ingresados. Verifica el DNI, correo electrónico y teléfono.'
  }

  if (
    typeof message === 'string' &&
    message.trim() &&
    !/\b(request failed|axioserror|status code|internal server error|stack trace|e11000|23505)\b/i.test(message)
  ) {
    return message
  }
  return 'No se pudo guardar la persona. Verifica los datos e inténtalo nuevamente.'
}
