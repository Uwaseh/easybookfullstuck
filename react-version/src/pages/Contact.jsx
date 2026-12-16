import { useState } from 'react'
import { sendMessage } from '../api.js'
import { PATTERNS, validate } from '../data.js'
import Field from '../components/Field.jsx'

const EMPTY = { name: '', email: '', text: '' }

export default function Contact() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const found = validate(values, {
      name: (value) => !value ? 'Enter your name.'
        : !PATTERNS.name.test(value) ? 'Use letters only (at least 3).' : '',
      email: (value) => !value ? 'Enter your email.'
        : !PATTERNS.email.test(value) ? 'Enter a valid email, e.g. name@gmail.com.' : '',
      text: (value) => value.length < 10 ? 'Write at least 10 characters.' : '',
    })
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setBusy(true)
    setMessage('')
    setSent(false)
    try {
      await sendMessage({ name: values.name.trim(), email: values.email.trim(), text: values.text.trim() })
      setValues(EMPTY)
      setSent(true)
    } catch (error) {
      setErrors(error.errors || {})
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="cards">
      <section className="card">
        <h1>Contact Us</h1>
        <address>
          <p><strong>Address:</strong> Nyabugogo Bus Station, Kigali, Rwanda</p>
          <p><strong>Telephone:</strong> +250 788 123 456</p>
          <p><strong>Email:</strong> info@easybook.rw</p>
        </address>
      </section>

      <section className="card">
        <h2>Send Us a Message</h2>
        {sent && <p className="alert alert-success" role="status">Thank you! Your message has been sent.</p>}
        {message && <p className="alert alert-error" role="alert">{message}</p>}
        <form onSubmit={handleSubmit} noValidate>
          <Field id="name" label="Name" error={errors.name}>
            <input type="text" autoComplete="name" value={values.name} onChange={handleChange} />
          </Field>

          <Field id="email" label="Email" error={errors.email}>
            <input type="email" autoComplete="email" value={values.email} onChange={handleChange} />
          </Field>

          <Field id="text" label="Message" error={errors.text}>
            <textarea rows="5" value={values.text} onChange={handleChange} />
          </Field>

          <button type="submit" disabled={busy}>{busy ? 'Sending...' : 'Send'}</button>
        </form>
      </section>
    </div>
  )
}
