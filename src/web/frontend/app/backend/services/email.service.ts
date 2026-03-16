/**
 * Email Service using Sender.net API
 * 
 * Handles all email communications including:
 * - Welcome emails
 * - Password reset
 * - Subscription notifications
 * - Invoice receipts
 * - Team invitations
 * - Security alerts
 * - Compliance notifications
 */

interface EmailConfig {
  apiToken: string
  fromEmail: string
  fromName: string
  apiBaseUrl: string
}

interface EmailRecipient {
  email: string
  name?: string
}

interface EmailParams {
  to: EmailRecipient
  subject: string
  html: string
  text?: string
  replyTo?: string
  tags?: string[]
}

class EmailService {
  private config: EmailConfig

  constructor() {
    this.config = {
      apiToken: process.env.SENDER_API_TOKEN || '',
      fromEmail: process.env.SENDER_FROM_EMAIL || 'noreply@aegislegal.ai',
      fromName: process.env.SENDER_FROM_NAME || 'Aegis Legal',
      apiBaseUrl: 'https://api.sender.net/v2'
    }

    if (!this.config.apiToken) {
      console.warn('⚠️  SENDER_API_TOKEN not configured. Email sending will fail.')
    }
  }

  /**
   * Send email via Sender.net API
   */
  private async sendEmail(params: EmailParams): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${this.config.apiBaseUrl}/email`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.config.apiToken}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          from: {
            email: this.config.fromEmail,
            name: this.config.fromName
          },
          to: [
            {
              email: params.to.email,
              name: params.to.name || params.to.email
            }
          ],
          subject: params.subject,
          html: params.html,
          text: params.text || this.stripHtml(params.html),
          reply_to: params.replyTo || this.config.fromEmail,
          tags: params.tags || []
        })
      })

      if (!response.ok) {
        const error = await response.text()
        console.error('Email sending failed:', error)
        return { success: false, error: `Failed to send email: ${response.statusText}` }
      }

      const result = await response.json()
      console.log('✅ Email sent successfully:', params.to.email)
      return { success: true }
    } catch (error) {
      console.error('Email service error:', error)
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      }
    }
  }

  /**
   * Strip HTML tags for plain text version
   */
  private stripHtml(html: string): string {
    return html
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .trim()
  }

  /**
   * Send welcome email to new users
   */
  async sendWelcomeEmail(user: { email: string; name: string }): Promise<{ success: boolean; error?: string }> {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .button { display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Aegis Legal! 🎉</h1>
          </div>
          <div class="content">
            <h2>Hello ${user.name},</h2>
            <p>Thank you for joining Aegis Legal - the UK's first multi-agent legal compliance platform.</p>
            
            <p><strong>What you can do now:</strong></p>
            <ul>
              <li>🔍 Search 7,500+ UK DPA 2018 legislative fragments</li>
              <li>📄 Audit your policies for GDPR compliance</li>
              <li>✍️ Generate compliant privacy policies</li>
              <li>🔔 Get real-time ICO regulatory alerts</li>
            </ul>
            
            <a href="${process.env.VITE_APP_URL}/dashboard" class="button">Go to Dashboard</a>
            
            <p>If you have any questions, our team is here to help.</p>
            
            <p>Best regards,<br>The Aegis Legal Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Aegis Legal. All rights reserved.</p>
            <p>You're receiving this email because you signed up for Aegis Legal.</p>
          </div>
        </div>
      </body>
      </html>
    `

