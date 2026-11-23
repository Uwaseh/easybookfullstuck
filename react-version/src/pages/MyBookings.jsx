import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import { cancelBooking, formatRWF, getBookings } from '../data.js'

export default function MyBookings() {
  const { user } = useAuth()
  const location = useLocation()
  const [message, setMessage] = useState(location.state?.booked ? 'Your ticket is booked. Have a safe trip!' : '')
  const [, setVersion] = useState(0)

  const mine = getBookings().filter((booking) => booking.userId === user.id)

  function handleCancel(id) {
    if (!confirm('Cancel this booking?')) return
    cancelBooking(id)
    setMessage('Booking cancelled.')
    setVersion((v) => v + 1) // show the list again without the cancelled booking
  }

  return (
    <section className="panel">
      <h1>My Bookings</h1>
      {message && <p className="alert alert-success" role="status">{message}</p>}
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
            {mine.map((booking) => (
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
      {mine.length === 0 && (
        <p className="empty">You have no bookings yet. <Link to="/book">Book a ticket</Link></p>
      )}
      <Link to="/book" className="btn">+ New Booking</Link>
    </section>
  )
}
