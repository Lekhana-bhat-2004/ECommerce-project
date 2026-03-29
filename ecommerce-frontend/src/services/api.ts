// src/services/api.ts
// This is our AXIOS INSTANCE
// Think of it as our configured HTTP client
// ALL API calls go through this!

import axios from 'axios'

// Create axios instance with base configuration
const api = axios.create({
  // Base URL — all requests start from here
  // So instead of writing full URL every time:
  // https://localhost:7200/api/products
  // We just write:
  // /products
  baseURL: 'https://localhost:7200/api',

  // Every request sends JSON
  headers: {
    'Content-Type': 'application/json'
  }
})

// ─────────────────────────────────────
// REQUEST INTERCEPTOR
// ─────────────────────────────────────
// This runs BEFORE every single request!
// Like a security checkpoint at airport
// Every passenger (request) goes through it!

api.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    // localStorage = browser's storage
    // We save token here after login
    const token = localStorage.getItem('token')

    // If token exists → add to request header
    if (token) {
      // This is what gets sent to backend:
      // Authorization: Bearer eyJhbGci...
      config.headers.Authorization = `Bearer ${token}`
    }

    // Return config to continue the request
    return config
  },
  (error) => {
    // If something went wrong setting up request
    return Promise.reject(error)
  }
)

// ─────────────────────────────────────
// RESPONSE INTERCEPTOR
// ─────────────────────────────────────
// This runs AFTER every response comes back!
// Like customs at airport
// Every response goes through it!

api.interceptors.response.use(
  response => response,
  error => {
    // Only redirect on 401 if user
    // is already logged in!
    // NOT on login page itself!
    if (error.response?.status === 401) {
      const isLoginPage = window.location.pathname === '/login'
      const isRegisterPage = window.location.pathname === '/register'
     
      // Only redirect if NOT on auth pages!
      if (!isLoginPage && !isRegisterPage) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)


// Export our configured axios instance
// All other service files will import THIS
// not the original axios!
export default api