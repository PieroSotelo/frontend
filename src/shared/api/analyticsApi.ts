import axios from 'axios'

const analyticsApi = axios.create({
  baseURL: import.meta.env.VITE_ANALYTICS_API_URL || '/analytics',
  headers: {
    'Content-Type': 'application/json',
  },
})

export default analyticsApi
