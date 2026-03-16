import type { StoredUser, RegulatoryAlert, SubscriptionData, Invoice, UserData, SystemData } from '@/types'

const USER_STORAGE_KEY = 'aegis_users'
const SESSION_STORAGE_KEY = 'aegis_session'
const USER_DATA_KEY = 'aegis_user_data'
const SYSTEM_DATA_KEY = 'aegis_system_data'
const SUBSCRIPTION_STORAGE_KEY = 'aegis_subscriptions'
const INVOICE_STORAGE_KEY = 'aegis_invoices'

// Session Helpers
export const getCurrentSession = (): StoredUser | null => {
    const session = localStorage.getItem(SESSION_STORAGE_KEY)
    return session ? JSON.parse(session) : null
}

export const saveSession = (user: StoredUser) => {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user))
}

export const clearSession = () => {
    localStorage.removeItem(SESSION_STORAGE_KEY)
}

// User Helpers
export const getUsers = (): StoredUser[] => {
    const users = localStorage.getItem(USER_STORAGE_KEY)
    return users ? JSON.parse(users) : []
}

export const saveUsers = (users: StoredUser[]) => {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users))
}

// User Data Helpers
export const getUserData = (userId: string): UserData => {
    const allData = localStorage.getItem(USER_DATA_KEY)
    const dataMap: Record<string, UserData> = allData ? JSON.parse(allData) : {}

    if (dataMap[userId]) {
        return dataMap[userId]
    }

    const newUserData: UserData = {
        userId,
        searches: 0,
        complianceGaps: 0,
        complianceScore: 85,
        activeMonitors: 3,
        documents: 0,
        teamMembers: 1,
        searchHistory: [],
        alerts: [
            { id: 'ALT-001', title: 'New ICO Guidance on AI Data Scraping', date: '2024-03-15', severity: 'medium', link: '#', category: 'Guidance' },
            { id: 'ALT-002', title: 'EU AI Act: High-Risk Classification Update', date: '2024-03-14', severity: 'high', link: '#', category: 'Legislation' },
            { id: 'ALT-003', title: 'UK DPA 2018: Section 35 Review', date: '2024-03-12', severity: 'info', link: '#', category: 'Review' },
        ],
        lastUpdated: new Date().toISOString()
    }

    dataMap[userId] = newUserData
    localStorage.setItem(USER_DATA_KEY, JSON.stringify(dataMap))
    return newUserData
}

export const saveUserData = (userId: string, data: Partial<UserData>) => {
    const allData = localStorage.getItem(USER_DATA_KEY)
    const dataMap: Record<string, UserData> = allData ? JSON.parse(allData) : {}

    dataMap[userId] = {
        ...dataMap[userId],
        ...data,
        userId,
        lastUpdated: new Date().toISOString()
    }

    localStorage.setItem(USER_DATA_KEY, JSON.stringify(dataMap))
}

// System Data Helpers
export const getSystemData = (): SystemData => {
    const data = localStorage.getItem(SYSTEM_DATA_KEY)
    if (data) return JSON.parse(data)

    const defaultData: SystemData = {
        systemHealth: { status: 'healthy', uptime: '99.99%', latency: '45ms', gpu_load: '32% (NVIDIA L40S)' },
        harvester: { last_sync: new Date().toISOString(), nodes_updated: 12, status: 'idle' },
        agents: [
            { name: 'Librarian (GraphRAG)', status: 'active', queries_processed: 0 },
            { name: 'Legal Analyst', status: 'active', queries_processed: 0 },
            { name: 'Red-Teamer', status: 'standby', queries_processed: 0 },
            { name: 'Coordinator (Senior Partner)', status: 'active', queries_processed: 0 },
            { name: 'Constitutional Guard', status: 'active', queries_processed: 0 }
        ],
        totalUsers: getUsers().length,
        lastUpdated: new Date().toISOString()
    }

    localStorage.setItem(SYSTEM_DATA_KEY, JSON.stringify(defaultData))
    return defaultData
}

export const updateSystemData = (data: Partial<SystemData>) => {
    const currentData = getSystemData()
    const updatedData = {
        ...currentData,
        ...data,
        lastUpdated: new Date().toISOString()
    }
    localStorage.setItem(SYSTEM_DATA_KEY, JSON.stringify(updatedData))
}

// Subscription & Invoice Helpers
export const getUserSubscription = (userId: string): SubscriptionData => {
    const allSubs = localStorage.getItem(SUBSCRIPTION_STORAGE_KEY)
    const subMap: Record<string, SubscriptionData> = allSubs ? JSON.parse(allSubs) : {}

    if (subMap[userId]) return subMap[userId]

    const defaultSub: SubscriptionData = {
        plan: 'starter',
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        billingPeriod: 'monthly',
        cancelAtPeriodEnd: false
    }

    subMap[userId] = defaultSub
    localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, JSON.stringify(subMap))
    return defaultSub
}

export const updateUserSubscription = (userId: string, data: Partial<SubscriptionData>): SubscriptionData => {
    const allSubs = localStorage.getItem(SUBSCRIPTION_STORAGE_KEY)
    const subMap: Record<string, SubscriptionData> = allSubs ? JSON.parse(allSubs) : {}

    const currentSub = getUserSubscription(userId)
    const updatedSub = { ...currentSub, ...data }

    subMap[userId] = updatedSub
    localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, JSON.stringify(subMap))
    return updatedSub
}

export const getUserInvoices = (userId: string): Invoice[] => {
    const allInvoices = localStorage.getItem(INVOICE_STORAGE_KEY)
    const invoiceMap: Record<string, Invoice[]> = allInvoices ? JSON.parse(allInvoices) : {}
    return invoiceMap[userId] || []
}

export const addInvoice = (userId: string, invoice: Invoice) => {
    const allInvoices = localStorage.getItem(INVOICE_STORAGE_KEY)
    const invoiceMap: Record<string, Invoice[]> = allInvoices ? JSON.parse(allInvoices) : {}

    const userInvoices = invoiceMap[userId] || []
    invoiceMap[userId] = [invoice, ...userInvoices]

    localStorage.setItem(INVOICE_STORAGE_KEY, JSON.stringify(invoiceMap))
}
