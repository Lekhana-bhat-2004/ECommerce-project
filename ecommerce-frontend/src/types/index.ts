// src/types/index.ts
// This file defines the SHAPE of all our data
// "A Product MUST have these fields"
// "A User MUST have these fields"

// ─────────────────────────────
// AUTH TYPES
// ─────────────────────────────

// What we SEND to backend when registering
export interface RegisterRequest {
  firstName: string
  lastName: string
  email: string
  password: string
}

// What we SEND to backend when logging in
export interface LoginRequest {
  email: string
  password: string
}

// What we GET BACK from backend after login/register
export interface AuthResponse {
  userId: number
  email: string
  firstName: string
  lastName: string
  role: string        // "Customer" or "Admin"
  token: string       // JWT token
  expiresAt: string   // when token expires
}

// ─────────────────────────────
// PRODUCT TYPES
// ─────────────────────────────

// What a product looks like when we GET it from API
export interface Product {
  productId: number
  name: string
  description: string
  price: number
  stockQuantity: number
  categoryId: number
  categoryName: string  // from JOIN in backend
  imageUrl: string
  inStock: boolean      // computed in backend
}

// Paginated response wraps ANY list
// This is a GENERIC type — works for any T!
// T can be Product, Order, anything!
export interface PagedResult<T> {
  data: T[]           // the actual list
  totalCount: number  // e.g. 50 total products
  page: number        // current page e.g. 1
  pageSize: number    // items per page e.g. 10
  totalPages: number  // e.g. 5
  hasNextPage: boolean
  hasPreviousPage: boolean
}

// ─────────────────────────────
// CATEGORY TYPES
// ─────────────────────────────

export interface Category {
  categoryId: number
  name: string
  description: string
  isActive: boolean
}

// ─────────────────────────────
// CART TYPES
// ─────────────────────────────

// One item in the cart
export interface CartItem {
  cartItemId: number
  productId: number
  productName: string   // from JOIN
  unitPrice: number
  quantity: number
  subtotal: number      // unitPrice × quantity
  productImageUrl: string
}

// The full cart
export interface Cart {
  cartId: number
  items: CartItem[]     // list of cart items
  totalAmount: number   // sum of all subtotals
  totalItems: number    // total quantity
}

// What we SEND when adding to cart
export interface AddToCartRequest {
  productId: number
  quantity: number
}

// What we SEND when updating cart item
export interface UpdateCartItemRequest {
  quantity: number
}

// ─────────────────────────────
// ORDER TYPES
// ─────────────────────────────

// One item in an order
export interface OrderItem {
  orderItemId: number
  productId: number
  productName: string
  quantity: number
  unitPrice: number     // price AT TIME of purchase!
  subtotal: number
}

// Full order
export interface Order {
  orderId: number
  orderDate: string
  status: string        // Pending, Shipped, Delivered
  paymentStatus: string
  totalAmount: number
  discountAmount: number
  finalAmount: number
  shippingAddress: string
  couponCode: string
  items: OrderItem[]
}

// What we SEND when placing order
export interface PlaceOrderRequest {
  shippingAddress: string
  couponCode: string
}

// ─────────────────────────────
// USER TYPES (for Redux store)
// ─────────────────────────────

// What we store in Redux after login
export interface UserState {
  userId: number | null
  email: string | null
  firstName: string | null
  lastName: string | null
  role: string | null
  token: string | null
  isLoggedIn: boolean
}

// ─────────────────────────────
// CART STATE (for Redux store)
// ─────────────────────────────

export interface CartState {
  items: CartItem[]
  totalItems: number
  totalAmount: number
}