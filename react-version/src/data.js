// Helpers and form checks shared by the pages.
// Routes, users and bookings now live in the database: see api.js.
// Only the logged-in user is kept in the browser, so a page refresh keeps you logged in.

const SESSION_KEY = 'easybook_session'

export function loadSessionUser() {
  try {
    const user = JSON.parse(localStorage.getItem(SESSION_KEY))
    return user && user.id ? user : null
  } catch {
    return null
  }
}

export function saveSessionUser(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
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
