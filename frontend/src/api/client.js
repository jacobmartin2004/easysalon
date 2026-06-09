import axios from 'axios'

export const STORAGE_KEYS = {
  token: 'easysalon_token',
  user: 'easysalon_user',
}

export const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5050/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEYS.token)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.dispatchEvent(new CustomEvent('auth:unauthorized'))
    }

    return Promise.reject(error)
  },
)

export const getErrorMessage = (error, fallback = 'Something went wrong.') =>
  error?.response?.data?.message || error?.response?.data?.error || error?.message || fallback
