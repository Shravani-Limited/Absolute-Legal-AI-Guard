import { useState } from 'react'
import {
    Shield,
    Mail,
    Lock,
    Eye,
    X,
    Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { useRecaptcha } from '@/hooks/useRecaptcha'
import type { View, StoredUser } from '@/types'

// Mock storage functions (ideally these should be in a utility, but keeping original logic)
const USER_STORAGE_KEY = 'aegis_users'
const SESSION_STORAGE_KEY = 'aegis_session'

const getUsers = (): StoredUser[] => {
    const users = localStorage.getItem(USER_STORAGE_KEY)
    return users ? JSON.parse(users) : []
}

const saveUsers = (users: StoredUser[]) => {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users))
}

const saveSession = (user: StoredUser) => {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user))
}

import { config } from '@/config/env'

const API_BASE_URL = config.api.baseUrl

export const LoginScreen = ({ onLogin, onSwitchToSignup }: { onLogin: () => void; onSwitchToSignup: () => void }) => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [errors, setErrors] = useState<{ email?: string; password?: string; auth?: string }>({})
    const [showPassword, setShowPassword] = useState(false)
    const { verifyRecaptcha } = useRecaptcha()

    const validateForm = () => {
        const newErrors: { email?: string; password?: string } = {}

        if (!email) {
            newErrors.email = 'Email is required'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = 'Please enter a valid email address'
        }

        if (!password) {
            newErrors.password = 'Password is required'
        } else if (password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) {
            return
        }

        setIsLoading(true)
        setErrors({})

        try {
            const recaptchaResult = await verifyRecaptcha('login')

            if (!recaptchaResult.success) {
                setErrors({ auth: 'Security verification failed. Please try again.' })
                setIsLoading(false)
                return
            }

            try {
                const response = await fetch(`${API_BASE_URL}/auth/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email, password })
                })

                if (response.ok) {
                    const data = await response.json()

                    localStorage.setItem('aegis_token', data.token)
                    if (data.refreshToken) {
                        localStorage.setItem('aegis_refresh_token', data.refreshToken)
                    }

                    const user: StoredUser = {
                        id: data.user.id,
                        email: data.user.email,
                        name: data.user.name,
                        password: '',
                        createdAt: data.user.createdAt || new Date().toISOString(),
                        role: data.user.role,
                        status: data.user.status || 'Active',
                        lastActive: new Date().toISOString()
                    }
                    saveSession(user)

                    const users = getUsers()
                    if (!users.find(u => u.id === user.id)) {
                        users.push({ ...user, password: '' })
                        saveUsers(users)
                    }

                    setIsLoading(false)
                    onLogin()
                    return
                } else {
                    const error = await response.json()
                    setErrors({ auth: error.error || 'Login failed. Please check your credentials.' })
                    setIsLoading(false)
                    return
                }
            } catch (apiError) {
                console.error('Login failed:', apiError)
                setErrors({ auth: 'Unable to connect to login service. Please try again later.' })
                setIsLoading(false)
            }
        } catch (error) {
            setErrors({ auth: 'An error occurred. Please try again.' })
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8 animate-fade-in-up">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/10 mb-4">
                        <Shield className="w-8 h-8 text-emerald-500" />
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">Aegis Legal</h1>
                    <p className="text-slate-400">Precision Legal Intelligence & UK GDPR Compliance</p>
                </div>

                <Card className="border-slate-800 glass border-slate-800/50 backdrop-blur animate-fade-in-up delay-100">
                    <CardHeader>
                        <CardTitle className="text-white">Welcome back</CardTitle>
                        <CardDescription className="text-slate-400">Sign in to your account to continue</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {errors.auth && (
                            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                                <p className="text-sm text-red-400 flex items-center gap-2">
                                    <X className="w-4 h-4" />
                                    {errors.auth}
                                </p>
                            </div>
                        )}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-slate-300">Email</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                    <Input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value)
                                            if (errors.email || errors.auth) setErrors({ ...errors, email: undefined, auth: undefined })
                                        }}
                                        className={`pl-10 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 ${errors.email ? 'border-red-500 focus:border-red-500' : ''
                                            }`}
                                        placeholder="you@company.com"
                                        autoComplete="email"
                                        disabled={isLoading}
                                    />
                                </div>
                                {errors.email && (
                                    <p className="text-sm text-red-400 flex items-center gap-1">
                                        <X className="w-3 h-3" />
                                        {errors.email}
                                    </p>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password" className="text-slate-300">Password</Label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                                    <Input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value)
                                            if (errors.password || errors.auth) setErrors({ ...errors, password: undefined, auth: undefined })
                                        }}
                                        className={`pl-10 pr-10 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 ${errors.password ? 'border-red-500 focus:border-red-500' : ''
                                            }`}
                                        placeholder="••••••••"
                                        autoComplete="current-password"
                                        disabled={isLoading}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                                    >
                                        {showPassword ? <Eye className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="text-sm text-red-400 flex items-center gap-1">
                                        <X className="w-3 h-3" />
                                        {errors.password}
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <label className="flex items-center gap-2 text-slate-400 cursor-pointer">
                                    <input type="checkbox" className="rounded border-slate-700 bg-slate-800" />
                                    Remember me
                                </label>
                                <button type="button" className="text-emerald-500 hover:text-emerald-400">
                                    Forgot password?
                                </button>
                            </div>
                            <Button
                                type="submit"
                                className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-semibold"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Signing in...
                                    </>
                                ) : (
                                    'Sign In'
                                )}
                            </Button>
                        </form>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4">
                        <div className="w-full h-px bg-slate-800" />
                        <p className="text-sm text-slate-400 text-center">
                            Don't have an account?{' '}
                            <button onClick={onSwitchToSignup} className="text-emerald-500 hover:text-emerald-400 font-medium">
                                Sign up
                            </button>
                        </p>
                    </CardFooter>
                </Card>

                {/* Demo Info */}
                <Card className="mt-4 border-slate-800/50 bg-slate-900/50 backdrop-blur animate-fade-in-up delay-200">
                    <CardContent className="p-4">
                        <p className="text-xs text-slate-500 text-center mb-2">
                            <Shield className="w-3 h-3 inline mr-1" />
                            Create an account to get started
                        </p>
                        <p className="text-xs text-slate-400 text-center">
                            Your credentials are stored locally in your browser
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

export const SignupScreen = ({ onSignup, onSwitchToLogin, onNavigate }: { onSignup: () => void; onSwitchToLogin: () => void; onNavigate: (view: View) => void }) => {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [acceptTerms, setAcceptTerms] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; confirmPassword?: string; terms?: string; auth?: string }>({})
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const { verifyRecaptcha } = useRecaptcha()

    const validateForm = () => {
        const newErrors: any = {}

        if (!name.trim()) {
            newErrors.name = 'Full name is required'
        } else if (name.trim().length < 2) {
            newErrors.name = 'Name must be at least 2 characters'
        }

        if (!email) {
            newErrors.email = 'Email is required'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = 'Please enter a valid email address'
        }

        if (!password) {
            newErrors.password = 'Password is required'
        } else if (password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters'
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
            newErrors.password = 'Password must contain uppercase, lowercase, and number'
        }

        if (!confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password'
        } else if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match'
        }

        if (!acceptTerms) {
            newErrors.terms = 'You must accept the terms and conditions'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) {
            return
        }

        setIsLoading(true)
        setErrors({})

        try {
            const recaptchaResult = await verifyRecaptcha('signup')

            if (!recaptchaResult.success) {
                setErrors({ auth: 'Security verification failed. Please try again.' })
                setIsLoading(false)
                return
            }

            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password, name })
            })

            if (response.ok) {
                const data = await response.json()

                // Store tokens
                localStorage.setItem('aegis_token', data.token)
                if (data.refreshToken) {
                    localStorage.setItem('aegis_refresh_token', data.refreshToken)
                }

                const user: StoredUser = {
                    id: data.user.id,
                    email: data.user.email,
                    name: data.user.name,
                    password: '', // Never store passwords in memory/localStorage
                    createdAt: data.user.createdAt || new Date().toISOString(),
                    role: data.user.role || 'USER',
                    status: data.user.status || 'Active',
                    lastActive: new Date().toISOString()
                }

                saveSession(user)

                // Add to local users list if not present
                const users = getUsers()
                if (!users.find(u => u.id === user.id)) {
                    users.push(user)
                    saveUsers(users)
                }

                setIsLoading(false)
                onSignup()
            } else {
                const errorData = await response.json()
                setErrors({ auth: errorData.error || 'Registration failed. Please try again.' })
                setIsLoading(false)
            }
        } catch (error) {
            console.error('Registration error:', error)
            setErrors({ auth: 'An error occurred. Please try again.' })
            setIsLoading(false)
        }
    }

    const getPasswordStrength = () => {
        if (!password) return { strength: 0, label: '', color: '' }

        let strength = 0
        if (password.length >= 8) strength++
        if (password.length >= 12) strength++
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++
        if (/\d/.test(password)) strength++
        if (/[^a-zA-Z\d]/.test(password)) strength++

        if (strength <= 2) return { strength: 33, label: 'Weak', color: 'bg-red-500' }
        if (strength <= 3) return { strength: 66, label: 'Medium', color: 'bg-amber-500' }
        return { strength: 100, label: 'Strong', color: 'bg-emerald-500' }
    }

    const passwordStrength = getPasswordStrength()

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-4 py-12">
            <div className="w-full max-w-md">
                <div className="text-center mb-8 animate-fade-in-up">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/10 mb-4">
                        <Shield className="w-8 h-8 text-emerald-500" />
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">Get Started</h1>
                    <p className="text-slate-400">Join the future of UK Legal Compliance</p>
                </div>

                <Card className="border-slate-800 glass border-slate-800/50 backdrop-blur animate-fade-in-up delay-100">
                    <CardHeader>
                        <CardTitle className="text-white">Create Account</CardTitle>
                        <CardDescription className="text-slate-400">Start your 14-day free trial, no credit card required</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {errors.auth && (
                            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                                <p className="text-sm text-red-400 flex items-center gap-2">
                                    <X className="w-4 h-4" />
                                    {errors.auth}
                                </p>
                            </div>
                        )}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-slate-300">Full Name</Label>
                                <Input
                                    id="name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => {
                                        setName(e.target.value)
                                        if (errors.name) setErrors({ ...errors, name: undefined })
                                    }}
                                    className={`bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 ${errors.name ? 'border-red-500 focus:border-red-500' : ''
                                        }`}
                                    placeholder="John Doe"
                                    disabled={isLoading}
                                />
                                {errors.name && (
                                    <p className="text-sm text-red-400 flex items-center gap-1">
                                        <X className="w-3 h-3" />
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-slate-300">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value)
                                        if (errors.email || errors.auth) setErrors({ ...errors, email: undefined, auth: undefined })
                                    }}
                                    className={`bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 ${errors.email ? 'border-red-500 focus:border-red-500' : ''
                                        }`}
                                    placeholder="you@company.com"
                                    disabled={isLoading}
                                />
                                {errors.email && (
                                    <p className="text-sm text-red-400 flex items-center gap-1">
                                        <X className="w-3 h-3" />
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password" className="text-slate-300">Password</Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value)
                                            if (errors.password) setErrors({ ...errors, password: undefined })
                                        }}
                                        className={`pr-10 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 ${errors.password ? 'border-red-500 focus:border-red-500' : ''
                                            }`}
                                        placeholder="••••••••"
                                        disabled={isLoading}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </button>
                                </div>
                                {password && (
                                    <div className="space-y-1">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-slate-400">Password strength:</span>
                                            <span className={`font-medium ${passwordStrength.label === 'Weak' ? 'text-red-400' :
                                                passwordStrength.label === 'Medium' ? 'text-amber-400' :
                                                    'text-emerald-400'
                                                }`}>{passwordStrength.label}</span>
                                        </div>
                                        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full ${passwordStrength.color} transition-all duration-300`}
                                                style={{ width: `${passwordStrength.strength}%` }}
                                            />
                                        </div>
                                    </div>
                                )}
                                {errors.password && (
                                    <p className="text-sm text-red-400 flex items-center gap-1">
                                        <X className="w-3 h-3" />
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword" className="text-slate-300">Confirm Password</Label>
                                <div className="relative">
                                    <Input
                                        id="confirmPassword"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        value={confirmPassword}
                                        onChange={(e) => {
                                            setConfirmPassword(e.target.value)
                                            if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: undefined })
                                        }}
                                        className={`pr-10 bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 ${errors.confirmPassword ? 'border-red-500 focus:border-red-500' : ''
                                            }`}
                                        placeholder="••••••••"
                                        disabled={isLoading}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                                    >
                                        <Eye className="w-4 h-4" />
                                    </button>
                                </div>
                                {errors.confirmPassword && (
                                    <p className="text-sm text-red-400 flex items-center gap-1">
                                        <X className="w-3 h-3" />
                                        {errors.confirmPassword}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="flex items-start gap-3 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={acceptTerms}
                                        onChange={(e) => {
                                            setAcceptTerms(e.target.checked)
                                            if (errors.terms) setErrors({ ...errors, terms: undefined })
                                        }}
                                        className="mt-1 rounded border-slate-700 bg-slate-800"
                                        disabled={isLoading}
                                    />
                                    <span className="text-sm text-slate-400 group-hover:text-slate-300">
                                        I agree to the{' '}
                                        <button
                                            type="button"
                                            onClick={() => onNavigate('terms')}
                                            className="text-emerald-500 hover:text-emerald-400 underline"
                                        >
                                            Terms of Service
                                        </button>
                                        {' '}and{' '}
                                        <button
                                            type="button"
                                            onClick={() => onNavigate('privacy')}
                                            className="text-emerald-500 hover:text-emerald-400 underline"
                                        >
                                            Privacy Policy
                                        </button>
                                    </span>
                                </label>
                                {errors.terms && (
                                    <p className="text-sm text-red-400 flex items-center gap-1">
                                        <X className="w-3 h-3" />
                                        {errors.terms}
                                    </p>
                                )}
                            </div>

                            <Button
                                type="submit"
                                className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-semibold"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Creating account...
                                    </>
                                ) : (
                                    'Create Account'
                                )}
                            </Button>
                        </form>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4">
                        <div className="w-full h-px bg-slate-800" />
                        <p className="text-sm text-slate-400 text-center">
                            Already have an account?{' '}
                            <button onClick={onSwitchToLogin} className="text-emerald-500 hover:text-emerald-400 font-medium">
                                Sign in
                            </button>
                        </p>
                    </CardFooter>
                </Card>
            </div>
        </div>
    )
}
