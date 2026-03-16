/**
 * Email API Routes
 * 
 * Endpoints for sending various types of emails
 */

import { Router, Request, Response } from 'express'
import { emailService } from '../services/email.service'

const router = Router()

/**
 * POST /api/email/welcome
 * Send welcome email to new user
 */
router.post('/welcome', async (req: Request, res: Response) => {
  try {
    const { email, name } = req.body

    if (!email || !name) {
      return res.status(400).json({ error: 'Email and name are required' })
    }

    const result = await emailService.sendWelcomeEmail({ email, name })

    if (result.success) {
      return res.json({ success: true, message: 'Welcome email sent' })
    } else {
      return res.status(500).json({ error: result.error })
    }
  } catch (error) {
    console.error('Error sending welcome email:', error)
    return res.status(500).json({ error: 'Failed to send welcome email' })
  }
})

/**
 * POST /api/email/subscription-confirmation
 * Send subscription confirmation email
 */
router.post('/subscription-confirmation', async (req: Request, res: Response) => {
  try {
    const { email, name, plan, amount, billingPeriod, nextBillingDate } = req.body

    if (!email || !name || !plan || !amount || !billingPeriod || !nextBillingDate) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    const result = await emailService.sendSubscriptionConfirmation({
      email,
      name,
      plan,
      amount,
      billingPeriod,
      nextBillingDate
    })

    if (result.success) {
      return res.json({ success: true, message: 'Subscription confirmation sent' })
    } else {
      return res.status(500).json({ error: result.error })
    }
  } catch (error) {
    console.error('Error sending subscription confirmation:', error)
    return res.status(500).json({ error: 'Failed to send subscription confirmation' })
  }
})

/**
 * POST /api/email/subscription-cancellation
 * Send subscription cancellation email
 */
router.post('/subscription-cancellation', async (req: Request, res: Response) => {
  try {
    const { email, name, plan, accessUntil } = req.body

    if (!email || !name || !plan || !accessUntil) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    const result = await emailService.sendSubscriptionCancellation({
      email,
      name,
      plan,
      accessUntil
    })

    if (result.success) {
      return res.json({ success: true, message: 'Cancellation email sent' })
    } else {
      return res.status(500).json({ error: result.error })
    }
  } catch (error) {
    console.error('Error sending cancellation email:', error)
    return res.status(500).json({ error: 'Failed to send cancellation email' })
  }
})

/**
 * POST /api/email/invoice-receipt
 * Send invoice receipt email
 */
router.post('/invoice-receipt', async (req: Request, res: Response) => {
  try {
    const { email, name, invoiceId, amount, description, date, downloadUrl } = req.body

    if (!email || !name || !invoiceId || !amount || !description || !date) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    const result = await emailService.sendInvoiceReceipt({
      email,
      name,
      invoiceId,
      amount,
      description,
      date,
      downloadUrl
    })

    if (result.success) {
      return res.json({ success: true, message: 'Invoice receipt sent' })
    } else {
      return res.status(500).json({ error: result.error })
    }
  } catch (error) {
    console.error('Error sending invoice receipt:', error)
    return res.status(500).json({ error: 'Failed to send invoice receipt' })
  }
})

/**
 * POST /api/email/team-invitation
 * Send team invitation email
 */
router.post('/team-invitation', async (req: Request, res: Response) => {
  try {
    const { email, inviterName, role, inviteUrl } = req.body

    if (!email || !inviterName || !role || !inviteUrl) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    const result = await emailService.sendTeamInvitation({
      email,
      inviterName,
      role,
      inviteUrl
    })

    if (result.success) {
      return res.json({ success: true, message: 'Team invitation sent' })
    } else {
      return res.status(500).json({ error: result.error })
    }
  } catch (error) {
    console.error('Error sending team invitation:', error)
    return res.status(500).json({ error: 'Failed to send team invitation' })
  }
})

/**
 * POST /api/email/password-reset
 * Send password reset email
 */
router.post('/password-reset', async (req: Request, res: Response) => {
  try {
    const { email, name, resetUrl } = req.body

    if (!email || !name || !resetUrl) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    const result = await emailService.sendPasswordReset({
      email,
      name,
      resetUrl
    })

    if (result.success) {
      return res.json({ success: true, message: 'Password reset email sent' })
    } else {
      return res.status(500).json({ error: result.error })
    }
  } catch (error) {
    console.error('Error sending password reset:', error)
    return res.status(500).json({ error: 'Failed to send password reset email' })
  }
})

/**
 * POST /api/email/compliance-alert
 * Send compliance alert email
 */
router.post('/compliance-alert', async (req: Request, res: Response) => {
  try {
    const { email, name, alertTitle, alertDescription, severity, actionUrl } = req.body

    if (!email || !name || !alertTitle || !alertDescription || !severity) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    if (!['low', 'medium', 'high', 'critical'].includes(severity)) {
      return res.status(400).json({ error: 'Invalid severity level' })
    }

    const result = await emailService.sendComplianceAlert({
      email,
      name,
      alertTitle,
      alertDescription,
      severity,
      actionUrl
    })

    if (result.success) {
      return res.json({ success: true, message: 'Compliance alert sent' })
    } else {
      return res.status(500).json({ error: result.error })
    }
  } catch (error) {
    console.error('Error sending compliance alert:', error)
    return res.status(500).json({ error: 'Failed to send compliance alert' })
  }
})

export default router
