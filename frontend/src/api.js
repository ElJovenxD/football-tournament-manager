const LOCAL_API_URL = 'http://localhost:8081/api'
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim()
const API_URL = (configuredApiUrl || (import.meta.env.DEV ? LOCAL_API_URL : '')).replace(/\/$/, '')
const AUTH_STORAGE_KEY = 'ftm.auth'

function encodeBasic(username, password) {
  return btoa(unescape(encodeURIComponent(`${username}:${password}`)))
}

export function getStoredAuth() {
  try {
    const raw = sessionStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearAuth() {
  sessionStorage.removeItem(AUTH_STORAGE_KEY)
}

function saveAuth(auth) {
  sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth))
}

async function request(path, { method = 'GET', body, token } = {}) {
  if (!API_URL) {
    throw new Error(
      'No se configuró VITE_API_URL. Define la URL HTTPS pública del backend antes de compilar la aplicación Android.',
    )
  }

  const auth = getStoredAuth()
  const basicToken = token || auth?.token
  const headers = {}

  if (body) headers['Content-Type'] = 'application/json'
  if (basicToken) headers.Authorization = `Basic ${basicToken}`

  let response

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error(
      `No se pudo conectar con el backend en ${API_URL}. Verifica que el servidor esté encendido y que el dispositivo tenga acceso a esa URL.`,
    )
  }

  if (response.status === 204) {
    return null
  }

  const text = await response.text()
  let data = null

  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Error HTTP ${response.status}`)
    error.status = response.status
    error.fieldErrors = data?.fieldErrors || null
    throw error
  }

  return data
}

export async function login(username, password) {
  const token = encodeBasic(username, password)
  const data = await request('/auth/login', { token })
  const auth = { username: data?.username || username, token }
  saveAuth(auth)
  return auth
}

export const api = {
  list: (resource) => request(`/${resource}`),
  create: (resource, body) => request(`/${resource}`, { method: 'POST', body }),
  update: (resource, id, body) => request(`/${resource}/${id}`, { method: 'PUT', body }),
  remove: (resource, id) => request(`/${resource}/${id}`, { method: 'DELETE' }),
  health: () => request('/health'),
}

export { API_URL, LOCAL_API_URL }
