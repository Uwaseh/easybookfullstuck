import { useState } from 'react'
import {
  PATTERNS, addRoute, cancelBooking, formatRWF, getBookings, getRoutes, getUsers,
  removeRoute, splitDepartures, validate,
} from '../data.js'
import Field from '../components/Field.jsx'

const EMPTY_ROUTE = { from: '', to: '', departures: '', price: '' }

export default function AdminDashboard() {
  const [values, setValues] = useState(EMPTY_ROUTE)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [, setVersion] = useState(0)
  const refresh = () => setVersion((v) => v + 1)

  const routes = getRoutes()
  const bookings = getBookings()
  const passengers = getUsers().filter((user) => user.role === 'passenger')
  const revenue = bookings.reduce((sum, booking) => sum + booking.total, 0)
  const newestFirst = [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value })
  }

  function handleAddRoute(event) {
    event.preventDefault()
    const from = values.from.trim()

    const found = validate(values, {
      from: (value) => !value ? 'Enter the starting town.'
        : !PATTERNS.name.test(value) ? 'Use letters only.' : '',
      to: (value) => !value ? 'Enter the destination.'
        : !PATTERNS.name.test(value) ? 'Use letters only.'
        : value.toLowerCase() === from.toLowerCase() ? 'Must be different from "From".'
        : routes.some((r) => r.from.toLowerCase() === from.toLowerCase() && r.to.toLowerCase() === value.toLowerCase())
          ? 'This route already exists.' : '',
      departures: (value) => !value ? 'Enter at least one time.'
        : !PATTERNS.times.test(value) ? 'Use 24-hour times like 06:00, 13:00.' : '',
      price: (value) => !value ? 'Enter a price.'
        : !/^\d+$/.test(value) || value < 500 || value > 50000 ? 'Price must be between 500 and 50,000 RWF.' : '',
    })
    setErrors(found)
    if (Object.keys(found).length > 0) return

    addRoute({
      from,
      to: values.to.trim(),
      departures: splitDepartures(values.departures).join(', '),
      price: Number(values.price),
    })
    setValues(EMPTY_ROUTE)
    setMessage('Route added. Passengers can book it now.')
    refresh()
  }

  function handleRemoveRoute(id) {
    if (!confirm('Remove this route? Passengers will no longer be able to book it.')) return
    removeRoute(id)
    setMessage('Route removed.')
    refresh()
  }

  function handleCancelBooking(id) {
    if (!confirm('Cancel this booking?')) return
    cancelBooking(id)
    refresh()
  }

  return (
    <div className="dash">
      <aside className="dash-side">
        <h2>Admin Panel</h2>
        {/* Scroll inside the page (plain #links would clash with the router's # URLs) */}
        {['overview', 'routes', 'bookings', 'passengers'].map((id) => (
          <a
            key={id}
            href={'#' + id}
            onClick={(event) => {
              event.preventDefault()
              document.getElementById(id).scrollIntoView({ behavior: 'smooth' })
            }}
          >
            {id[0].toUpperCase() + id.slice(1)}
          </a>
        ))}
      </aside>

      <div className="dash-main">
        <section id="overview">
          <div className="panel">
            <h1>Dashboard</h1>
            <p className="hint">{today}</p>
          </div>
        </section>

        <section>
          <div className="stats">
            <div className="stat">
              <div className="stat-label">Routes</div>
              <div className="stat-value">{routes.length}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Passengers</div>
              <div className="stat-value">{passengers.length}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Bookings</div>
              <div className="stat-value">{bookings.length}</div>
            </div>
            <div className="stat">
              <div className="stat-label">Revenue</div>
              <div className="stat-value">{formatRWF(revenue)}</div>
            </div>
          </div>
        </section>

        <section id="routes" className="panel">
          <h2>Add a Route</h2>
          {message && <p className="alert alert-success" role="status">{message}</p>}
          <form className="route-form" onSubmit={handleAddRoute} noValidate>
            <Field id="from" label="From" error={errors.from}>
              <input type="text" placeholder="Kigali" value={values.from} onChange={handleChange} />
            </Field>
            <Field id="to" label="To" error={errors.to}>
              <input type="text" placeholder="Huye" value={values.to} onChange={handleChange} />
            </Field>
            <Field id="departures" label="Departure Times" error={errors.departures}>
              <input type="text" placeholder="06:00, 13:00" value={values.departures} onChange={handleChange} />
            </Field>
            <Field id="price" label="Price (RWF)" error={errors.price}>
              <input type="number" min="500" step="100" placeholder="3000" value={values.price} onChange={handleChange} />
            </Field>
            <button type="submit">+ Add Route</button>
          </form>

          <h2 style={{ marginTop: 28 }}>All Routes</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Route</th>
                  <th>Departures</th>
                  <th>Price</th>
                  <th>Bookings</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {routes.map((route) => (
                  <tr key={route.id}>
                    <td>{route.from} &rarr; {route.to}</td>
                    <td>{route.departures}</td>
                    <td>{formatRWF(route.price)}</td>
                    <td>{bookings.filter((booking) => booking.routeId === route.id).length}</td>
                    <td>
                      <button className="btn btn-small btn-danger" onClick={() => handleRemoveRoute(route.id)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {routes.length === 0 && <p className="empty">No routes yet. Add one above.</p>}
        </section>

        <section id="bookings" className="panel">
          <h2>All Bookings</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Passenger</th>
                  <th>Route</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Seats</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {newestFirst.map((booking) => (
                  <tr key={booking.id}>
                    <td>{booking.passengerName}</td>
                    <td>{booking.from} &rarr; {booking.to}</td>
                    <td>{booking.date}</td>
                    <td>{booking.time}</td>
                    <td>{booking.seats}</td>
                    <td>{formatRWF(booking.total)}</td>
                    <td>
                      <button className="btn btn-small btn-danger" onClick={() => handleCancelBooking(booking.id)}>Cancel</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {bookings.length === 0 && <p className="empty">No bookings yet.</p>}
        </section>

        <section id="passengers" className="panel">
          <h2>Passengers</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Bookings</th>
                </tr>
              </thead>
              <tbody>
                {passengers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.phone}</td>
                    <td>{user.email}</td>
                    <td>{bookings.filter((booking) => booking.userId === user.id).length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {passengers.length === 0 && <p className="empty">No passengers have registered yet.</p>}
        </section>
      </div>
    </div>
  )
}
