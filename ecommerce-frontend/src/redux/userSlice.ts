// src/redux/userSlice.ts
// Manages everything about the logged in user
// Login, Logout, persisting user data

import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { AuthResponse, UserState } from '../types'

// Before anyone logs in!
const initialState: UserState = {
  userId: null,
  email: null,
  firstName: null,
  lastName: null,
  role: null,
  token: null,
  isLoggedIn: false
}

// Check if user was already logged in
// If yes → load their data into initial state!

const savedUser = localStorage.getItem('user')
if (savedUser) {
  const parsed: AuthResponse = JSON.parse(savedUser)
  initialState.userId = parsed.userId
  initialState.email = parsed.email
  initialState.firstName = parsed.firstName
  initialState.lastName = parsed.lastName
  initialState.role = parsed.role
  initialState.token = parsed.token
  initialState.isLoggedIn = true
}

// createSlice creates:
// 1. The reducer (manages state changes)
// 2. The actions (what changes can happen)
const userSlice = createSlice({
  // name = identifier for this slice
  name: 'user',

  // initialState = starting values
  initialState,

  // reducers = functions that CHANGE state
  // Each reducer is an ACTION
  reducers: {

    // ─────────────────────────────
    // loginSuccess action
    // Called after successful login/register
    // PayloadAction<AuthResponse> means:
    // "this action carries AuthResponse data"
    // ─────────────────────────────
    loginSuccess: (
      state,
      action: PayloadAction<AuthResponse>
    ) => {
      // action.payload = the AuthResponse data
      // we passed when calling this action
      state.userId    = action.payload.userId
      state.email     = action.payload.email
      state.firstName = action.payload.firstName
      state.lastName  = action.payload.lastName
      state.role      = action.payload.role
      state.token     = action.payload.token
      state.isLoggedIn = true
    },

    // ─────────────────────────────
    // logout action
    // Called when user clicks logout
    // No payload needed — just clear everything
    // ─────────────────────────────
    logout: (state) => {
      state.userId    = null
      state.email     = null
      state.firstName = null
      state.lastName  = null
      state.role      = null
      state.token     = null
      state.isLoggedIn = false

      // Also clear localStorage
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  }
})

// Export the ACTIONS so components can use them
// Components will call:
// dispatch(loginSuccess(userData))
// dispatch(logout())
export const { loginSuccess, logout } = userSlice.actions

// Export the REDUCER so store.ts can use it
export default userSlice.reducer