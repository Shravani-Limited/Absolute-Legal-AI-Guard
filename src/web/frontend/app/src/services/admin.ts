/**
 * Admin API Service
 * 
 * Handles all admin-related API calls
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || ''

interface ApiError {
  error: string
  statusCode: number
}

interface SystemHealth {
  status: 'healthy' | 'unhealthy'
  uptime: string
  uptimeSeconds: number
  latency: string
  metrics: {
    totalUsers: number
    activeUsers: number
    recentActivity: number
    memory: {
      used: number
      total: number
      percentage: number
    }
    cpu: {
      percentage: number
    }
    storage: {
      percentage: number
    }
  }
  timestamp: string
}

interface SystemStats {
  users: {
    total: number
    newToday: number
    newThisWeek: number
    newThisMonth: number
    activeToday: number
    activeThisWeek: number
  }
  activity: {
    totalLogins: number
    loginsToday: number
    totalActions: number
    actionsToday: number
  }
  timestamp: string
}

interface User {
  id: string
  email: string
  name: string
  role: 'USER' | 'ADMIN' | 'SUPER_ADMIN' | 'EDITOR' | 'VIEWER'
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'PENDING' | 'DELETED'
  emailVerified: boolean
  createdAt: string
  lastLoginAt: string | null
}

interface UsersResponse {
  users: User[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

interface AuditLog {
  id: string
  userId: string | null
  action: string
  resource: string
  resourceId: string | null
  metadata: any
  ipAddress: string | null
  userAgent: string | null
  createdAt: string
  user: {
    email: string
    name: string
    role: string
  } | null
}

interface AuditLogsResponse {
  logs: AuditLog[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
  }
}

interface Subscription {
  id: string
  user_id: string
  plan: 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE'
  status: 'ACTIVE' | 'CANCELLED' | 'PAUSED' | 'TRIALING' | 'PAST_DUE'
  amount: number
  currency: string
  current_period_end: string
  users: {
    id: string
    email: string
    name: string
    status: string
  } | null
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

class AdminService {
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
   * Get system health metrics
   */
  async getSystemHealth(): Promise<SystemHealth> {
    const response = await fetch(`${API_BASE_URL}/admin/system/health`, {
      headers: this.getAuthHeader()
    })
    return this.handleResponse<SystemHealth>(response)
  }

  /**
   * Get system statistics
   */
  async getSystemStats(): Promise<SystemStats> {
    const response = await fetch(`${API_BASE_URL}/admin/stats`, {
      headers: this.getAuthHeader()
    })
    return this.handleResponse<SystemStats>(response)
  }

  /**
   * Get all users with pagination and filters
   */
  async getUsers(params?: {
    page?: number
    limit?: number
    search?: string
    role?: string
    status?: string
  }): Promise<UsersResponse> {
    const queryParams = new URLSearchParams()
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.search) queryParams.append('search', params.search)
    if (params?.role) queryParams.append('role', params.role)
    if (params?.status) queryParams.append('status', params.status)

    const response = await fetch(
      `${API_BASE_URL}/admin/users?${queryParams.toString()}`,
      { headers: this.getAuthHeader() }
    )
    return this.handleResponse<UsersResponse>(response)
  }

  /**
   * Get user details by ID
   */
  async getUserById(userId: string): Promise<{ user: User & { auditLogs: AuditLog[] } }> {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      headers: this.getAuthHeader()
    })
    return this.handleResponse(response)
  }

  /**
   * Create admin user
   */
  async createAdminUser(data: {
    email: string
    password: string
    name: string
    role: 'ADMIN' | 'SUPER_ADMIN'
  }): Promise<{ message: string; user: User }> {
    const response = await fetch(`${API_BASE_URL}/admin/users/create-admin`, {
      method: 'POST',
      headers: this.getAuthHeader(),
      body: JSON.stringify(data)
    })
    return this.handleResponse(response)
  }

  /**
   * Update user role
   */
  async updateUserRole(userId: string, role: string): Promise<{ message: string; user: User }> {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/role`, {
      method: 'PATCH',
      headers: this.getAuthHeader(),
      body: JSON.stringify({ role })
    })
    return this.handleResponse(response)
  }

  /**
   * Update user status
   */
  async updateUserStatus(userId: string, status: string): Promise<{ message: string; user: User }> {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}/status`, {
      method: 'PATCH',
      headers: this.getAuthHeader(),
      body: JSON.stringify({ status })
    })
    return this.handleResponse(response)
  }

  /**
   * Delete user
   */
  async deleteUser(userId: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE_URL}/admin/users/${userId}`, {
      method: 'DELETE',
      headers: this.getAuthHeader()
    })
    return this.handleResponse(response)
  }

  /**
   * Get audit logs with pagination and filters
   */
  async getAuditLogs(params?: {
    page?: number
    limit?: number
    userId?: string
    action?: string
    resource?: string
  }): Promise<AuditLogsResponse> {
    const queryParams = new URLSearchParams()
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.userId) queryParams.append('userId', params.userId)
    if (params?.action) queryParams.append('action', params.action)
    if (params?.resource) queryParams.append('resource', params.resource)

    const response = await fetch(
      `${API_BASE_URL}/admin/audit-logs?${queryParams.toString()}`,
      { headers: this.getAuthHeader() }
    )
    return this.handleResponse<AuditLogsResponse>(response)
  }

  /**
   * Get all subscriptions with pagination and filters
   */
  async getSubscriptions(params?: {
    page?: number
    limit?: number
    search?: string
    plan?: string
    status?: string
  }): Promise<SubscriptionsResponse> {
    const queryParams = new URLSearchParams()
    if (params?.page) queryParams.append('page', params.page.toString())
    if (params?.limit) queryParams.append('limit', params.limit.toString())
    if (params?.search) queryParams.append('search', params.search)
    if (params?.plan) queryParams.append('plan', params.plan)
    if (params?.status) queryParams.append('status', params.status)

    const response = await fetch(
      `${API_BASE_URL}/admin/subscriptions?${queryParams.toString()}`,
      { headers: this.getAuthHeader() }
    )
    return this.handleResponse<SubscriptionsResponse>(response)
  }

  /**
   * Get subscription details by ID
   */
  async getSubscriptionById(id: string): Promise<{ subscription: Subscription }> {
    const response = await fetch(`${API_BASE_URL}/admin/subscriptions/${id}`, {
      headers: this.getAuthHeader()
    })
    return this.handleResponse(response)
  }

  /**
   * Update subscription status (cancel, pause, resume)
   */
  async updateSubscriptionStatus(id: string, action: 'cancel' | 'pause' | 'resume'): Promise<{ message: string; subscription: Subscription }> {
    const response = await fetch(`${API_BASE_URL}/admin/subscriptions/${id}/${action}`, {
      method: 'POST',
      headers: this.getAuthHeader()
    })
    return this.handleResponse(response)
  }
}

export const adminService = new AdminService()
export type { SystemHealth, SystemStats, User, UsersResponse, AuditLog, AuditLogsResponse }
