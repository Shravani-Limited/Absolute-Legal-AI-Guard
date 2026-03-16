/**
 * Admin Routes
 * 
 * Routes for admin dashboard and user management
 */

import { Router } from 'express'
import {
  getSystemHealth,
  getAllUsers,
  getUserById,
  updateUserRole,
  updateUserStatus,
  deleteUser,
  createAdminUser,
  getAuditLogs,
  getSystemStats,
  updateUserSubscription,
  getAllSubscriptions,
  getSubscriptionById,
  updateSubscriptionStatus
} from '../controllers/admin.controller'
import { authenticate } from '../middleware/auth'

const router = Router()

// All admin routes require authentication
router.use(authenticate)

// System monitoring
router.get('/system/health', getSystemHealth)
router.get('/stats', getSystemStats)

// User management
router.get('/users', getAllUsers)
router.get('/users/:id', getUserById)
router.post('/users/create-admin', createAdminUser)
router.patch('/users/:id/role', updateUserRole)
router.patch('/users/:id/status', updateUserStatus)
router.patch('/users/:id/subscription', updateUserSubscription)
router.delete('/users/:id', deleteUser)

// Subscription management
router.get('/subscriptions', getAllSubscriptions)
router.get('/subscriptions/:id', getSubscriptionById)
router.post('/subscriptions/:id/:action', updateSubscriptionStatus)

// Audit logs
router.get('/audit-logs', getAuditLogs)

export default router
