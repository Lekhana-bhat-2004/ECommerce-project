// src/services/authService.ts
// Handles all authentication API calls
// Register, Login, Logout

import api from './api'
import axios from 'axios'
import type { AuthResponse, LoginRequest, RegisterRequest } from '../types'

const authService = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    try {
      const response = await api.post<AuthResponse>('/auth/login', data)
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data))
      return response.data
    } catch (error: unknown) {
      // Extract error message from API response!
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.message ||
          error.response?.data ||
          'Invalid email or password!'
        throw new Error(message)
      }
      throw new Error('Invalid email or password!')
    }
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    try {
      const response = await api.post<AuthResponse>('/auth/register', data)
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data))
      return response.data
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message =
          error.response?.data?.message ||
          error.response?.data ||
          'Registration failed! Email may already be in use.'
        throw new Error(message)
      }
      throw new Error('Registration failed!')
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },

  getCurrentUser: (): AuthResponse | null => {
    const user = localStorage.getItem('user')
    return user ? JSON.parse(user) : null
  }
}

export default authService