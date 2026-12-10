// Access token lives in memory only; the refresh token is an httpOnly cookie
// the browser sends to /api/auth/* automatically.
let accessToken = null
let onSessionExpired = () => {}
let refreshing = null

export const setAccessToken = (token) => {
  accessToken = token
}
export const setSessionExpiredHandler = (fn) => {
  onSessionExpired = fn
}

function send(path, { method = 'GET', body } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`
  return fetch(`/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: 'same-origin',
  })
}

// Gets a new access token from the refresh cookie. Concurrent callers share one request.
export function refreshSession() {
  refreshing ??= fetch('/api/auth/refresh', { method: 'POST', credentials: 'same-origin' })
    .then(async (res) => {
      if (!res.ok) {
        accessToken = null
        return null
      }
      const data = await res.json()
      accessToken = data.accessToken
      return data
    })
    .catch(() => null)
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

export async function api(path, options) {
  let res = await send(path, options)

  // Access token expired: refresh once and retry.
  if (res.status === 401 && accessToken && !path.startsWith('/auth/')) {
    const session = await refreshSession()
    if (session) res = await send(path, options)
    else onSessionExpired()
  }

  if (res.status === 204) return null
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const error = new Error(data.error || `Ошибка ${res.status}`)
    error.status = res.status
    error.code = data.code
    throw error
  }
  return data
}
