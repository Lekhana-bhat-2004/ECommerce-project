// src/services/cartService.ts
import api from './api'
import type { Cart, AddToCartRequest, UpdateCartItemRequest } from '../types'

const cartService = {
  getCart: async (): Promise<Cart> => {
    const response = await api.get<Cart>('/cart')
    return response.data
  },

  addToCart: async (data: AddToCartRequest): Promise<Cart> => {
    const response = await api.post<Cart>('/cart/items', data)
    return response.data
  },

  updateCartItem: async (cartItemId: number, data: UpdateCartItemRequest): Promise<Cart> => {
  await api.put(`/cart/items/${cartItemId}`, data)
  // Fetch fresh cart after update!
  const response = await api.get<Cart>('/cart')
  return response.data
},

removeFromCart: async (cartItemId: number): Promise<Cart> => {
  await api.delete(`/cart/items/${cartItemId}`)
  // Fetch fresh cart after remove!
  const response = await api.get<Cart>('/cart')
  return response.data
},

  clearCart: async (): Promise<void> => {
    await api.delete('/cart')
  }
}

export default cartService