import { createContext, useContext, useState } from 'react'
import { checkLogin, clearSession, loadSessionUser } from './data.js'

// Shares the logged-in user with every page
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSessionUser)

  function login(email, password, role) {
    const result = checkLogin(email, password, role)
    if (result.user) setUser(result.user)
    return result.error || ''
  }

  function logout() {
    clearSession()
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
