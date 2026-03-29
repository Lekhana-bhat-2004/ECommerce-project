// AdminRoute.tsx
// Guards Admin only pages!
// If not Admin → redirect to home
// If Admin → show the page

import { Navigate, Outlet } from 'react-router-dom'
import { useAppSelector } from '../../redux/hooks'

const AdminRoute = () => {
  const { isLoggedIn, role } = useAppSelector(state => state.user)

  // Must be logged in AND be Admin!
  return isLoggedIn && role === 'Admin'
    ? <Outlet />
    : <Navigate to="/" />
}

export default AdminRoute