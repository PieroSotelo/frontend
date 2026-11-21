// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useRequestGeneration } from './useRequestGeneration'

describe('useRequestGeneration', () => {
  it('only considers the latest request current', () => {
    const { result } = renderHook(() => useRequestGeneration())
    let firstRequestId = 0
    let secondRequestId = 0

    act(() => {
      firstRequestId = result.current.nextRequestId()
      secondRequestId = result.current.nextRequestId()
    })

    expect(result.current.isCurrentRequest(firstRequestId)).toBe(false)
    expect(result.current.isCurrentRequest(secondRequestId)).toBe(true)
  })

  it('invalidates pending requests explicitly and on unmount', () => {
    const { result, unmount } = renderHook(() => useRequestGeneration())
    let requestId = 0

    act(() => {
      requestId = result.current.nextRequestId()
    })
    act(() => result.current.invalidateRequests())
    expect(result.current.isCurrentRequest(requestId)).toBe(false)

    act(() => {
      requestId = result.current.nextRequestId()
    })
    unmount()
    expect(result.current.isCurrentRequest(requestId)).toBe(false)
  })
})
