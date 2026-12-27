const BASE_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '')

export function getApiUrl(path = '') {
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${BASE_URL}${normalized}`
}

export async function apiFetch(path, options = {}) {
  const { headers = {}, body, ...rest } = options
  const res = await fetch(getApiUrl(path), {
    ...rest,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}),
  })

  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const errData = await res.json()
      if (errData?.message) message = errData.message
    } catch {
      // ignore JSON parse error
    }
    throw new Error(message)
  }

  return res.json()
}
