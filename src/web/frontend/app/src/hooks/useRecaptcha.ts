/**
 * useRecaptcha Hook
 * 
 * React hook for using reCAPTCHA v3 in components
 */

import { useState, useCallback } from 'react'
import { recaptchaService } from '@/services/recaptcha'

interface UseRecaptchaReturn {
  executeRecaptcha: (action: string) => Promise<string | null>
  verifyRecaptcha: (action: string) => Promise<{ success: boolean; score?: number; error?: string }>
  isLoading: boolean
  error: string | null
}

export const useRecaptcha = (): UseRecaptchaReturn => {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const executeRecaptcha = useCallback(async (action: string): Promise<string | null> => {
    setIsLoading(true)
    setError(null)

    try {
      const token = await recaptchaService.executeRecaptcha(action)
      return token
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to execute reCAPTCHA'
      setError(errorMessage)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  const verifyRecaptcha = useCallback(async (action: string): Promise<{ success: boolean; score?: number; error?: string }> => {
    setIsLoading(true)
    setError(null)

    try {
      const result = await recaptchaService.executeAndVerify(action)
      
      if (!result.success) {
        setError(result.error || 'Verification failed')
      }
      
      return result
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to verify reCAPTCHA'
      setError(errorMessage)
      return { success: false, error: errorMessage }
    } finally {
      setIsLoading(false)
    }
  }, [])

  return {
    executeRecaptcha,
    verifyRecaptcha,
    isLoading,
    error,
  }
}

export default useRecaptcha
