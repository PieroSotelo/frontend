import { createHttpClient } from './createHttpClient'

const api = createHttpClient({
  baseURL: import.meta.env.VITE_API_URL || '',
})

export default api
