// ProductDetailPage.tsx
// Shows single product details
import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Container, Row, Col, Spinner, Button } from 'react-bootstrap'
import { useAppSelector, useAppDispatch } from '../redux/hooks'
import { setCart } from '../redux/cartSlice'
import productService from '../services/productService'
import cartService from '../services/cartService'
import type { Product } from '../types'
import wishlistService from '../services/wishlistService'

const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const { isLoggedIn } = useAppSelector(state => state.user)

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string>('')
  const [quantity, setQuantity] = useState<number>(1)
  const [addingToCart, setAddingToCart] = useState<boolean>(false)
  const [cartMessage, setCartMessage] = useState<string>('')
  const [inWishlist, setInWishlist] = useState<boolean>(false)
  const [wishlistLoading, setWishlistLoading] = useState<boolean>(false)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true)
        const data = await productService.getProductById(Number(id))
        setProduct(data)
      } catch {
        setError('Product not found!')
      } finally {
        setLoading(false)
      }
    }
    if (id) fetchProduct()
  }, [id])

  useEffect(() => {
  const checkWishlist = async () => {
    if (isLoggedIn && product) {
      const result = await wishlistService.checkWishlist(product.productId)
      setInWishlist(result)
    }
  }
  checkWishlist()
}, [product, isLoggedIn])

