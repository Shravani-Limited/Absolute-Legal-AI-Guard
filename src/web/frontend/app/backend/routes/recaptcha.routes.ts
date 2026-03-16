/**
 * reCAPTCHA Verification Routes
 * 
 * Endpoints for verifying reCAPTCHA v3 tokens
 */

import { Router, Request, Response } from 'express'

const router = Router()

/**
 * POST /api/recaptcha/verify
 * Verify reCAPTCHA v3 token
 */
router.post('/verify', async (req: Request, res: Response) => {
  try {
    const { token, action } = req.body

    if (!token) {
      return res.status(400).json({
        success: false,
        error: 'Token is required'
      })
    }

    const secretKey = process.env.RECAPTCHA_SECRET_KEY

    if (!secretKey) {
      console.error('❌ RECAPTCHA_SECRET_KEY not configured')
      // In development, allow requests to pass through
      if (process.env.NODE_ENV === 'development') {
        return res.json({
          success: true,
          score: 1.0,
          action: action || 'unknown',
          message: 'Development mode - reCAPTCHA bypassed'
        })
      }
      return res.status(500).json({
        success: false,
        error: 'reCAPTCHA not configured'
      })
    }

    // Verify token with Google
    const verifyUrl = 'https://www.google.com/recaptcha/api/siteverify'
    const verifyResponse = await fetch(verifyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        secret: secretKey,
        response: token,
      }),
    })

    const verifyData = await verifyResponse.json() as {
      success: boolean
      score?: number
      action?: string
      hostname?: string
      'error-codes'?: string[]
    }

    // Check if verification was successful
    if (!verifyData.success) {
      console.warn('⚠️  reCAPTCHA verification failed:', verifyData['error-codes'])
      return res.json({
        success: false,
        error: 'Verification failed',
        errorCodes: verifyData['error-codes'],
      })
    }

    // Check if action matches
    if (action && verifyData.action !== action) {
      console.warn(`⚠️  Action mismatch: expected ${action}, got ${verifyData.action}`)
      return res.json({
        success: false,
        error: 'Action mismatch',
      })
    }

    // Check score (0.0 - 1.0, higher is better)
    const score = verifyData.score || 0
    const threshold = parseFloat(process.env.RECAPTCHA_SCORE_THRESHOLD || '0.5')

    if (score < threshold) {
      console.warn(`⚠️  Low reCAPTCHA score: ${score} (threshold: ${threshold})`)
      return res.json({
        success: false,
        score,
        error: 'Score too low',
        message: 'Suspicious activity detected',
      })
    }

    // Success!
    console.log(`✅ reCAPTCHA verified: score ${score}, action ${verifyData.action}`)
    return res.json({
      success: true,
      score,
      action: verifyData.action,
      hostname: verifyData.hostname,
    })

  } catch (error) {
    console.error('❌ reCAPTCHA verification error:', error)
    return res.status(500).json({
      success: false,
      error: 'Verification failed'
    })
  }
})

export default router