    return this.sendEmail({
      to: { email: user.email, name: user.name },
      subject: 'Welcome to Aegis Legal - Your Legal Compliance Journey Starts Here',
      html,
      tags: ['welcome', 'onboarding']
    })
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
  }): Promise<{ success: boolean; error?: string }> {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .plan-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981; }
          .button { display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Subscription Confirmed! ✅</h1>
          </div>
          <div class="content">
            <h2>Hello ${params.name},</h2>
            <p>Your subscription to Aegis Legal has been successfully activated.</p>
            
            <div class="plan-details">
              <h3>Subscription Details</h3>
              <p><strong>Plan:</strong> ${params.plan}</p>
              <p><strong>Amount:</strong> ${params.amount}/${params.billingPeriod === 'monthly' ? 'month' : 'year'}</p>
              <p><strong>Next Billing Date:</strong> ${params.nextBillingDate}</p>
            </div>
            
            <p>You now have full access to all ${params.plan} features.</p>
            
            <a href="${process.env.VITE_APP_URL}/billing" class="button">Manage Subscription</a>
            
            <p>Thank you for choosing Aegis Legal!</p>
            
            <p>Best regards,<br>The Aegis Legal Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Aegis Legal. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `

    return this.sendEmail({
      to: { email: params.email, name: params.name },
      subject: `Subscription Confirmed - ${params.plan} Plan`,
      html,
      tags: ['subscription', 'confirmation', params.plan.toLowerCase()]
    })
  }

  /**
   * Send subscription cancellation email
   */
  async sendSubscriptionCancellation(params: {
    email: string
    name: string
    plan: string
    accessUntil: string
  }): Promise<{ success: boolean; error?: string }> {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .info-box { background: #fef3c7; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b; }
          .button { display: inline-block; background: #10b981; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Subscription Cancelled</h1>
          </div>
          <div class="content">
            <h2>Hello ${params.name},</h2>
            <p>We're sorry to see you go. Your ${params.plan} subscription has been cancelled.</p>
            
            <div class="info-box">
              <p><strong>Important:</strong> You'll continue to have access to all features until <strong>${params.accessUntil}</strong>.</p>
            </div>
            
            <p>After this date, your account will be downgraded to the Starter (Free) plan.</p>
            
            <p><strong>Changed your mind?</strong> You can reactivate your subscription anytime before ${params.accessUntil}.</p>
            
            <a href="${process.env.VITE_APP_URL}/billing" class="button">Reactivate Subscription</a>
            
            <p>We'd love to hear your feedback on how we can improve.</p>
            
            <p>Best regards,<br>The Aegis Legal Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Aegis Legal. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `

    return this.sendEmail({
      to: { email: params.email, name: params.name },
      subject: 'Subscription Cancelled - We\'re Sorry to See You Go',
      html,
      tags: ['subscription', 'cancellation']
    })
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
  }): Promise<{ success: boolean; error?: string }> {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .invoice-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .invoice-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
          .total { font-size: 20px; font-weight: bold; color: #10b981; }
          .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Payment Receipt 💳</h1>
          </div>
          <div class="content">
            <h2>Hello ${params.name},</h2>
            <p>Thank you for your payment. Here's your receipt:</p>
            
            <div class="invoice-details">
              <div class="invoice-row">
                <span>Invoice ID:</span>
                <strong>${params.invoiceId}</strong>
              </div>
              <div class="invoice-row">
                <span>Date:</span>
                <strong>${params.date}</strong>
              </div>
              <div class="invoice-row">
                <span>Description:</span>
                <strong>${params.description}</strong>
              </div>
              <div class="invoice-row">
                <span>Amount:</span>
                <span class="total">${params.amount}</span>
              </div>
            </div>
            
            ${params.downloadUrl ? `<a href="${params.downloadUrl}" class="button">Download Invoice PDF</a>` : ''}
            
            <p>This payment has been successfully processed.</p>
            
            <p>Best regards,<br>The Aegis Legal Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Aegis Legal. All rights reserved.</p>
            <p>Keep this email for your records.</p>
          </div>
        </div>
      </body>
      </html>
    `

    return this.sendEmail({
      to: { email: params.email, name: params.name },
      subject: `Payment Receipt - ${params.invoiceId}`,
      html,
      tags: ['invoice', 'receipt', 'payment']
    })
  }

  /**
   * Send team invitation email
   */
  async sendTeamInvitation(params: {
    email: string
    inviterName: string
    role: string
    inviteUrl: string
  }): Promise<{ success: boolean; error?: string }> {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .button { display: inline-block; background: #8b5cf6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>You're Invited! 🎉</h1>
          </div>
          <div class="content">
            <h2>Hello,</h2>
            <p><strong>${params.inviterName}</strong> has invited you to join their team on Aegis Legal.</p>
            
            <p><strong>Your Role:</strong> ${params.role}</p>
            
            <p>Aegis Legal is the UK's first multi-agent legal compliance platform, helping teams stay compliant with UK GDPR and DPA 2018.</p>
            
            <a href="${params.inviteUrl}" class="button">Accept Invitation</a>
            
            <p>This invitation will expire in 7 days.</p>
            
            <p>Best regards,<br>The Aegis Legal Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Aegis Legal. All rights reserved.</p>
            <p>If you didn't expect this invitation, you can safely ignore this email.</p>
          </div>
        </div>
      </body>
      </html>
    `

    return this.sendEmail({
      to: { email: params.email },
      subject: `${params.inviterName} invited you to join Aegis Legal`,
      html,
      tags: ['team', 'invitation']
    })
  }

  /**
   * Send password reset email
   */
  async sendPasswordReset(params: {
    email: string
    name: string
    resetUrl: string
  }): Promise<{ success: boolean; error?: string }> {
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .warning { background: #fef2f2; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444; }
          .button { display: inline-block; background: #ef4444; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset Request 🔐</h1>
          </div>
          <div class="content">
            <h2>Hello ${params.name},</h2>
            <p>We received a request to reset your password for your Aegis Legal account.</p>
            
            <a href="${params.resetUrl}" class="button">Reset Password</a>
            
            <div class="warning">
              <p><strong>Security Notice:</strong></p>
              <ul>
                <li>This link will expire in 1 hour</li>
                <li>If you didn't request this, please ignore this email</li>
                <li>Your password won't change until you create a new one</li>
              </ul>
            </div>
            
            <p>If you're having trouble clicking the button, copy and paste this URL into your browser:</p>
            <p style="word-break: break-all; color: #6b7280; font-size: 12px;">${params.resetUrl}</p>
            
            <p>Best regards,<br>The Aegis Legal Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Aegis Legal. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `

    return this.sendEmail({
      to: { email: params.email, name: params.name },
      subject: 'Reset Your Aegis Legal Password',
      html,
      tags: ['security', 'password-reset']
    })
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
  }): Promise<{ success: boolean; error?: string }> {
    const severityColors = {
      low: '#3b82f6',
      medium: '#f59e0b',
      high: '#f97316',
      critical: '#ef4444'
    }

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, ${severityColors[params.severity]} 0%, ${severityColors[params.severity]}dd 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .alert-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${severityColors[params.severity]}; }
          .severity { display: inline-block; padding: 4px 12px; border-radius: 4px; background: ${severityColors[params.severity]}; color: white; font-size: 12px; font-weight: bold; text-transform: uppercase; }
          .button { display: inline-block; background: ${severityColors[params.severity]}; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚠️ Compliance Alert</h1>
          </div>
          <div class="content">
            <h2>Hello ${params.name},</h2>
            <p>A new compliance alert requires your attention.</p>
            
            <div class="alert-box">
              <span class="severity">${params.severity}</span>
              <h3>${params.alertTitle}</h3>
              <p>${params.alertDescription}</p>
            </div>
            
            ${params.actionUrl ? `<a href="${params.actionUrl}" class="button">View Details</a>` : ''}
            
            <p>Please review this alert and take appropriate action to maintain compliance.</p>
            
            <p>Best regards,<br>The Aegis Legal Team</p>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} Aegis Legal. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `

    return this.sendEmail({
      to: { email: params.email, name: params.name },
      subject: `[${params.severity.toUpperCase()}] Compliance Alert: ${params.alertTitle}`,
      html,
      tags: ['compliance', 'alert', params.severity]
    })
  }
}

// Export singleton instance
export const emailService = new EmailService()
export default emailService
