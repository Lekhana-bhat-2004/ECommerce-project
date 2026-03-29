// ProtectedRoute.tsx
// This component GUARDS protected pages!
// If user is NOT logged in → redirect to login
// If user IS logged in → show the page
import { Navigate, Outlet } from 'react-router-dom'
import { useAppSelector } from '../../redux/hooks'

const ProtectedRoute = () => {
  const { isLoggedIn } = useAppSelector(state => state.user)

  // If not logged in → redirect to login!
  // If logged in → show the child route!
  return isLoggedIn ? <Outlet /> : <Navigate to="/login" />
}

export default ProtectedRoute
