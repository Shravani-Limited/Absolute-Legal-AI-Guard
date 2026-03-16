/**
 * Error Handling Middleware
 * 
 * Centralized error handling for the API
 */

import { Request, Response, NextFunction } from 'express'
import { Prisma } from '@prisma/client'

export class AppError extends Error {
  statusCode: number
  isOperational: boolean
  
  constructor(message: string, statusCode: number = 500) {
    super(message)
    this.statusCode = statusCode
    this.isOperational = true
    
    Error.captureStackTrace(this, this.constructor)
  }
}

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('Error:', err)
  
  // Default error
  let statusCode = 500
  let message = 'Internal server error'
  
  // AppError (custom errors)
  if (err instanceof AppError) {
    statusCode = err.statusCode
    message = err.message
  }
  
  // Prisma errors
  else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    statusCode = 400
    
    switch (err.code) {
      case 'P2002':
        message = 'A record with this value already exists'
        break
      case 'P2025':
        message = 'Record not found'
        statusCode = 404
        break
      case 'P2003':
        message = 'Invalid reference'
        break
      default:
        message = 'Database error'
    }
  }
  
  // Prisma validation errors
  else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400
    message = 'Invalid data provided'
  }
  
  // JWT errors (handled in auth middleware, but just in case)
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid token'
  }
  
  else if (err.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Token expired'
  }
  
  // Validation errors
  else if (err.name === 'ValidationError') {
    statusCode = 400
    message = err.message
  }
  
  // Send error response
  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      details: err
    })
  })
}

// 404 handler
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  res.status(404).json({
    error: 'Not found',
    path: req.path
  })
}

// Async error wrapper
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}
