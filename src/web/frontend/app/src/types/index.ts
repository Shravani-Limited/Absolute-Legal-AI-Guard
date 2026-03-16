export type View =
  | 'landing'
  | 'login'
  | 'signup'
  | 'dashboard'
  | 'chat'
  | 'policy-analysis'
  | 'policy-generator'
  | 'sar-automation'
  | 'reports'
  | 'team'
  | 'billing'
  | 'settings'
  | 'admin'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'contact'
  | 'guide'
  | 'integrations'

export interface User {
  id: string
  name: string
  email: string
  role: 'ADMIN' | 'SUPER_ADMIN' | 'USER'
  status: 'Active' | 'Pending'
  lastActive: string
}

export interface StoredUser {
  id: string
  name: string
  email: string
  password?: string
  createdAt: string
  role?: 'ADMIN' | 'SUPER_ADMIN' | 'USER'
  status?: 'Active' | 'Pending'
  lastActive?: string
}

export interface RegulatoryAlert {
  id: string
  title: string
  date: string
  severity: 'low' | 'medium' | 'high' | 'info'
  link: string
  category: string
}

export interface UserData {
  userId: string
  searches: number
  complianceGaps: number
  complianceScore: number
  activeMonitors: number
  documents: number
  teamMembers: number
  searchHistory: Array<{ query: string; date: string; results: number }>
  alerts: RegulatoryAlert[]
  lastUpdated: string
}

export interface SystemData {
  systemHealth: {
    status: 'healthy' | 'degraded' | 'critical'
    uptime: string
    latency: string
    gpu_load: string
  }
  harvester: {
    last_sync: string
    nodes_updated: number
    status: 'idle' | 'scanning'
  }
  agents: {
    name: string
    status: 'active' | 'standby'
    queries_processed: number
  }[]
  totalUsers: number
  lastUpdated: string
}

export interface Invoice {
  id: string
  date: string
  amount: string
  status: 'Paid' | 'Pending' | 'Overdue'
  description: string
}

export interface SubscriptionData {
  userId: string
  plan: 'starter' | 'pro' | 'enterprise'
  status: 'active' | 'cancelled' | 'past_due' | 'trialing'
  billingPeriod: 'monthly' | 'yearly'
  currentPeriodEnd: string
  cancelAtPeriodEnd: boolean
  stripeCustomerId?: string
  stripeSubscriptionId?: string
}
