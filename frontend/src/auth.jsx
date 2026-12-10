import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router'
import { api, refreshSession, setAccessToken, setSessionExpiredHandler } from './api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setSessionExpiredHandler(() => setUser(null))
    // Restore the session from the refresh cookie on page load.
    refreshSession()
      .then((data) => setUser(data?.user ?? null))
      .finally(() => setReady(true))
  }, [])

  const signIn = ({ accessToken, user }) => {
    setAccessToken(accessToken)
    setUser(user)
  }

  const signOut = async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {})
    setAccessToken(null)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, setUser, ready, signIn, signOut }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)

// Guards a route: optionally only for the given roles.
export function RequireAuth({ roles, children }) {
  const { user, ready } = useAuth()
  const location = useLocation()
  if (!ready) return <div className="loader" aria-label="Загрузка" />
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}
