/**
 * Authentication Routes
 * 
 * Routes for user authentication and authorization
 */

import { Router } from 'express'
import {
  register,
  login,
  getCurrentUser,
  refreshAccessToken,
  logout,
  changePassword
} from '../controllers/auth.controller'
import { authenticate } from '../middleware/auth'
import { authLimiter } from '../middleware/rateLimit'

const router = Router()

// Public routes (with rate limiting)
router.post('/register', authLimiter, register)
router.post('/login', authLimiter, login)
router.post('/refresh', refreshAccessToken)

// Protected routes
router.get('/me', authenticate, getCurrentUser)
router.post('/logout', authenticate, logout)
router.post('/change-password', authenticate, changePassword)

export default router
