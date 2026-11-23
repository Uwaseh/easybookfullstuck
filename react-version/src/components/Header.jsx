import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'

export default function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  function handleLogout(event) {
    event.preventDefault()
    logout()
    setOpen(false)
    navigate('/')
  }

  return (
    <header>
      <Link to="/" className="logo">Easy<span>Book</span></Link>
      <button
        type="button"
        className="menu-toggle"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        &#9776;
      </button>
      {/* NavLink adds the "active" class to the current page's link */}
      <nav className={open ? 'open' : undefined} onClick={() => setOpen(false)}>
        <NavLink to="/" end>Home</NavLink>
        {user?.role === 'passenger' && (
          <>
            <NavLink to="/book">Book</NavLink>
            <NavLink to="/my-bookings">My Bookings</NavLink>
          </>
        )}
        {user?.role === 'admin' && <NavLink to="/admin">Dashboard</NavLink>}
        <NavLink to="/about">About</NavLink>
        <NavLink to="/contact">Contact</NavLink>
        {user ? (
          <>
            <span className="nav-user">Hi, {user.name.split(' ')[0]}</span>
            <a href="#" onClick={handleLogout}>Logout</a>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
    </header>
  )
}
