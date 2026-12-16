// Talks to the Spring Boot backend (easybook-backend).
// The address can be changed with VITE_API_URL in a .env file.

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

// Thrown when the server answers with an error.
// "errors" maps a form field to its message, e.g. { email: 'This email already has an account.' }
export class ApiError extends Error {
  constructor(message, status, errors) {
    super(message)
    this.status = status
    this.errors = errors || {}
  }
}

async function request(method, path, body) {
  let response
  try {
    response = await fetch(API_URL + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running on port 8080?', 0)
  }

  if (response.status === 204) return null
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(data?.message || 'Something went wrong. Please try again.', response.status, data?.errors)
  }
  return data
}

const query = (params) => {
  const text = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '')).toString()
  return text ? '?' + text : ''
}

/* ---------- Auth ---------- */
export const login = (email, password, role) => request('POST', '/auth/login', { email, password, role })
export const register = (user) => request('POST', '/auth/register', user)

/* ---------- Routes ---------- */
export const getRoutes = (search) => request('GET', '/routes' + query({ search }))
export const addRoute = (route) => request('POST', '/routes', route)
export const removeRoute = (id) => request('DELETE', `/routes/${id}`)

/* ---------- Bookings ---------- */
export const getBookings = (userId) => request('GET', '/bookings' + query({ userId }))
export const addBooking = (booking) => request('POST', '/bookings', booking)
export const cancelBooking = (id) => request('DELETE', `/bookings/${id}`)

/* ---------- Users ---------- */
export const getUsers = (role) => request('GET', '/users' + query({ role }))

/* ---------- Contact messages ---------- */
export const getMessages = () => request('GET', '/messages')
export const sendMessage = (message) => request('POST', '/messages', message)
export const removeMessage = (id) => request('DELETE', `/messages/${id}`)

/* ---------- Dashboard ---------- */
export const getStats = () => request('GET', '/stats')
