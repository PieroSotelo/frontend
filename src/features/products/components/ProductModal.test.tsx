// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ProductModal } from './ProductModal'

vi.mock('../hooks/useProductOptions', () => ({
  useProductOptions: () => ({
    categories: [{ id: 1, name: 'Fertilizantes' }],
    suppliers: [{ id: 2, commercialName: 'Proveedor' }],
    loadingOptions: false,
    error: null,
    retry: vi.fn(),
  }),
}))

afterEach(cleanup)

describe('ProductModal', () => {
  it('prevents submission and identifies invalid fields', () => {
    const onSave = vi.fn()
    render(<ProductModal isOpen onClose={vi.fn()} onSave={onSave} productToEdit={null} />)

    fireEvent.click(screen.getByRole('button', { name: 'Crear Producto' }))

    const nameInput = screen.getByLabelText('Nombre del Producto')
    expect(screen.getByText('El nombre del producto es obligatorio.')).toBeTruthy()
    expect(nameInput.getAttribute('aria-invalid')).toBe('true')
    expect(nameInput.getAttribute('aria-describedby')).toBe('product-name-error')
    expect(onSave).not.toHaveBeenCalled()
  })

  it('submits a valid product', async () => {
    const onSave = vi.fn().mockResolvedValue(undefined)
    render(<ProductModal isOpen onClose={vi.fn()} onSave={onSave} productToEdit={null} />)

    fireEvent.change(screen.getByLabelText('Nombre del Producto'), { target: { value: 'Fertilizante' } })
    fireEvent.change(screen.getByLabelText('Descripción'), { target: { value: 'Abono orgánico' } })
    fireEvent.change(screen.getByLabelText('Precio Unitario'), { target: { value: '12.5' } })
    fireEvent.change(screen.getByLabelText('Cantidad / Stock'), { target: { value: '3' } })
    fireEvent.change(screen.getByLabelText('Fecha de vencimiento'), { target: { value: '2099-12-31' } })
    fireEvent.click(screen.getByRole('button', { name: 'Crear Producto' }))

    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1))
    expect(onSave.mock.calls[0][0]).toMatchObject({
      name: 'Fertilizante',
      unitPrice: 12.5,
      quantity: 3,
      state: 'A',
    })
  })

  it('resets all fields when the edited product changes', async () => {
    const onSave = vi.fn()
    const { rerender } = render(
      <ProductModal isOpen onClose={vi.fn()} onSave={onSave} productToEdit={null} />,
    )

    fireEvent.change(screen.getByLabelText('Nombre del Producto'), { target: { value: 'Borrador' } })
    rerender(
      <ProductModal
        isOpen
        onClose={vi.fn()}
        onSave={onSave}
        productToEdit={{
          id: 2,
          name: 'Producto editado',
          description: 'Descripción actual',
          unitPrice: 18,
          quantity: 4,
          expirationDate: '2099-12-31T00:00:00',
        }}
      />,
    )

    await waitFor(() => {
      expect((screen.getByLabelText('Nombre del Producto') as HTMLInputElement).value).toBe('Producto editado')
      expect((screen.getByLabelText('Descripción') as HTMLInputElement).value).toBe('Descripción actual')
      expect((screen.getByLabelText('Precio Unitario') as HTMLInputElement).value).toBe('18')
      expect((screen.getByLabelText('Fecha de vencimiento') as HTMLInputElement).value).toBe('2099-12-31')
    })
  })
})
