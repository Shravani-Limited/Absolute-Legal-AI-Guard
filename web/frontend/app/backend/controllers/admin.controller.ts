/**
 * Admin Controller
 * 
 * Handles admin dashboard operations, user management, and system monitoring
 */

import { Request, Response } from 'express'
import prisma from '../config/database'
import { AppError, asyncHandler } from '../middleware/errorHandler'
import bcrypt from 'bcryptjs'

/**
 * Get system health metrics
 * GET /api/admin/system/health
 */
export const getSystemHealth = asyncHandler(async (req: Request, res: Response) => {
  // Verify admin access
  if (req.user?.role !== 'ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
    throw new AppError('Unauthorized - Admin access required', 403)
  }

  // Get system metrics
  const totalUsers = await prisma.user.count()
  const activeUsers = await prisma.user.count({
    where: {
      status: 'ACTIVE'
    }
  })

  // Get recent audit logs
  const recentActivity = await prisma.auditLog.count({
    where: {
      timestamp: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
      }
    }
  })

  // Calculate uptime (since server start)
  const uptime = process.uptime()
  const uptimeHours = Math.floor(uptime / 3600)
  const uptimeMinutes = Math.floor((uptime % 3600) / 60)

  // Get memory usage
  const memoryUsage = process.memoryUsage()
  const memoryUsedMB = Math.round(memoryUsage.heapUsed / 1024 / 1024)
  const memoryTotalMB = Math.round(memoryUsage.heapTotal / 1024 / 1024)
  const memoryPercentage = Math.round((memoryUsedMB / memoryTotalMB) * 100)

  // Proxy GPU and Engine Metrics from Python AI Service
  let engineMetrics = {
    gpu: { vram_used: 0, vram_total: 0, utilization: 0, temperature: 0, active: false }
  }

  try {
    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://ai_backend:8000'
    const aiHealthResp = await fetch(`${aiServiceUrl}/api/admin/system/health`)
    if (aiHealthResp.ok) {
      const aiHealth = await aiHealthResp.json() as any
      engineMetrics.gpu = aiHealth.metrics?.gpu || engineMetrics.gpu
    }
  } catch (err) {
    console.error('Failed to proxy AI Service health:', err)
  }

  res.json({
    status: 'healthy',
    uptime: `${uptimeHours}h ${uptimeMinutes}m`,
    uptimeSeconds: Math.floor(uptime),
    latency: '45ms', // TODO: Implement actual latency measurement
    metrics: {
      totalUsers,
      activeUsers,
      recentActivity,
      memory: {
        used: memoryUsedMB,
        total: memoryTotalMB,
        percentage: memoryPercentage
      },
      cpu: {
        percentage: 45 // TODO: Implement actual CPU monitoring
      },
      storage: {
        percentage: 82 // TODO: Implement actual storage monitoring
      },
      engine: engineMetrics
    },
    timestamp: new Date().toISOString()
  })
})

/**
 * Get all users (admin only)
 * GET /api/admin/users
 */
export const getAllUsers = asyncHandler(async (req: Request, res: Response) => {
  // Verify admin access
  if (req.user?.role !== 'ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
    throw new AppError('Unauthorized - Admin access required', 403)
  }

  const { page = 1, limit = 50, search, role, status } = req.query

  // Build filter
  const where: any = {}

  if (search) {
    where.OR = [
      { email: { contains: search as string, mode: 'insensitive' } },
      { name: { contains: search as string, mode: 'insensitive' } }
    ]
  }

  if (role) {
    where.role = role
  }

  if (status) {
    where.status = status
  }

  // Get users with pagination
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit)
    }),
    prisma.user.count({ where })
  ])

  res.json({
    users,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit))
    }
  })
})

/**
 * Get user details by ID
 * GET /api/admin/users/:id
 */
