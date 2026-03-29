import api from './api'
import type { Product } from '../types'

const wishlistService = {
  getWishlist: async (): Promise<Product[]> => {
    const response = await api.get<Product[]>('/wishlist')
    return response.data
  },

  addToWishlist: async (productId: number): Promise<void> => {
    await api.post(`/wishlist/${productId}`)
  },

  removeFromWishlist: async (productId: number): Promise<void> => {
    await api.delete(`/wishlist/${productId}`)
  },

  checkWishlist: async (productId: number): Promise<boolean> => {
    const response = await api.get<{ isInWishlist: boolean }>(`/wishlist/check/${productId}`)
    return response.data.isInWishlist
  }
}

export default wishlistService