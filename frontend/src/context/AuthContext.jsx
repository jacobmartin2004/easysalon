import { useEffect, useState } from 'react'

import { loginOwner, registerOwner } from '../api/auth.js'
import { STORAGE_KEYS } from '../api/client.js'
import { AuthContext } from './auth-context.js'

const readStoredAuth = () => {
  const token = localStorage.getItem(STORAGE_KEYS.token)
  const userJson = localStorage.getItem(STORAGE_KEYS.user)

  if (!token || !userJson) {
    return { token: null, user: null }
  }

  try {
    return { token, user: JSON.parse(userJson) }
  } catch {
    localStorage.removeItem(STORAGE_KEYS.token)
    localStorage.removeItem(STORAGE_KEYS.user)
    return { token: null, user: null }
  }
}

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(() => readStoredAuth())

  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.token)
    localStorage.removeItem(STORAGE_KEYS.user)
    setAuthState({ token: null, user: null })
  }

  useEffect(() => {
    const handleUnauthorized = () => {
      logout()
    }

    window.addEventListener('auth:unauthorized', handleUnauthorized)

    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized)
    }
  }, [])

  const persistAuth = ({ token, user }) => {
    localStorage.setItem(STORAGE_KEYS.token, token)
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user))
    setAuthState({ token, user })
  }

  const login = async (payload) => {
    const data = await loginOwner(payload)
    persistAuth(data)
    return data
  }

  const register = async (payload) => {
    const data = await registerOwner(payload)
    persistAuth(data)
    return data
  }

  return (
    <AuthContext.Provider
      value={{
        token: authState.token,
        user: authState.user,
        isAuthenticated: Boolean(authState.token),
        initializing: false,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