export const getUserById = asyncHandler(async (req: Request, res: Response) => {
  // Verify admin access
  if (req.user?.role !== 'ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
    throw new AppError('Unauthorized - Admin access required', 403)
  }

  const { id } = req.params

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      status: true,
      createdAt: true
    }
  })

  if (!user) {
    throw new AppError('User not found', 404)
  }

  // Get recent audit logs separately
  const auditLogs = await prisma.auditLog.findMany({
    where: { userId: id },
    take: 20,
    orderBy: { timestamp: 'desc' },
    select: {
      timestamp: true,
      details: true
    }
  })

  res.json({ user: { ...user, auditLogs } })
})

/**
 * Update user role
 * PATCH /api/admin/users/:id/role
 */
export const updateUserRole = asyncHandler(async (req: Request, res: Response) => {
  // Verify super admin access (only super admins can change roles)
  if (req.user?.role !== 'SUPER_ADMIN') {
    throw new AppError('Unauthorized - Super Admin access required', 403)
  }

  const { id } = req.params
  const { role } = req.body

  if (!['USER', 'ADMIN', 'SUPER_ADMIN'].includes(role)) {
    throw new AppError('Invalid role', 400)
  }

  // Prevent changing own role
  if (id === req.user.userId) {
    throw new AppError('Cannot change your own role', 400)
  }

  const user = await prisma.user.update({
    where: { id },
    data: { role },
    select: {
      id: true,
      email: true,
      name: true,
      role: true
    }
  })

  // Log audit
  await prisma.auditLog.create({
    data: {
      userId: req.user.userId,
      details: `Role changed to ${role}`
    }
  })

  res.json({
    message: 'User role updated successfully',
    user
  })
})

/**
 * Update user status
 * PATCH /api/admin/users/:id/status
 */
export const updateUserStatus = asyncHandler(async (req: Request, res: Response) => {
  // Verify admin access
  if (req.user?.role !== 'ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
    throw new AppError('Unauthorized - Admin access required', 403)
  }

  const { id } = req.params
  const { status } = req.body

  if (!['ACTIVE', 'INACTIVE', 'SUSPENDED'].includes(status)) {
    throw new AppError('Invalid status', 400)
  }

  // Prevent changing own status
  if (id === req.user.userId) {
    throw new AppError('Cannot change your own status', 400)
  }

  const user = await prisma.user.update({
    where: { id },
    data: { status },
    select: {
      id: true,
      email: true,
      name: true,
      status: true
    }
  })

  // Log audit
  await prisma.auditLog.create({
    data: {
      userId: req.user.userId,
      details: `Status changed to ${status}`
    }
  })

  res.json({
    message: 'User status updated successfully',
    user
  })
})

/**
 * Delete user
 * DELETE /api/admin/users/:id
 */
export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  // Verify super admin access
  if (req.user?.role !== 'SUPER_ADMIN') {
    throw new AppError('Unauthorized - Super Admin access required', 403)
  }

  const { id } = req.params

  // Prevent deleting own account
  if (id === req.user.userId) {
    throw new AppError('Cannot delete your own account', 400)
  }

  // Delete user (cascade will handle related records)
  await prisma.user.delete({
    where: { id }
  })

  // Log audit
  await prisma.auditLog.create({
    data: {
      userId: req.user.userId,
      details: `User ${id} deleted`
    }
  })

  res.json({
    message: 'User deleted successfully'
  })
})

/**
 * Create admin user
 * POST /api/admin/users/create-admin
 */
