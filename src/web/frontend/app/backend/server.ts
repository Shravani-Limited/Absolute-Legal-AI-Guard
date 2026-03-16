/**
 * Aegis Legal Backend Server
 * 
 * Production-ready Express server with PostgreSQL database
 */

import 'dotenv/config'
import express, { Express, Request, Response } from 'express'
import cors from 'cors'
import prisma from './config/database'
import { errorHandler, notFoundHandler } from './middleware/errorHandler'
import { apiLimiter } from './middleware/rateLimit'

// Import routes
import authRoutes from './routes/auth.routes'
import emailRoutes from './routes/email.routes'
import recaptchaRoutes from './routes/recaptcha.routes'
import adminRoutes from './routes/admin.routes'
import dashboardRoutes from './routes/dashboard.routes'
import projectRoutes from './routes/project.routes'
import chatRoutes from './routes/chat.routes'
import legalRoutes from './routes/legal.routes'
import subscriptionRoutes from './routes/subscription.routes'
import webhookRoutes from './routes/webhook.routes'

const app: Express = express()
const PORT = process.env.PORT || 8000

// Trust proxy (for rate limiting behind reverse proxy)
app.set('trust proxy', 1)

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}))
// Webhook routes (must be before express.json() to get raw body)
app.use('/webhooks', express.raw({ type: 'application/json' }), webhookRoutes)

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Apply rate limiting to all routes
app.use(apiLimiter)

// Health check endpoint
app.get('/health', async (req: Request, res: Response) => {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`

    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      database: 'connected',
      services: {
        email: !!process.env.SENDER_API_TOKEN,
        recaptcha: !!process.env.RECAPTCHA_SECRET_KEY,
        stripe: !!process.env.STRIPE_SECRET_KEY
      }
    })
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Database connection failed'
    })
  }
})

// API Routes
app.use('/auth', authRoutes)
app.use('/email', emailRoutes)
app.use('/recaptcha', recaptchaRoutes)
app.use('/admin', adminRoutes)
app.use('/dashboard', dashboardRoutes)
app.use('/projects', projectRoutes)
app.use('/chats', chatRoutes)
app.use('/legal', legalRoutes)
app.use('/subscriptions', subscriptionRoutes)

// 404 handler
app.use(notFoundHandler)

// Error handling middleware (must be last)
app.use(errorHandler)

// Start server
const server = app.listen(PORT, () => {
  console.log('🚀 Aegis Legal Backend Server')
  console.log(`📍 Server running on http://localhost:${PORT}`)
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`)
  console.log(`💾 Database: ${process.env.DATABASE_URL ? 'Connected' : 'Not configured'}`)
  console.log(`📧 Email service: ${process.env.SENDER_API_TOKEN ? 'Configured' : 'Not configured'}`)
  console.log(`🔒 reCAPTCHA: ${process.env.RECAPTCHA_SECRET_KEY ? 'Configured' : 'Not configured'}`)
  console.log(`💳 Stripe: ${process.env.STRIPE_SECRET_KEY ? 'Configured' : 'Not configured'}`)
  console.log('✅ Server ready to accept connections')
})

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM signal received: closing HTTP server')
  server.close(async () => {
    console.log('HTTP server closed')
    await prisma.$disconnect()
    console.log('Database connection closed')
    process.exit(0)
  })
})

process.on('SIGINT', async () => {
  console.log('SIGINT signal received: closing HTTP server')
  server.close(async () => {
    console.log('HTTP server closed')
    await prisma.$disconnect()
    console.log('Database connection closed')
    process.exit(0)
  })
})

export default app