// ADD this handler:
const handleWishlist = async () => {
  if (!isLoggedIn) {
    navigate('/login')
    return
  }
  try {
    setWishlistLoading(true)
    if (inWishlist) {
      await wishlistService.removeFromWishlist(product!.productId)
      setInWishlist(false)
    } else {
      await wishlistService.addToWishlist(product!.productId)
      setInWishlist(true)
    }
  } catch {
    console.error('Wishlist error')
  } finally {
    setWishlistLoading(false)
  }
}

  const handleAddToCart = async () => {
  if (!isLoggedIn) {
    navigate('/login')
    return
  }
  try {
    setAddingToCart(true)
    await cartService.addToCart({
      productId: product!.productId,
      quantity
    })
    // Fetch fresh cart after adding!
    const updatedCart = await cartService.getCart()
    dispatch(setCart(updatedCart))
    setCartMessage('✅ Added to cart successfully!')
    setTimeout(() => setCartMessage(''), 3000)
  } catch {
    setCartMessage('❌ Failed to add to cart!')
    setTimeout(() => setCartMessage(''), 3000)
  } finally {
    setAddingToCart(false)
  }
}

  if (loading) return (
    <div className="text-center py-5">
      <Spinner animation="border" style={{ color: '#1B4F72' }} />
    </div>
  )

  if (error || !product) return (
    <div className="text-center py-5">
      <h4 style={{ color: '#c0392b' }}>❌ {error || 'Product not found!'}</h4>
      <Button
        onClick={() => navigate('/shop')}
        style={{ backgroundColor: '#1B4F72', border: 'none', marginTop: '16px' }}
      >
        Back to Shop
      </Button>
    </div>
  )

  return (
    <div style={{ backgroundColor: '#F8F9FA', minHeight: '100vh', padding: '32px 0' }}>
      <Container>

        {/* BACK BUTTON */}
        <button
          onClick={() => navigate(-1)}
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
          ← Back
        </button>

        <Row>
          {/* LEFT — IMAGE */}
          <Col md={5} className="mb-4">
            <div style={{
              backgroundColor: '#fff',
              borderRadius: '16px',
              overflow: 'hidden',
              boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
            }}>
              <img
                src={product.imageUrl || 'https://placehold.co/500x400'}
                alt={product.name}
                style={{ width: '100%', height: '400px', objectFit: 'cover' }}
                onError={e => {
                  (e.target as HTMLImageElement).src = 'https://placehold.co/500x400'
                }}
              />
            </div>
          </Col>

          {/* RIGHT — DETAILS */}
          <Col md={7}>
            <div style={{
              backgroundColor: '#fff',
              borderRadius: '16px',
              padding: '32px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
            }}>

              {/* NAME */}
              <h2 style={{ fontWeight: '700', color: '#212121', marginBottom: '8px' }}>
                {product.name}
              </h2>

              {/* PRICE */}
              <div style={{
                fontSize: '28px',
                fontWeight: '800',
                color: '#1B4F72',
                marginBottom: '16px'
              }}>
                ₹{product.price.toLocaleString('en-IN')}
              </div>

              {/* STOCK */}
              <div style={{
                display: 'inline-block',
                backgroundColor: product.stockQuantity > 0 ? '#e8f5e9' : '#fde8e8',
                color: product.stockQuantity > 0 ? '#27AE60' : '#c0392b',
                padding: '4px 14px',
                borderRadius: '20px',
                fontSize: '13px',
                fontWeight: '600',
                marginBottom: '20px'
              }}>
                {product.stockQuantity > 0
                  ? `✅ In Stock (${product.stockQuantity} available)`
                  : '❌ Out of Stock'}
              </div>

              {/* DESCRIPTION */}
              <p style={{
                color: '#708090',
                fontSize: '14px',
                lineHeight: '1.6',
                marginBottom: '24px'
              }}>
                {product.description || 'No description available.'}
              </p>

              <hr style={{ borderColor: '#E0E0E0' }} />

              {/* QUANTITY SELECTOR */}
              {product.stockQuantity > 0 && (
                <div className="mb-3">
                  <label style={{
                    fontWeight: '600',
                    color: '#212121',
                    fontSize: '14px',
                    display: 'block',
                    marginBottom: '8px'
                  }}>
                    Quantity:
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <button
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        border: '2px solid #1B4F72',
                        backgroundColor: '#fff',
                        color: '#1B4F72',
                        fontWeight: '700',
                        cursor: 'pointer',
                        fontSize: '18px'
                      }}
                    >
                      −
                    </button>
                    <span style={{
                      fontSize: '18px',
                      fontWeight: '700',
                      minWidth: '32px',
                      textAlign: 'center'
                    }}>
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(q => Math.min(product.stockQuantity, q + 1))}
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        border: '2px solid #1B4F72',
                        backgroundColor: '#1B4F72',
                        color: '#fff',
                        fontWeight: '700',
                        cursor: 'pointer',
                        fontSize: '18px'
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* CART MESSAGE */}
              {cartMessage && (
                <div style={{
                  padding: '10px 16px',
                  borderRadius: '10px',
                  backgroundColor: cartMessage.includes('✅') ? '#e8f5e9' : '#fde8e8',
                  color: cartMessage.includes('✅') ? '#27AE60' : '#c0392b',
                  fontSize: '14px',
                  fontWeight: '500',
                  marginBottom: '16px'
                }}>
                  {cartMessage}
                </div>
              )}

              {/* ADD TO CART BUTTON */}
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  onClick={handleAddToCart}
                  disabled={addingToCart || product.stockQuantity === 0}
                  style={{
                    flex: 1,
                    backgroundColor: '#F39C12',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '14px',
                    fontWeight: '700',
                    fontSize: '15px',
                    cursor: product.stockQuantity === 0 ? 'not-allowed' : 'pointer',
                    opacity: product.stockQuantity === 0 ? 0.6 : 1
                  }}
                >
                  {addingToCart ? 'Adding...' : '🛒 Add to Cart'}
                </button>

                <button
                  onClick={() => navigate('/shop')}
                  style={{
                    flex: 1,
                    backgroundColor: '#1B4F72',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '14px',
                    fontWeight: '700',
                    fontSize: '15px',
                    cursor: 'pointer'
                  }}
                >
                  🛍️ Continue Shopping
                </button>

                <button
                  onClick={handleWishlist} 
                  disabled={wishlistLoading}
                  style={{
                    backgroundColor: inWishlist ? '#fde8e8' : '#fff',
                    color: inWishlist ? '#E74C3C' : '#708090',
                    border: `2px solid ${inWishlist ? '#E74C3C' : '#1B4F72'}`,
                    borderRadius: '12px',
                    padding: '14px 20px',
                    fontWeight: '700',
                    fontSize: '20px',
                    cursor: 'pointer'
                  }}
                >
                  {inWishlist ? '❤️ Wishlisted' : '🤍 Add to Wishlist'}
                </button>
              </div>

            </div>
          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default ProductDetailPage