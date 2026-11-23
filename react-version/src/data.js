// Saved data (routes, users, bookings) and form checks.
// Everything is kept in the browser's localStorage, so no database is needed.
// The keys are the same as in the HTML version.

const KEYS = {
  routes: 'easybook_routes',
  users: 'easybook_users',
  bookings: 'easybook_bookings',
  session: 'easybook_session',
}

const DEFAULT_ROUTES = [
  { id: 'r1', from: 'Kigali', to: 'Huye', departures: '06:00, 13:00', price: 3000 },
  { id: 'r2', from: 'Kigali', to: 'Musanze', departures: '07:00, 15:00', price: 3500 },
  { id: 'r3', from: 'Kigali', to: 'Rubavu', departures: '06:30, 16:00', price: 4500 },
]

const DEFAULT_USERS = [
  { id: 'u-admin', name: 'EasyBook Admin', phone: '0788123456', email: 'admin@easybook.rw', password: 'admin123', role: 'admin' },
  { id: 'u-demo', name: 'Demo Passenger', phone: '0788000111', email: 'passenger@easybook.rw', password: 'pass123', role: 'passenger' },
]

function load(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return value === null ? fallback : value
  } catch {
    return fallback
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

function newId(prefix) {
  return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

// First visit: fill in the starting routes and the two demo accounts
if (load(KEYS.routes, null) === null) save(KEYS.routes, DEFAULT_ROUTES)
if (load(KEYS.users, null) === null) save(KEYS.users, DEFAULT_USERS)

export const getRoutes = () => load(KEYS.routes, [])
export const getUsers = () => load(KEYS.users, [])
export const getBookings = () => load(KEYS.bookings, [])

export function addRoute(route) {
  save(KEYS.routes, [...getRoutes(), { id: newId('r'), ...route }])
}

export function removeRoute(id) {
  save(KEYS.routes, getRoutes().filter((route) => route.id !== id))
}

export function addUser(user) {
  save(KEYS.users, [...getUsers(), { id: newId('u'), role: 'passenger', ...user }])
}

export function addBooking(booking) {
  save(KEYS.bookings, [...getBookings(), { id: newId('b'), createdAt: new Date().toISOString(), ...booking }])
}

export function cancelBooking(id) {
  save(KEYS.bookings, getBookings().filter((booking) => booking.id !== id))
}

/* ---------- Login ---------- */

export function loadSessionUser() {
  const session = load(KEYS.session, null)
  if (!session) return null
  return getUsers().find((user) => user.id === session.userId) || null
}

// Returns { user } when the login worked, or { error }
export function checkLogin(email, password, role) {
  const user = getUsers().find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  if (!user || user.password !== password) return { error: 'Wrong email or password.' }
  if (user.role !== role) {
    return {
      error: role === 'admin'
        ? 'This account is not an admin account. Choose "Passenger".'
        : 'This is an admin account. Choose "Admin".',
    }
  }
  save(KEYS.session, { userId: user.id })
  return { user }
}

export function clearSession() {
  localStorage.removeItem(KEYS.session)
}

/* ---------- Helpers ---------- */

export function formatRWF(amount) {
  return Number(amount).toLocaleString('en-US') + ' RWF'
}

export function splitDepartures(departures) {
  return departures.split(',').map((time) => time.trim()).filter(Boolean)
}

export function todayString() {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  return now.toISOString().slice(0, 10)
}

/* ---------- Form validation ---------- */

export const PATTERNS = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  phone: /^07[2389]\d{7}$/, // Rwandan mobile number, e.g. 0788123456
  name: /^[A-Za-z][A-Za-z' -]{2,}$/,
  times: /^([01]\d|2[0-3]):[0-5]\d(\s*,\s*([01]\d|2[0-3]):[0-5]\d)*$/,
}

// rules: { field: (value) => 'error message' or '' }
// Returns an object with only the fields that have errors
export function validate(values, rules) {
  const errors = {}
  Object.entries(rules).forEach(([field, check]) => {
    const message = check(String(values[field] ?? '').trim())
    if (message) errors[field] = message
  })
  return errors
}
