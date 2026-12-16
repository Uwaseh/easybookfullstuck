import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import { addBooking, getRoutes } from '../api.js'
import { formatRWF, splitDepartures, todayString, validate } from '../data.js'
import Field from '../components/Field.jsx'

export default function Book() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [routes, setRoutes] = useState([])
  const [values, setValues] = useState({ route: '', date: todayString(), time: '', seats: '1' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  // Load the routes, then pick the one chosen on the Home page (?route=2)
  useEffect(() => {
    getRoutes()
      .then((list) => {
        setRoutes(list)
        const chosen = list.find((r) => String(r.id) === params.get('route'))
        if (chosen) {
          setValues((v) => ({ ...v, route: String(chosen.id), time: splitDepartures(chosen.departures)[0] }))
        }
      })
      .catch((e) => setMessage(e.message))
  }, [params])

  const route = routes.find((r) => String(r.id) === values.route)
  const times = route ? splitDepartures(route.departures) : []
  const seats = Number(values.seats) || 0

  function handleChange(event) {
    const { name, value } = event.target
    // A new route has different departure times, so pick its first one
    if (name === 'route') {
      const next = routes.find((r) => String(r.id) === value)
      setValues({ ...values, route: value, time: next ? splitDepartures(next.departures)[0] : '' })
    } else {
      setValues({ ...values, [name]: value })
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const found = validate(values, {
      route: (value) => !value ? 'Choose a route.' : '',
      date: (value) => !value ? 'Choose a travel date.'
        : value < todayString() ? 'The date cannot be in the past.' : '',
      time: (value) => !value ? 'Choose a departure time.' : '',
      seats: (value) => !/^\d+$/.test(value) || value < 1 || value > 10 ? 'Choose between 1 and 10 seats.' : '',
    })
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setBusy(true)
    setMessage('')
    try {
      // The server works out the total price itself
      await addBooking({ userId: user.id, routeId: route.id, date: values.date, time: values.time, seats })
      navigate('/my-bookings', { state: { booked: true } })
    } catch (error) {
      // The server names the field as routeId; the form calls it route
      const { routeId, ...rest } = error.errors || {}
      setErrors(routeId ? { ...rest, route: routeId } : rest)
      setMessage(error.message)
      setBusy(false)
    }
  }

  return (
    <section className="card form-box">
      <h1>Book a Ticket</h1>
      {message && <p className="alert alert-error" role="alert">{message}</p>}
      <form onSubmit={handleSubmit} noValidate>
        <Field id="route" label="Route" error={errors.route}>
          <select value={values.route} onChange={handleChange}>
            <option value="">-- Choose a route --</option>
            {routes.map((r) => (
              <option key={r.id} value={r.id}>{r.from} → {r.to} ({formatRWF(r.price)})</option>
            ))}
          </select>
        </Field>

        <Field id="date" label="Travel Date" error={errors.date}>
          <input type="date" min={todayString()} value={values.date} onChange={handleChange} />
        </Field>

        <Field id="time" label="Departure Time" error={errors.time}>
          <select value={values.time} onChange={handleChange}>
            {times.length === 0 && <option value="">Choose a route first</option>}
            {times.map((time) => <option key={time}>{time}</option>)}
          </select>
        </Field>

        <Field id="seats" label="Number of Seats" error={errors.seats}>
          <input type="number" min="1" max="10" value={values.seats} onChange={handleChange} />
        </Field>

        {route && seats > 0 && <p className="price">Total: {formatRWF(route.price * seats)}</p>}

        <button type="submit" disabled={busy}>{busy ? 'Booking...' : 'Confirm Booking'}</button>
      </form>
    </section>
  )
}
