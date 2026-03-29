//AdminPage.tsx

import { useState, useEffect } from 'react'
import { Container, Row, Col, Spinner } from 'react-bootstrap'
import api from '../services/api'

interface DashboardStats {
  totalOrders: number
  totalProducts: number
  pendingOrders: number
  recentOrders: any[]
}

const AdminPage = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalProducts: 0,
    pendingOrders: 0,
    recentOrders: []
  })
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    const fetchData = async () => {
  try {
    const [ordersRes, productsRes] = await Promise.all([
      api.get('/admin/orders?page=1&pageSize=50'),
      api.get('/products?page=1&pageSize=1')
    ])

    // Backend returns PagedResult!
    // So data is in ordersRes.data.data!
    const orders = Array.isArray(ordersRes.data)
  ? ordersRes.data
  : ordersRes.data.data || []

    setStats({
      totalOrders: ordersRes.data.totalCount || orders.length,
      totalProducts: productsRes.data.totalCount || 30,
      pendingOrders: orders.filter((o: any) =>
        o.status === 'Pending').length,
      recentOrders: orders
    })
  } catch {
    console.error('Failed to fetch admin data')
  } finally {
    setLoading(false)
  }
}
    fetchData()
  }, [])

  const handleUpdateStatus = async (orderId: number, status: string) => {
    try {
      await api.put(`/admin/orders/${orderId}/status`, { status })
      setStats(prev => ({
        ...prev,
        recentOrders: prev.recentOrders.map(o =>
          o.orderId === orderId ? { ...o, status } : o
        )
      }))
    } catch {
      console.error('Failed to update status')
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
        <div className="mb-4">
          <h2 style={{ fontWeight: '700', color: '#1B4F72' }}>
            ⚙️ Admin Dashboard
          </h2>
          <p style={{ color: '#708090' }}>
            Welcome back, Admin! Here's what's happening.
          </p>
        </div>

        {/* STATS CARDS */}
        <Row className="mb-4">
          {[
            {
              title: 'Total Orders',
              value: stats.totalOrders,
              emoji: '📦',
              color: '#EBF5FB',
              textColor: '#1B4F72'
            },
            {
              title: 'Pending Orders',
              value: stats.pendingOrders,
              emoji: '⏳',
              color: '#FEF9E7',
              textColor: '#F39C12'
            },
            {
              title: 'Total Products',
              value: stats.totalProducts,
              emoji: '🛍️',
              color: '#EAFAF1',
              textColor: '#27AE60'
            },
            {
              title: 'Categories',
              value: 6,
              emoji: '📂',
              color: '#FDEDEC',
              textColor: '#E74C3C'
            }
          ].map(stat => (
            <Col key={stat.title} xs={6} md={3} className="mb-3">
              <div style={{
                backgroundColor: stat.color,
                borderRadius: '16px',
                padding: '24px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>
                  {stat.emoji}
                </div>
                <div style={{
                  fontWeight: '800',
                  fontSize: '28px',
                  color: stat.textColor
                }}>
                  {stat.value}
                </div>
                <div style={{ color: '#708090', fontSize: '13px', fontWeight: '600' }}>
                  {stat.title}
                </div>
              </div>
            </Col>
          ))}
        </Row>

        {/* RECENT ORDERS */}
        <div style={{
          backgroundColor: '#fff',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
          <h5 style={{ fontWeight: '700', color: '#1B4F72', marginBottom: '20px' }}>
            📋 Recent Orders
          </h5>

          {stats.recentOrders.length === 0 ? (
            <p style={{ color: '#708090', textAlign: 'center' }}>
              No orders yet!
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #F0F0F0' }}>
                    {['Order ID', 'Customer', 'Amount', 'Status', 'Action'].map(h => (
                      <th key={h} style={{
                        padding: '12px',
                        textAlign: 'left',
                        color: '#708090',
                        fontSize: '13px',
                        fontWeight: '600'
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders.map(order => (
                    <tr key={order.orderId} style={{ borderBottom: '1px solid #F0F0F0' }}>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#1B4F72' }}>
                        #{order.orderId}
                      </td>
                      <td style={{ padding: '12px', color: '#212121', fontSize: '14px' }}>
                        {order.userFirstName
  ? `${order.userFirstName} ${order.userLastName}`
  : order.userName || `User #${order.userId}`}


                      </td>
                      <td style={{ padding: '12px', fontWeight: '700', color: '#212121' }}>
                        ₹{order.finalAmount?.toLocaleString('en-IN')}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{
                          backgroundColor: getStatusColor(order.status) + '20',
                          color: getStatusColor(order.status),
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: '700'
                        }}>
                          {order.status}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <select
                          value={order.status}
                          onChange={e => handleUpdateStatus(order.orderId, e.target.value)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '8px',
                            border: '2px solid #E0E0E0',
                            fontSize: '13px',
                            cursor: 'pointer',
                            outline: 'none'
                          }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </Container>
    </div>
  )
}

export default AdminPage
