const MAX_ERROR_MESSAGE_LENGTH = 200
const HTML_TAG_PATTERN = /<\/?[a-z][\s\S]*?>/i
const STACK_TRACE_PATTERN = /\bat\s+[\w.$<>]+\s*\(|Traceback\s*\(most recent call last\)/i
const FILE_PATH_PATTERN = /(?:[A-Za-z]:\\|\/(?:app|src|usr|var|home|opt)\/)[^\s]+/
const SQL_PATTERN = /\b(?:SELECT\s+.+\s+FROM|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|SQLSTATE|ORA-\d+)\b/i

type ErrorResponse = {
  code?: unknown
  message?: unknown
  request?: unknown
  response?: {
    data?: unknown
  }
}

const sanitizeServerMessage = (raw: string): string | null => {
  const normalized = raw.replace(/\s+/g, ' ').trim()
  if (!normalized) return null
  if (
    HTML_TAG_PATTERN.test(normalized) ||
    STACK_TRACE_PATTERN.test(normalized) ||
    FILE_PATH_PATTERN.test(normalized) ||
    SQL_PATTERN.test(normalized)
  ) {
    return null
  }
  if (normalized.length > MAX_ERROR_MESSAGE_LENGTH) {
    return `${normalized.slice(0, MAX_ERROR_MESSAGE_LENGTH - 3).trimEnd()}...`
  }
  return normalized
}

export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === 'object' && error !== null) {
    const errorObj = error as ErrorResponse
    if (errorObj.code === 'ECONNABORTED' || errorObj.code === 'ETIMEDOUT') {
      return 'La solicitud tardó demasiado en responder. Inténtalo nuevamente.'
    }
    if (!errorObj.response && errorObj.request) {
      return 'No se pudo conectar con el servidor. Verifica tu conexión.'
    }

    const responseData = errorObj.response?.data
    if (typeof responseData === 'string') {
      const safeMessage = sanitizeServerMessage(responseData)
      if (safeMessage) return safeMessage
      return fallback
    }

    if (typeof responseData === 'object' && responseData !== null) {
      const data = responseData as Record<string, unknown>
      for (const key of ['message', 'detail', 'error']) {
        if (typeof data[key] === 'string') {
          const safeMessage = sanitizeServerMessage(data[key])
          if (safeMessage) return safeMessage
          return fallback
        }
      }
    }

    if (error instanceof Error) {
      if (error.message === 'Network Error') {
        return 'No se pudo conectar con el servidor. Verifica tu conexión.'
      }
      const safeMessage = sanitizeServerMessage(error.message)
      if (safeMessage) return safeMessage
    }
  }

  return fallback
}
