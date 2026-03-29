// src/redux/cartSlice.ts
// Manages cart state globally
// So cart count shows correctly in Navbar!

import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { Cart, CartState } from '../types'

const initialState: CartState = {
  items: [],
  totalItems: 0,
  totalAmount: 0
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {

    
    // setCart action
    // Called after fetching cart from API
    
    setCart: (state, action: PayloadAction<Cart | null>) => {
      if (action.payload) {
        // Cart exists → update state
        state.items       = action.payload.items
        state.totalItems  = action.payload.totalItems
        state.totalAmount = action.payload.totalAmount
      } else {
    
        state.items       = []
        state.totalItems  = 0
        state.totalAmount = 0
      }
    },

    // ─────────────────────────────
    // clearCart action
    // Called after order is placed
    // Empties the cart in Redux store
    // ─────────────────────────────
    clearCart: (state) => {
      state.items       = []
      state.totalItems  = 0
      state.totalAmount = 0
    },

    // ─────────────────────────────
    // incrementItem action
    // Quickly updates count without
    // fetching full cart from API
    // ─────────────────────────────
    incrementItem: (state) => {
      state.totalItems += 1
    }
  }
})

export const { setCart, clearCart, incrementItem } = cartSlice.actions
export default cartSlice.reducer