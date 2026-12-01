// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ACTIVE_STATE, PERSON_ROLE } from '../../../shared/constants/domain'
import { SaleOrderForm } from './SaleOrderForm'

afterEach(cleanup)

describe('SaleOrderForm', () => {
  const activePeople = [{ id: 'per-1', name: 'Ana', lastName: 'García', role: PERSON_ROLE.CLIENT, state: ACTIVE_STATE }]
  const activeProducts = [{ id: 'prod-1', name: 'Fertilizante', unitPrice: 12.5, quantity: 10, state: ACTIVE_STATE }]
  const activeWarehouses = [{ id: 'wh-1', name: 'Almacén Central', state: ACTIVE_STATE }]
  const productsById = new Map([['prod-1', activeProducts[0]]])

  it('prevents submission and links field validation errors when fields are missing', () => {
    const onSubmitSale = vi.fn()
    render(
      <SaleOrderForm
        activePeople={activePeople}
        activeProducts={activeProducts}
        activeWarehouses={activeWarehouses}
        productsById={productsById}
        onSubmitSale={onSubmitSale}
        onClose={vi.fn()}
        onSuccess={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Guardar Venta' }))

    expect(screen.getByRole('alert').textContent).toContain('Revisa los campos')
    expect(screen.getByText('Selecciona un cliente.')).toBeTruthy()
    expect(screen.getByText('Selecciona un almacén.')).toBeTruthy()
    expect(onSubmitSale).not.toHaveBeenCalled()
  })

  it('submits a valid sale order and preserves form state if the request fails', async () => {
    const onSubmitSale = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, message: 'No se pudo registrar la venta.' })
      .mockResolvedValueOnce({ ok: true, refreshed: true })
    const onSuccess = vi.fn()

    render(
      <SaleOrderForm
        activePeople={activePeople}
        activeProducts={activeProducts}
        activeWarehouses={activeWarehouses}
        productsById={productsById}
        onSubmitSale={onSubmitSale}
        onClose={vi.fn()}
        onSuccess={onSuccess}
      />,
    )

    fireEvent.change(screen.getByLabelText('Cliente *'), { target: { value: 'per-1' } })
    fireEvent.change(screen.getByLabelText('Almacén *'), { target: { value: 'wh-1' } })
    fireEvent.change(screen.getByLabelText('Tipo de entrega *'), { target: { value: 'DO' } })
    fireEvent.change(screen.getByLabelText('Método de pago *'), { target: { value: 'EF' } })
    fireEvent.change(screen.getByLabelText('Producto'), { target: { value: 'prod-1' } })
    fireEvent.change(screen.getByLabelText('Cantidad'), { target: { value: '2' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar Venta' }))

    await waitFor(() => expect(screen.getByRole('alert').textContent).toBe('No se pudo registrar la venta.'))
    expect(onSuccess).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Guardar Venta' }))
    await waitFor(() => expect(onSuccess).toHaveBeenCalledWith(true))
  })
})
