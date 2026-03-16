/**
 * Authentication Controller
 * 
 * Handles user registration, login, and token management
 */

import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import prisma from '../config/database'
import { AppError, asyncHandler } from '../middleware/errorHandler'

// Generate JWT token
const generateToken = (userId: string, email: string, role: string): string => {
  return jwt.sign(
    { userId, email, role },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } as jwt.SignOptions
  )
}

// Generate refresh token
const generateRefreshToken = (userId: string): string => {
  return jwt.sign(
    { userId },
    process.env.JWT_REFRESH_SECRET!,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' } as jwt.SignOptions
  )
}

/**
 * Register new user
 * POST /api/auth/register
 */
export const register = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, name } = req.body

  // Validation
  if (!email || !password || !name) {
    throw new AppError('Email, password, and name are required', 400)
  }

  if (password.length < 8) {
    throw new AppError('Password must be at least 8 characters', 400)
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    throw new AppError('Invalid email format', 400)
  }

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: email.toLowerCase() }
  })

  if (existingUser) {
    throw new AppError('User with this email already exists', 409)
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10)

  // Create user
  const user = await prisma.user.create({
    data: {
      email: email.toLowerCase(),
      password: hashedPassword,
      name: name.trim(),
      role: 'USER',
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

  // Generate tokens
  const token = generateToken(user.id, user.email || '', user.role || 'USER')
  const refreshToken = generateRefreshToken(user.id)

  // Log audit
  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: 'USER_REGISTERED',
      details: `User registered: ${user.email}`
    }
  })

  res.status(201).json({
    message: 'User registered successfully',
    user,
    token,
    refreshToken
  })
})

/**
 * Login user
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body

  // Validation
  if (!email || !password) {
    throw new AppError('Email and password are required', 400)
  }

  // Find user
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() }
  })

  if (!user) {
    throw new AppError('Invalid email or password', 401)
  }

  // Check if account is active
  if (user.status !== 'ACTIVE') {
    throw new AppError('Account is not active', 403)
  }

  // Verify password
  const isPasswordValid = user.password ? await bcrypt.compare(password, user.password) : false

  if (!isPasswordValid) {
    throw new AppError('Invalid email or password', 401)
  }

  // Note: lastLoginAt field removed from schema

  // Generate tokens
  const token = generateToken(user.id, user.email || '', user.role || 'USER')
  const refreshToken = generateRefreshToken(user.id)

  // Log audit
  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: 'USER_LOGIN',
      details: `User logged in: ${user.email}`
    }
  })

  res.json({
    message: 'Login successful',
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    token,
    refreshToken
  })
})

/**
 * Get current user
 * GET /api/auth/me
 */
export const getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Not authenticated', 401)
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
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

  res.json({ user })
})

/**
 * Refresh access token
 * POST /api/auth/refresh
 */
export const refreshAccessToken = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body

  if (!refreshToken) {
    throw new AppError('Refresh token is required', 400)
  }

  try {
    // Verify refresh token
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET!
    ) as { userId: string }

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, role: true, status: true }
    })

    if (!user || user.status !== 'ACTIVE') {
      throw new AppError('Invalid refresh token', 401)
    }

    // Generate new access token
    const token = generateToken(user.id, user.email || '', user.role || 'USER')

    res.json({ token })
  } catch (error) {
    throw new AppError('Invalid refresh token', 401)
  }
})

/**
 * Logout user
 * POST /api/auth/logout
 */
export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (req.user) {
    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: req.user.userId,
        action: 'USER_LOGOUT',
        details: `User logged out: ${req.user.userId}`
      }
    })
  }

  res.json({ message: 'Logout successful' })
})

/**
 * Change password
 * POST /api/auth/change-password
 */
export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError('Not authenticated', 401)
  }

  const { currentPassword, newPassword } = req.body

  if (!currentPassword || !newPassword) {
    throw new AppError('Current password and new password are required', 400)
  }

  if (newPassword.length < 8) {
    throw new AppError('New password must be at least 8 characters', 400)
  }

  // Get user with password
  const user = await prisma.user.findUnique({
    where: { id: req.user.userId }
  })

  if (!user) {
    throw new AppError('User not found', 404)
  }

  // Verify current password
  const isPasswordValid = user.password ? await bcrypt.compare(currentPassword, user.password) : false

  if (!isPasswordValid) {
    throw new AppError('Current password is incorrect', 401)
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 10)

  // Update password
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword }
  })

  // Log audit
  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: 'PASSWORD_CHANGED',
      details: `Password changed for user: ${user.id}`
    }
  })

  res.json({ message: 'Password changed successfully' })
})
