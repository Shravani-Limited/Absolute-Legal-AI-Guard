import {
    Shield,
    LayoutDashboard,
    MessageSquare,
    FileText,
    PenTool,
    BarChart3,
    Users,
    CreditCard,
    Settings,
    LogOut,
    X,
    BookOpen,
    Database,
    Cpu
} from 'lucide-react'
import type { View, StoredUser } from '@/types'

const Sidebar = ({
    currentView,
    onNavigate,
    onLogout,
    isOpen,
    onClose,
    user
}: {
    currentView: View
    onNavigate: (view: View) => void
    onLogout: () => void
    isOpen: boolean
    onClose: () => void
    user: StoredUser | null
}) => {
    const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN'

    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'guide', label: 'Operator Guide', icon: BookOpen },
        { id: 'chat', label: 'Legal Chat', icon: MessageSquare },
        { id: 'policy-analysis', label: 'Policy Audit', icon: FileText },
        { id: 'policy-generator', label: 'Compliance Drafting', icon: PenTool },
        { id: 'sar-automation', label: 'SAR Automation', icon: Database },
        { id: 'integrations', label: 'Integrations', icon: Cpu },
        { id: 'reports', label: 'Reports', icon: BarChart3 },
        { id: 'team', label: 'Team', icon: Users },
        { id: 'billing', label: 'Billing', icon: CreditCard },
        { id: 'settings', label: 'Settings', icon: Settings },
        ...(isAdmin ? [{ id: 'admin', label: 'Admin Dashboard', icon: LayoutDashboard }] : []),
    ]

    return (
        <>
            {/* Mobile Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            <div className={`fixed left-0 top-0 h-screen bg-slate-950/40 backdrop-blur-xl border-r border-slate-800/50 flex flex-col z-50 transition-transform duration-300 lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} w-64`}>
                <div className="p-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                <Shield className="w-5 h-5 text-emerald-500" />
                            </div>
                            <div>
                                <h1 className="font-bold text-white">Aegis Legal Zenith</h1>
                                {isAdmin && (
                                    <p className="text-[10px] text-emerald-500 font-mono tracking-wider bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 inline-block mt-0.5">ADMIN ACCESS</p>
                                )}
                            </div>
                        </div>
                        <button onClick={onClose} className="lg:hidden text-slate-400">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <nav className="flex-1 px-4 overflow-y-auto">
                    <ul className="space-y-1">
                        {menuItems.map((item) => {
                            const Icon = item.icon
                            const isActive = currentView === item.id
                            return (
                                <li key={item.id}>
                                    <button
                                        onClick={() => {
                                            onNavigate(item.id as View)
                                            onClose()
                                        }}
                                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive
                                            ? 'bg-emerald-500/10 text-emerald-500'
                                            : 'text-slate-400 hover:text-white hover:bg-slate-800'
                                            }`}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {item.label}
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                </nav>

                <div className="p-4 border-t border-slate-800/50">
                    <button
                        onClick={onLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </button>
                </div>
            </div>
        </>
    )
}

export default Sidebar
