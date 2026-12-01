// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ACTIVE_STATE } from '../../../shared/constants/domain'
import { MAX_ITEM_QUANTITY } from '../../../shared/utils/money'
import { StockModal } from './StockModal'

afterEach(cleanup)

describe('StockModal', () => {
  const products = [{ id: 'prod-1', name: 'Fertilizante Foliar', state: ACTIVE_STATE }]
  const warehouses = [{ id: 'wh-1', name: 'Almacén Central', state: ACTIVE_STATE }]

  it('prevents submission and reports required field errors', () => {
    const onSave = vi.fn()
    render(
      <StockModal
        isOpen
        onClose={vi.fn()}
        onSave={onSave}
        products={products}
        warehouses={warehouses}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Guardar Stock' }))

    expect(screen.getByText('Selecciona un producto.')).toBeTruthy()
    expect(screen.getByText('Selecciona un almacén.')).toBeTruthy()
    expect(screen.getByText(`Ingresa una cantidad válida (entero entre 0 y ${MAX_ITEM_QUANTITY}).`)).toBeTruthy()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('submits a valid StockPayload and preserves input if saving fails', async () => {
    const onSave = vi.fn().mockRejectedValueOnce(new Error('save failed')).mockResolvedValueOnce(undefined)
    render(
      <StockModal
        isOpen
        onClose={vi.fn()}
        onSave={onSave}
        products={products}
        warehouses={warehouses}
      />,
    )

    fireEvent.change(screen.getByLabelText('Producto *'), { target: { value: 'prod-1' } })
    fireEvent.change(screen.getByLabelText('Almacén *'), { target: { value: 'wh-1' } })
    fireEvent.change(screen.getByLabelText('Cantidad *'), { target: { value: '40' } })
    fireEvent.click(screen.getByRole('button', { name: 'Guardar Stock' }))

    await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy())
    expect(onSave).toHaveBeenCalledWith({
      productId: 'prod-1',
      warehouseId: 'wh-1',
      quantity: 40,
      status: ACTIVE_STATE,
    })

    fireEvent.click(screen.getByRole('button', { name: 'Guardar Stock' }))
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(2))
  })
})
