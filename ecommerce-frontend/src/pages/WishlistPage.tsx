import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Row, Col, Spinner } from 'react-bootstrap'
import wishlistService from '../services/wishlistService'
import type { Product } from '../types'

const WishlistPage = () => {
  const navigate = useNavigate()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const data = await wishlistService.getWishlist()
        setProducts(data)
      } catch {
        console.error('Failed to fetch wishlist')
      } finally {
        setLoading(false)
      }
    }
    fetchWishlist()
  }, [])

  const handleRemove = async (productId: number) => {
    try {
      await wishlistService.removeFromWishlist(productId)
      setProducts(prev => prev.filter(p => p.productId !== productId))
    } catch {
      console.error('Failed to remove')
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
          ❤️ My Wishlist
        </h2>

        {products.length === 0 ? (
          <div className="text-center py-5">
            <div style={{ fontSize: '64px' }}>❤️</div>
            <h4 style={{ color: '#708090', marginTop: '16px' }}>
              Your wishlist is empty!
            </h4>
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
              Browse Products →
            </button>
          </div>
        ) : (
          <Row>
            {products.map(product => (
              <Col key={product.productId} xs={12} sm={6} md={4} lg={3} className="mb-4">
                <div style={{
                  backgroundColor: '#fff',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                }}>
                  {/* IMAGE */}
                  <div style={{ position: 'relative' }}>
                    <img
                      src={product.imageUrl || 'https://placehold.co/300x200'}
                      alt={product.name}
                      style={{
                        width: '100%',
                        height: '200px',
                        objectFit: 'cover',
                        cursor: 'pointer'
                      }}
                      onClick={() => navigate(`/products/${product.productId}`)}
                      onError={e => {
                        (e.target as HTMLImageElement).src = 'https://placehold.co/300x200'
                      }}
                    />
                    {/* REMOVE BUTTON */}
                    <button
                      onClick={() => handleRemove(product.productId)}
                      style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        backgroundColor: '#fff',
                        border: 'none',
                        borderRadius: '50%',
                        width: '32px',
                        height: '32px',
                        cursor: 'pointer',
                        fontSize: '16px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
                      }}
                    >
                      ❤️
                    </button>
                  </div>

                  {/* DETAILS */}
                  <div style={{ padding: '12px' }}>
                    <h6 style={{
                      fontWeight: '600',
                      color: '#212121',
                      fontSize: '14px',
                      marginBottom: '4px'
                    }}>
                      {product.name}
                    </h6>
                    <div style={{
                      fontWeight: '700',
                      color: '#1B4F72',
                      fontSize: '16px',
                      marginBottom: '8px'
                    }}>
                      ₹{product.price.toLocaleString('en-IN')}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => navigate(`/products/${product.productId}`)}
                        style={{
                          flex: 1,
                          backgroundColor: '#1B4F72',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '8px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          fontSize: '13px'
                        }}
                      >
                        View →
                      </button>
                      <button
                        onClick={() => handleRemove(product.productId)}
                        style={{
                          backgroundColor: '#fde8e8',
                          color: '#E74C3C',
                          border: 'none',
                          borderRadius: '8px',
                          padding: '8px 12px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          fontSize: '13px'
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </div>
  )
}

export default WishlistPage