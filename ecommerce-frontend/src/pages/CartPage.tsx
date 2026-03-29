// CartPage.tsx
// Shows cart items and checkout
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Row, Col, Spinner } from 'react-bootstrap'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { setCart } from '../redux/cartSlice'
import cartService from '../services/cartService'
import type { CartItem } from '../types'

const CartPage = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { items, totalItems, totalAmount } = useAppSelector(state => state.cart)
  const [loading, setLoading] = useState<boolean>(true)
  const [updatingId, setUpdatingId] = useState<number | null>(null)

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const cart = await cartService.getCart()
        dispatch(setCart(cart))
      } catch {
        console.error('Failed to fetch cart')
      } finally {
        setLoading(false)
      }
    }
    fetchCart()
  }, [dispatch])

  const handleUpdateQuantity = async (cartItemId: number, quantity: number) => {
    if (quantity < 1) return
    try {
      setUpdatingId(cartItemId)
      const updatedCart = await cartService.updateCartItem(cartItemId, { quantity })
      dispatch(setCart(updatedCart))
    } catch {
      console.error('Failed to update')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleRemove = async (cartItemId: number) => {
    try {
      setUpdatingId(cartItemId)
      const updatedCart = await cartService.removeFromCart(cartItemId)
      dispatch(setCart(updatedCart))
    } catch {
      console.error('Failed to remove')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleClearCart = async () => {
    try {
      await cartService.clearCart()
      dispatch(setCart(null))
    } catch {
      console.error('Failed to clear cart')
    }
  }

  if (loading) return (
    <div className="text-center py-5">
      <Spinner animation="border" style={{ color: '#1B4F72' }} />
    </div>
  )

  return (
    <div style={{ backgroundColor: '#F8F9FA', minHeight: '100vh', padding: '32px 0' }}>
      <Container>
        <h2 style={{ fontWeight: '700', color: '#1B4F72', marginBottom: '24px' }}>
          🛒 My Cart
        </h2>

        {!items || items.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: '64px' }}>🛒</div>
            <h4 style={{ color: '#708090', marginTop: '16px' }}>Your cart is empty!</h4>
            <button
              onClick={() => navigate('/shop')}
              style={{
                backgroundColor: '#1B4F72',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 32px',
                fontWeight: '700',
                cursor: 'pointer',
                marginTop: '16px'
              }}
            >
              Start Shopping →
            </button>
          </div>
        ) : (
          <Row>
            {/* CART ITEMS */}
            <Col lg={8} className="mb-4">
              {items.map((item: CartItem) => (
                <div
                  key={item.cartItemId}
                  style={{
                    backgroundColor: '#fff',
                    borderRadius: '12px',
                    padding: '16px',
                    marginBottom: '12px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                    display: 'flex',
                    gap: '16px',
                    alignItems: 'center'
                  }}
                >
                  {/* IMAGE */}
                  <img
                    src={item.productImageUrl || 'https://placehold.co/80'}
                    alt={item.productName}
                    style={{
                      width: '80px',
                      height: '80px',
                      objectFit: 'cover',
                      borderRadius: '8px'
                    }}
                    onError={e => {
                      (e.target as HTMLImageElement).src = 'https://placehold.co/80'
                    }}
                  />

                  {/* DETAILS */}
                  <div style={{ flex: 1 }}>
                    <h6 style={{ fontWeight: '600', color: '#212121', marginBottom: '4px' }}>
                      {item.productName}
                    </h6>
                    <div style={{ color: '#1B4F72', fontWeight: '700', fontSize: '16px' }}>
                      ₹{item.unitPrice.toLocaleString('en-IN')}
                    </div>
                  </div>

                  {/* QUANTITY */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      onClick={() => handleUpdateQuantity(item.cartItemId, item.quantity - 1)}
                      disabled={updatingId === item.cartItemId || item.quantity <= 1}
                      style={{
                        width: '32px', height: '32px',
                        borderRadius: '50%',
                        border: '2px solid #1B4F72',
                        backgroundColor: '#fff',
                        color: '#1B4F72',
                        fontWeight: '700',
                        cursor: 'pointer'
                      }}
                    >−</button>

                    <span style={{ fontWeight: '700', minWidth: '24px', textAlign: 'center' }}>
                      {updatingId === item.cartItemId ? '...' : item.quantity}
                    </span>

                    <button
                      onClick={() => handleUpdateQuantity(item.cartItemId, item.quantity + 1)}
                      disabled={updatingId === item.cartItemId}
                      style={{
                        width: '32px', height: '32px',
                        borderRadius: '50%',
                        border: '2px solid #1B4F72',
                        backgroundColor: '#1B4F72',
                        color: '#fff',
                        fontWeight: '700',
                        cursor: 'pointer'
                      }}
                    >+</button>
                  </div>

                  {/* SUBTOTAL */}
                  <div style={{
                    fontWeight: '700',
                    color: '#1B4F72',
                    minWidth: '80px',
                    textAlign: 'right'
                  }}>
                    ₹{item.subtotal.toLocaleString('en-IN')}
                  </div>

                  {/* REMOVE */}
                  <button
                    onClick={() => handleRemove(item.cartItemId)}
                    disabled={updatingId === item.cartItemId}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#E74C3C',
                      cursor: 'pointer',
                      fontSize: '18px'
                    }}
                  >🗑️</button>
                </div>
              ))}

              {/* CLEAR CART */}
              <button
                onClick={handleClearCart}
                style={{
                  background: 'none',
                  border: '2px solid #E74C3C',
                  color: '#E74C3C',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '13px'
                }}
              >
                🗑️ Clear Cart
              </button>
            </Col>

            {/* ORDER SUMMARY */}
            <Col lg={4}>
              <div style={{
                backgroundColor: '#fff',
                borderRadius: '12px',
                padding: '24px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                position: 'sticky',
                top: '80px'
              }}>
                <h5 style={{ fontWeight: '700', color: '#1B4F72', marginBottom: '16px' }}>
                  Order Summary
                </h5>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#708090' }}>Items ({totalItems})</span>
                  <span style={{ fontWeight: '600' }}>₹{totalAmount?.toLocaleString('en-IN')}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#708090' }}>Delivery</span>
                  <span style={{ color: '#27AE60', fontWeight: '600' }}>FREE</span>
                </div>

                <hr />

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '20px'
                }}>
                  <span style={{ fontWeight: '700', fontSize: '16px' }}>Total</span>
                  <span style={{ fontWeight: '800', fontSize: '18px', color: '#1B4F72' }}>
                    ₹{totalAmount?.toLocaleString('en-IN')}
                  </span>
                </div>

                <button
                  onClick={() => navigate('/checkout')}
                  style={{
                    width: '100%',
                    backgroundColor: '#F39C12',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '14px',
                    fontWeight: '700',
                    fontSize: '15px',
                    cursor: 'pointer'
                  }}
                >
                  Proceed to Checkout →
                </button>

                <button
                  onClick={() => navigate('/checkout')}
                  style={{
                    width: '100%',
                    backgroundColor: '#fff',
                    color: '#1B4F72',
                    border: '2px solid #1B4F72',
                    borderRadius: '12px',
                    padding: '12px',
                    fontWeight: '600',
                    fontSize: '14px',
                    cursor: 'pointer',
                    marginTop: '8px'
                  }}
                >
                  Continue Shopping
                </button>
              </div>
            </Col>
          </Row>
        )}
      </Container>
    </div>
  )
}

export default CartPage