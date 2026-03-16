/**
 * reCAPTCHA Provider Component
 * 
 * Wraps the application to provide reCAPTCHA functionality
 */

import { useEffect } from 'react'
import { recaptchaService } from '@/services/recaptcha'

interface RecaptchaProviderProps {
  children: React.ReactNode
}

export const RecaptchaProvider = ({ children }: RecaptchaProviderProps) => {
  useEffect(() => {
    // Load reCAPTCHA on mount
    if (recaptchaService.isConfigured()) {
      recaptchaService.loadRecaptcha().catch(error => {
        console.error('Failed to load reCAPTCHA:', error)
      })
    }
  }, [])

  return <>{children}</>
}

export default RecaptchaProvider