export const createAdminUser = asyncHandler(async (req: Request, res: Response) => {
  // Verify super admin access
  if (req.user?.role !== 'SUPER_ADMIN') {
    throw new AppError('Unauthorized - Super Admin access required', 403)
  }

  const { email, password, name, role = 'ADMIN' } = req.body

  // Validation
  if (!email || !password || !name) {
    throw new AppError('Email, password, and name are required', 400)
  }

  if (!['ADMIN', 'SUPER_ADMIN'].includes(role)) {
    throw new AppError('Invalid admin role', 400)
  }

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { email: email.toLowerCase() }
  })

  if (existingUser) {
    throw new AppError('User with this email already exists', 409)
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10)

  // Create admin user
  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      password: hashedPassword,
      name: name.trim(),
      role,
      status: 'ACTIVE'
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true
    }
  })

  // Log audit
  await prisma.auditLog.create({
    data: {
      userId: req.user.userId,
      details: `Admin user created with role ${role}`
    }
  })

  res.status(201).json({
    message: 'Admin user created successfully',
    user
  })
})

/**
 * Get audit logs
 * GET /api/admin/audit-logs
 */
export const getAuditLogs = asyncHandler(async (req: Request, res: Response) => {
  // Verify admin access
  if (req.user?.role !== 'ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
    throw new AppError('Unauthorized - Admin access required', 403)
  }

  const { page = 1, limit = 50, userId, action, resource } = req.query

  // Build filter
  const where: any = {}

  if (userId) {
    where.userId = userId
  }

  if (action) {
    where.action = action
  }

  if (resource) {
    where.resource = resource
  }

  // Get logs with pagination
  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { timestamp: 'desc' },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit)
    }),
    prisma.auditLog.count({ where })
  ])

  // Get user info for each log
  const logsWithUsers = await Promise.all(
    logs.map(async (log) => {
      if (!log.userId) return { ...log, user: null }

      const user = await prisma.user.findUnique({
        where: { id: log.userId },
        select: {
          email: true,
          name: true,
          role: true
        }
      })

      return { ...log, user }
    })
  )

  res.json({
    logs: logsWithUsers,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit))
    }
  })
})

/**
 * Get system statistics
 * GET /api/admin/stats
 */
export const getSystemStats = asyncHandler(async (req: Request, res: Response) => {
  // Verify admin access
  if (req.user?.role !== 'ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
    throw new AppError('Unauthorized - Admin access required', 403)
  }

  const now = new Date()
  const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000)
  const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const last30d = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

  // Get various statistics
  const [
    totalUsers,
    newUsersToday,
    newUsersWeek,
    newUsersMonth,
    activeUsersToday,
    activeUsersWeek,
    totalLogins,
    loginsToday,
    totalActions,
    actionsToday
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: last24h } } }),
    prisma.user.count({ where: { createdAt: { gte: last7d } } }),
    prisma.user.count({ where: { createdAt: { gte: last30d } } }),
    prisma.user.count({ where: { status: 'ACTIVE' } }), // Active users (no lastLoginAt field)
    prisma.user.count({ where: { status: 'ACTIVE' } }), // Active users (no lastLoginAt field)
    prisma.auditLog.count({ where: { action: 'USER_LOGIN' } }),
    prisma.auditLog.count({ where: { action: 'USER_LOGIN', timestamp: { gte: last24h } } }),
    prisma.auditLog.count(),
    prisma.auditLog.count({ where: { timestamp: { gte: last24h } } })
  ])

  res.json({
    users: {
      total: totalUsers,
      newToday: newUsersToday,
      newThisWeek: newUsersWeek,
      newThisMonth: newUsersMonth,
      activeToday: activeUsersToday,
      activeThisWeek: activeUsersWeek
    },
    activity: {
      totalLogins,
      loginsToday,
      totalActions,
      actionsToday
    },
    timestamp: now.toISOString()
  })
})

/**
 * Update user subscription plan
 * PATCH /api/admin/users/:id/subscription
 */
