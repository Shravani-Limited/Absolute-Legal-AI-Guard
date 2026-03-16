/**
 * Stripe Service
 * 
 * Handles all Stripe-related operations including checkout, subscriptions, and webhooks.
 * This is a client-side service - sensitive operations should be done on the backend.
 */

import { loadStripe } from '@stripe/stripe-js'
import type { Stripe } from '@stripe/stripe-js'
import config, { isStripeConfigured } from '@/config/env'

let stripePromise: Promise<Stripe | null> | null = null

/**
 * Get Stripe instance
 * Lazy loads Stripe.js only when needed
 */
export const getStripe = (): Promise<Stripe | null> => {
  if (!stripePromise) {
    if (!isStripeConfigured()) {
      console.warn('Stripe is not configured. Please set VITE_STRIPE_PUBLIC_KEY in .env')
      return Promise.resolve(null)
    }
    stripePromise = loadStripe(config.stripe.publicKey)
  }
  return stripePromise
}

/**
 * Create a checkout session for subscription
 * This should call your backend API which creates the Stripe checkout session
 */
export const createCheckoutSession = async (params: {
  userId: string
  plan: 'starter' | 'pro' | 'enterprise'
  billingPeriod: 'monthly' | 'yearly'
}): Promise<{ checkoutUrl?: string; error?: string }> => {
  try {
    // In production, this would call your backend API
    const response = await fetch(`${config.api.baseUrl}/create-checkout-session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    })

    if (!response.ok) {
      throw new Error('Failed to create checkout session')
    }

    const data = await response.json()
    return { checkoutUrl: data.url }
  } catch (error) {
    console.error('Error creating checkout session:', error)
    return { error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Redirect to Stripe Checkout
 * Note: In modern Stripe, you should redirect directly to the checkout URL
 * This function is kept for backward compatibility
 */
export const redirectToCheckout = async (checkoutUrl: string): Promise<{ error?: string }> => {
  try {
    // Modern approach: redirect to the checkout URL directly
    window.location.href = checkoutUrl
    return {}
  } catch (error) {
    console.error('Error redirecting to checkout:', error)
    return { error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Cancel subscription
 * This should call your backend API which cancels the Stripe subscription
 */
export const cancelSubscription = async (params: {
  userId: string
  subscriptionId: string
}): Promise<{ success: boolean; error?: string }> => {
  try {
    const response = await fetch(`${config.api.baseUrl}/cancel-subscription`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    })

    if (!response.ok) {
      throw new Error('Failed to cancel subscription')
    }

    return { success: true }
  } catch (error) {
    console.error('Error cancelling subscription:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Reactivate subscription
 * This should call your backend API which reactivates the Stripe subscription
 */
export const reactivateSubscription = async (params: {
  userId: string
  subscriptionId: string
}): Promise<{ success: boolean; error?: string }> => {
  try {
    const response = await fetch(`${config.api.baseUrl}/reactivate-subscription`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    })

    if (!response.ok) {
      throw new Error('Failed to reactivate subscription')
    }

    return { success: true }
  } catch (error) {
    console.error('Error reactivating subscription:', error)
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Get customer portal URL
 * This should call your backend API which creates a Stripe customer portal session
 */
export const getCustomerPortalUrl = async (params: {
  userId: string
  customerId: string
}): Promise<{ url?: string; error?: string }> => {
  try {
    const response = await fetch(`${config.api.baseUrl}/create-portal-session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    })

    if (!response.ok) {
      throw new Error('Failed to create portal session')
    }

    const data = await response.json()
    return { url: data.url }
  } catch (error) {
    console.error('Error creating portal session:', error)
    return { error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Price IDs for different plans
 * These should be stored in environment variables or fetched from backend
 */
export const PRICE_IDS = {
  pro: {
    monthly: import.meta.env.VITE_STRIPE_PRICE_PRO_MONTHLY || 'price_pro_monthly',
    yearly: import.meta.env.VITE_STRIPE_PRICE_PRO_YEARLY || 'price_pro_yearly',
  },
  enterprise: {
    monthly: import.meta.env.VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY || 'price_enterprise_monthly',
    yearly: import.meta.env.VITE_STRIPE_PRICE_ENTERPRISE_YEARLY || 'price_enterprise_yearly',
  },
}

export default {
  getStripe,
  createCheckoutSession,
  redirectToCheckout,
  cancelSubscription,
  reactivateSubscription,
  getCustomerPortalUrl,
  PRICE_IDS,
}
