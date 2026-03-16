import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import {
    Search,
    Shield,
    Activity,
    FileText,
    Scale,
    Landmark,
    Gavel,
    AlertTriangle,
    Plus,
    Clock,
    Users,
    Settings,
    CreditCard,
    Database,
    Cpu
} from 'lucide-react'
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { UserData, View, StoredUser } from '@/types'

// Mock chart data refined for Legal Context
const researchVolume = [
    { name: 'Mon', queries: 45, documents: 120 },
    { name: 'Tue', queries: 52, documents: 98 },
    { name: 'Wed', queries: 38, documents: 150 },
    { name: 'Thu', queries: 65, documents: 80 },
    { name: 'Fri', queries: 48, documents: 110 },
    { name: 'Sat', queries: 15, documents: 40 },
    { name: 'Sun', queries: 10, documents: 25 },
]

const recentMatters = [
    { id: 'M-2024-001', name: 'Railway Byelaws Compliance', client: 'Transport UK', status: 'Active', updated: '2h ago' },
    { id: 'M-2024-002', name: 'GDPR Data Audit', client: 'HealthStream Ltd', status: 'Review', updated: '5h ago' },
    { id: 'M-2024-003', name: 'Space Industry Act Inquiry', client: 'AstroOrbit', status: 'Drafting', updated: '1d ago' },
    { id: 'M-2024-004', name: 'Employee Contract Review', client: 'TechCorp', status: 'Completed', updated: '2d ago' },
]

import { config } from '@/config/env'
import { adminExtendedService } from '@/services/admin-extended'

const API_BASE_URL = config.api.baseUrl

