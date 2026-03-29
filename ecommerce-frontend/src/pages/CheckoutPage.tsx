// src/pages/CheckoutPage.tsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Row, Col, Spinner } from 'react-bootstrap'
import { useAppDispatch } from '../redux/hooks'
import { clearCart, setCart } from '../redux/cartSlice'
import orderService from '../services/orderService'
import cartService from '../services/cartService'
import type { Cart } from '../types'

const CheckoutPage = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  // ── State ──────────────────────────────────────────
  const [cart, setCartData] = useState<Cart | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [placingOrder, setPlacingOrder] = useState<boolean>(false)
  const [shippingAddress, setShippingAddress] = useState<string>('')
  const [couponCode, setCouponCode] = useState<string>('')
  const [orderMessage, setOrderMessage] = useState<string>('')
  const [orderId, setOrderId] = useState<number | null>(null)
  const [addressError, setAddressError] = useState<string>('')
  const [couponError, setCouponError] = useState<string>('')
  const [couponApplied, setCouponApplied] = useState<boolean>(false)

  // ── Valid Coupons ───────────────────────────────────
  const validCoupons = ['WELCOME50', 'SAVE20', 'FLAT500', 'TECH15', 'FASHION10', 'TRSPECIAL']

  // ── Fetch Cart on Mount ─────────────────────────────
  useEffect(() => {
    const fetchCart = async () => {
      try {
        const data = await cartService.getCart()
        setCartData(data)
        if (!data || data.items.length === 0) {
          navigate('/shop')
        }
      } catch {
        navigate('/shop')
      } finally {
        setLoading(false)
      }
    }
    fetchCart()
  }, [navigate])

  // ── Apply Coupon Handler ────────────────────────────
  const handleApplyCoupon = () => {
    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code!')
      setCouponApplied(false)
      return
    }
    if (validCoupons.includes(couponCode.trim())) {
      setCouponApplied(true)
      setCouponError('')
    } else {
      setCouponApplied(false)
      setCouponError(`"${couponCode}" is not a valid coupon!`)
    }
  }

  // ── Place Order Handler ─────────────────────────────
  const handlePlaceOrder = async () => {
    if (!shippingAddress.trim()) {
      setAddressError('Please enter your shipping address!')
      return
    }
    if (shippingAddress.trim().length < 10) {
      setAddressError('Please enter a complete address!')
      return
    }
    if (couponCode && !couponApplied) {
      setCouponError('Please click Apply to use this coupon!')
      return
    }

    try {
      setPlacingOrder(true)
      setAddressError('')
      const order = await orderService.placeOrder({
        shippingAddress,
        couponCode: couponApplied ? couponCode : ''
      })
      dispatch(clearCart())
      dispatch(setCart(null))
      setOrderId(order.orderId)
      setOrderMessage('success')
    } catch {
      setOrderMessage('error')
    } finally {
      setPlacingOrder(false)
    }
  }

  // ── Loading Screen ──────────────────────────────────
  if (loading) return (
    <div className="text-center py-5">
      <Spinner animation="border" style={{ color: '#1B4F72' }} />
    </div>
  )

  // ── Success Screen ──────────────────────────────────
  if (orderMessage === 'success') return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#F8F9FA',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div className="text-center" style={{ padding: '40px' }}>
        <div style={{ fontSize: '80px', marginBottom: '16px' }}>🎉</div>
        <h2 style={{ fontWeight: '800', color: '#27AE60', marginBottom: '8px' }}>
          Order Placed Successfully!
        </h2>
        <p style={{ color: '#708090', fontSize: '16px', marginBottom: '8px' }}>
          Your order #{orderId} has been placed!
        </p>
        <p style={{ color: '#708090', fontSize: '14px', marginBottom: '32px' }}>
          We will deliver it to you soon! 🚚
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate(`/orders/${orderId}`)}
            style={{
              backgroundColor: '#1B4F72',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 32px',
              fontWeight: '700',
              cursor: 'pointer',
              fontSize: '15px'
            }}
          >
            📦 View Order
          </button>
          <button
            onClick={() => navigate('/shop')}
            style={{
              backgroundColor: '#F39C12',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 32px',
              fontWeight: '700',
              cursor: 'pointer',
              fontSize: '15px'
            }}
          >
            🛍️ Continue Shopping
          </button>
        </div>
      </div>
    </div>
  )

  // ── Main Checkout Page ──────────────────────────────
  return (
    <div style={{ backgroundColor: '#F8F9FA', minHeight: '100vh', padding: '32px 0' }}>
      <Container>

        {/* HEADER */}
        <div className="mb-4">
          <button
            onClick={() => navigate('/cart')}
            style={{
              background: 'none',
              border: 'none',
              color: '#1B4F72',
              fontWeight: '600',
              cursor: 'pointer',
              fontSize: '14px',
              marginBottom: '8px'
            }}
          >
            ← Back to Cart
          </button>
          <h2 style={{ fontWeight: '700', color: '#1B4F72' }}>🛒 Checkout</h2>
        </div>

        {/* ERROR BANNER */}
        {orderMessage === 'error' && (
          <div style={{
            padding: '12px 16px',
            borderRadius: '10px',
            backgroundColor: '#fde8e8',
            color: '#c0392b',
            marginBottom: '16px',
            fontWeight: '500'
          }}>
            ❌ Failed to place order! Please try again.
          </div>
        )}

        <Row>
          {/* LEFT — FORM */}
          <Col lg={7} className="mb-4">

            {/* SHIPPING ADDRESS */}
            <div style={{
              backgroundColor: '#fff',
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}>
              <h5 style={{ fontWeight: '700', color: '#1B4F72', marginBottom: '16px' }}>
                🚚 Delivery Address
              </h5>
              <textarea
                placeholder="Enter your full address...&#10;House No / Flat No, Street Name&#10;Area, City, State - Pincode"
                value={shippingAddress}
                onChange={e => {
                  setShippingAddress(e.target.value)
                  setAddressError('')
                }}
                rows={4}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  border: addressError ? '2px solid #E74C3C' : '2px solid #E0E0E0',
                  fontSize: '14px',
                  resize: 'none',
                  outline: 'none',
                  fontFamily: 'inherit'
                }}
              />
              {addressError && (
                <p style={{ color: '#E74C3C', fontSize: '13px', marginTop: '4px' }}>
                  ❌ {addressError}
                </p>
              )}
            </div>

            {/* COUPON CODE */}
            <div style={{
              backgroundColor: '#fff',
              borderRadius: '16px',
              padding: '24px',
              marginBottom: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
            }}>
              <h5 style={{ fontWeight: '700', color: '#1B4F72', marginBottom: '16px' }}>
                🎟️ Coupon Code
              </h5>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={e => {
                    setCouponCode(e.target.value.toUpperCase())
                    setCouponApplied(false)
                    setCouponError('')
                  }}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '10px',
                    border: couponError
                      ? '2px solid #E74C3C'
                      : couponApplied
                        ? '2px solid #27AE60'
                        : '2px solid #E0E0E0',
                    fontSize: '14px',
                    outline: 'none',
                    fontFamily: 'inherit',
                    letterSpacing: '1px',
                    fontWeight: '600'
                  }}
                />
                <button
                  onClick={handleApplyCoupon}
                  style={{
                    backgroundColor: '#1B4F72',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '12px 20px',
                    fontWeight: '700',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Apply
                </button>
              </div>
              {couponError && (
                <p style={{ color: '#E74C3C', fontSize: '13px', marginTop: '6px' }}>
                  ❌ {couponError}
                </p>
              )}
              {couponApplied && (
                <p style={{ color: '#27AE60', fontSize: '13px', marginTop: '6px' }}>
                  ✅ Coupon {couponCode} applied successfully!
                </p>
              )}
              <small style={{ color: '#708090', fontSize: '12px', marginTop: '8px', display: 'block' }}>
                Available: WELCOME50 • SAVE20 • FLAT500 • TECH15 • FASHION10 • TRSPECIAL
              </small>
            </div>

          </Col>

          {/* RIGHT — ORDER SUMMARY */}
          <Col lg={5}>
            <div style={{
              backgroundColor: '#fff',
              borderRadius: '16px',
              padding: '24px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              position: 'sticky',
              top: '80px'
            }}>
              <h5 style={{ fontWeight: '700', color: '#1B4F72', marginBottom: '16px' }}>
                📋 Order Summary
              </h5>

              {/* CART ITEMS */}
              <div style={{ marginBottom: '16px' }}>
                {cart?.items.map(item => (
                  <div
                    key={item.cartItemId}
                    style={{
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'center',
                      paddingBottom: '12px',
                      marginBottom: '12px',
                      borderBottom: '1px solid #F0F0F0'
                    }}
                  >
                    <img
                      src={item.productImageUrl || 'https://placehold.co/60'}
                      alt={item.productName}
                      style={{
                        width: '60px',
                        height: '60px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        flexShrink: 0
                      }}
                      onError={e => {
                        (e.target as HTMLImageElement).src = 'https://placehold.co/60'
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontWeight: '600',
                        color: '#212121',
                        fontSize: '13px',
                        marginBottom: '2px'
                      }}>
                        {item.productName}
                      </div>
                      <div style={{ color: '#708090', fontSize: '12px' }}>
                        ₹{item.unitPrice.toLocaleString('en-IN')} × {item.quantity}
                      </div>
                    </div>
                    <div style={{ fontWeight: '700', color: '#1B4F72', fontSize: '14px' }}>
                      ₹{item.subtotal.toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>

              {/* PRICE BREAKDOWN */}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#708090' }}>Subtotal ({cart?.totalItems} items)</span>
                <span style={{ fontWeight: '600' }}>₹{cart?.totalAmount.toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#708090' }}>Delivery</span>
                <span style={{ color: '#27AE60', fontWeight: '600' }}>FREE</span>
              </div>
              {couponApplied && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#27AE60' }}>🎟️ Coupon ({couponCode})</span>
                  <span style={{ color: '#27AE60', fontWeight: '600' }}>Applied ✅</span>
                </div>
              )}

              <hr />

              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                <span style={{ fontWeight: '700', fontSize: '16px' }}>Total</span>
                <span style={{ fontWeight: '800', fontSize: '20px', color: '#1B4F72' }}>
                  {cart?.totalAmount.toLocaleString('en-IN')}
                  {couponApplied && (
                    <div style={{
                      fontSize: '13px',
                      color: '#27AE60',
                      fontWeight: '600',
                      marginTop: '4px'
                      }}>
                        🎟️ Discount will be applied!
                        Final amount shown after order!
                        </div>
                      )}
                      </span>
              </div>

              {/* PLACE ORDER BUTTON */}
              <button
                onClick={handlePlaceOrder}
                disabled={placingOrder}
                style={{
                  width: '100%',
                  backgroundColor: placingOrder ? '#95a5a6' : '#1B4F72',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '14px',
                  fontWeight: '700',
                  cursor: placingOrder ? 'not-allowed' : 'pointer',
                  fontSize: '16px'
                }}
              >
                {placingOrder ? '⏳ Placing Order...' : '✅ Place Order'}
              </button>

            </div>
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default CheckoutPage