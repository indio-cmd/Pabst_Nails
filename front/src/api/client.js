import axios from 'axios'

let accessToken = null

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  headers: { 'Content-Type': 'application/json' },
})

export function setAccessToken(token) {
  accessToken = token
}

api.interceptors.request.use((config) => {
  let token = accessToken
  if (!token) {
    try {
      token = window.sessionStorage.getItem('pabst-nails-admin-token')
    } catch {
      token = null
    }
  }
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && accessToken) {
      accessToken = null
      window.dispatchEvent(new Event('pabst-auth-expired'))
    }
    return Promise.reject(error)
  },
)

export function getApiError(error, fallback = 'Não foi possível concluir a solicitação.') {
  return error.response?.data?.mensagem || fallback
}
