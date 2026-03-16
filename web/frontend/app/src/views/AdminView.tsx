import { useState, useEffect } from 'react'
import {
    Activity,
    Clock,
    Zap,
    Cpu,
    Users,
    Brain,
    Globe,
    Shield,
    Loader2,
    Crown,
    Settings,
    UserPlus,
    PenTool,
    Trash2,
    Database,
    CreditCard,
    Filter,
    MoreVertical,
    CheckCircle2,
    XCircle,
    PauseCircle,
    PlayCircle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { getSystemData, getUsers } from '@/utils/localStorage'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const AdminView = () => {
    const [systemHealth, setSystemHealth] = useState<any>(null)
    const [allUsers, setAllUsers] = useState<any[]>([])
    const [subscriptions, setSubscriptions] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('overview')

    // User management states
    const [selectedUser, setSelectedUser] = useState<any>(null)
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
    const [actionLoading, setActionLoading] = useState(false)

    // Form states
    const [editRole, setEditRole] = useState('')
    const [editStatus, setEditStatus] = useState('')
    const [newAdminEmail, setNewAdminEmail] = useState('')
    const [newAdminPassword, setNewAdminPassword] = useState('')
    const [newAdminName, setNewAdminName] = useState('')
    const [newAdminRole, setNewAdminRole] = useState<'ADMIN' | 'SUPER_ADMIN'>('ADMIN')

    const fetchAdminData = async () => {
        try {
            setIsLoading(true)

            // Import admin service dynamically
            // In the new project, we use absolute paths or aliases
            const { adminService } = await import('@/services/admin')

            // Fetch all admin data in parallel
            const [healthData, usersData, subsData] = await Promise.all([
                adminService.getSystemHealth(),
                adminService.getUsers({ limit: 100 }),
                adminService.getSubscriptions({ limit: 100 })
            ])

            setSystemHealth(healthData)
            setAllUsers(usersData.users)
            setSubscriptions(subsData.subscriptions)
        } catch (err) {
            console.error('Failed to fetch admin data:', err)

            // Fallback to mock data if API fails
            const data = getSystemData()
            setSystemHealth({
                status: data.systemHealth.status,
                uptime: data.systemHealth.uptime,
                latency: data.systemHealth.latency,
                metrics: {
                    totalUsers: data.totalUsers,
                    activeUsers: Math.floor(data.totalUsers * 0.7),
                    recentActivity: 0,
                    memory: { used: 27, total: 42, percentage: 64 },
                    cpu: { percentage: 45 },
                    storage: { percentage: 82 }
                }
            })
            setAllUsers(getUsers())
            setSubscriptions([])
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchAdminData()
    }, [])

    const handleEditUser = (user: any) => {
        setSelectedUser(user)
        setEditRole(user.role)
        setEditStatus(user.status || 'ACTIVE')
        setIsEditDialogOpen(true)
    }

    const handleSaveEdit = async () => {
        if (!selectedUser) return

        setActionLoading(true)
        try {
            const { adminService } = await import('@/services/admin')

            // Update role if changed
            if (editRole !== selectedUser.role) {
                await adminService.updateUserRole(selectedUser.id, editRole)
            }

            // Update status if changed
            if (editStatus !== selectedUser.status) {
                await adminService.updateUserStatus(selectedUser.id, editStatus)
            }

            // Refresh user list
            await fetchAdminData()
            setIsEditDialogOpen(false)
            setSelectedUser(null)
        } catch (err) {
            console.error('Failed to update user:', err)
            alert('Failed to update user: ' + (err instanceof Error ? err.message : 'Unknown error'))
        } finally {
            setActionLoading(false)
        }
    }

    const handleDeleteUser = (user: any) => {
        setSelectedUser(user)
        setIsDeleteDialogOpen(true)
    }

    const handleConfirmDelete = async () => {
        if (!selectedUser) return

        setActionLoading(true)
        try {
            const { adminService } = await import('@/services/admin')
            await adminService.deleteUser(selectedUser.id)

            // Refresh user list
            await fetchAdminData()
            setIsDeleteDialogOpen(false)
            setSelectedUser(null)
        } catch (err) {
            console.error('Failed to delete user:', err)
            alert('Failed to delete user: ' + (err instanceof Error ? err.message : 'Unknown error'))
        } finally {
            setActionLoading(false)
        }
    }

    const handleUpdateSubscription = async (id: string, action: 'cancel' | 'pause' | 'resume') => {
        setActionLoading(true)
        try {
            const { adminService } = await import('@/services/admin')
            await adminService.updateSubscriptionStatus(id, action)
            await fetchAdminData()
        } catch (err) {
            console.error('Failed to update subscription:', err)
            alert('Failed to update subscription: ' + (err instanceof Error ? err.message : 'Unknown error'))
        } finally {
            setActionLoading(false)
        }
    }

    const handleCreateAdmin = async () => {
        if (!newAdminEmail || !newAdminPassword || !newAdminName) {
            alert('Please fill in all fields')
            return
        }

        setActionLoading(true)
        try {
            const { adminService } = await import('@/services/admin')
            await adminService.createAdminUser({
                email: newAdminEmail,
                password: newAdminPassword,
                name: newAdminName,
                role: newAdminRole
            })

            // Refresh user list
            await fetchAdminData()
            setIsCreateDialogOpen(false)
            setNewAdminEmail('')
            setNewAdminPassword('')
            setNewAdminName('')
            setNewAdminRole('ADMIN')
        } catch (err) {
            console.error('Failed to create admin:', err)
            alert('Failed to create admin: ' + (err instanceof Error ? err.message : 'Unknown error'))
        } finally {
            setActionLoading(false)
        }
    }

    if (isLoading || !systemHealth) {
        return (
            <div className="p-4 sm:p-6 lg:p-8 flex items-center justify-center min-h-[50vh]">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mx-auto mb-4" />
                    <p className="text-slate-400">Loading admin dashboard...</p>
                </div>
            </div>
        )
    }

    // Get system data for agents (fallback to mock data)
    const systemData = getSystemData()

    return (
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 w-full">
            {/* Enhanced Header */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div>
                    <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">Admin Command Center</h1>
                    <p className="text-slate-400">Monitor System Health and Manage Platform</p>
                </div>
                <div className="flex items-center gap-3">
                    <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20 px-4 py-2">
                        <Crown className="w-4 h-4 mr-2" />
                        Admin Access
                    </Badge>
                </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="bg-slate-900/50 border border-slate-800 p-1 mb-6 w-full flex overflow-x-auto custom-scrollbar whitespace-nowrap justify-start lg:justify-center">
                    <TabsTrigger value="overview" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 px-3 sm:px-6 text-xs sm:text-sm">Overview</TabsTrigger>
                    <TabsTrigger value="users" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 px-3 sm:px-6 text-xs sm:text-sm">Users</TabsTrigger>
                    <TabsTrigger value="subscriptions" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 px-3 sm:px-6 text-xs sm:text-sm">Subscriptions</TabsTrigger>
                    <TabsTrigger value="analytics" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 px-3 sm:px-6 text-xs sm:text-sm">Analytics</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
                        {/* Main Stats Column */}
                        <div className="xl:col-span-3 space-y-6">
                            {/* System Health Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                                <Card className="glass border-slate-800/50 hover:border-emerald-500/30 transition-all card-hover">
                                    <CardContent className="p-4 sm:p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                                <Activity className="w-5 h-5 sm:w-6 h-6 text-emerald-500" />
                                            </div>
                                            <div className={`w-3 h-3 rounded-full ${systemHealth.status === 'healthy' ? 'bg-emerald-500' : 'bg-red-500'} animate-pulse`} />
                                        </div>
                                        <p className="text-xs sm:text-sm text-slate-400 mb-1">System Status</p>
                                        <p className="text-xl sm:text-2xl font-bold text-white capitalize">{systemHealth.status}</p>
                                    </CardContent>
                                </Card>

                                <Card className="glass border-slate-800/50 hover:border-blue-500/30 transition-all card-hover">
                                    <CardContent className="p-4 sm:p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                                                <Clock className="w-5 h-5 sm:w-6 h-6 text-blue-500" />
                                            </div>
                                            <Badge className="bg-blue-500/10 text-blue-400 text-[10px] sm:text-xs">Live</Badge>
                                        </div>
                                        <p className="text-xs sm:text-sm text-slate-400 mb-1">Uptime</p>
                                        <p className="text-xl sm:text-2xl font-bold text-white">{systemHealth.uptime}</p>
                                    </CardContent>
                                </Card>

                                <Card className="glass border-slate-800/50 hover:border-amber-500/30 transition-all card-hover">
                                    <CardContent className="p-4 sm:p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                                                <Zap className="w-5 h-5 sm:w-6 h-6 text-amber-500" />
                                            </div>
                                            <Badge className="bg-amber-500/10 text-amber-400 text-[10px] sm:text-xs">Fast</Badge>
                                        </div>
                                        <p className="text-xs sm:text-sm text-slate-400 mb-1">Avg Latency</p>
                                        <p className="text-xl sm:text-2xl font-bold text-white">{systemHealth.latency}</p>
                                    </CardContent>
                                </Card>

                                <Card className="glass border-slate-800/50 hover:border-purple-500/30 transition-all card-hover">
                                    <CardContent className="p-4 sm:p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
                                                <Cpu className="w-5 h-5 sm:w-6 h-6 text-purple-500" />
                                            </div>
                                            <Badge className="bg-purple-500/10 text-purple-400 text-[10px] sm:text-xs">{systemHealth.metrics.cpu.percentage}%</Badge>
                                        </div>
                                        <p className="text-xs sm:text-sm text-slate-400 mb-1">CPU Load</p>
                                        <p className="text-xl sm:text-2xl font-bold text-white">{systemHealth.metrics.cpu.percentage}%</p>
                                    </CardContent>
                                </Card>

                                <Card className="glass border-slate-800/50 hover:border-cyan-500/30 transition-all card-hover">
                                    <CardContent className="p-4 sm:p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                                                <Users className="w-5 h-5 sm:w-6 h-6 text-cyan-500" />
                                            </div>
                                            <Badge className="bg-cyan-500/10 text-cyan-400 text-[10px] sm:text-xs">{systemHealth.metrics.activeUsers}/{systemHealth.metrics.totalUsers}</Badge>
                                        </div>
                                        <p className="text-xs sm:text-sm text-slate-400 mb-1">Active Users</p>
                                        <p className="text-xl sm:text-2xl font-bold text-white">{systemHealth.metrics.activeUsers}</p>
                                    </CardContent>
                                </Card>

                                <Card className="glass border-slate-800/50 hover:border-amber-500/30 transition-all card-hover">
                                    <CardContent className="p-4 sm:p-6">
                                        <div className="flex items-center justify-between mb-4">
                                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                                                <Database className="w-5 h-5 sm:w-6 h-6 text-amber-500" />
                                            </div>
                                            <Badge className={cn(
                                                "text-[10px] sm:text-xs",
                                                systemHealth?.metrics?.engine?.gpu?.active
                                                    ? "bg-emerald-500/10 text-emerald-400"
                                                    : "bg-red-500/10 text-red-500"
                                            )}>
                                                {systemHealth?.metrics?.engine?.gpu?.active ? 'ZENITH ONLINE' : 'ENGINE OFFLINE'}
                                            </Badge>
                                        </div>
                                        <p className="text-xs sm:text-sm text-slate-400 mb-1">GPU VRAM (L40S)</p>
                                        <div className="flex items-baseline gap-2">
                                            <p className="text-xl sm:text-2xl font-bold text-white">
                                                {systemHealth?.metrics?.engine?.gpu?.vram_used || 0}
                                                <span className="text-[10px] text-slate-500 ml-1">GB</span>
                                            </p>
                                            <p className="text-xs text-slate-500 font-medium">/ 48GB</p>
                                        </div>
                                        <div className="mt-3 w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-amber-500 transition-all duration-1000"
                                                style={{ width: `${(systemHealth?.metrics?.engine?.gpu?.vram_used / 48) * 100 || 0}%` }}
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>

                            <Card className="glass border-slate-800/50">
                                <CardHeader>
                                    <CardTitle className="text-white flex items-center gap-2">
                                        <Brain className="w-5 h-5 text-blue-400" /> Swarm Agent Status
                                    </CardTitle>
                                    <CardDescription className="text-slate-400">Real-time monitoring of all AI agents</CardDescription>
                                </CardHeader>
                                <CardContent className="p-4 sm:p-6">
                                    <div className="space-y-3">
                                        {systemData.agents.map((agent: any, i: number) => (
                                            <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 rounded-lg bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all gap-3">
                                                <div className="flex items-center gap-4 flex-1">
                                                    <div className={`w-3 h-3 rounded-full ${agent.status === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
                                                    <div className="flex-1">
                                                        <p className="text-slate-200 font-medium text-sm sm:text-base">{agent.name}</p>
                                                        <p className="text-[10px] text-slate-500 mt-0.5">Status: {agent.status}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center justify-between sm:justify-end gap-6">
                                                    <div className="text-right">
                                                        <p className="text-base sm:text-lg font-bold text-white">{agent.queries_processed.toLocaleString()}</p>
                                                        <p className="text-[10px] text-slate-500">Operations</p>
                                                    </div>
                                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-slate-400 hover:text-white">
                                                        <Settings className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar Column */}
                        <div className="space-y-6">
                            <Card className="glass border-slate-800/50">
                                <CardHeader>
                                    <CardTitle className="text-white flex items-center gap-2 text-sm uppercase tracking-widest font-black">
                                        <Globe className="w-5 h-5 text-emerald-400" /> Delta Harvester
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="p-4 rounded-xl bg-emerald-900/10 border border-emerald-500/20">
                                            <div className="flex items-center justify-between mb-3">
                                                <p className="text-emerald-400 font-black text-xs uppercase tracking-widest">Status: {systemData.harvester.status.toUpperCase()}</p>
                                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                            </div>
                                            <p className="text-slate-500 text-[10px] uppercase font-bold mb-4 tracking-wider">Last Sync: {new Date(systemData.harvester.last_sync).toLocaleString()}</p>
                                            <Button variant="outline" className="w-full border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 text-xs font-black uppercase tracking-widest">
                                                <Zap className="w-4 h-4 mr-2" />
                                                Force Sync Now
                                            </Button>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-800 text-center">
                                                <p className="text-2xl font-black text-white">{systemData.harvester.nodes_updated}</p>
                                                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-1">Nodes Updated</p>
                                            </div>
                                            <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-800 text-center">
                                                <p className="text-2xl font-black text-white">2.1</p>
                                                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-1">Graph Ver</p>
                                            </div>
                                        </div>

                                        <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-800">
                                            <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em] mb-3">Knowledge Base</p>
                                            <div className="space-y-3">
                                                <div className="flex justify-between text-xs">
                                                    <span className="text-slate-400 font-medium">DPA 2018</span>
                                                    <span className="text-white font-black tracking-tighter">7,500+</span>
                                                </div>
                                                <div className="flex justify-between text-xs">
                                                    <span className="text-slate-400 font-medium">GDPR Articles</span>
                                                    <span className="text-white font-black tracking-tighter">2,300+</span>
                                                </div>
                                                <div className="flex justify-between text-xs">
                                                    <span className="text-slate-400 font-medium">ICO Guidance</span>
                                                    <span className="text-white font-black tracking-tighter">1,200+</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="glass border-slate-800/50">
                                <CardHeader>
                                    <CardTitle className="text-white flex items-center gap-2 text-sm uppercase tracking-widest font-black">
                                        <Shield className="w-5 h-5 text-blue-400" /> System Metrics
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-5">
                                        <div>
                                            <div className="flex justify-between text-[10px] uppercase font-black tracking-widest mb-2">
                                                <span className="text-slate-500">Memory Usage</span>
                                                <span className="text-white">{systemHealth.metrics.memory.percentage}%</span>
                                            </div>
                                            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full" style={{ width: `${systemHealth.metrics.memory.percentage}%` }} />
                                            </div>
                                        </div>
                                        <div>
                                            <div className="flex justify-between text-[10px] uppercase font-black tracking-widest mb-2">
                                                <span className="text-slate-500">CPU Load</span>
                                                <span className="text-white">{systemHealth.metrics.cpu.percentage}%</span>
                                            </div>
                                            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                <div className="h-full bg-gradient-to-r from-emerald-500 to-green-500 rounded-full" style={{ width: `${systemHealth.metrics.cpu.percentage}%` }} />
                                            </div>
                                        </div>
                                        <div>
                                            <div className="flex justify-between text-[10px] uppercase font-black tracking-widest mb-2">
                                                <span className="text-slate-500">Storage</span>
                                                <span className="text-white">{systemHealth.metrics.storage.percentage}%</span>
                                            </div>
                                            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                                <div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" style={{ width: `${systemHealth.metrics.storage.percentage}%` }} />
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="users" className="space-y-6">
                    {/* User Management Table content here... but wait, I should move the table into this tab */}
                    <Card className="glass border-slate-800/50">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-white flex items-center gap-2">
                                        <Users className="w-5 h-5 text-slate-400" /> User Access Management
                                    </CardTitle>
                                    <CardDescription className="text-slate-400 mt-1">
                                        Manage user roles, permissions, and access
                                    </CardDescription>
                                </div>
                                <Button
                                    onClick={() => setIsCreateDialogOpen(true)}
                                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-900"
                                >
                                    <UserPlus className="w-4 h-4 mr-2" />
                                    Create Admin
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-slate-800 text-left text-xs uppercase tracking-wider">
                                            <th className="py-3 px-4 text-slate-400 font-black">User</th>
                                            <th className="py-3 px-4 text-slate-400 font-black">Role</th>
                                            <th className="py-3 px-4 text-slate-400 font-black">Status</th>
                                            <th className="py-3 px-4 text-slate-400 font-black">Last Active</th>
                                            <th className="py-3 px-4 text-slate-400 font-black text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allUsers.map((user) => (
                                            <tr key={user.id} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                                                <td className="py-3 px-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 flex items-center justify-center text-[10px] font-black text-white">
                                                            {user.name.split(' ').map((n: string) => n[0]).join('')}
                                                        </div>
                                                        <div>
                                                            <p className="text-slate-200 font-bold text-sm tracking-tight">{user.name}</p>
                                                            <p className="text-[10px] text-slate-500 font-medium">{user.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <Badge variant="outline" className={
                                                        user.role === 'SUPER_ADMIN' ? 'border-purple-500/50 text-purple-400 bg-purple-500/5' :
                                                            user.role === 'ADMIN' ? 'border-blue-500/50 text-blue-400 bg-blue-500/5' :
                                                                'border-slate-700 text-slate-400'
                                                    }>
                                                        {user.role}
                                                    </Badge>
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`w-1.5 h-1.5 rounded-full ${user.status === 'ACTIVE' || user.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                                        <span className="text-slate-400 text-xs font-medium uppercase tracking-widest">{user.status}</span>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4 text-slate-500 text-xs font-medium">
                                                    {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : 'Never'}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 w-8 p-0 text-slate-400 hover:text-white"
                                                            onClick={() => handleEditUser(user)}
                                                        >
                                                            <PenTool className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-8 w-8 p-0 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                                                            onClick={() => handleDeleteUser(user)}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="subscriptions" className="space-y-6">
                    <Card className="glass border-slate-800/50">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-white flex items-center gap-2">
                                        <CreditCard className="w-5 h-5 text-emerald-400" /> Subscription Management
                                    </CardTitle>
                                    <CardDescription className="text-slate-400 mt-1">
                                        Manage user subscriptions, plans, and billing status
                                    </CardDescription>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="sm" className="border-slate-700 text-slate-300">
                                        <Filter className="w-4 h-4 mr-2" /> Filter
                                    </Button>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="border-slate-800 hover:bg-transparent">
                                            <TableHead className="text-slate-400 font-black uppercase text-xs">User</TableHead>
                                            <TableHead className="text-slate-400 font-black uppercase text-xs">Plan</TableHead>
                                            <TableHead className="text-slate-400 font-black uppercase text-xs">Status</TableHead>
                                            <TableHead className="text-slate-400 font-black uppercase text-xs">Amount</TableHead>
                                            <TableHead className="text-slate-400 font-black uppercase text-xs">Billing Period End</TableHead>
                                            <TableHead className="text-right text-slate-400 font-black uppercase text-xs">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {subscriptions.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={6} className="text-center py-8 text-slate-500">
                                                    No subscriptions found
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            subscriptions.map((sub) => (
                                                <TableRow key={sub.id} className="border-slate-800/50 hover:bg-slate-800/30">
                                                    <TableCell className="py-4">
                                                        <div className="flex flex-col">
                                                            <span className="text-slate-200 font-bold text-sm tracking-tight">{sub.users?.name || 'Unknown'}</span>
                                                            <span className="text-[10px] text-slate-500 font-medium">{sub.users?.email || 'No email'}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline" className={cn(
                                                            "font-black tracking-widest text-[10px]",
                                                            sub.plan === 'ENTERPRISE' ? 'border-purple-500/50 text-purple-400 bg-purple-500/5' :
                                                                sub.plan === 'PROFESSIONAL' ? 'border-blue-500/50 text-blue-400 bg-blue-500/5' :
                                                                    'border-emerald-500/50 text-emerald-400 bg-emerald-500/5'
                                                        )}>
                                                            {sub.plan}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge className={cn(
                                                            "rounded-full px-3 py-0.5 text-[10px] font-black uppercase tracking-widest",
                                                            sub.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                                                                sub.status === 'CANCELLED' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                                                                    'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                                                        )}>
                                                            {sub.status}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-slate-300 font-medium font-mono text-sm">
                                                        {sub.currency === 'GBP' ? '£' : '$'}{sub.amount?.toFixed(2) || '0.00'}
                                                    </TableCell>
                                                    <TableCell className="text-slate-500 text-xs">
                                                        {sub.current_period_end ? new Date(sub.current_period_end).toLocaleDateString() : 'N/A'}
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" className="h-8 w-8 p-0 text-slate-400">
                                                                    <MoreVertical className="w-4 h-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end" className="bg-slate-900 border-slate-800 text-white">
                                                                {sub.status === 'ACTIVE' ? (
                                                                    <>
                                                                        <DropdownMenuItem onClick={() => handleUpdateSubscription(sub.id, 'pause')} className="cursor-pointer hover:bg-slate-800">
                                                                            <PauseCircle className="w-4 h-4 mr-2 text-amber-500" /> Pause Subscription
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem onClick={() => handleUpdateSubscription(sub.id, 'cancel')} className="cursor-pointer hover:bg-slate-800 text-red-500">
                                                                            <XCircle className="w-4 h-4 mr-2" /> Cancel Subscription
                                                                        </DropdownMenuItem>
                                                                    </>
                                                                ) : sub.status === 'PAUSED' ? (
                                                                    <DropdownMenuItem onClick={() => handleUpdateSubscription(sub.id, 'resume')} className="cursor-pointer hover:bg-slate-800">
                                                                        <PlayCircle className="w-4 h-4 mr-2 text-emerald-500" /> Resume Subscription
                                                                    </DropdownMenuItem>
                                                                ) : (
                                                                    <DropdownMenuItem onClick={() => handleUpdateSubscription(sub.id, 'resume')} className="cursor-pointer hover:bg-slate-800">
                                                                        <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-500" /> Reactivate
                                                                    </DropdownMenuItem>
                                                                )}
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="analytics" className="space-y-6">
                    <Card className="glass border-slate-800/50">
                        <CardHeader>
                            <CardTitle className="text-white">Revenue & Growth Analytics</CardTitle>
                            <CardDescription className="text-slate-400">Advanced Platform performance metrics (Coming Soon)</CardDescription>
                        </CardHeader>
                        <CardContent className="h-64 flex items-center justify-center border-t border-slate-800/50 mt-4">
                            <div className="text-center">
                                <Zap className="w-12 h-12 text-blue-500/20 mx-auto mb-4" />
                                <p className="text-slate-500">Analytics dashboard is currently being calculated.</p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Edit User Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="bg-slate-900 border-slate-800 text-white">
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Update user role and status for {selectedUser?.name}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="role" className="text-slate-300">Role</Label>
                            <Select value={editRole} onValueChange={setEditRole}>
                                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-800 border-slate-700">
                                    <SelectItem value="USER" className="text-white">USER</SelectItem>
                                    <SelectItem value="ADMIN" className="text-white">ADMIN</SelectItem>
                                    <SelectItem value="SUPER_ADMIN" className="text-white">SUPER_ADMIN</SelectItem>
                                    <SelectItem value="EDITOR" className="text-white">EDITOR</SelectItem>
                                    <SelectItem value="VIEWER" className="text-white">VIEWER</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="status" className="text-slate-300">Status</Label>
                            <Select value={editStatus} onValueChange={setEditStatus}>
                                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-800 border-slate-700">
                                    <SelectItem value="ACTIVE" className="text-white">ACTIVE</SelectItem>
                                    <SelectItem value="INACTIVE" className="text-white">INACTIVE</SelectItem>
                                    <SelectItem value="SUSPENDED" className="text-white">SUSPENDED</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsEditDialogOpen(false)}
                            className="border-slate-700 text-slate-300 hover:bg-slate-800"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSaveEdit}
                            disabled={actionLoading}
                            className="bg-emerald-500 hover:bg-emerald-600 text-slate-900"
                        >
                            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete User Dialog */}
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogContent className="bg-slate-900 border-slate-800 text-white">
                    <DialogHeader>
                        <DialogTitle>Delete User</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Are you sure you want to delete {selectedUser?.name}? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                            <p className="text-sm text-red-400">
                                <strong>Warning:</strong> This will permanently delete the user account and all associated data.
                            </p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteDialogOpen(false)}
                            className="border-slate-700 text-slate-300 hover:bg-slate-800"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleConfirmDelete}
                            disabled={actionLoading}
                            className="bg-red-500 hover:bg-red-600 text-white"
                        >
                            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete User'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Create Admin Dialog */}
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogContent className="bg-slate-900 border-slate-800 text-white">
                    <DialogHeader>
                        <DialogTitle>Create Admin User</DialogTitle>
                        <DialogDescription className="text-slate-400">
                            Create a new admin or super admin user account
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="name" className="text-slate-300">Full Name</Label>
                            <Input
                                id="name"
                                value={newAdminName}
                                onChange={(e) => setNewAdminName(e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                                placeholder="John Doe"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-slate-300">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={newAdminEmail}
                                onChange={(e) => setNewAdminEmail(e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                                placeholder="admin@example.com"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-slate-300">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={newAdminPassword}
                                onChange={(e) => setNewAdminPassword(e.target.value)}
                                className="bg-slate-800 border-slate-700 text-white"
                                placeholder="••••••••"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="adminRole" className="text-slate-300">Role</Label>
                            <Select value={newAdminRole} onValueChange={(value: 'ADMIN' | 'SUPER_ADMIN') => setNewAdminRole(value)}>
                                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-800 border-slate-700">
                                    <SelectItem value="ADMIN" className="text-white">ADMIN</SelectItem>
                                    <SelectItem value="SUPER_ADMIN" className="text-white">SUPER_ADMIN</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsCreateDialogOpen(false)}
                            className="border-slate-700 text-slate-300 hover:bg-slate-800"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleCreateAdmin}
                            disabled={actionLoading}
                            className="bg-emerald-500 hover:bg-emerald-600 text-slate-900"
                        >
                            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Admin'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div >
    )
}

export default AdminView
