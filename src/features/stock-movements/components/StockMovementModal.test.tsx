// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ACTIVE_STATE, STOCK_MOVEMENT_TYPE } from '../../../shared/constants/domain'
import { StockMovementModal } from './StockMovementModal'

afterEach(cleanup)

describe('StockMovementModal', () => {
  const people = [{ id: 'per-1', name: 'Ana', lastName: 'García', state: ACTIVE_STATE }]
  const products = [{ id: 'prod-1', name: 'Agro plaguicida', state: ACTIVE_STATE }]
  const warehouses = [{ id: 'wh-1', name: 'Almacén Central', state: ACTIVE_STATE }]

  it('prevents submission when required fields are missing or invalid', () => {
    const onSave = vi.fn()
    render(
      <StockMovementModal
        isOpen
        onClose={vi.fn()}
        onSave={onSave}
        people={people}
        products={products}
        warehouses={warehouses}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Guardar Movimiento' }))

    expect(screen.getByText('Selecciona un tipo de movimiento.')).toBeTruthy()
    expect(screen.getByText('Selecciona un producto.')).toBeTruthy()
    expect(screen.getByText('Selecciona un almacén.')).toBeTruthy()
    expect(screen.getByText('Selecciona una persona responsable.')).toBeTruthy()
    expect(screen.getByText('El motivo del movimiento es obligatorio.')).toBeTruthy()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('submits a valid StockMovementPayload and preserves values when saving fails', async () => {
    const onSave = vi.fn().mockRejectedValueOnce(new Error('save failed')).mockResolvedValueOnce(undefined)
    render(
      <StockMovementModal
        isOpen
        onClose={vi.fn()}
        onSave={onSave}
        people={people}
        products={products}
        warehouses={warehouses}
      />,
    )

    fireEvent.change(screen.getByLabelText('Tipo de movimiento *'), {
      target: { value: STOCK_MOVEMENT_TYPE.ENTRY_ES },
    })
    fireEvent.change(screen.getByLabelText('Cantidad *'), { target: { value: '15' } })
    fireEvent.change(screen.getByLabelText('Producto *'), { target: { value: 'prod-1' } })
    fireEvent.change(screen.getByLabelText('Almacén *'), { target: { value: 'wh-1' } })
    fireEvent.change(screen.getByLabelText('Persona responsable *'), { target: { value: 'per-1' } })
    fireEvent.change(screen.getByLabelText('Motivo *'), { target: { value: ' Ingreso por compra ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar Movimiento' }))

    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy())
    expect(onSave).toHaveBeenCalledWith({
      movementType: 'E',
      quantity: 15,
      productId: 'prod-1',
      warehouseId: 'wh-1',
      personId: 'per-1',
      reason: 'Ingreso por compra',
    })

    fireEvent.click(screen.getByRole('button', { name: 'Guardar Movimiento' }))
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(2))
  })
})
