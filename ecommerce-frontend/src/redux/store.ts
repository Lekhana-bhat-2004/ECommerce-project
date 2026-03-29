// src/redux/store.ts
// This is the CENTRAL STORE
// Like the main notice board!
// All state lives here!

import { configureStore } from '@reduxjs/toolkit'
import userReducer from './userSlice'
import cartReducer from './cartSlice'

// configureStore creates our Redux store
// We tell it which slices exist
export const store = configureStore({
  reducer: {
    // "user" = the key to access user state
    // userReducer = the slice that manages it
    user: userReducer,

    // "cart" = the key to access cart state
    // cartReducer = the slice that manages it
    cart: cartReducer
  }
})


// They extract the TYPES from our store
// So TypeScript knows exactly what state looks like everywhere!

// RootState = type of entire store state
// Used when READING from store
export type RootState = ReturnType<typeof store.getState>

// AppDispatch = type of dispatch function
// Used when WRITING to store
export type AppDispatch = typeof store.dispatch