import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'

// Sends visitors who are not logged in with the right role to the login page
export default function RequireRole({ role, children }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user || user.role !== role) {
    return <Navigate to={`/login?role=${role}`} replace state={{ from: location.pathname + location.search }} />
  }
  return children
}
