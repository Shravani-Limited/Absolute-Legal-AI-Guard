/**
 * Environment Configuration
 * 
 * Centralized configuration for all environment variables.
 * Never hardcode credentials - always use environment variables.
 */

interface AppConfig {
  // Stripe Configuration
  stripe: {
    publicKey: string
    // Note: Secret key should only be used on backend
  }

  // reCAPTCHA Configuration
  recaptcha: {
    siteKey: string
    // Note: Secret key should only be used on backend
  }

  // API Configuration
  api: {
    baseUrl: string
  }

  // Application Configuration
  app: {
    name: string
    url: string
  }

  // Environment
  isDevelopment: boolean
  isProduction: boolean
}

// Validate required environment variables
const validateEnv = () => {
  const required = [
    'VITE_API_BASE_URL',
    'VITE_APP_NAME',
    'VITE_APP_URL'
  ]

  const missing = required.filter(key => {
    const val = import.meta.env[key];
    return val === undefined || val === null;
  })

  if (missing.length > 0) {
    console.warn(`Missing environment variables: ${missing.join(', ')}`)
    console.warn('Using default values. Please configure .env file for production.')
  }
}

// Run validation
validateEnv()

// Export configuration
export const config: AppConfig = {
  stripe: {
    publicKey: import.meta.env.VITE_STRIPE_PUBLIC_KEY || '',
  },

  recaptcha: {
    siteKey: import.meta.env.VITE_RECAPTCHA_SITE_KEY || '',
  },

  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || '',
  },

  app: {
    name: import.meta.env.VITE_APP_NAME || 'Aegis Legal',
    url: import.meta.env.VITE_APP_URL || 'http://localhost:5173',
  },

  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
}

// Helper to check if Stripe is configured
export const isStripeConfigured = (): boolean => {
  return !!config.stripe.publicKey && config.stripe.publicKey.startsWith('pk_')
}

// Helper to check if reCAPTCHA is configured
export const isRecaptchaConfigured = (): boolean => {
  return !!config.recaptcha.siteKey && config.recaptcha.siteKey.length > 0
}

// Log configuration status (only in development)
if (config.isDevelopment) {
  console.log('🔧 Configuration loaded:', {
    environment: config.isDevelopment ? 'development' : 'production',
    apiBaseUrl: config.api.baseUrl,
    stripeConfigured: isStripeConfigured(),
    recaptchaConfigured: isRecaptchaConfigured(),
  })
}

export default config
