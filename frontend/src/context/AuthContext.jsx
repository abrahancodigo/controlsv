import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import * as db from '../services/db'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const cur = db.currentUser()
    setUser(cur)
    setLoading(false)
  }, [])

  const signIn = useCallback(async (email, password) => {
    const u = await db.authSignIn(email, password)
    setUser(u)
    return u
  }, [])

  const signOut = useCallback(() => {
    db.authSignOut()
    setUser(null)
  }, [])

  const hasRole = useCallback((roles) => {
    if (!user) return false
    if (!roles || roles.length === 0) return true
    return roles.includes(user.role)
  }, [user])

  const value = { user, loading, signIn, signOut, hasRole }
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
