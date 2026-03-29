// OrderDetailPage.tsx
// Shows single order details
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Container, Spinner } from 'react-bootstrap'
import orderService from '../services/orderService'
import type { Order } from '../types'

const OrderDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [cancelling, setCancelling] = useState<boolean>(false)
  const [cancelMessage, setCancelMessage] = useState<string>('')

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await orderService.getOrderById(Number(id))
        setOrder(data)
      } catch {
        console.error('Failed to fetch order')
      } finally {
        setLoading(false)
      }
    }
    if (id) fetchOrder()
  }, [id])

  const handleCancel = async () => {
  if (!window.confirm('Are you sure you want to cancel this order?')) return
  try {
    setCancelling(true)
    await orderService.cancelOrder(order!.orderId)
    setCancelMessage('✅ Order cancelled successfully!')
    // Refresh order!
    const updated = await orderService.getOrderById(Number(id))
    setOrder(updated)
  } catch {
    setCancelMessage('❌ Cannot cancel this order!')
  } finally {
    setCancelling(false)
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

  if (!order) return (
    <div className="text-center py-5">
      <h4>Order not found!</h4>
      <button
        onClick={() => navigate('/orders')}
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
        Back to Orders
      </button>
    </div>
  )

  return (
    <div style={{ backgroundColor: '#F8F9FA', minHeight: '100vh', padding: '32px 0' }}>
      <Container>

        {/* BACK BUTTON */}
        <button
          onClick={() => navigate('/orders')}
          style={{
            background: 'none',
            border: 'none',
            color: '#1B4F72',
            fontWeight: '600',
            cursor: 'pointer',
            marginBottom: '24px',
            fontSize: '14px'
          }}
        >
          ← Back to Orders
        </button>

        {/* ORDER HEADER */}
        <div style={{
          backgroundColor: '#fff',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '16px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div>
              <h4 style={{ fontWeight: '700', color: '#1B4F72', marginBottom: '4px' }}>
                Order #{order.orderId}
              </h4>
              <p style={{ color: '#708090', fontSize: '14px', margin: 0 }}>
                Placed on {new Date(order.orderDate).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </p>
            </div>
            <div style={{
              backgroundColor: getStatusColor(order.status) + '20',
              color: getStatusColor(order.status),
              padding: '8px 20px',
              borderRadius: '20px',
              fontWeight: '700',
              fontSize: '14px'
            }}>
              {order.status}
            </div>
          </div>
        </div>

        {/* ORDER ITEMS */}
        <div style={{
          backgroundColor: '#fff',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '16px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <h5 style={{ fontWeight: '700', color: '#1B4F72', marginBottom: '16px' }}>
            📦 Items Ordered
          </h5>
          {order.items?.map(item => (
            <div
              key={item.orderItemId}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 0',
                borderBottom: '1px solid #F0F0F0'
              }}
            >
              <div>
                <div style={{ fontWeight: '600', color: '#212121' }}>
                  {item.productName}
                </div>
                <div style={{ color: '#708090', fontSize: '13px' }}>
                  ₹{item.unitPrice.toLocaleString('en-IN')} × {item.quantity}
                </div>
              </div>
              <div style={{ fontWeight: '700', color: '#1B4F72' }}>
                ₹{item.subtotal.toLocaleString('en-IN')}
              </div>
            </div>
          ))}
        </div>

        {/* ORDER SUMMARY */}
        <div style={{
          backgroundColor: '#fff',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '16px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <h5 style={{ fontWeight: '700', color: '#1B4F72', marginBottom: '16px' }}>
            💰 Payment Summary
          </h5>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: '#708090' }}>Subtotal</span>
            <span>₹{order.totalAmount?.toLocaleString('en-IN')}</span>
          </div>

          {order.discountAmount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ color: '#27AE60' }}>
                Discount {order.couponCode && `(${order.couponCode})`}
              </span>
              <span style={{ color: '#27AE60' }}>
                -₹{order.discountAmount?.toLocaleString('en-IN')}
              </span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ color: '#708090' }}>Delivery</span>
            <span style={{ color: '#27AE60' }}>FREE</span>
          </div>

          <hr />

          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontWeight: '700', fontSize: '16px' }}>Total Paid</span>
            <span style={{ fontWeight: '800', fontSize: '18px', color: '#1B4F72' }}>
              ₹{order.finalAmount?.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* SHIPPING ADDRESS */}
        <div style={{
          backgroundColor: '#fff',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <h5 style={{ fontWeight: '700', color: '#1B4F72', marginBottom: '12px' }}>
            🚚 Shipping Address
          </h5>
          <p style={{ color: '#708090', margin: 0 }}>
            {order.shippingAddress}
          </p>
        </div>

        {/* CANCEL BUTTON */}
{order.status === 'Pending' && (
  <div style={{
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '24px',
    marginTop: '16px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
  }}>
    {cancelMessage && (
      <div style={{
        padding: '12px',
        borderRadius: '10px',
        backgroundColor: cancelMessage.includes('✅') ? '#e8f5e9' : '#fde8e8',
        color: cancelMessage.includes('✅') ? '#27AE60' : '#c0392b',
        marginBottom: '16px',
        fontWeight: '500'
      }}>
        {cancelMessage}
      </div>
    )}
    <button
      onClick={handleCancel}
      disabled={cancelling}
      style={{
        backgroundColor: '#fde8e8',
        color: '#E74C3C',
        border: '2px solid #E74C3C',
        borderRadius: '12px',
        padding: '12px 24px',
        fontWeight: '700',
        cursor: 'pointer',
        fontSize: '14px'
      }}
    >
      {cancelling ? 'Cancelling...' : '❌ Cancel Order'}
    </button>
    <p style={{ color: '#708090', fontSize: '12px', marginTop: '8px' }}>
      Only pending orders can be cancelled!
    </p>
  </div>
)}

      </Container>
    </div>
  )
}

export default OrderDetailPage