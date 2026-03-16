import React, { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { AlertTriangle, Home, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

/**
 * Props for the ErrorBoundary component
 */
export interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: React.ComponentType<ErrorBoundaryFallbackProps>
  onError?: (error: Error, errorInfo: ErrorInfo) => void
}

/**
 * Props passed to custom fallback components
 */
export interface ErrorBoundaryFallbackProps {
  error: Error
  resetError: () => void
}

/**
 * State for the ErrorBoundary component
 */
interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

/**
 * Default fallback UI component with glassmorphism design
 */
const DefaultFallback: React.FC<ErrorBoundaryFallbackProps> = ({ error, resetError }) => {
  const handleGoToDashboard = () => {
    resetError()
    window.location.href = '/'
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-red-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
      </div>

      <Card className="relative w-full max-w-2xl glass border-slate-800/50 border-slate-800 shadow-2xl">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <CardTitle className="text-2xl font-bold text-white">
            Something went wrong
          </CardTitle>
          <CardDescription className="text-slate-400 text-base mt-2">
            We encountered an unexpected error. Don't worry, your data is safe.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Error details - only shown in development */}
          {import.meta.env.DEV && (
            <div className="p-4 rounded-lg bg-slate-900/50 border border-slate-800">
              <p className="text-sm font-semibold text-red-400 mb-2">Error Details (Development Only):</p>
              <p className="text-xs text-slate-300 font-mono break-all">
                {error.message}
              </p>
            </div>
          )}

          <div className="p-4 rounded-lg bg-blue-500/5 border border-blue-500/20">
            <p className="text-sm text-slate-300">
              You can try refreshing the page or return to the dashboard. If the problem persists, please contact support.
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col sm:flex-row gap-3 pt-6">
          <Button
            onClick={resetError}
            className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-slate-900 font-semibold"
            aria-label="Try again"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
          <Button
            onClick={handleGoToDashboard}
            variant="outline"
            className="flex-1 border-slate-700 text-white hover:bg-slate-800"
            aria-label="Go to dashboard"
          >
            <Home className="w-4 h-4 mr-2" />
            Go to Dashboard
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}

/**
 * ErrorBoundary component that catches React errors and displays a fallback UI
 * 
 * Features:
 * - Catches JavaScript errors in child components
 * - Logs errors to console for debugging
 * - Displays user-friendly error message with glassmorphism design
 * - Provides "Try Again" and "Go to Dashboard" recovery actions
 * - Supports custom fallback components via props
 * - Calls optional onError callback for custom error handling
 * 
 * @example
 * ```tsx
 * <ErrorBoundary>
 *   <App />
 * </ErrorBoundary>
 * ```
 * 
 * @example With custom fallback
 * ```tsx
 * <ErrorBoundary fallback={CustomErrorComponent}>
 *   <App />
 * </ErrorBoundary>
 * ```
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = {
      hasError: false,
      error: null,
    }
  }

  /**
   * Update state when an error is caught
   */
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    }
  }

  /**
   * Log error details and call optional onError callback
   */
  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log error to console for debugging
    console.error('ErrorBoundary caught an error:', error)
    console.error('Error Info:', errorInfo)
    console.error('Component Stack:', errorInfo.componentStack)

    // Call optional onError callback
    if (this.props.onError) {
      this.props.onError(error, errorInfo)
    }
  }

  /**
   * Reset error state to allow retry
   */
  resetError = (): void => {
    this.setState({
      hasError: false,
      error: null,
    })
  }

  render(): ReactNode {
    if (this.state.hasError && this.state.error) {
      // Use custom fallback if provided, otherwise use default
      const FallbackComponent = this.props.fallback || DefaultFallback

      return (
        <FallbackComponent
          error={this.state.error}
          resetError={this.resetError}
        />
      )
    }

    return this.props.children
  }
}
