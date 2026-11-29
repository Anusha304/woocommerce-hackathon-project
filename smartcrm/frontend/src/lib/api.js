const apiBaseUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')

export function apiFetch(url, options) {
  const path = url.startsWith('/') ? url : `/${url}`
  return fetch(`${apiBaseUrl}${path}`, options)
}

export async function requestJson(url, options) {
  const response = await apiFetch(url, options)
  const body = response.status === 204
    ? null
    : await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(body?.error || `Request failed (${response.status})`)
  }
  return body
}
