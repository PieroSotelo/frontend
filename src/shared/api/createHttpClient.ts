import axios from 'axios'

export const DEFAULT_HTTP_TIMEOUT_MS = 15_000

export const DEFAULT_HTTP_HEADERS = {
  'Content-Type': 'application/json',
} as const

export interface HttpClientOptions {
  baseURL: string
  timeout?: number
}

export const createHttpClient = ({ baseURL, timeout = DEFAULT_HTTP_TIMEOUT_MS }: HttpClientOptions) =>
  axios.create({
    baseURL,
    timeout,
    headers: { ...DEFAULT_HTTP_HEADERS },
  })
