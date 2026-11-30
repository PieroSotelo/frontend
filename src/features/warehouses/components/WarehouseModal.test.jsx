// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { WarehouseModal } from './WarehouseModal'

afterEach(cleanup)

describe('WarehouseModal', () => {
  it('marks every warehouse field as required and reports invalid values', () => {
    const onSave = vi.fn()
    render(<WarehouseModal isOpen onClose={vi.fn()} onSave={onSave} warehouseToEdit={null} />)

    const requiredFields = ['Nombre del almacén *', 'Dirección *', 'Código Ubigeo *']
    requiredFields.forEach((label) => {
      const field = screen.getByLabelText(label)
      expect(field).toBeInstanceOf(HTMLInputElement)
      expect(/** @type {HTMLInputElement} */ (field).required).toBe(true)
    })

    const form = screen.getByRole('dialog').querySelector('form')
    if (!form) throw new Error('No se encontró el formulario del almacén')
    fireEvent.submit(form)

    expect(screen.getByText('El nombre del almacén es obligatorio.')).toBeTruthy()
    expect(screen.getByText('La dirección del almacén es obligatoria.')).toBeTruthy()
    expect(screen.getByText('El código de ubigeo es obligatorio.')).toBeTruthy()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('rejects short names and addresses and malformed ubigeo codes', () => {
    const onSave = vi.fn()
    render(<WarehouseModal isOpen onClose={vi.fn()} onSave={onSave} warehouseToEdit={null} />)

    fireEvent.change(screen.getByLabelText('Nombre del almacén *'), { target: { value: 'AB' } })
    fireEvent.change(screen.getByLabelText('Dirección *'), { target: { value: 'Av 1' } })
    fireEvent.change(screen.getByLabelText('Código Ubigeo *'), { target: { value: '12A' } })
    const form = screen.getByRole('dialog').querySelector('form')
    if (!form) throw new Error('No se encontró el formulario del almacén')
    fireEvent.submit(form)

    expect(screen.getByText('El nombre debe tener al menos 3 caracteres.')).toBeTruthy()
    expect(screen.getByText('La dirección debe tener al menos 5 caracteres.')).toBeTruthy()
    expect(screen.getByText('El código de ubigeo debe tener exactamente 6 dígitos.')).toBeTruthy()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('trims and submits valid warehouse data', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    render(<WarehouseModal isOpen onClose={vi.fn()} onSave={onSave} warehouseToEdit={null} />)

    fireEvent.change(screen.getByLabelText('Nombre del almacén *'), { target: { value: ' Almacén Central ' } })
    fireEvent.change(screen.getByLabelText('Dirección *'), { target: { value: ' Av. Principal 123 ' } })
    fireEvent.change(screen.getByLabelText('Código Ubigeo *'), { target: { value: '150101' } })
    fireEvent.click(screen.getByRole('button', { name: 'Crear almacén' }))

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1))
    expect(onSave).toHaveBeenCalledWith({
      name: 'Almacén Central',
      address: 'Av. Principal 123',
      ubigeoCode: '150101',
    })
  })

  it('resynchronizes the form when a different warehouse is opened for editing', () => {
    const onClose = vi.fn()
    const onSave = vi.fn()
    const { rerender } = render(
      <WarehouseModal
        isOpen
        onClose={onClose}
        onSave={onSave}
        warehouseToEdit={{ id: 1, name: 'Almacén Uno', address: 'Av. Uno 123', ubigeoCode: '150101' }}
      />,
    )

    expect(/** @type {HTMLInputElement} */ (screen.getByLabelText('Nombre del almacén *')).value).toBe('Almacén Uno')

    rerender(
      <WarehouseModal
        isOpen
        onClose={onClose}
        onSave={onSave}
        warehouseToEdit={{ id: 2, name: 'Almacén Dos', address: 'Av. Dos 456', ubigeoCode: '150102' }}
      />,
    )

    expect(/** @type {HTMLInputElement} */ (screen.getByLabelText('Nombre del almacén *')).value).toBe('Almacén Dos')
    expect(/** @type {HTMLInputElement} */ (screen.getByLabelText('Dirección *')).value).toBe('Av. Dos 456')
    expect(/** @type {HTMLInputElement} */ (screen.getByLabelText('Código Ubigeo *')).value).toBe('150102')
  })
})
