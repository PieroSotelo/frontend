import { useCallback, useEffect, useRef } from 'react'

export const useRequestGeneration = () => {
  const latestRequestId = useRef(0)
  const nextRequestId = useCallback(() => ++latestRequestId.current, [])
  const isCurrentRequest = useCallback(
    (requestId: number) => requestId === latestRequestId.current,
    [],
  )
  const invalidateRequests = useCallback(() => {
    latestRequestId.current += 1
  }, [])

  useEffect(() => invalidateRequests, [invalidateRequests])

  return { nextRequestId, isCurrentRequest, invalidateRequests }
}