export const updateUserSubscription = asyncHandler(async (req: Request, res: Response) => {
  // Verify admin access
  if (req.user?.role !== 'ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
    throw new AppError('Unauthorized - Admin access required', 403)
  }

  const { id } = req.params
  const { plan } = req.body

  if (!['STARTER', 'PROFESSIONAL', 'ENTERPRISE'].includes(plan)) {
    throw new AppError('Invalid plan', 400)
  }

  const user = await prisma.user.findUnique({
    where: { id },
    include: { subscriptions: true }
  })

  if (!user) {
    throw new AppError('User not found', 404)
  }

  let subscription;
  const existingSub = user.subscriptions[0];

  if (existingSub) {
    subscription = await prisma.subscription.update({
      where: { id: existingSub.id },
      data: {
        plan,
        status: 'ACTIVE',
        current_period_end: new Date('2099-12-31') // Set long expiry for manual admin updates
      }
    });
  } else {
    subscription = await prisma.subscription.create({
      data: {
        user_id: id,
        plan,
        status: 'ACTIVE',
        current_period_end: new Date('2099-12-31')
      }
    });
  }

  // Log audit
  await prisma.auditLog.create({
    data: {
      userId: req.user.userId,
      details: `Plan for user ${id} updated to ${plan}`
    }
  })

  res.json({
    message: 'User subscription updated successfully',
    subscription
  })
})

/**
 * Get all subscriptions (admin only)
 * GET /api/admin/subscriptions
 */
export const getAllSubscriptions = asyncHandler(async (req: Request, res: Response) => {
  // Verify admin access
  if (req.user?.role !== 'ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
    throw new AppError('Unauthorized - Admin access required', 403)
  }

  const { page = 1, limit = 50, search, plan, status } = req.query

  // Build filter
  const where: any = {}

  if (search) {
    where.users = {
      OR: [
        { email: { contains: search as string, mode: 'insensitive' } },
        { name: { contains: search as string, mode: 'insensitive' } }
      ]
    }
  }

  if (plan) {
    where.plan = plan
  }

  if (status) {
    where.status = status
  }

  // Get subscriptions with pagination
  const [subscriptions, total] = await Promise.all([
    prisma.subscription.findMany({
      where,
      include: {
        users: {
          select: {
            id: true,
            email: true,
            name: true,
            status: true
          }
        }
      },
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit)
    }),
    prisma.subscription.count({ where })
  ])

  res.json({
    subscriptions,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit))
    }
  })
})

/**
 * Get subscription details by ID
 * GET /api/admin/subscriptions/:id
 */
export const getSubscriptionById = asyncHandler(async (req: Request, res: Response) => {
  // Verify admin access
  if (req.user?.role !== 'ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
    throw new AppError('Unauthorized - Admin access required', 403)
  }

  const { id } = req.params

  const subscription = await prisma.subscription.findUnique({
    where: { id },
    include: {
      users: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true
        }
      }
    }
  })

  if (!subscription) {
    throw new AppError('Subscription not found', 404)
  }

  res.json({ subscription })
})

/**
 * Update subscription status (Cancel/Pause/Resume)
 * POST /api/admin/subscriptions/:id/:action
 */
export const updateSubscriptionStatus = asyncHandler(async (req: Request, res: Response) => {
  // Verify admin access
  if (req.user?.role !== 'ADMIN' && req.user?.role !== 'SUPER_ADMIN') {
    throw new AppError('Unauthorized - Admin access required', 403)
  }

  const { id, action } = req.params

  let newStatus: string
  switch (action) {
    case 'cancel':
      newStatus = 'CANCELLED'
      break
    case 'pause':
      newStatus = 'PAUSED'
      break
    case 'resume':
      newStatus = 'ACTIVE'
      break
    default:
      throw new AppError('Invalid action', 400)
  }

  const subscription = await prisma.subscription.update({
    where: { id },
    data: { status: newStatus as any },
    include: {
      users: {
        select: { email: true }
      }
    }
  })

  // Log audit
  await prisma.auditLog.create({
    data: {
      userId: req.user.userId,
      details: `Subscription ${id} status updated to ${newStatus} for user ${subscription.users?.email || 'unknown'}`
    }
  })

  res.json({
    message: `Subscription ${action}ed successfully`,
    subscription
  })
})
