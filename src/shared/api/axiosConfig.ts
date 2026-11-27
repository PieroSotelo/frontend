import axios from 'axios'

export const createHttpClient = (baseURL: string) =>
  axios.create({
    baseURL,
    headers: {
      'Content-Type': 'application/json',
    },
  })

const api = createHttpClient(import.meta.env.VITE_API_URL || '')

export default api