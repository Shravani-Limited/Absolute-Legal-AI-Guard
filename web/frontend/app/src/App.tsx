import { useState, useEffect, lazy, Suspense } from 'react'
import './App.css'
import { updateSEO, injectStructuredData } from '@/utils/seo'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import type { View, StoredUser } from '@/types'
import { getCurrentSession, clearSession } from '@/utils/localStorage'
import { Loader2 } from 'lucide-react'

// Components
import { Toast } from '@/components/Toast'
import Sidebar from '@/components/Sidebar'

// Views - Static/Core
import LandingPage from '@/views/LandingPage'
import { LoginScreen, SignupScreen } from '@/views/AuthViews'

// Views - Lazy Loaded
const DashboardView = lazy(() => import('@/views/DashboardView'))
const ChatView = lazy(() => import('@/views/ChatView'))
const PolicyAnalysisView = lazy(() => import('@/views/PolicyAnalysisView'))
const PolicyGeneratorView = lazy(() => import('@/views/PolicyGeneratorView'))
const SARAutomationView = lazy(() => import('@/views/SARAutomationView'))
const AdminView = lazy(() => import('@/views/AdminView'))
const ReportsView = lazy(() => import('@/views/ReportsView'))
const TeamView = lazy(() => import('@/views/TeamView'))
const BillingView = lazy(() => import('@/views/BillingView'))
const SettingsView = lazy(() => import('@/views/SettingsView'))
const StaticPageView = lazy(() => import('@/views/StaticPageView'))

const GuideView = lazy(() => import('@/views/GuideView'))

const ViewLoader = () => (
  <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh]">
    <div className="relative">
      <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full animate-pulse" />
      <Loader2 className="w-10 h-10 text-emerald-500 animate-spin relative z-10" />
    </div>
    <p className="mt-4 text-slate-400 font-medium animate-pulse">Initializing Interface...</p>
  </div>
)

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentView, setCurrentView] = useState<View>('landing')
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(null)

  // Check for existing session on mount
  useEffect(() => {
    const session = getCurrentSession()
    if (session) {
      setCurrentUser(session)
      setIsLoggedIn(true)
      setCurrentView('dashboard')
    }
  }, [])

  // Update SEO when view changes
  useEffect(() => {
    updateSEO(currentView)
  }, [currentView])

  // Inject structured data on mount
  useEffect(() => {
    injectStructuredData()
  }, [])

  const showToast = (message: string, type: 'success' | 'error' | 'info') => {
    setToast({ message, type })
  }

  const handleLogin = () => {
    const session = getCurrentSession()
    if (session) {
      setCurrentUser(session)
    }
    setIsLoggedIn(true)
    setCurrentView('dashboard')
    showToast('Welcome back! Successfully signed in.', 'success')
  }

  const handleLogout = () => {
    clearSession()
    localStorage.removeItem('aegis_token')
    localStorage.removeItem('aegis_refresh_token')
    setCurrentUser(null)
    setIsLoggedIn(false)
    setCurrentView('landing')
    showToast('Successfully signed out. See you soon!', 'info')
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView user={currentUser} onNavigate={setCurrentView} />
      case 'chat':
        return <ChatView />
      case 'policy-analysis':
        return <PolicyAnalysisView />
      case 'policy-generator':
        return <PolicyGeneratorView />
      case 'sar-automation':
        return <SARAutomationView />
      case 'reports':
        return <ReportsView />
      case 'team':
        return <TeamView showToast={showToast} />
      case 'billing':
        return <BillingView userId={currentUser?.id} showToast={showToast} />
      case 'settings':
        return <SettingsView showToast={showToast} />
      case 'integrations':
        return <SettingsView initialTab="automations" showToast={showToast} />
      case 'admin':
        return <AdminView />
      case 'guide':
        return <GuideView />
      default:
        return <DashboardView user={currentUser} onNavigate={setCurrentView} />
    }
  }

  // Static pages (Landing, About, Privacy, etc.)
  if (['landing', 'about', 'privacy', 'terms', 'signup', 'login', 'contact'].includes(currentView) && !isLoggedIn) {
    if (currentView === 'login') {
      return (
        <ErrorBoundary>
          <LoginScreen onLogin={handleLogin} onSwitchToSignup={() => setCurrentView('signup')} />
          {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </ErrorBoundary>
      )
    }
    if (currentView === 'signup') {
      return (
        <ErrorBoundary>
          <SignupScreen onSignup={handleLogin} onSwitchToLogin={() => setCurrentView('login')} onNavigate={setCurrentView} />
          {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </ErrorBoundary>
      )
    }
    if (['about', 'privacy', 'terms', 'contact'].includes(currentView)) {
      return (
        <ErrorBoundary>
          <Suspense fallback={<ViewLoader />}>
            <StaticPageView type={currentView as any} onBack={() => setCurrentView('landing')} />
          </Suspense>
          {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </ErrorBoundary>
      )
    }
    return (
      <ErrorBoundary>
        <LandingPage onNavigate={setCurrentView} />
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </ErrorBoundary>
    )
  }

  // Authenticated App Wrapper
  return (
    <ErrorBoundary>
      <div className="flex min-h-screen bg-slate-950 text-slate-200 relative overflow-hidden">
        {/* Dynamic Background Glows */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-500/[0.03] blur-[120px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/[0.03] blur-[120px] rounded-full animate-pulse delay-700" />
        </div>

        <Sidebar
          currentView={currentView}
          onNavigate={setCurrentView}
          onLogout={handleLogout}
          isOpen={isMobileSidebarOpen}
          onClose={() => setIsMobileSidebarOpen(false)}
          user={currentUser}
        />

        <main className="flex-1 lg:pl-64 min-h-screen relative z-10">
          {/* Mobile Header */}
          <div className="lg:hidden h-16 border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-xl flex items-center justify-between px-4 sticky top-0 z-40">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-2 hover:bg-slate-800/50 rounded-xl text-slate-400 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
              </svg>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.034L3 9c0 4.591 3.535 8.948 9 10.155 5.465-1.207 9-5.564 9-10.155l-.618-3.034z" />
                </svg>
              </div>
              <span className="font-bold text-white tracking-tight">Aegis Swarm</span>
            </div>
            <div className="w-10" />
          </div>

          <div className="w-full h-full">
            <Suspense fallback={<ViewLoader />}>
              {renderView()}
            </Suspense>
          </div>
        </main>

        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </div>
    </ErrorBoundary>
  )
}


export default App
