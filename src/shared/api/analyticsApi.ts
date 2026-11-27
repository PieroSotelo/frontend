import { createHttpClient } from './axiosConfig'

const analyticsApi = createHttpClient(import.meta.env.VITE_ANALYTICS_API_URL || '/analytics')

export default analyticsApi
