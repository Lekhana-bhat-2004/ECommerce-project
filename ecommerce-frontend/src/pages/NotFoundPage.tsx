// NotFoundPage.tsx
// Shows when URL doesn't match any route
// Like a 404 page!

import { useNavigate } from 'react-router-dom'

const NotFoundPage = () => {
  const navigate = useNavigate()

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#F8F9FA',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: '40px'
    }}>
      <div>
        <div style={{ fontSize: '80px', marginBottom: '16px' }}>🔍</div>
        <h1 style={{
          fontWeight: '800',
          color: '#1B4F72',
          fontSize: '48px',
          marginBottom: '8px'
        }}>
          404
        </h1>
        <h4 style={{ color: '#212121', marginBottom: '8px' }}>
          Page Not Found!
        </h4>
        <p style={{ color: '#708090', marginBottom: '32px' }}>
          The page you are looking for doesn't exist!
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button
            onClick={() => navigate('/')}
            style={{
              backgroundColor: '#1B4F72',
              color: '#fff',
              border: 'none',
              borderRadius: '12px',
              padding: '12px 32px',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            🏠 Go Home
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
              cursor: 'pointer'
            }}
          >
            🛍️ Shop Now
          </button>
        </div>
      </div>
    </div>
  )
}

export default NotFoundPage