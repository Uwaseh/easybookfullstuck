import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PATTERNS, addUser, getUsers, validate } from '../data.js'
import Field from '../components/Field.jsx'

export default function Register() {
  const navigate = useNavigate()
  const [values, setValues] = useState({ name: '', phone: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value })
  }

  function handleSubmit(event) {
    event.preventDefault()
    const { password } = values

    const found = validate(values, {
      name: (value) => !value ? 'Enter your full name.'
        : !PATTERNS.name.test(value) ? 'Use letters only (at least 3).' : '',
      phone: (value) => !value ? 'Enter your phone number.'
        : !PATTERNS.phone.test(value.replace(/\s/g, '')) ? 'Use a Rwandan number like 0788123456.' : '',
      email: (value) => !value ? 'Enter your email.'
        : !PATTERNS.email.test(value) ? 'Enter a valid email, e.g. name@gmail.com.'
        : getUsers().some((u) => u.email.toLowerCase() === value.toLowerCase()) ? 'This email already has an account.' : '',
      password: () => password.length < 6 ? 'Password must be at least 6 characters.'
        : !/[A-Za-z]/.test(password) || !/\d/.test(password) ? 'Use both letters and numbers.' : '',
      confirm: () => values.confirm !== password ? 'Passwords do not match.' : '',
    })
    setErrors(found)
    if (Object.keys(found).length > 0) return

    addUser({
      name: values.name.trim(),
      phone: values.phone.replace(/\s/g, ''),
      email: values.email.trim(),
      password,
    })
    navigate('/login?registered=1')
  }

  return (
    <section className="card form-box">
      <h1>Create a Passenger Account</h1>
      <form onSubmit={handleSubmit} noValidate>
        <Field id="name" label="Full Name" error={errors.name}>
          <input type="text" autoComplete="name" value={values.name} onChange={handleChange} />
        </Field>

        <Field id="phone" label="Phone Number" error={errors.phone}>
          <input type="tel" placeholder="07XX XXX XXX" autoComplete="tel" value={values.phone} onChange={handleChange} />
        </Field>

        <Field id="email" label="Email" error={errors.email}>
          <input type="email" autoComplete="email" value={values.email} onChange={handleChange} />
        </Field>

        <Field id="password" label="Password" error={errors.password} hint="At least 6 characters, with letters and numbers.">
          <input type="password" autoComplete="new-password" value={values.password} onChange={handleChange} />
        </Field>

        <Field id="confirm" label="Confirm Password" error={errors.confirm}>
          <input type="password" autoComplete="new-password" value={values.confirm} onChange={handleChange} />
        </Field>

        <button type="submit">Register</button>
      </form>
      <p>Already have an account? <Link to="/login">Login here</Link></p>
    </section>
  )
}
