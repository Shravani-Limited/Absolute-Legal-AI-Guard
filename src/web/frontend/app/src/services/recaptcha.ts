/**
 * reCAPTCHA v3 Service
 * 
 * Handles reCAPTCHA token generation and verification
 */

import config, { isRecaptchaConfigured } from '@/config/env'

declare global {
  interface Window {
    grecaptcha: any
  }
}

class RecaptchaService {
  private siteKey: string
  private isLoaded: boolean = false
  private loadPromise: Promise<void> | null = null

  constructor() {
    this.siteKey = config.recaptcha.siteKey
  }

  /**
   * Load reCAPTCHA script
   */
  async loadRecaptcha(): Promise<void> {
    if (this.isLoaded) {
      return Promise.resolve()
    }

    if (this.loadPromise) {
      return this.loadPromise
    }

    if (!isRecaptchaConfigured()) {
      console.warn('⚠️  reCAPTCHA is not configured. Set VITE_RECAPTCHA_SITE_KEY in .env')
      return Promise.resolve()
    }

    this.loadPromise = new Promise((resolve, reject) => {
      // Check if already loaded
      if (window.grecaptcha) {
        this.isLoaded = true
        resolve()
        return
      }

      // Create script element
      const script = document.createElement('script')
      script.src = `https://www.google.com/recaptcha/api.js?render=${this.siteKey}`
      script.async = true
      script.defer = true

      script.onload = () => {
        this.isLoaded = true
        console.log('✅ reCAPTCHA loaded successfully')
        resolve()
      }

      script.onerror = () => {
        console.error('❌ Failed to load reCAPTCHA')
        reject(new Error('Failed to load reCAPTCHA'))
      }

      document.head.appendChild(script)
    })

    return this.loadPromise
  }

  /**
   * Execute reCAPTCHA and get token
   */
  async executeRecaptcha(action: string): Promise<string | null> {
    if (!isRecaptchaConfigured()) {
      console.warn('⚠️  reCAPTCHA not configured, skipping verification')
      return null
    }

    try {
      await this.loadRecaptcha()

      if (!window.grecaptcha || !window.grecaptcha.execute) {
        console.error('❌ reCAPTCHA not available')
        return null
      }

      const token = await window.grecaptcha.execute(this.siteKey, { action })
      console.log(`✅ reCAPTCHA token generated for action: ${action}`)
      return token
    } catch (error) {
      console.error('❌ reCAPTCHA execution failed:', error)
      return null
    }
  }

  /**
   * Verify reCAPTCHA token on backend
   */
  async verifyToken(token: string, action: string): Promise<{ success: boolean; score?: number; error?: string }> {
    try {
      const response = await fetch(`${config.api.baseUrl}/recaptcha/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, action }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('❌ Backend verification failed:', response.status, errorText)
        throw new Error(`Verification failed: ${response.status}`)
      }

      const data = await response.json()
      console.log('✅ Backend verification successful:', data)
      return data
    } catch (error) {
      console.error('❌ Token verification failed:', error)

      // If it's a network error (backend not running), throw to be caught by executeAndVerify
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Backend not available')
      }

      // If backend returns 404 (endpoint not found or backend down), throw to bypass in dev
      if (error instanceof Error && error.message.includes('404')) {
        throw new Error('Backend not available (404)')
      }

      return { success: false, error: 'Verification failed' }
    }
  }

  /**
   * Execute and verify reCAPTCHA in one call
   */
  async executeAndVerify(action: string): Promise<{ success: boolean; score?: number; error?: string }> {
    // If reCAPTCHA is not configured, allow the action (development mode)
    if (!isRecaptchaConfigured()) {
      console.warn('⚠️  reCAPTCHA not configured, bypassing verification (development mode)')
      return { success: true, score: 1.0 }
    }

    const token = await this.executeRecaptcha(action)

    if (!token) {
      console.error('❌ Failed to generate reCAPTCHA token')
      return { success: false, error: 'Failed to generate token' }
    }

    // Try to verify with backend
    try {
      return await this.verifyToken(token, action)
    } catch (error) {
      console.error('❌ Backend verification failed, allowing in development mode:', error)
      // In development, if backend is not available, allow the action
      if (import.meta.env.DEV) {
        console.warn('⚠️  Development mode: Bypassing backend verification')
        return { success: true, score: 1.0 }
      }
      return { success: false, error: 'Backend verification failed' }
    }
  }

  /**
   * Check if reCAPTCHA is configured
   */
  isConfigured(): boolean {
    return isRecaptchaConfigured()
  }
}

// Export singleton instance
export const recaptchaService = new RecaptchaService()
export default recaptchaService
