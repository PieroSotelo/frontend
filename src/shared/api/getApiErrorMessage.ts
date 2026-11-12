type ErrorResponse = {
  response?: {
    data?: unknown
  }
}

export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === 'object' && error !== null) {
    const responseData = (error as ErrorResponse).response?.data
    if (typeof responseData === 'string' && responseData.trim()) return responseData

    if (typeof responseData === 'object' && responseData !== null) {
      const data = responseData as Record<string, unknown>
      for (const key of ['message', 'detail', 'error']) {
        if (typeof data[key] === 'string' && data[key].trim()) return data[key]
      }
    }

    if (error instanceof Error && error.message.trim()) return error.message
  }

  return fallback
}
