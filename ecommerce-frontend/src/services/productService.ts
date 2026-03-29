// src/services/productService.ts
// Handles all product related API calls
import api from './api'
import type { Product, PagedResult } from '../types'

interface GetProductsParams {
  categoryId?: number
  searchTerm?: string    
  sortBy?: string
  page?: number          
  pageSize?: number
}

const productService = {
  getProducts: async (params: GetProductsParams = {}): Promise<PagedResult<Product>> => {
    const response = await api.get<PagedResult<Product>>('/products', { params })
    return response.data
  },

  getProductById: async (id: number): Promise<Product> => {
    const response = await api.get<Product>(`/products/${id}`)
    return response.data
  }
}

export default productService