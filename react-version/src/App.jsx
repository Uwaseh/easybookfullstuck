import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './AuthContext.jsx'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import RequireRole from './components/RequireRole.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Book from './pages/Book.jsx'
import MyBookings from './pages/MyBookings.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import ServerTime from './pages/ServerTime.jsx'

export default function App() {
  return (
    <AuthProvider>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/book" element={<RequireRole role="passenger"><Book /></RequireRole>} />
          <Route path="/my-bookings" element={<RequireRole role="passenger"><MyBookings /></RequireRole>} />
          <Route path="/admin" element={<RequireRole role="admin"><AdminDashboard /></RequireRole>} />
          <Route path="/server-time" element={<ServerTime />} />
        </Routes>
      </main>
      <Footer />
    </AuthProvider>
  )
}
