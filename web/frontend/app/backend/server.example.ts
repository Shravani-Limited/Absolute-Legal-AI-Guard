/**
 * Example Backend Server with Email Integration
 * 
 * This is an example of how to set up your backend server
 * with the email routes integrated.
 */

import express, { Express, Request, Response } from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import emailRoutes from './routes/email.routes'
import recaptchaRoutes from './routes/recaptcha.routes'

// Load environment variables
dotenv.config()

const app: Express = express()
const PORT = process.env.PORT || 8000

// Middleware
app.use(cors({
  origin: process.env.VITE_APP_URL || 'http://localhost:5173',
  credentials: true
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    emailConfigured: !!process.env.SENDER_API_TOKEN,
    recaptchaConfigured: !!process.env.RECAPTCHA_SECRET_KEY
  })
})

// Email routes
app.use('/api/email', emailRoutes)

// reCAPTCHA routes
app.use('/api/recaptcha', recaptchaRoutes)

// Error handling middleware
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error('Server error:', err)
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  })
})

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found' })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
  console.log(`📧 Email service: ${process.env.SENDER_API_TOKEN ? 'Configured' : 'Not configured'}`)
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`)
})

export default app
