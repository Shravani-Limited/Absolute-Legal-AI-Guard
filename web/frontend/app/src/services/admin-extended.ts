/**
 * Extended Admin API Service
 * 
 * Handles subscription management, analytics, and system settings
 */

import { config } from '@/config/env'

const API_BASE_URL = config.api.baseUrl

interface ApiError {
  error: string
  statusCode: number
}

// Subscription Management Types
interface Subscription {
  id: string
  userId: string
  plan: string
  status: string
  billingPeriod: string
  amount: number
  currency: string
  currentPeriodStart: string
  currentPeriodEnd: string
  cancelAtPeriodEnd: boolean
  stripeCustomerId?: string
  stripeSubscriptionId?: string
  createdAt: string
  updatedAt: string
  user: {
    email: string
    name: string
  }
}

interface SubscriptionsResponse {
  subscriptions: Subscription[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

// Analytics Types
interface Analytics {
  revenue: {
    total: number
    thisMonth: number
    lastMonth: number
    growth: number
  }
  subscriptions: {
    total: number
    active: number
    cancelled: number
    trialing: number
  }
  users: {
    total: number
    newThisMonth: number
    activeThisMonth: number
  }
  mrr: {
    current: number
    previous: number
    growth: number
  }
  churnRate: {
    current: number
    previous: number
  }
}

// Plan Management Types
interface PricingPlan {
  id: string
  name: string
  description: string
  price: number
  currency: string
  interval: 'month' | 'year'
  features: string[]
  isActive: boolean
  stripePriceId?: string
  createdAt: string
  updatedAt: string
}

class AdminExtendedService {
  private getAuthHeader(): HeadersInit {
    const token = localStorage.getItem('aegis_token')
    if (!token) {
      throw new Error('No authentication token found')
    }
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error: ApiError = await response.json().catch(() => ({
        error: 'An error occurred',
        statusCode: response.status
      }))
      throw new Error(error.error || `HTTP ${response.status}`)
    }
    return response.json()
  }

  /**
   * Get all subscriptions with filters
   */
  async getSubscriptions(params?: {
    page?: number
    limit?: number
    status?: string
    plan?: string
  }): Promise<SubscriptionsResponse> {
    const queryParams = new URLSearchParams()
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.status) queryParams.append('status', params.status)
    if (params?.plan) queryParams.append('plan', params.plan)

    const response = await fetch(
      `${API_BASE_URL}/admin/subscriptions?${queryParams.toString()}`,
      { headers: this.getAuthHeader() }
    )
    return this.handleResponse<SubscriptionsResponse>(response)
  }

  /**
   * Update subscription
   */
  async updateSubscription(subscriptionId: string, data: {
    plan?: string
    status?: string
    cancelAtPeriodEnd?: boolean
  }): Promise<{ message: string; subscription: Subscription }> {
    const response = await fetch(`${API_BASE_URL}/admin/subscriptions/${subscriptionId}`, {
      method: 'PATCH',
      headers: this.getAuthHeader(),
      body: JSON.stringify(data)
    })
    return this.handleResponse(response)
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(subscriptionId: string, immediate: boolean = false): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/admin/subscriptions/${subscriptionId}/cancel`, {
      method: 'POST',
      headers: this.getAuthHeader(),
      body: JSON.stringify({ immediate })
    })
    return this.handleResponse(response)
  }

  /**
   * Get analytics data
   */
  async getAnalytics(): Promise<Analytics> {
    const response = await fetch(`${API_BASE_URL}/admin/analytics`, {
      headers: this.getAuthHeader()
    })
    return this.handleResponse<Analytics>(response)
  }

  /**
   * Get all pricing plans
   */
  async getPricingPlans(): Promise<{ plans: PricingPlan[] }> {
    const response = await fetch(`${API_BASE_URL}/admin/plans`, {
      headers: this.getAuthHeader()
    })
    return this.handleResponse(response)
  }

  /**
   * Create pricing plan
   */
  async createPricingPlan(data: {
    name: string
    description: string
    price: number
    currency: string
    interval: 'month' | 'year'
    features: string[]
  }): Promise<{ message: string; plan: PricingPlan }> {
    const response = await fetch(`${API_BASE_URL}/admin/plans`, {
      method: 'POST',
      headers: this.getAuthHeader(),
      body: JSON.stringify(data)
    })
    return this.handleResponse(response)
  }

  /**
   * Update pricing plan
   */
  async updatePricingPlan(planId: string, data: Partial<PricingPlan>): Promise<{ message: string; plan: PricingPlan }> {
    const response = await fetch(`${API_BASE_URL}/admin/plans/${planId}`, {
      method: 'PATCH',
      headers: this.getAuthHeader(),
      body: JSON.stringify(data)
    })
    return this.handleResponse(response)
  }

  /**
   * Delete pricing plan
   */
  async deletePricingPlan(planId: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/admin/plans/${planId}`, {
      method: 'DELETE',
      headers: this.getAuthHeader()
    })
    return this.handleResponse(response)
  }

  /**
   * Get all invoices
   */
  async getInvoices(params?: {
    page?: number
    limit?: number
    status?: string
    userId?: string
  }): Promise<any> {
    const queryParams = new URLSearchParams()
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.status) queryParams.append('status', params.status)
    if (params?.userId) queryParams.append('userId', params.userId)

    const response = await fetch(
      `${API_BASE_URL}/admin/invoices?${queryParams.toString()}`,
      { headers: this.getAuthHeader() }
    )
    return this.handleResponse(response)
  }

  /**
   * Refund invoice
   */
  async refundInvoice(invoiceId: string, amount?: number): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/admin/invoices/${invoiceId}/refund`, {
      method: 'POST',
      headers: this.getAuthHeader(),
      body: JSON.stringify({ amount })
    })
    return this.handleResponse(response)
  }

  /**
   * Update user subscription (Admin)
   */
  async updateUserPlan(userId: string, plan: string): Promise<{ message: string; subscription: any }> {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/subscription`, {
      method: 'PATCH',
      headers: this.getAuthHeader(),
      body: JSON.stringify({ plan })
    })
    return this.handleResponse(response)
  }

  /**
   * Get all users for admin management
   */
  async getAllUsers(params?: { search?: string; page?: number; limit?: number }): Promise<any> {
    const queryParams = new URLSearchParams()
    if (params?.search) queryParams.append('search', params.search)
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())

    const response = await fetch(`${API_BASE_URL}/admin/users?${queryParams.toString()}`, {
      headers: this.getAuthHeader()
    })
    return this.handleResponse(response)
  }
}

export const adminExtendedService = new AdminExtendedService()
export type { Subscription, SubscriptionsResponse, Analytics, PricingPlan }
