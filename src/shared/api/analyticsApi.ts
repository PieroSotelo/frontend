import { createHttpClient } from './createHttpClient'

const analyticsApi = createHttpClient({
  baseURL: import.meta.env.VITE_ANALYTICS_API_URL || '/analytics',
})

export default analyticsApi
