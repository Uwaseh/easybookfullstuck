import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import { cancelBooking, getBookings } from '../api.js'
import { formatRWF } from '../data.js'

export default function MyBookings() {
  const { user } = useAuth()
  const location = useLocation()
  const [message, setMessage] = useState(
    location.state?.booked ? { type: 'success', text: 'Your ticket is booked. Have a safe trip!' } : null
  )
  const [mine, setMine] = useState(null)

  // GET /api/bookings?userId=... returns only this passenger's bookings
  const load = useCallback(() => {
    getBookings(user.id)
      .then(setMine)
      .catch((e) => setMessage({ type: 'error', text: e.message }))
  }, [user.id])

  useEffect(load, [load])

  async function handleCancel(id) {
    if (!confirm('Cancel this booking?')) return
    try {
      await cancelBooking(id)
      setMessage({ type: 'success', text: 'Booking cancelled.' })
      load()
    } catch (e) {
      setMessage({ type: 'error', text: e.message })
    }
  }

  return (
    <section className="panel">
      <h1>My Bookings</h1>
      {message && <p className={`alert alert-${message.type}`} role="status">{message.text}</p>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Route</th>
              <th>Date</th>
              <th>Time</th>
              <th>Seats</th>
              <th>Total</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {(mine || []).map((booking) => (
              <tr key={booking.id}>
                <td>{booking.from} &rarr; {booking.to}</td>
                <td>{booking.date}</td>
                <td>{booking.time}</td>
                <td>{booking.seats}</td>
                <td>{formatRWF(booking.total)}</td>
                <td>
                  <button className="btn btn-small btn-danger" onClick={() => handleCancel(booking.id)}>Cancel</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {mine === null && <p className="empty">Loading...</p>}
      {mine?.length === 0 && (
        <p className="empty">You have no bookings yet. <Link to="/book">Book a ticket</Link></p>
      )}
      <Link to="/book" className="btn">+ New Booking</Link>
    </section>
  )
}
