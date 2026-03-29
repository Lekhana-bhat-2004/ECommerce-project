
// src/pages/RegisterPage.tsx
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Container, Row, Col, Card,
  Form, Button, Alert, Spinner,
  ProgressBar
} from 'react-bootstrap'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { loginSuccess } from '../redux/userSlice'
import authService from '../services/authService'
import type { RegisterRequest } from '../types'

// ─────────────────────────────────────
// Password strength checker!
// Returns 0-100 score
// ─────────────────────────────────────
const getPasswordStrength = (password: string): number => {
  let score = 0
  if (password.length >= 8) score += 25
  if (/[A-Z]/.test(password)) score += 25  // has uppercase
  if (/[0-9]/.test(password)) score += 25  // has number
  if (/[^A-Za-z0-9]/.test(password)) score += 25 // has special char
  return score
}

const getStrengthLabel = (score: number): string => {
  if (score <= 25) return 'Weak'
  if (score <= 50) return 'Fair'
  if (score <= 75) return 'Good'
  return 'Strong'
}

const getStrengthColor = (score: number): string => {
  if (score <= 25) return 'danger'
  if (score <= 50) return 'warning'
  if (score <= 75) return 'info'
  return 'success'
}

const RegisterPage = () => {
  // ─────────────────────────────────
  // STATE
  // ─────────────────────────────────
  const [formData, setFormData] = useState<RegisterRequest>({
    firstName: '',
    lastName: '',
    email: '',
    password: ''
  })

  // confirmPassword is NOT in RegisterRequest
  // It's only for frontend validation!
  // We never send it to API!
  const [confirmPassword, setConfirmPassword] = useState<string>('')

  const [errors, setErrors] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const [apiError, setApiError] = useState<string>('')
  const [loading, setLoading] = useState<boolean>(false)
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const [showConfirm, setShowConfirm] = useState<boolean>(false)

  // Password strength score 0-100
  const passwordStrength = getPasswordStrength(formData.password)

  // ─────────────────────────────────
  // HOOKS
  // ─────────────────────────────────
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { isLoggedIn } = useAppSelector(state => state.user)

  // If already logged in → go home!
  useEffect(() => {
    if (isLoggedIn) navigate('/')
  }, [isLoggedIn, navigate])

  // ─────────────────────────────────
  // HANDLERS
  // ─────────────────────────────────
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
    setApiError('')
  }

  const validateForm = (): boolean => {
    const newErrors = {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: ''
    }
    let isValid = true

    // First Name
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required!'
      isValid = false
    } else if (formData.firstName.trim().length < 2) {
      newErrors.firstName = 'First name must be at least 2 characters!'
      isValid = false
    }

    // Last Name
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required!'
      isValid = false
    }

    // Email
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required!'
      isValid = false
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email!'
      isValid = false
    }

    // Password
    if (!formData.password) {
      newErrors.password = 'Password is required!'
      isValid = false
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters!'
      isValid = false
    } else if (passwordStrength < 50) {
      newErrors.password = 'Password is too weak! Add uppercase, numbers or symbols!'
      isValid = false
    }

    // Confirm Password
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password!'
      isValid = false
    } else if (confirmPassword !== formData.password) {
      newErrors.confirmPassword = 'Passwords do not match!'
      isValid = false
    }

    setErrors(newErrors)
    return isValid
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validateForm()) return

    setLoading(true)
    setApiError('')

    try {
      // Call register API
      // confirmPassword is NOT sent!
      // Only firstName, lastName, email, password!
      const response = await authService.register(formData)

      // Auto login after register!
      dispatch(loginSuccess(response))

      // Go to home page directly!
      navigate('/')

    } catch (error: unknown) {
      if (error instanceof Error) {
        setApiError(error.message)
      } else {
        setApiError('Registration failed! Email may already be in use.')
      }
    } finally {
      setLoading(false)
    }
  }

  // ─────────────────────────────────
  // RENDER
  // ─────────────────────────────────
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
          <Col xs={12} sm={10} md={8} lg={6}>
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
                    Create Account
                  </h3>
                  <p style={{ color: '#708090', fontSize: '14px' }}>
                    Join NexCart and start shopping! 🛒
                  </p>
                </div>

                {/* API ERROR */}
                {apiError && (
                  <Alert variant="danger" style={{
                    borderRadius: '10px',
                    fontSize: '14px'
                  }}>
                    ❌ {apiError}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit} noValidate>

                  {/* FIRST + LAST NAME ROW */}
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label style={labelStyle}>
                          First Name
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="firstName"
                          placeholder="First name"
                          value={formData.firstName}
                          onChange={handleChange}
                          isInvalid={!!errors.firstName}
                          style={inputStyle}
                        />
                        <Form.Control.Feedback type="invalid">
                          {errors.firstName}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label style={labelStyle}>
                          Last Name
                        </Form.Label>
                        <Form.Control
                          type="text"
                          name="lastName"
                          placeholder="Last name"
                          value={formData.lastName}
                          onChange={handleChange}
                          isInvalid={!!errors.lastName}
                          style={inputStyle}
                        />
                        <Form.Control.Feedback type="invalid">
                          {errors.lastName}
                        </Form.Control.Feedback>
                      </Form.Group>
                    </Col>
                  </Row>

                  {/* EMAIL */}
                  <Form.Group className="mb-3">
                    <Form.Label style={labelStyle}>
                      Email Address
                    </Form.Label>
                    <Form.Control
                      type="email"
                      name="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      isInvalid={!!errors.email}
                      style={inputStyle}
                    />
                    <Form.Control.Feedback type="invalid">
                      {errors.email}
                    </Form.Control.Feedback>
                  </Form.Group>

                  {/* PASSWORD */}
                  <Form.Group className="mb-2">
                    <Form.Label style={labelStyle}>
                      Password
                    </Form.Label>
                    <div style={{ position: 'relative' }}>
                      <Form.Control
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Create a strong password"
                        value={formData.password}
                        onChange={handleChange}
                        isInvalid={!!errors.password}
                        style={{ ...inputStyle, paddingRight: '50px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={eyeButtonStyle}
                      >
                        {showPassword ? '🙈' : '👁️'}
                      </button>
                      <Form.Control.Feedback type="invalid">
                        {errors.password}
                      </Form.Control.Feedback>
                    </div>
                  </Form.Group>

                  {/* PASSWORD STRENGTH BAR */}
                  {formData.password.length > 0 && (
                    <div className="mb-3">
                      <ProgressBar
                        now={passwordStrength}
                        variant={getStrengthColor(passwordStrength)}
                        style={{ height: '6px', borderRadius: '4px' }}
                      />
                      <small style={{
                        color: '#708090',
                        fontSize: '12px'
                      }}>
                        Password strength:{' '}
                        <strong>
                          {getStrengthLabel(passwordStrength)}
                        </strong>
                        {' '}— Use uppercase, numbers & symbols!
                      </small>
                    </div>
                  )}

                  {/* CONFIRM PASSWORD */}
                  <Form.Group className="mb-4">
                    <Form.Label style={labelStyle}>
                      Confirm Password
                    </Form.Label>
                    <div style={{ position: 'relative' }}>
                      <Form.Control
                        type={showConfirm ? 'text' : 'password'}
                        name="confirmPassword"
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value)
                          setErrors(prev => ({
                            ...prev,
                            confirmPassword: ''
                          }))
                        }}
                        isInvalid={!!errors.confirmPassword}
                        style={{ ...inputStyle, paddingRight: '50px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        style={eyeButtonStyle}
                      >
                        {showConfirm ? '🙈' : '👁️'}
                      </button>
                      <Form.Control.Feedback type="invalid">
                        {errors.confirmPassword}
                      </Form.Control.Feedback>
                    </div>
                  </Form.Group>

                  {/* SUBMIT */}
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
                      fontSize: '15px'
                    }}
                  >
                    {loading ? (
                      <>
                        <Spinner
                          animation="border"
                          size="sm"
                          className="me-2"
                        />
                        Creating Account...
                      </>
                    ) : (
                      '🚀 Create My Account'
                    )}
                  </Button>

                  {/* LOGIN LINK */}
                  <div className="text-center mt-3">
                    <span style={{ color: '#708090', fontSize: '14px' }}>
                      Already have an account?{' '}
                    </span>
                    <Link
                      to="/login"
                      style={{
                        color: '#F39C12',
                        fontWeight: '700',
                        textDecoration: 'none',
                        fontSize: '14px'
                      }}
                    >
                      Login here →
                    </Link>
                  </div>

                </Form>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  )
}

// ─────────────────────────────────────
// STYLE OBJECTS
// Outside component = no recreation
// on every render! Performance! ✅
// ─────────────────────────────────────
const labelStyle: React.CSSProperties = {
  fontWeight: '600',
  color: '#212121',
  fontSize: '14px'
}

const inputStyle: React.CSSProperties = {
  borderRadius: '10px',
  padding: '12px',
  fontSize: '14px',
  border: '2px solid #E0E0E0'
}

const eyeButtonStyle: React.CSSProperties = {
  position: 'absolute',
  right: '12px',
  top: '50%',
  transform: 'translateY(-50%)',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  fontSize: '18px'
}

export default RegisterPage