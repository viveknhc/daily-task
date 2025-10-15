import axios from 'axios'

const baseURL = import.meta?.env?.VITE_API_BASE || 'http://127.0.0.1:8000/api/'
const api = axios.create({ baseURL })

export function setAuthToken(token) {
  if (token) api.defaults.headers.common['Authorization'] = `Bearer ${token}`
  else delete api.defaults.headers.common['Authorization']
}

export default api

