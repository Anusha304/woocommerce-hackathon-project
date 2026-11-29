export async function requestJson(url, options) {
  const response = await fetch(url, options)
  const body = response.status === 204
    ? null
    : await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(body?.error || `Request failed (${response.status})`)
  }
  return body
}
