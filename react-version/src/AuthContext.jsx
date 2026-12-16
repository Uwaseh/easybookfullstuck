import { createContext, useContext, useState } from 'react'
import * as api from './api.js'
import { clearSession, loadSessionUser, saveSessionUser } from './data.js'

// Shares the logged-in user with every page
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadSessionUser)

  // Asks the backend to check the email, password and role.
  // Returns '' when the login worked, or the error message to show.
  async function login(email, password, role) {
    try {
      const loggedIn = await api.login(email.trim(), password, role)
      saveSessionUser(loggedIn)
      setUser(loggedIn)
      return ''
    } catch (error) {
      return error.message
    }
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
