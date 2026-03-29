// This is the ROOT component of our app
// It contains ALL routes!
import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from './redux/hooks'
import { setCart } from './redux/cartSlice'
import cartService from './services/cartService'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { Provider } from 'react-redux'
import { store } from './redux/store'
import AppNavbar from './components/layout/NavBar'
import HomePage from './pages/HomePage'
import ShopPage from './pages/ShopPage'
import ProductDetailPage from './pages/ProductDetailPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CartPage from './pages/CartPage'
import OrdersPage from './pages/OrdersPage'
import OrderDetailPage from './pages/OrderDetailPage'
import AdminPage from './pages/AdminPage'
import NotFoundPage from './pages/NotFoundPage'
import ProtectedRoute from './components/routes/ProtectedRoute'
import AdminRoute from './components/routes/AdminRoute'
import CheckoutPage from './pages/CheckoutPage'
import WishlistPage from './pages/WishlistPage'

// ─────────────────────────────────────
// AppContent is INSIDE BrowserRouter
// so useLocation works here!
// ─────────────────────────────────────
const AppContent = () => {
  const location = useLocation()

  // Hide navbar on these pages!
  const hideNavbarOn = ['/login', '/register']
  const shouldShowNavbar = !hideNavbarOn.includes(location.pathname)

  const dispatch = useAppDispatch()
const { isLoggedIn } = useAppSelector(state => state.user)

useEffect(() => {
  const loadCart = async () => {
    if (isLoggedIn) {
      try {
        const cart = await cartService.getCart()
        dispatch(setCart(cart))
      } catch {
        dispatch(setCart(null))
      }
    } else {
      dispatch(setCart(null))
    }
  }
  loadCart()
}, [isLoggedIn, dispatch])


  return (
    <>
      {shouldShowNavbar && <AppNavbar />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/products/:id" element={<ProductDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderDetailPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  )
}

// ─────────────────────────────────────
// App wraps everything with:
// 1. Redux Provider
// 2. BrowserRouter
// AppContent goes INSIDE BrowserRouter!
// ─────────────────────────────────────
const App = () => {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </Provider>
  )
}

export default App