import { useEffect, type ReactNode } from 'react'
import { ApiError } from '../lib/http'
import { getMe } from '../services/api'
import { useAuth } from '../store/auth'

export function SessionBootstrap({ children }: { children: ReactNode }) {
  const token = useAuth((s) => s.token)
  const setSession = useAuth((s) => s.setSession)
  const logout = useAuth((s) => s.logout)

  useEffect(() => {
    if (!token) return
    let cancelled = false
    getMe()
      .then((user) => {
        if (!cancelled) setSession(token, user)
      })
      .catch((error) => {
        if (!cancelled && error instanceof ApiError && error.status === 401) logout()
      })
    return () => {
      cancelled = true
    }
  }, [token, setSession, logout])

  return children
}
