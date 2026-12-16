import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import { getRoutes } from '../api.js'
import { formatRWF } from '../data.js'

export default function Home() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const [allRoutes, setAllRoutes] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getRoutes().then(setAllRoutes).catch((e) => setError(e.message))
  }, [])

  const text = search.trim().toLowerCase()
  const routes = (allRoutes || []).filter((route) => (route.from + ' ' + route.to).toLowerCase().includes(text))

  let button = <Link to="/register" className="btn">Create a free account</Link>
  if (user?.role === 'admin') button = <Link to="/admin" className="btn">Open the dashboard</Link>
  if (user?.role === 'passenger') button = <Link to="/book" className="btn">Book a ticket</Link>

  return (
    <>
      <section className="welcome">
        <h1>{user ? `Welcome back, ${user.name.split(' ')[0]}` : 'Welcome to EasyBook'}</h1>
        <p>Book your bus ticket online and travel anywhere in Rwanda, without waiting in long queues.</p>
        {button}
      </section>

      <section>
        <div className="panel">
          <h2>Popular Routes</h2>
          <label htmlFor="search">Search by town</label>
          <input type="search" id="search" placeholder="e.g. Huye" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </section>

      <section>
        <div className="cards">
          {error && <p className="alert alert-error" role="alert">{error}</p>}
          {!error && allRoutes === null && <p className="panel">Loading routes...</p>}
          {allRoutes !== null && routes.length === 0 && <p className="panel">No routes found.</p>}
          {routes.map((route) => (
            <article className="card" key={route.id}>
              <h3>{route.from} &rarr; {route.to}</h3>
              <p>Departures: {route.departures}</p>
              <p className="price">{formatRWF(route.price)}</p>
              <Link to={`/book?route=${encodeURIComponent(route.id)}`} className="btn">Book Now</Link>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
