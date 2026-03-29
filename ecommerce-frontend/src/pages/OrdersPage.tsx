// OrdersPage.tsx
// Shows order history
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Spinner } from 'react-bootstrap'
import { useAppDispatch } from '../redux/hooks'
import { clearCart } from '../redux/cartSlice'
import { setCart } from '../redux/cartSlice'
import orderService from '../services/orderService'
import type { Order } from '../types'

const OrdersPage = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [placingOrder, setPlacingOrder] = useState<boolean>(false)
  const [showCheckout, setShowCheckout] = useState<boolean>(false)
  const [shippingAddress, setShippingAddress] = useState<string>('')
  const [couponCode, setCouponCode] = useState<string>('')
  const [orderMessage, setOrderMessage] = useState<string>('')

  useEffect(() => {
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const data = await orderService.getMyOrders()
      setOrders(data)
    } catch {
      console.error('Failed to fetch orders')
    } finally {
      setLoading(false)
    }
  }

  const handlePlaceOrder = async () => {
    if (!shippingAddress.trim()) {
      setOrderMessage('❌ Please enter shipping address!')
      return
    }
    try {
      setPlacingOrder(true)
      await orderService.placeOrder({
        shippingAddress,
        couponCode
      })
      dispatch(clearCart())
      dispatch(setCart(null))
      setShowCheckout(false)
      setShippingAddress('')
      setCouponCode('')
      setOrderMessage('✅ Order placed successfully!')
      fetchOrders()
    } catch {
      setOrderMessage('❌ Failed to place order! Make sure your cart is not empty!')
    } finally {
      setPlacingOrder(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'pending': return '#F39C12'
      case 'processing': return '#3498DB'
      case 'shipped': return '#9B59B6'
      case 'delivered': return '#27AE60'
      case 'cancelled': return '#E74C3C'
      default: return '#708090'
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

        {/* HEADER */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <h2 style={{ fontWeight: '700', color: '#1B4F72' }}>
            📦 My Orders
          </h2>
          <button
            onClick={() => setShowCheckout(!showCheckout)}
            style={{
              backgroundColor: '#F39C12',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              padding: '10px 20px',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            🛒 Place New Order
          </button>
        </div>

        {/* ORDER MESSAGE */}
        {orderMessage && (
          <div style={{
            padding: '12px 16px',
            borderRadius: '10px',
            backgroundColor: orderMessage.includes('✅') ? '#e8f5e9' : '#fde8e8',
            color: orderMessage.includes('✅') ? '#27AE60' : '#c0392b',
            marginBottom: '16px',
            fontWeight: '500'
          }}>
            {orderMessage}
          </div>
        )}

        {/* CHECKOUT FORM */}
        {showCheckout && (
          <div style={{
            backgroundColor: '#fff',
            borderRadius: '16px',
            padding: '24px',
            marginBottom: '24px',
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
          }}>
            <h5 style={{ fontWeight: '700', color: '#1B4F72', marginBottom: '16px' }}>
              🚚 Checkout Details
            </h5>

            <div className="mb-3">
              <label style={{
                fontWeight: '600',
                fontSize: '14px',
                display: 'block',
                marginBottom: '6px'
              }}>
                Shipping Address *
              </label>
              <textarea
                placeholder="Enter your full address... (House No, Street, City, State, Pincode)"
                value={shippingAddress}
                onChange={e => setShippingAddress(e.target.value)}
                rows={3}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '2px solid #E0E0E0',
                  fontSize: '14px',
                  resize: 'none',
                  outline: 'none',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            <div className="mb-3">
              <label style={{
                fontWeight: '600',
                fontSize: '14px',
                display: 'block',
                marginBottom: '6px'
              }}>
                Coupon Code (optional)
              </label>
              <input
                type="text"
                placeholder="e.g. WELCOME50"
                value={couponCode}
                onChange={e => setCouponCode(e.target.value.toUpperCase())}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  border: '2px solid #E0E0E0',
                  fontSize: '14px',
                  outline: 'none'
                }}
              />
              <small style={{ color: '#708090', fontSize: '12px' }}>
                Available: WELCOME50, SAVE20, FLAT500, TECH15, FASHION10, TRSPECIAL
              </small>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={handlePlaceOrder}
                disabled={placingOrder}
                style={{
                  backgroundColor: '#1B4F72',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '12px 24px',
                  fontWeight: '700',
                  cursor: placingOrder ? 'not-allowed' : 'pointer',
                  opacity: placingOrder ? 0.7 : 1
                }}
              >
                {placingOrder ? '⏳ Placing Order...' : '✅ Confirm Order'}
              </button>
              <button
                onClick={() => {
                  setShowCheckout(false)
                  setOrderMessage('')
                }}
                style={{
                  backgroundColor: '#fff',
                  color: '#708090',
                  border: '2px solid #E0E0E0',
                  borderRadius: '10px',
                  padding: '12px 24px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* ORDERS LIST */}
        {orders.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: '64px' }}>📦</div>
            <h4 style={{ color: '#708090', marginTop: '16px' }}>
              No orders yet!
            </h4>
            <p style={{ color: '#708090' }}>
              Add items to cart and place your first order!
            </p>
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
          orders.map(order => (
            <div
              key={order.orderId}
              onClick={() => navigate(`/orders/${order.orderId}`)}
              style={{
                backgroundColor: '#fff',
                borderRadius: '12px',
                padding: '20px',
                marginBottom: '16px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)'
                ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)'
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'
              }}
            >
              {/* ORDER HEADER */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '12px'
              }}>
                <div>
                  <span style={{ fontWeight: '700', color: '#212121' }}>
                    Order #{order.orderId}
                  </span>
                  <span style={{
                    color: '#708090',
                    fontSize: '13px',
                    marginLeft: '12px'
                  }}>
                    {new Date(order.orderDate).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </span>
                </div>
                <div style={{
                  backgroundColor: getStatusColor(order.status) + '20',
                  color: getStatusColor(order.status),
                  padding: '4px 12px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: '700'
                }}>
                  {order.status}
                </div>
              </div>

              {/* ORDER ITEMS PREVIEW */}
              <div style={{
                color: '#708090',
                fontSize: '13px',
                marginBottom: '12px'
              }}>
                {order.items?.slice(0, 2).map(item => (
                  <span key={item.orderItemId}>
                    {item.productName} x{item.quantity}{' '}
                  </span>
                ))}
                {order.items?.length > 2 && (
                  <span>+{order.items.length - 2} more items</span>
                )}
              </div>

              {/* ORDER FOOTER */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <span style={{ color: '#708090', fontSize: '13px' }}>
                  💳 {order.paymentStatus}
                </span>
                <span style={{
                  fontWeight: '800',
                  color: '#1B4F72',
                  fontSize: '16px'
                }}>
                  ₹{order.finalAmount?.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          ))
        )}
      </Container>
    </div>
  )
}

export default OrdersPage