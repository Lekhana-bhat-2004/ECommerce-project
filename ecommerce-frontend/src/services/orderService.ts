// src/services/orderService.ts
import api from './api'
import type { Order, PlaceOrderRequest } from '../types'

const orderService = {
  placeOrder: async (data: PlaceOrderRequest): Promise<Order> => {
    const response = await api.post<Order>('/orders', data)
    return response.data
  },

  getMyOrders: async (): Promise<Order[]> => {
    const response = await api.get<Order[]>('/orders')
    return response.data
  },

  getOrderById: async (id: number): Promise<Order> => {
    const response = await api.get<Order>(`/orders/${id}`)
    return response.data
  },
  // ADD this function:
  cancelOrder: async (orderId: number): Promise<void> => {
    await api.put(`/orders/${orderId}/cancel`)
  },

}

export default orderService