const DashboardView = ({ user, onNavigate }: { user: StoredUser | null; onNavigate?: (view: View) => void }) => {
    const userId = user?.id
    const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'
    const [activeTab, setActiveTab] = useState<'overview' | 'administration'>('overview')
    const [userData, setUserData] = useState<UserData | null>(null)
    const [adminUsers, setAdminUsers] = useState<any[]>([])
    const [isAdminLoading, setIsAdminLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = localStorage.getItem('aegis_token')
                if (!token) {
                    setError('No authentication token found')
                    return
                }

                const response = await fetch(`${API_BASE_URL}/dashboard`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                })

                if (!response.ok) {
                    if (response.status === 401) {
                        setError('Your session has expired. Please log out and back in.')
                    } else {
                        throw new Error('Failed to fetch dashboard data')
                    }
                }

                const data = await response.json()
                setUserData(data)
            } catch (err) {
                console.error('Error fetching dashboard data:', err)
                if (!error) {
                    setError('Failed to load dashboard data. Please check your connection.')
                }
            }
        }

        const fetchAdminData = async () => {
            if (activeTab === 'administration') {
                setIsAdminLoading(true)
                try {
                    const data = await adminExtendedService.getAllUsers()
                    setAdminUsers(data.users || [])
                } catch (err) {
                    console.error('Error fetching admin data:', err)
                } finally {
                    setIsAdminLoading(false)
                }
            }
        }

        if (userId) {
            fetchDashboardData()
        }
        fetchAdminData()
    }, [userId, activeTab])

    const handleUpdatePlan = async (targetUserId: string, plan: string) => {
        try {
            await adminExtendedService.updateUserPlan(targetUserId, plan)
            // Refresh admin user list
            const data = await adminExtendedService.getAllUsers()
            setAdminUsers(data.users || [])
            alert(`Plan updated to ${plan} successfully`)
        } catch (err) {
            console.error('Failed to update plan:', err)
            alert('Failed to update plan')
        }
    }

    if (error) {
        return (
            <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-screen bg-[#09090b]">
                <div className="text-center text-red-400">
                    <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-80" />
                    <p className="font-serif text-lg">{error}</p>
                </div>
            </div>
        )
    }

    if (!userData) {
        return (
            <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-screen bg-[#09090b]">
                <div className="text-center">
                    <div className="relative w-16 h-16 mx-auto mb-6">
                        <div className="absolute inset-0 border-t-2 border-amber-600 rounded-full animate-spin"></div>
                        <Scale className="absolute inset-0 m-auto w-6 h-6 text-amber-600" />
                    </div>
                    <p className="text-slate-400 font-serif tracking-wide">Retrieving Chambers Data...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-8 w-full min-h-screen bg-[#09090b] text-slate-200 font-sans selection:bg-amber-900/30">
            {/* Enhanced Header */}
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 border-b border-slate-800 pb-6 lg:pb-10">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shadow-lg shadow-emerald-500/10">
                            <Landmark className="w-6 h-6 text-emerald-500" />
                        </div>
                        <h1 className="text-2xl sm:text-3xl lg:text-5xl font-merriweather font-black text-white tracking-tight">Sovereign Workspace</h1>
                    </div>
                    <p className="text-slate-400 font-inter font-light tracking-wide flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Authenticated Command Center | Node: <span className="text-emerald-500 font-mono">AEGIS-UK-01</span>
                    </p>
                </div>
                <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block">
                        <p className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-black">Data Residency</p>
                        <p className="text-xs text-slate-400 font-mono mt-1">London, United Kingdom</p>
                    </div>
                    <div className="h-10 w-px bg-slate-800 hidden sm:block" />
                    <div className="flex bg-[#121214] border border-slate-800 rounded-xl p-1">
                        <button
                            onClick={() => setActiveTab('overview')}
                            className={cn(
                                "px-4 py-2 rounded-lg text-xs font-bold transition-all",
                                activeTab === 'overview' ? "bg-emerald-500 text-slate-950" : "text-slate-400 hover:text-white"
                            )}
                        >
                            OVERVIEW
                        </button>
                        {isAdmin && (
                            <button
                                onClick={() => setActiveTab('administration')}
                                className={cn(
                                    "px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2",
                                    activeTab === 'administration' ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"
                                )}
                            >
                                <Settings className="w-3 h-3" />
                                ADMINISTRATION
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Dashboard Content Switcher */}
            {activeTab === 'overview' ? (
                <>
                    {/* Quick Actions Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { label: 'Start Research', icon: Search, desc: 'Query 400k+ Records', color: 'hover:border-blue-500/50 hover:bg-blue-500/5', view: 'chat' },
                            { label: 'SAR Automation', icon: Database, desc: 'Direct Article 15 Collation', color: 'hover:border-emerald-500/50 hover:bg-emerald-500/5', view: 'sar-automation' },
                            { label: 'Compliance Audit', icon: Shield, desc: 'UK & US Cross-Check', color: 'hover:border-blue-500/50 hover:bg-blue-500/5', view: 'policy-analysis' },
                            { label: 'Active Workflows', icon: Cpu, desc: 'Manage n8n Executions', color: 'hover:border-amber-500/50 hover:bg-amber-500/5', view: 'integrations' },
                            { label: 'Draft Document', icon: FileText, desc: 'Generate via Precedent', color: 'hover:border-purple-500/50 hover:bg-purple-500/5', view: 'policy-generator' },
                            { label: 'Case Law Search', icon: Gavel, desc: 'Find Relevant Judgments', color: 'hover:border-slate-500/50 hover:bg-slate-500/5', view: 'chat' }
                        ].map((action, i) => (
                            <button
                                key={i}
                                className={`flex flex-col items-start p-4 rounded-xl border border-slate-800 bg-[#121214] transition-all group ${action.color}`}
                                onClick={() => {
                                    if (onNavigate) {
                                        onNavigate(action.view as View);
                                    }
                                }}
                            >
                                <div className="p-2 rounded-lg bg-[#18181b] mb-3 group-hover:scale-110 transition-transform">
                                    <action.icon className="w-5 h-5 text-slate-400 group-hover:text-slate-200" />
                                </div>
                                <span className="text-sm font-medium text-slate-200">{action.label}</span>
                                <span className="text-[10px] text-slate-500 mt-1">{action.desc}</span>
                            </button>
                        ))}
                    </div>

                    {/* Live Harvest Indicator - Zenith Phase */}
                    <div className="flex items-center gap-4 p-3 px-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 backdrop-blur-sm shadow-[0_0_20px_rgba(245,158,11,0.15)] relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 to-transparent animate-pulse" />
                        <div className="relative flex h-3 w-3">
                            <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></div>
                            <div className="relative inline-flex rounded-full h-3 w-3 bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,1)]" />
                        </div>
                        <div className="flex-1 min-w-0 relative z-10">
                            <p className="text-xs font-serif text-amber-100 tracking-wide">
                                <span className="font-bold text-amber-500 uppercase mr-2 tracking-widest text-[10px] animate-pulse">Sovereign Zenith (Phase 4):</span>
                                32B ENGINE ACTIVE | 82,215 Master Legal Records Synchronized (UK & US Federal Ground Truth)
                            </p>
                        </div>
                        <div className="hidden sm:flex items-center gap-2 relative z-10">
                            <div className="h-1.5 w-32 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
                                <div className="h-full bg-gradient-to-r from-amber-600 to-amber-400 w-full animate-shimmer shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
                            </div>
                            <span className="text-[10px] font-mono text-amber-500 font-bold uppercase tracking-tighter">Zenith Logic Matched</span>
                        </div>
                    </div>

                    {/* Main Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-6">
                        {[
                            { label: 'Zenith Intelligence', value: '82,215', unit: 'Citations', tag: '32B EXPERT', color: 'emerald', progress: 100 },
                            { label: 'Digital Moat', value: '100%', unit: 'Local', tag: 'SECURE', color: 'blue', progress: 100 },
                            { label: 'Adherence', value: `${userData.complianceScore}%`, unit: 'Accuracy', tag: '+2.1%', color: 'emerald', progress: 98.8 },
                            { label: 'Global Bridge', value: '2,542', unit: 'US Authority', tag: 'US FEDERAL', color: 'purple', progress: 91 }
                        ].map((stat, i) => (
                            <div key={i} className="premium-card p-4 sm:p-6 !rounded-2xl border-white/[0.03]">
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{stat.label}</p>
                                        <h3 className="text-3xl font-merriweather font-black text-white mt-1 whitespace-nowrap">
                                            {stat.value} <span className="text-[10px] font-inter font-bold text-slate-500 tracking-normal ml-1">{stat.unit}</span>
                                        </h3>
                                    </div>
                                    <div className={cn(
                                        "p-1 px-2 rounded-lg text-[9px] font-black tracking-widest border",
                                        `bg-${stat.color}-500/10 text-${stat.color}-500 border-${stat.color}-500/20`
                                    )}>{stat.tag}</div>
                                </div>
                                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-white/[0.02]">
                                    <div
                                        className={cn("h-full transition-all duration-1000 delay-300", `bg-${stat.color}-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]`)}
                                        style={{ width: `${stat.progress}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Split View: Research Volume & Recent Matters */}
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 pb-8">

                        {/* Left: Research Volume Chart */}
                        <div className="xl:col-span-2">
                            <Card className="bg-[#121214] border-slate-800 h-full">
                                <CardHeader className="border-b border-slate-800 pb-4 pt-6 px-4 sm:px-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <Activity className="w-4 h-4 text-slate-400" />
                                                <CardTitle className="text-slate-100 font-serif font-medium text-lg">Knowledge Retrieval</CardTitle>
                                            </div>
                                            <CardDescription className="text-slate-500 text-xs">Queries vs. Documents Analyzed (7 Day View)</CardDescription>
                                        </div>
                                        <Select defaultValue="7days">
                                            <SelectTrigger className="w-32 bg-[#18181b] border-slate-700 text-slate-300 h-9 text-xs focus:ring-amber-500/20">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="bg-[#18181b] border-slate-700 text-slate-300">
                                                <SelectItem value="7days">7 Days</SelectItem>
                                                <SelectItem value="30days">30 Days</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-6">
                                    <div className="h-[300px] w-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={researchVolume}>
                                                <defs>
                                                    <linearGradient id="colorQueries" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#d97706" stopOpacity={0.2} />
                                                        <stop offset="95%" stopColor="#d97706" stopOpacity={0} />
                                                    </linearGradient>
                                                    <linearGradient id="colorDocs" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.2} />
                                                        <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                                <XAxis dataKey="name" stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} dy={10} />
                                                <YAxis stroke="#52525b" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                                                <Tooltip
                                                    contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '4px' }}
                                                    labelStyle={{ color: '#a1a1aa' }}
                                                    itemStyle={{ fontSize: '12px' }}
                                                />
                                                <Area type="monotone" dataKey="queries" name="Queries" stroke="#d97706" fillOpacity={1} fill="url(#colorQueries)" strokeWidth={2} />
                                                <Area type="monotone" dataKey="documents" name="Docs Analyzed" stroke="#2563eb" fillOpacity={1} fill="url(#colorDocs)" strokeWidth={2} />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Right: Recent Matters List */}
                        <div className="space-y-6">
                            <Card className="bg-[#121214] border-slate-800 h-full flex flex-col">
                                <CardHeader className="border-b border-slate-800 pb-4 pt-6 px-6 flex flex-row items-center justify-between shrink-0">
                                    <CardTitle className="text-slate-100 font-serif font-medium text-lg">Active Matters</CardTitle>
                                    <Button variant="ghost" size="sm" className="text-xs text-amber-500 hover:text-amber-400 hover:bg-amber-500/10 p-0 h-auto px-2 py-1">View All</Button>
                                </CardHeader>
                                <CardContent className="pt-0 flex-1 overflow-hidden flex flex-col">
                                    <div className="flex-1 overflow-y-auto">
                                        <div className="divide-y divide-slate-800/50">
                                            {recentMatters.map((matter) => (
                                                <div key={matter.id} className="py-4 hover:bg-[#18181b] transition-colors -mx-4 px-4 sm:-mx-6 sm:px-6 cursor-pointer group">
                                                    <div className="flex justify-between items-start mb-1">
                                                        <h4 className="text-sm font-medium text-slate-200 group-hover:text-amber-50 transition-colors">{matter.name}</h4>
                                                        <span className={`text-[10px] px-1.5 py-0.5 rounded border uppercase tracking-widest font-bold ${matter.status === 'Active' ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' :
                                                            matter.status === 'Review' ? 'text-amber-500 bg-amber-500/10 border-amber-500/20' :
                                                                'text-slate-500 bg-slate-800 border-slate-700'
                                                            }`}>{matter.status}</span>
                                                    </div>
                                                    <div className="flex justify-between items-center">
                                                        <p className="text-xs text-slate-500 font-mono tracking-tight">{matter.client} • {matter.id}</p>
                                                        <span className="text-[10px] text-slate-600 flex items-center gap-1">
                                                            <Clock className="w-3 h-3" /> {matter.updated}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="mt-auto pt-4 border-t border-slate-800 shrink-0">
                                        <h5 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                                            <AlertTriangle className="w-3 h-3" />
                                            Statutory Alerts
                                        </h5>
                                        <div className="space-y-3">
                                            {userData.alerts.slice(0, 2).map((alert) => (
                                                <div key={alert.id} className="flex gap-3 items-start group cursor-pointer hover:bg-slate-800/50 -mx-2 p-2 rounded transition-colors">
                                                    <div className="mt-1 min-w-[6px] h-1.5 rounded-full bg-red-500 ring-2 ring-red-500/20" />
                                                    <div>
                                                        <p className="text-xs text-slate-300 font-medium leading-tight group-hover:text-amber-50 transition-colors">{alert.title}</p>
                                                        <p className="text-[10px] text-slate-600 mt-0.5 font-mono">{alert.date} • {alert.category}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </>
            ) : (
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-merriweather font-black text-white">Chambers Administration</h2>
                            <p className="text-slate-400 text-sm mt-1">Manage users, access levels, and subscription tiers</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input
                                    type="text"
                                    placeholder="Search practitioners..."
                                    className="bg-[#121214] border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-amber-500/50 w-64"
                                />
                            </div>
                        </div>
                    </div>

                    <Card className="bg-[#121214] border-slate-800">
                        <CardHeader className="border-b border-slate-800">
                            <div className="flex items-center gap-2">
                                <Users className="w-5 h-5 text-amber-500" />
                                <CardTitle className="text-lg">User Directory</CardTitle>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-slate-800/50 text-[10px] uppercase tracking-widest text-slate-500 font-black">
                                            <th className="px-6 py-4">Practitioner</th>
                                            <th className="px-6 py-4">Role</th>
                                            <th className="px-6 py-4">Current Plan</th>
                                            <th className="px-6 py-4">Subscription Management</th>
                                            <th className="px-6 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800/50">
                                        {isAdminLoading ? (
                                            <tr>
                                                <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">
                                                    Fetching records from central vault...
                                                </td>
                                            </tr>
                                        ) : adminUsers.map((user) => (
                                            <tr key={user.id} className="hover:bg-white/[0.02] transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <p className="text-sm font-medium text-slate-200">{user.name || 'N/A'}</p>
                                                        <p className="text-xs text-slate-500 font-mono">{user.email}</p>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={cn(
                                                        "text-[9px] px-2 py-0.5 rounded border font-black tracking-widest uppercase",
                                                        user.role === 'ADMIN' || user.role === 'SUPER_ADMIN' ? "text-amber-500 border-amber-500/20 bg-amber-500/5" : "text-slate-400 border-slate-700 bg-slate-800/50"
                                                    )}>
                                                        {user.role}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={cn(
                                                        "text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1.5 w-fit",
                                                        user.plan === 'ENTERPRISE' ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" :
                                                            user.plan === 'PROFESSIONAL' ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                                                                "bg-slate-800 text-slate-400 border border-slate-700"
                                                    )}>
                                                        <CreditCard className="w-3 h-3" />
                                                        {user.plan || 'STARTER'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex gap-1">
                                                        {['STARTER', 'PROFESSIONAL', 'ENTERPRISE'].map((p) => (
                                                            <button
                                                                key={p}
                                                                onClick={() => handleUpdatePlan(user.id, p)}
                                                                disabled={user.plan === p}
                                                                className={cn(
                                                                    "px-3 py-1 rounded text-[10px] font-black transition-all",
                                                                    user.plan === p
                                                                        ? "bg-slate-800 text-slate-600 border border-slate-700 cursor-default"
                                                                        : "bg-slate-900 text-slate-400 border border-slate-800 hover:border-amber-500/30 hover:text-amber-500"
                                                                )}
                                                            >
                                                                {p.slice(0, 3)}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-slate-500 hover:text-white">
                                                        <Plus className="w-4 h-4 rotate-45" />
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}

export default DashboardView
