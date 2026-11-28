import { describe, expect, it } from 'vitest'
import api from './axiosConfig'
import analyticsApi from './analyticsApi'
import { DEFAULT_HTTP_TIMEOUT_MS } from './createHttpClient'

describe('HTTP clients', () => {
  it('shares common headers and timeout between api and analyticsApi', () => {
    expect(api.defaults.timeout).toBe(DEFAULT_HTTP_TIMEOUT_MS)
    expect(analyticsApi.defaults.timeout).toBe(DEFAULT_HTTP_TIMEOUT_MS)
    expect(api.defaults.headers['Content-Type']).toBe('application/json')
    expect(analyticsApi.defaults.headers['Content-Type']).toBe('application/json')
  })
})
