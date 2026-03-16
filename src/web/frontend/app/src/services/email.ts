/**
 * Email Service (Frontend)
 * 
 * Calls backend API to send emails via Sender.net
 */

import config from '@/config/env'

interface EmailResponse {
  success: boolean
  error?: string
  message?: string
}

class EmailService {
  private apiBaseUrl: string

  constructor() {
    this.apiBaseUrl = config.api.baseUrl
  }

  /**
   * Send welcome email to new user
   */
  async sendWelcomeEmail(params: {
    email: string
    name: string
  }): Promise<EmailResponse> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/email/welcome`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      })

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error sending welcome email:', error)
      return { success: false, error: 'Failed to send welcome email' }
    }
  }

  /**
   * Send subscription confirmation email
   */
  async sendSubscriptionConfirmation(params: {
    email: string
    name: string
    plan: string
    amount: string
    billingPeriod: 'monthly' | 'yearly'
    nextBillingDate: string
  }): Promise<EmailResponse> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/email/subscription-confirmation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      })

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error sending subscription confirmation:', error)
      return { success: false, error: 'Failed to send subscription confirmation' }
    }
  }

  /**
   * Send subscription cancellation email
   */
  async sendSubscriptionCancellation(params: {
    email: string
    name: string
    plan: string
    accessUntil: string
  }): Promise<EmailResponse> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/email/subscription-cancellation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      })

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error sending cancellation email:', error)
      return { success: false, error: 'Failed to send cancellation email' }
    }
  }

  /**
   * Send invoice receipt email
   */
  async sendInvoiceReceipt(params: {
    email: string
    name: string
    invoiceId: string
    amount: string
    description: string
    date: string
    downloadUrl?: string
  }): Promise<EmailResponse> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/email/invoice-receipt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      })

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error sending invoice receipt:', error)
      return { success: false, error: 'Failed to send invoice receipt' }
    }
  }

  /**
   * Send team invitation email
   */
  async sendTeamInvitation(params: {
    email: string
    inviterName: string
    role: string
    inviteUrl: string
  }): Promise<EmailResponse> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/email/team-invitation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      })

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error sending team invitation:', error)
      return { success: false, error: 'Failed to send team invitation' }
    }
  }

  /**
   * Send password reset email
   */
  async sendPasswordReset(params: {
    email: string
    name: string
    resetUrl: string
  }): Promise<EmailResponse> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/email/password-reset`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      })

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error sending password reset:', error)
      return { success: false, error: 'Failed to send password reset email' }
    }
  }

  /**
   * Send compliance alert email
   */
  async sendComplianceAlert(params: {
    email: string
    name: string
    alertTitle: string
    alertDescription: string
    severity: 'low' | 'medium' | 'high' | 'critical'
    actionUrl?: string
  }): Promise<EmailResponse> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/email/compliance-alert`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      })

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error sending compliance alert:', error)
      return { success: false, error: 'Failed to send compliance alert' }
    }
  }
}

// Export singleton instance
export const emailService = new EmailService()
export default emailService
