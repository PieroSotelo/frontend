// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { CustomerModal } from './CustomerModal'

afterEach(cleanup)

describe('CustomerModal', () => {
  it('allows optional contact and address fields to remain empty', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    render(<CustomerModal isOpen onClose={vi.fn()} onSave={onSave} personToEdit={null} />)

    fireEvent.change(screen.getByLabelText('Ubigeo (6 dígitos)'), { target: { value: '150101' } })
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Ana' } })
    fireEvent.change(screen.getByLabelText('Apellido'), { target: { value: 'Pérez' } })
    fireEvent.change(screen.getByLabelText('Número de documento'), { target: { value: '12345678' } })
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'secret1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1))
    expect(onSave.mock.calls[0][0]).toMatchObject({ phone: '', email: '', street: '' })
  })

  it('rejects a phone number that does not start with 9', () => {
    const onSave = vi.fn()
    render(<CustomerModal isOpen onClose={vi.fn()} onSave={onSave} personToEdit={null} />)

    const phoneInput = screen.getByLabelText('Teléfono')
    expect(phoneInput.getAttribute('pattern')).toBe('9[0-9]{8}')
    expect(phoneInput.getAttribute('maxlength')).toBe('9')

    fireEvent.change(phoneInput, { target: { value: '812345678' } })
    fireEvent.change(screen.getByLabelText('Ubigeo (6 dígitos)'), { target: { value: '150101' } })
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Ana' } })
    fireEvent.change(screen.getByLabelText('Apellido'), { target: { value: 'Pérez' } })
    fireEvent.change(screen.getByLabelText('Número de documento'), { target: { value: '12345678' } })
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'secret1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    expect(screen.getByText('El teléfono debe tener 9 dígitos y comenzar con 9.')).toBeTruthy()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('accepts a nine-digit phone number that starts with 9', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    render(<CustomerModal isOpen onClose={vi.fn()} onSave={onSave} personToEdit={null} />)

    fireEvent.change(screen.getByLabelText('Ubigeo (6 dígitos)'), { target: { value: '150101' } })
    fireEvent.change(screen.getByLabelText('Nombre'), { target: { value: 'Ana' } })
    fireEvent.change(screen.getByLabelText('Apellido'), { target: { value: 'Pérez' } })
    fireEvent.change(screen.getByLabelText('Número de documento'), { target: { value: '12345678' } })
    fireEvent.change(screen.getByLabelText('Teléfono'), { target: { value: '912345678' } })
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'secret1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }))

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1))
    expect(onSave.mock.calls[0][0].phone).toBe('912345678')
  })
})
