import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import { PATTERNS, validate } from '../data.js'
import Field from '../components/Field.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()

  const [values, setValues] = useState({ role: params.get('role') === 'admin' ? 'admin' : 'passenger', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState(
    location.state?.from ? { type: 'error', text: 'Please login first.' }
      : params.get('registered') ? { type: 'success', text: 'Account created! You can now login.' }
      : null
  )

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value })
  }

  const [busy, setBusy] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    const found = validate(values, {
      email: (value) => !value ? 'Enter your email.'
        : !PATTERNS.email.test(value) ? 'Enter a valid email, e.g. name@gmail.com.' : '',
      password: (value) => !value ? 'Enter your password.' : '',
    })
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setBusy(true)
    const error = await login(values.email, values.password, values.role)
    setBusy(false)
    if (error) {
      setMessage({ type: 'error', text: error })
      return
    }
    navigate(location.state?.from || (values.role === 'admin' ? '/admin' : '/my-bookings'), { replace: true })
  }

  return (
    <section className="card form-box">
      <h1>Login</h1>
      {message && <p className={`alert alert-${message.type}`} role="status">{message.text}</p>}
      <form onSubmit={handleSubmit} noValidate>
        <span className="hint">Login as</span>
        <div className="role-switch">
          <label>
            <input type="radio" name="role" value="passenger" checked={values.role === 'passenger'} onChange={handleChange} />
            <span>Passenger</span>
          </label>
          <label>
            <input type="radio" name="role" value="admin" checked={values.role === 'admin'} onChange={handleChange} />
            <span>Admin</span>
          </label>
        </div>

        <Field id="email" label="Email" error={errors.email}>
          <input type="email" autoComplete="email" value={values.email} onChange={handleChange} />
        </Field>

        <Field id="password" label="Password" error={errors.password}>
          <input type="password" autoComplete="current-password" value={values.password} onChange={handleChange} />
        </Field>

        <button type="submit" disabled={busy}>{busy ? 'Logging in...' : 'Login'}</button>
      </form>
      <p>Don't have an account? <Link to="/register">Register here</Link></p>

      <div className="demo-box">
        <strong>Demo accounts</strong><br />
        Passenger: passenger@easybook.rw / pass123<br />
        Admin: admin@easybook.rw / admin123
      </div>
    </section>
  )
}
