import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Container, Row, Col, Form, Spinner } from 'react-bootstrap'
import productService from '../services/productService'
import type { Product } from '../types'

// ─────────────────────────────────────
// PRODUCT CARD COMPONENT
// ─────────────────────────────────────
const ProductCard = ({ product }: { product: Product }) => {
  const navigate = useNavigate()
  return (
    <div
      onClick={() => navigate(`/products/${product.productId}`)}
      style={{
        backgroundColor: '#fff',
        borderRadius: '12px',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        height: '100%'
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-4px)'
        ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)'
        ;(e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'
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
          marginBottom: '4px',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical'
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
          {product.stockQuantity > 0
            ? `✅ In Stock (${product.stockQuantity})`
            : '❌ Out of Stock'}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────
// SHOP PAGE
// ─────────────────────────────────────
const ShopPage = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string>('')
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryId = searchParams.get('category') || ''
  const search = searchParams.get('search') || ''
  //const [searchInput, setSearchInput] = useState<string>(search)
  const [sortBy, setSortBy] = useState<string>('name')

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        setError('')
        const result = await productService.getProducts({
          categoryId: categoryId ? Number(categoryId) : undefined,
          searchTerm: search || undefined,
          page: 1,
          pageSize: 30
        })
        setProducts(result.data)
      } catch {
        setError('Failed to load products!')
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [categoryId, search])

  // ─────────────────────────────────
  // SORT ON FRONTEND!
  // Backend doesn't support sortBy
  // So we sort the array ourselves!
  // ─────────────────────────────────
  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'price_asc') return a.price - b.price
    if (sortBy === 'price_desc') return b.price - a.price
    return a.name.localeCompare(b.name)
  })

  // const handleSearch = (e: React.FormEvent) => {
  //   e.preventDefault()
  //   const params: Record<string, string> = {}
  //   if (searchInput.trim()) params.search = searchInput.trim()
  //   setSearchParams(params)
  // }

  const getCategoryName = () => {
    const names: Record<string, string> = {
      '1': '📱 Electronics',
      '2': "👔 Men's Fashion",
      '3': "👗 Women's Fashion",
      '4': '👟 Footwear',
      '5': '💄 Beauty',
      '6': '🏋️ Sports'
    }
    return categoryId ? names[categoryId] : 'All Products'
  }

  return (
    <div style={{ backgroundColor: '#F8F9FA', minHeight: '100vh' }}>
      <Container className="py-4">

        {/* HEADER */}
        <div className="mb-4">
          <h2 style={{ fontWeight: '700', color: '#1B4F72' }}>
            {getCategoryName()}
          </h2>
          <p style={{ color: '#708090' }}>
            {loading ? 'Loading...' :  `${products.length} products found`}
          </p>
        </div>

        {/* FILTERS ROW */}
        <Row className="mb-4 align-items-center">
          {/* SORT */}
          <Col md={6} className="mt-2 mt-md-0">
            <Form.Select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              style={{
                borderRadius: '10px',
                border: '2px solid #E0E0E0',
                padding: '10px',
                fontSize: '14px'
              }}
            >
              <option value="name">Sort by Name</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </Form.Select>
          </Col>

          {/* CATEGORY FILTER */}
          <Col md={6} className="mt-2 mt-md-0">
            <Form.Select
              value={categoryId}
              onChange={e => {
                const params: Record<string, string> = {}
                if (e.target.value) params.category = e.target.value
                if (search) params.search = search
                setSearchParams(params)
              }}
              style={{
                borderRadius: '10px',
                border: '2px solid #E0E0E0',
                padding: '10px',
                fontSize: '14px'
              }}
            >
              <option value="">All Categories</option>
              <option value="1">📱 Electronics</option>
              <option value="2">👔 Men's Fashion</option>
              <option value="3">👗 Women's Fashion</option>
              <option value="4">👟 Footwear</option>
              <option value="5">💄 Beauty</option>
              <option value="6">🏋️ Sports</option>
            </Form.Select>
          </Col>
        </Row>

        {/* LOADING */}
        {loading && (
          <div className="text-center py-5">
            <Spinner animation="border" style={{ color: '#1B4F72' }} />
            <p className="mt-2" style={{ color: '#708090' }}>Loading products...</p>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div style={{
            backgroundColor: '#fde8e8',
            color: '#c0392b',
            padding: '16px',
            borderRadius: '10px',
            textAlign: 'center'
          }}>
            ❌ {error}
          </div>
        )}

        {/* PRODUCTS GRID */}
        {!loading && !error && (
          <>
            {sortedProducts.length === 0 ? (
              <div className="text-center py-5">
                <div style={{ fontSize: '48px' }}>🔍</div>
                <h5 style={{ color: '#708090' }}>No products found!</h5>
                <p style={{ color: '#708090' }}>Try a different search or category!</p>
              </div>
            ) : (
              <Row>
                {sortedProducts.map(product => (
                  <Col key={product.productId} xs={12} sm={6} md={4} lg={3} className="mb-4">
                    <ProductCard product={product} />
                  </Col>
                ))}
              </Row>
            )}
          </>
        )}

      </Container>
    </div>
  )
}

export default ShopPage