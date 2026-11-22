// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SupplierModal } from './SupplierModal'

afterEach(cleanup)

describe('SupplierModal', () => {
  it('associates Ubigeo and address validation errors with their fields', () => {
    render(<SupplierModal isOpen onClose={vi.fn()} onSave={vi.fn()} supplierToEdit={null} />)

    const ubigeo = screen.getByLabelText('Código Ubigeo')
    const address = screen.getByLabelText('Dirección')
    fireEvent.change(ubigeo, { target: { value: '123' } })
    fireEvent.change(address, { target: { value: 'Av' } })

    expect(ubigeo.getAttribute('aria-invalid')).toBe('true')
    expect(ubigeo.getAttribute('aria-describedby')).toBe('supplier-ubigeo-error')
    expect(screen.getByText('El código de ubigeo debe contener exactamente 6 dígitos.')).toBeTruthy()
    expect(address.getAttribute('aria-invalid')).toBe('true')
    expect(address.getAttribute('aria-describedby')).toBe('supplier-address-error')
    expect(screen.getByText('La dirección debe tener al menos 5 caracteres.')).toBeTruthy()
  })
})
