// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { usePagination } from './usePagination'

describe('usePagination', () => {
  it('limits visible items and resets to the first page when filters change', () => {
    const items = Array.from({ length: 12 }, (_, index) => index + 1)
    const { result, rerender } = renderHook(
      ({ resetKey }) => usePagination(items, resetKey),
      { initialProps: { resetKey: 'all' } },
    )

    expect(result.current.pageItems).toEqual(items.slice(0, 10))
    expect(result.current.totalPages).toBe(2)
    act(() => result.current.setPage(2))
    expect(result.current.pageItems).toEqual([11, 12])

    rerender({ resetKey: 'filtered' })
    expect(result.current.currentPage).toBe(1)
    expect(result.current.pageItems).toEqual(items.slice(0, 10))
  })
})
