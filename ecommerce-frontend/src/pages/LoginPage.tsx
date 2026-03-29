import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Container, Row, Col, Card, Form, Button, Spinner } from 'react-bootstrap'
import { useAppSelector } from '../redux/hooks'
import { loginSuccess } from '../redux/userSlice'
import authService from '../services/authService'
import type { LoginRequest } from '../types'
import { useAppDispatch } from '../redux/hooks'
import { Navigate } from 'react-router-dom'


const LoginPage = () => {
  const { isLoggedIn }= useAppSelector(state=>state.user)
  if (isLoggedIn) return <Navigate to="/" />

  const [formData, setFormData] = useState<LoginRequest>({
    email: '',
    password: ''
  })
  const [errors, setErrors] = useState({ email: '', password: '' })
  const [apiError, setApiError] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [showPassword, setShowPassword] = useState<boolean>(false)

  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
    // NOTE: We do NOT clear apiError here!
    // So error message stays visible!
  }

  const validateForm = (): boolean => {
    const newErrors = { email: '', password: '' }
    let isValid = true

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required!'
      isValid = false
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email!'
      isValid = false
    }

    if (!formData.password) {
      newErrors.password = 'Password is required!'
      isValid = false
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters!'
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (!validateForm()) return

    setLoading(true)
    setApiError('')

    try {
      const response = await authService.login(formData)
      dispatch(loginSuccess(response))
      navigate('/')
    } catch (error: unknown) {
      if (error instanceof Error) {
        setApiError(error.message)
      } else {
        setApiError('Invalid email or password. Please try again!')
      }
    }
    setLoading(false) 
  }

  if(isLoggedIn){
    return <Navigate to="/" />
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#F8F9FA',
      display: 'flex',
      alignItems: 'center',
      paddingTop: '40px',
      paddingBottom: '40px'
    }}>
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} sm={10} md={7} lg={5}>
            <Card style={{
              borderRadius: '16px',
              border: 'none',
              boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
            }}>
              <Card.Body style={{ padding: '40px' }}>

                {/* HEADER */}
                <div className="text-center mb-4">
                  <div style={{
                    backgroundColor: '#F39C12',
                    color: '#fff',
                    borderRadius: '50%',
                    width: '56px',
                    height: '56px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: '900',
                    fontSize: '18px',
                    margin: '0 auto 16px'
                  }}>
                    NC
                  </div>
                  <h3 style={{
                    fontWeight: '700',
                    color: '#1B4F72',
                    marginBottom: '4px'
                  }}>
                    Welcome Back!
                  </h3>
                  <p style={{ color: '#708090', fontSize: '14px' }}>
                    Login to your NexCart account
                  </p>
                </div>

                {/* ── ERROR BOX ── */}
                {/* Always in DOM! Just hidden or visible! */}
                <div style={{
                  display: apiError ? 'block' : 'none',
                  backgroundColor: '#fde8e8',
                  color: '#c0392b',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  fontSize: '14px',
                  marginBottom: '16px',
                  border: '1px solid #f5c6cb'
                }}>
                  ❌ {apiError}
                </div>

                {/* FORM */}
                <Form onSubmit={handleSubmit} noValidate>

                  {/* EMAIL */}
                  <Form.Group className="mb-3">
                    <Form.Label style={{
                      fontWeight: '600',
                      color: '#212121',
                      fontSize: '14px'
                    }}>
                      Email Address
                    </Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      isInvalid={!!errors.email}
                      style={{
                        borderRadius: '10px',
                        padding: '12px',
                        fontSize: '14px',
                        border: '2px solid #E0E0E0'
                      }}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.email}
                    </Form.Control.Feedback>
                  </Form.Group>

                  {/* PASSWORD */}
                  <Form.Group className="mb-4">
                    <Form.Label style={{
                      fontWeight: '600',
                      color: '#212121',
                      fontSize: '14px'
                    }}>
                      Password
                    </Form.Label>
                    <div style={{ position: 'relative' }}>
                      <Form.Control
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={handleChange}
                        isInvalid={!!errors.password}
                        style={{
                          borderRadius: '10px',
                          padding: '12px',
                          paddingRight: '50px',
                          fontSize: '14px',
                          border: '2px solid #E0E0E0'
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: 'absolute',
                          right: '12px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '18px'
                        }}
                      >
                        {showPassword ? '🙈' : '👁️'}
                      </button>
                      <Form.Control.Feedback type="invalid">
                        {errors.password}
                      </Form.Control.Feedback>
                    </div>
                  </Form.Group>

                  {/* SUBMIT BUTTON */}
                  <Button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: '100%',
                      backgroundColor: '#1B4F72',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '12px',
                      fontWeight: '700',
                      fontSize: '15px',
                      letterSpacing: '0.5px'
                    }}
                  >
                    {loading ? (
                      <>
                        <Spinner
                          animation="border"
                          size="sm"
                          className="me-2"
                        />
                        Logging in...
                      </>
                    ) : (
                      'Login to NexCart'
                    )}
                  </Button>

                  {/* DIVIDER */}
                  <div style={{
                    textAlign: 'center',
                    margin: '20px 0',
                    color: '#708090',
                    fontSize: '13px'
                  }}>
                    ── or ──
                  </div>

                  {/* REGISTER LINK */}
                  <div className="text-center">
                    <span style={{ color: '#708090', fontSize: '14px' }}>
                      Don't have an account?{' '}
                    </span>
                    <Link
                      to="/register"
                      style={{
                        color: '#F39C12',
                        fontWeight: '700',
                        textDecoration: 'none',
                        fontSize: '14px'
                      }}
                    >
                      Register here →
                    </Link>
                  </div>

                </Form>
              </Card.Body>
            </Card>

            {/* DEMO CREDENTIALS */}
            <Card style={{
              borderRadius: '12px',
              border: '1px solid #E0E0E0',
              marginTop: '16px',
              backgroundColor: '#fff'
            }}>
              <Card.Body style={{ padding: '16px 20px' }}>
                <p style={{
                  fontSize: '12px',
                  fontWeight: '700',
                  color: '#1B4F72',
                  marginBottom: '8px'
                }}>
                  🧪 Demo Credentials
                </p>
                <div style={{ fontSize: '12px', color: '#708090' }}>
                  <div className="mb-1">
                    <strong>Admin:</strong>{' '}
                    admin@trstore.com / Admin@123
                  </div>
                  <div>
                    <strong>Customer:</strong>{' '}
                    lekhana@example.com / Test@123
                  </div>
                </div>
              </Card.Body>
            </Card>

          </Col>
        </Row>
      </Container>
    </div>
  )
}

export default LoginPage