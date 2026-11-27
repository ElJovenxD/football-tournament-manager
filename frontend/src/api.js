const LOCAL_API_URL = 'http://localhost:8081/api'
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim()
const API_URL = (configuredApiUrl || (import.meta.env.DEV ? LOCAL_API_URL : '')).replace(/\/$/, '')

async function request(path, { method = 'GET', body } = {}) {
  if (!API_URL) {
    throw new Error(
      'No se configuró VITE_API_URL. Define la URL HTTPS pública del backend antes de compilar la aplicación Android.',
    )
  }

  let response

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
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

export const api = {
  list: (resource) => request(`/${resource}`),
  create: (resource, body) => request(`/${resource}`, { method: 'POST', body }),
  update: (resource, id, body) => request(`/${resource}/${id}`, { method: 'PUT', body }),
  remove: (resource, id) => request(`/${resource}/${id}`, { method: 'DELETE' }),
  health: () => request('/health'),
}

export { API_URL, LOCAL_API_URL }
