// src/components/Navbar.tsx
// src/components/Navbar.tsx
// ShopSphere — Premium Navy + Gold Theme

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Navbar,
  Nav,
  Container,
  Form,
  InputGroup,
  Badge,
  Dropdown
} from 'react-bootstrap'
import { useAppSelector, useAppDispatch } from '../../redux/hooks'
import { logout } from '../../redux/userSlice'
import { clearCart } from '../../redux/cartSlice'

// ─────────────────────────────────────
// COLOR CONSTANTS
// Defined once here — used everywhere!
// If we want to change colors later,
// we change ONLY here! ✅
// ─────────────────────────────────────
const COLORS = {
  navy:    '#1B4F72',
  gold:    '#F39C12',
  darkBg:  '#1A1A2E',
  white:   '#FFFFFF',
  light:   '#F8F9FA',
  text:    '#212121',
}

const AppNavbar = () => {
  // ─────────────────────────────────
  // LOCAL STATE (useState)
  // Only this component uses these!
  // ─────────────────────────────────
  const [expanded, setExpanded]   = useState<boolean>(false)
  const [searchTerm, setSearchTerm] = useState<string>('')

  // ─────────────────────────────────
  // GLOBAL STATE (Redux)
  // Shared across ALL components!
  // Updates automatically everywhere!
  // ─────────────────────────────────
  const { isLoggedIn, firstName, role } = useAppSelector(
    state => state.user
  )
  const { totalItems } = useAppSelector(
    state => state.cart
  )

  const dispatch    = useAppDispatch()
  const navigate    = useNavigate()

  // ─────────────────────────────────
  // EVENT HANDLERS
  // ─────────────────────────────────
  const handleLogout = () => {
    dispatch(logout())
    dispatch(clearCart())
    navigate('/')
    setExpanded(false)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchTerm)}`)
      setSearchTerm('')
      setExpanded(false)
    }
  }

  const closeMenu = () => setExpanded(false)

  // ─────────────────────────────────
  // RENDER
  // ─────────────────────────────────
  return (
    <>
      {/* ════════════════════════════
          TOP ANNOUNCEMENT BAR
          ════════════════════════════ */}
      <div style={{
        backgroundColor: COLORS.darkBg,
        color: COLORS.gold,
        textAlign: 'center',
        padding: '7px',
        fontSize: '13px',
        letterSpacing: '0.3px'
      }}>
        ✨ Use code{' '}
        <strong style={{ color: COLORS.white }}>
          WELCOME50
        </strong>
        {' '}for 50% off on your first order!
        &nbsp;|&nbsp;
        <span style={{ color: '#aaa' }}>
          Free shipping on orders above ₹999
        </span>
      </div>

      {/* ════════════════════════════
          MAIN NAVBAR
          ════════════════════════════ */}
      <Navbar
        expand="lg"
        expanded={expanded}
        sticky="top"
        className="shadow"
        style={{ backgroundColor: COLORS.navy }}
      >
        <Container fluid="xl">

          {/* ── LOGO ── */}
          <Navbar.Brand
            as={Link}
            to="/"
            onClick={closeMenu}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textDecoration: 'none'
            }}
          >
            {/* Gold circle logo */}
            <div style={{
              backgroundColor: COLORS.gold,
              color: COLORS.white,
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '900',
              fontSize: '13px',
              flexShrink: 0
            }}>
              NC
            </div>
            {/* Brand name */}
            <span style={{
              color: COLORS.white,
              fontWeight: '800',
              fontSize: '20px',
              letterSpacing: '0.5px'
            }}>
              Nex
              <span style={{ color: COLORS.gold }}>
                Cart
              </span>
            </span>
          </Navbar.Brand>

          {/* ── MOBILE TOGGLE ── */}
          <Navbar.Toggle
            onClick={() => setExpanded(!expanded)}
            style={{ borderColor: 'rgba(255,255,255,0.3)' }}
          />

          <Navbar.Collapse>
              {/* ════════════════════════════
    CATEGORY NAVIGATION
    ════════════════════════════ */}
<Nav className="me-auto ms-3 align-items-center">

  {/* Electronics */}
  <Nav.Link
    as={Link}
    to="/shop?category=1"
    onClick={closeMenu}
    style={navLinkStyle}
  >
    📱 Electronics
  </Nav.Link>

  {/* Fashion Dropdown */}
  <Dropdown as={Nav.Item} className="d-flex align-items-center">
    <Dropdown.Toggle
      as={Nav.Link}
      style={navLinkStyle}
    >
      👕 Fashion
    </Dropdown.Toggle>
    <Dropdown.Menu
      style={{
        borderRadius: '12px',
        border: 'none',
        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        padding: '8px'
      }}
    >
      <Dropdown.Item
        as={Link}
        to="/shop?category=2"
        onClick={closeMenu}
        style={dropdownItemStyle}
      >
        👔 Men's Fashion
      </Dropdown.Item>
      <Dropdown.Item
        as={Link}
        to="/shop?category=3"
        onClick={closeMenu}
        style={dropdownItemStyle}
      >
        👗 Women's Fashion
      </Dropdown.Item>
    </Dropdown.Menu>
  </Dropdown>

  {/* Footwear */}
  <Nav.Link
    as={Link}
    to="/shop?category=4"
    onClick={closeMenu}
    style={navLinkStyle}
  >
    👟 Footwear
  </Nav.Link>

  {/* Beauty */}
  <Nav.Link
    as={Link}
    to="/shop?category=5"
    onClick={closeMenu}
    style={navLinkStyle}
  >
    💄 Beauty
  </Nav.Link>

  {/* Sports */}
  <Nav.Link
    as={Link}
    to="/shop?category=6"
    onClick={closeMenu}
    style={navLinkStyle}
  >
    🏋️ Sports
  </Nav.Link>

</Nav>

            {/* ════════════════════════════
                SEARCH BAR
                ════════════════════════════ */}
            <Form
              onSubmit={handleSearch}
              className="d-flex mx-3"
              style={{ minWidth: '260px' }}
            >
              <InputGroup>
                <Form.Control
                  type="search"
                  placeholder="Find your perfect style... 🛍️"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    borderRadius: '25px 0 0 25px',
                    border: '2px solid rgba(255,255,255,0.2)',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    color: COLORS.white,
                    fontSize: '13px',
                  }}
                />
                <button
                  type="submit"
                  style={{
                    backgroundColor: COLORS.gold,
                    color: COLORS.white,
                    border: 'none',
                    borderRadius: '0 25px 25px 0',
                    padding: '0 16px',
                    cursor: 'pointer',
                    fontWeight: '600'
                  }}
                >
                  🔍
                </button>
              </InputGroup>
            </Form>

            {/* ════════════════════════════
                RIGHT SIDE ICONS
                ════════════════════════════ */}
            <Nav className="align-items-center gap-1">

              {/* ── NOT LOGGED IN ── */}
              {!isLoggedIn && (
                <>
                  <Nav.Link
                    as={Link}
                    to="/login"
                    onClick={closeMenu}
                    style={{
                      color: COLORS.white,
                      fontWeight: '600',
                      border: `2px solid ${COLORS.gold}`,
                      borderRadius: '20px',
                      padding: '5px 18px',
                      fontSize: '13px',
                      marginRight: '4px'
                    }}
                  >
                    Login
                  </Nav.Link>
                  <Nav.Link
                    as={Link}
                    to="/register"
                    onClick={closeMenu}
                    style={{
                      backgroundColor: COLORS.gold,
                      color: COLORS.white,
                      fontWeight: '600',
                      borderRadius: '20px',
                      padding: '5px 18px',
                      fontSize: '13px',
                    }}
                  >
                    Register
                  </Nav.Link>
                </>
              )}

              {/* ── LOGGED IN AS CUSTOMER ── */}
              {isLoggedIn && role === 'Customer' && (
                <>
                  {/* Wishlist */}
                  <Nav.Link
                    as={Link}
                    to="/wishlist"
                    onClick={closeMenu}
                    title="My Wishlist"
                    style={iconButtonStyle}
                  >
                    ❤️
                    <span style={{
                      fontSize: '11px',
                      display: 'block',
                      color: 'rgba(255,255,255,0.7)',
                      lineHeight: 1
                    }}>
                      Wishlist
                    </span>
                  </Nav.Link>

                  {/* Cart with Badge */}
                  <Nav.Link
                    as={Link}
                    to="/cart"
                    onClick={closeMenu}
                    title="My Cart"
                    style={iconButtonStyle}
                  >
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      🛒
                      {totalItems > 0 && (
                        <Badge
                          style={{
                            position: 'absolute',
                            top: '-8px',
                            right: '-10px',
                            backgroundColor: COLORS.gold,
                            color: COLORS.white,
                            fontSize: '10px',
                            borderRadius: '50%',
                            minWidth: '18px',
                            height: '18px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: '700'
                          }}
                        >
                          {totalItems}
                        </Badge>
                      )}
                    </div>
                    <span style={{
                      fontSize: '11px',
                      display: 'block',
                      color: 'rgba(255,255,255,0.7)',
                      lineHeight: 1
                    }}>
                      Cart
                    </span>
                  </Nav.Link>
                </>
              )}

              {/* ── ADMIN DASHBOARD LINK ── */}
              {isLoggedIn && role === 'Admin' && (
                <Nav.Link
                  as={Link}
                  to="/admin"
                  onClick={closeMenu}
                  style={{
                    backgroundColor: COLORS.gold,
                    color: COLORS.white,
                    fontWeight: '600',
                    borderRadius: '20px',
                    padding: '5px 16px',
                    fontSize: '13px',
                    marginRight: '8px'
                  }}
                >
                  ⚙️ Dashboard
                </Nav.Link>
              )}

              {/* ── USER DROPDOWN ── */}
              {/* Shows for BOTH roles when logged in */}
              {isLoggedIn && (
                <Dropdown align="end">
                  <Dropdown.Toggle
                    variant="link"
                    style={{
                      color: COLORS.white,
                      textDecoration: 'none',
                      fontWeight: '600',
                      fontSize: '13px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '2px',
                      padding: '4px 8px'
                    }}
                  >
                    {/* Avatar circle with first letter */}
                    <div style={{
                      backgroundColor: COLORS.gold,
                      color: COLORS.white,
                      borderRadius: '50%',
                      width: '32px',
                      height: '32px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '700',
                      fontSize: '14px'
                    }}>
                      {/* Shows first letter of name! */}
                      {firstName?.charAt(0).toUpperCase()}
                    </div>
                    <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.8)' }}>
                      {firstName}
                    </span>
                  </Dropdown.Toggle>

                  <Dropdown.Menu
                    style={{
                      borderRadius: '12px',
                      border: 'none',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                      padding: '8px',
                      minWidth: '180px'
                    }}
                  >
                    <Dropdown.Header style={{ color: COLORS.navy, fontWeight: '700' }}>
                      👋 Hello, {firstName}!
                    </Dropdown.Header>
                    <Dropdown.Divider />
                    <Dropdown.Item
                      as={Link}
                      to="/orders"
                      style={dropdownItemStyle}
                    >
                      📦 My Orders
                    </Dropdown.Item>
                    {role === 'Admin' && (
                      <Dropdown.Item
                        as={Link}
                        to="/admin"
                        style={dropdownItemStyle}
                      >
                        ⚙️ Admin Panel
                      </Dropdown.Item>
                    )}
                    <Dropdown.Divider />
                    <Dropdown.Item
                      onClick={handleLogout}
                      style={{
                        ...dropdownItemStyle,
                        color: '#E74C3C',
                        fontWeight: '600'
                      }}
                    >
                      🚪 Logout
                    </Dropdown.Item>
                  </Dropdown.Menu>
                </Dropdown>
              )}

            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </>
  )
}

// ─────────────────────────────────────
// STYLE OBJECTS
// Defined outside component so they
// don't get recreated on every render!
// Performance optimization! ✅
// ─────────────────────────────────────
const navLinkStyle: React.CSSProperties = {
  color: 'rgba(255,255,255,0.9)',
  fontWeight: '500',
  fontSize: '14px',
  padding: '6px 10px',
  borderRadius: '8px',
  transition: 'all 0.2s ease',
  whiteSpace: 'nowrap',
  display: 'inline-flex',   // ← KEY FIX!
  alignItems: 'center',     // ← centers vertically!
  gap: '5px',               // ← space between emoji and text
  lineHeight: '1'           // ← prevents double line!
}

const dropdownItemStyle: React.CSSProperties = {
  borderRadius: '8px',
  padding: '8px 12px',
  fontSize: '14px',
  fontWeight: '500'
}

const iconButtonStyle: React.CSSProperties = {
  color: 'rgba(255,255,255,0.9)',
  fontSize: '20px',
  textAlign: 'center',
  padding: '4px 10px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center'
}

export default AppNavbar