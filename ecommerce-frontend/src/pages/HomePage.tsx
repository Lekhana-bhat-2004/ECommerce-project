import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Container, Row, Col, Spinner } from 'react-bootstrap'
import productService from '../services/productService'
import type { Product } from '../types'
import { useAppSelector } from '../redux/hooks'

const HomePage = () => {
  const navigate = useNavigate()
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const { isLoggedIn } = useAppSelector(state => state.user)

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const result = await productService.getProducts({
          page: 1,
          pageSize: 8
        })
        setFeaturedProducts(result.data)
      } catch {
        console.error('Failed to fetch products')
      } finally {
        setLoading(false)
      }
    }
    fetchFeatured()
  }, [])

  const categories = [
    { id: 1, name: 'Electronics', emoji: '📱', color: '#EBF5FB' },
    { id: 2, name: "Men's Fashion", emoji: '👔', color: '#EAF4FB' },
    { id: 3, name: "Women's Fashion", emoji: '👗', color: '#FEF9E7' },
    { id: 4, name: 'Footwear', emoji: '👟', color: '#EAFAF1' },
    { id: 5, name: 'Beauty', emoji: '💄', color: '#FDEDEC' },
    { id: 6, name: 'Sports', emoji: '🏋️', color: '#F0F3F4' },
  ]

  return (
    <div style={{ backgroundColor: '#F8F9FA' }}>

      {/* ══════════════════════════════
          HERO BANNER
          ══════════════════════════════ */}
      <div style={{
        background: 'linear-gradient(135deg, #1B4F72 0%, #2E86C1 100%)',
        padding: '80px 0',
        color: '#fff'
      }}>
        <Container>
          <Row className="align-items-center">
            <Col md={7}>
              <div style={{
                fontSize: '13px',
                backgroundColor: 'rgba(243,156,18,0.2)',
                color: '#F39C12',
                padding: '6px 16px',
                borderRadius: '20px',
                display: 'inline-block',
                marginBottom: '16px',
                fontWeight: '600'
              }}>
                ✨ Next Generation Shopping
              </div>
              <h1 style={{
                fontWeight: '800',
                fontSize: '48px',
                lineHeight: '1.2',
                marginBottom: '16px'
              }}>
                Shop Smarter,<br />
                <span style={{ color: '#F39C12' }}>Live Better!</span>
              </h1>
              <p style={{
                fontSize: '16px',
                color: 'rgba(255,255,255,0.8)',
                marginBottom: '32px',
                lineHeight: '1.6'
              }}>
                Discover thousands of products across all categories.
                Best prices, fast delivery, and amazing deals every day!
              </p>


             <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => navigate('/shop')}
                  style={{
                    backgroundColor: '#F39C12',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '14px 32px',
                    fontWeight: '700',
                    fontSize: '15px',
                    cursor: 'pointer'
                  }}
                >
                  🛍️ Shop Now
                </button>
                {!isLoggedIn && (
                  <button
                    onClick={() => navigate('/register')}
                    style={{
                      backgroundColor: 'transparent',
                      color: '#fff',
                      border: '2px solid rgba(255,255,255,0.5)',
                      borderRadius: '12px',
                      padding: '14px 32px',
                      fontWeight: '700',
                      fontSize: '15px',
                      cursor: 'pointer'
                    }}
                  >
                    Join Free →
                  </button>
                )}
              </div>
            </Col>
            <Col md={5} className="d-none d-md-block text-center">
              <div style={{ fontSize: '160px' }}>🛒</div>
            </Col>
          </Row>
        </Container>
      </div>
      

      {/* ══════════════════════════════
          ANNOUNCEMENT STRIP
          ══════════════════════════════ */}
      <div style={{
        backgroundColor: '#1A1A2E',
        padding: '12px 0',
        overflow: 'hidden'
      }}>
        <Container>
          <div style={{
            display: 'flex',
            gap: '48px',
            color: '#F39C12',
            fontSize: '13px',
            fontWeight: '600',
            justifyContent: 'center',
            flexWrap: 'wrap'
          }}>
            <span>🚚 Free Delivery Above ₹999</span>
            <span>🎟️ Use WELCOME50 for 50% off</span>
            <span>↩️ Easy 30-day Returns</span>
            <span>🔒 100% Secure Payments</span>
          </div>
        </Container>
      </div>

      {/* ══════════════════════════════
          CATEGORIES
          ══════════════════════════════ */}
      <Container className="py-5">
        <h2 style={{
          fontWeight: '700',
          color: '#1B4F72',
          marginBottom: '8px'
        }}>
          Shop by Category
        </h2>
        <p style={{ color: '#708090', marginBottom: '24px' }}>
          Find exactly what you're looking for!
        </p>
        <Row>
          {categories.map(cat => (
            <Col key={cat.id} xs={6} sm={4} md={2} className="mb-3">
              <div
                onClick={() => navigate(`/shop?category=${cat.id}`)}
                style={{
                  backgroundColor: cat.color,
                  borderRadius: '16px',
                  padding: '20px 12px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'
                    ; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.1)'
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                    ; (e.currentTarget as HTMLDivElement).style.boxShadow = 'none'
                }}
              >
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>
                  {cat.emoji}
                </div>
                <div style={{
                  fontWeight: '600',
                  color: '#212121',
                  fontSize: '13px'
                }}>
                  {cat.name}
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </Container>

      {/* ══════════════════════════════
          FEATURED PRODUCTS
          ══════════════════════════════ */}
      <div style={{ backgroundColor: '#fff', padding: '40px 0' }}>
        <Container>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '24px'
          }}>
            <div>
              <h2 style={{ fontWeight: '700', color: '#1B4F72', marginBottom: '4px' }}>
                Featured Products
              </h2>
              <p style={{ color: '#708090', margin: 0 }}>
                Handpicked just for you!
              </p>
            </div>
            <button
              onClick={() => navigate('/shop')}
              style={{
                backgroundColor: 'transparent',
                color: '#1B4F72',
                border: '2px solid #1B4F72',
                borderRadius: '10px',
                padding: '8px 20px',
                fontWeight: '600',
                cursor: 'pointer',
                fontSize: '14px'
              }}
            >
              View All →
            </button>
          </div>

          {loading ? (
            <div className="text-center py-4">
              <Spinner animation="border" style={{ color: '#1B4F72' }} />
            </div>
          ) : (
            <Row>
              {featuredProducts.map(product => (
                <Col key={product.productId} xs={12} sm={6} md={3} className="mb-4">
                  <div
                    onClick={() => navigate(`/products/${product.productId}`)}
                    style={{
                      backgroundColor: '#fff',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      border: '1px solid #F0F0F0'
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'
                        ; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
                        ; (e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'
                    }}
                  >
                    <div style={{ height: '200px', overflow: 'hidden', backgroundColor: '#F8F9FA' }}>
                      <img
                        src={product.imageUrl || 'https://placehold.co/300x200'}
                        alt={product.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={e => {
                          (e.target as HTMLImageElement).src = 'https://placehold.co/300x200'
                        }}
                      />
                    </div>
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
                      <div style={{
                        display: 'inline-block',
                        backgroundColor: product.stockQuantity > 0 ? '#e8f5e9' : '#fde8e8',
                        color: product.stockQuantity > 0 ? '#27AE60' : '#c0392b',
                        padding: '2px 10px',
                        borderRadius: '20px',
                        fontSize: '11px',
                        fontWeight: '600'
                      }}>
                        {product.stockQuantity > 0 ? '✅ In Stock' : '❌ Out of Stock'}
                      </div>
                    </div>
                  </div>
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </div>

      {/* ══════════════════════════════
          BANNER — SPECIAL OFFER
          ══════════════════════════════ */}
      <div style={{
        background: 'linear-gradient(135deg, #F39C12 0%, #E67E22 100%)',
        padding: '60px 0'
      }}>
        <Container className="text-center">
          <h2 style={{ fontWeight: '800', color: '#fff', marginBottom: '8px' }}>
            🎉 First Order Special!
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '16px', marginBottom: '24px' }}>
            Use code <strong>WELCOME50</strong> and get 50% off on your first order!
          </p>
          <button
            onClick={() => navigate('/shop')}
            style={{
              backgroundColor: '#fff',
              color: '#F39C12',
              border: 'none',
              borderRadius: '12px',
              padding: '14px 40px',
              fontWeight: '800',
              fontSize: '16px',
              cursor: 'pointer'
            }}
          >
            Claim Offer →
          </button>
        </Container>
      </div>

      {/* ══════════════════════════════
          FOOTER
          ══════════════════════════════ */}
      <div style={{
        backgroundColor: '#1A1A2E',
        padding: '40px 0',
        color: 'rgba(255,255,255,0.7)'
      }}>
        <Container>
          <Row>
            <Col md={4} className="mb-4">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                <div style={{
                  backgroundColor: '#F39C12',
                  color: '#fff',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: '900',
                  fontSize: '13px'
                }}>
                  NC
                </div>
                <span style={{ color: '#fff', fontWeight: '700', fontSize: '18px' }}>
                  Nex<span style={{ color: '#F39C12' }}>Cart</span>
                </span>
              </div>
              <p style={{ fontSize: '13px', lineHeight: '1.6' }}>
                Your trusted online shopping destination.
                Quality products, best prices, fast delivery!
              </p>
            </Col>
            <Col md={2} className="mb-4">
              <h6 style={{ color: '#fff', fontWeight: '700', marginBottom: '12px' }}>
                Account
              </h6>
              {isLoggedIn ? (
                <>
                  <div
                    onClick={() => navigate('/orders')}
                    style={{ fontSize: '13px', marginBottom: '8px', cursor: 'pointer', color: 'rgba(255,255,255,0.7)' }}
                  >
                    My Orders
                  </div>
                  <div
                    onClick={() => navigate('/cart')}
                    style={{ fontSize: '13px', marginBottom: '8px', cursor: 'pointer', color: 'rgba(255,255,255,0.7)' }}
                  >
                    My Cart
                  </div>
                  <div
                    onClick={() => navigate('/wishlist')}
                    style={{ fontSize: '13px', marginBottom: '8px', cursor: 'pointer', color: 'rgba(255,255,255,0.7)' }}
                  >
                    Wishlist
                  </div>
                </>
              ) : (
                <>
                  <div
                    onClick={() => navigate('/login')}
                    style={{ fontSize: '13px', marginBottom: '8px', cursor: 'pointer', color: 'rgba(255,255,255,0.7)' }}
                  >
                    Login
                  </div>
                  <div
                    onClick={() => navigate('/register')}
                    style={{ fontSize: '13px', marginBottom: '8px', cursor: 'pointer', color: 'rgba(255,255,255,0.7)' }}
                  >
                    Register
                  </div>
                </>
              )}
            </Col>

            <Col md={4} className="mb-4">
              <h6 style={{ color: '#fff', fontWeight: '700', marginBottom: '12px' }}>
                Why NexCart?
              </h6>
              <div style={{ fontSize: '13px' }}>
                <div className="mb-2">🚚 Free delivery above ₹999</div>
                <div className="mb-2">↩️ 30-day easy returns</div>
                <div className="mb-2">🔒 Secure payments</div>
                <div className="mb-2">💬 24/7 customer support</div>
              </div>
            </Col>
          </Row>
          <hr style={{ borderColor: 'rgba(255,255,255,0.1)', marginTop: '20px' }} />
          <div className="text-center" style={{ fontSize: '13px' }}>
            © 2026 NexCart. Built with ❤️ by Lekhana | Thomson Reuters SafeSend
          </div>
        </Container>
      </div>

    </div>
  )
}

export default HomePage