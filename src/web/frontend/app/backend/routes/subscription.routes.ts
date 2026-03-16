/**
 * Subscription Routes
 * 
 * Handles subscription management via Stripe
 */

import { Router, Request, Response } from 'express'
import { stripeService, SUBSCRIPTION_PLANS } from '../services/stripe.service'
import { authenticate } from '../middleware/auth'
import { asyncHandler, AppError } from '../middleware/errorHandler'
import prisma from '../config/database'
import { emailService } from '../services/email.service'

const router = Router()

/**
 * GET /api/subscriptions/plans
 * Get available subscription plans
 */
router.get('/plans', (req: Request, res: Response) => {
    res.json({
        plans: Object.entries(SUBSCRIPTION_PLANS).map(([key, plan]) => ({
            id: key,
            name: plan.name,
            pricing: {
                monthly: {
                    amount: plan.price.monthly,
                    formatted: `£${(plan.price.monthly / 100).toFixed(2)}`
                },
                yearly: {
                    amount: plan.price.yearly,
                    formatted: `£${(plan.price.yearly / 100).toFixed(2)}`
                }
            },
            features: plan.features
        }))
    })
})

/**
 * POST /api/subscriptions/create-checkout
 * Create Stripe checkout session
 */
router.post('/create-checkout', authenticate, asyncHandler(async (req: Request, res: Response) => {
    const { plan, billingPeriod } = req.body
    const userId = req.user!.userId
    const userEmail = req.user!.email

    if (!['PROFESSIONAL', 'ENTERPRISE'].includes(plan)) {
        throw new AppError('Invalid plan selected', 400)
    }

    if (!['monthly', 'yearly'].includes(billingPeriod)) {
        throw new AppError('Invalid billing period', 400)
    }

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173'

    const session = await stripeService.createCheckoutSession({
        userId,
        userEmail,
        plan,
        billingPeriod,
        successUrl: `${frontendUrl}/billing?success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${frontendUrl}/billing?canceled=true`
    })

    res.json({
        sessionId: session.id,
        url: session.url
    })
}))

/**
 * POST /api/subscriptions/create-portal
 * Create Stripe customer portal session
 */
router.post('/create-portal', authenticate, asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId

    // Get user's subscription
    const subscription = await prisma.subscription.findFirst({
        where: { user_id: userId },
        orderBy: { current_period_end: 'desc' }
    })

    if (!subscription) {
        throw new AppError('No active subscription found', 404)
    }

    // Get Stripe customer ID from subscription metadata or create customer
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, name: true }
    })

    if (!user || !user.email) {
        throw new AppError('User not found', 404)
    }

    let customer = await stripeService.getCustomerByEmail(user.email)

    if (!customer) {
        customer = await stripeService.createCustomer({
            email: user.email,
            name: user.name || '',
            metadata: { userId }
        })
    }

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173'
    const portalSession = await stripeService.createPortalSession(
        customer.id,
        `${frontendUrl}/billing`
    )

    res.json({
        url: portalSession.url
    })
}))

/**
 * GET /api/subscriptions/current
 * Get current user's subscription
 */
router.get('/current', authenticate, asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId

    const subscription = await prisma.subscription.findFirst({
        where: { user_id: userId },
        orderBy: { current_period_end: 'desc' }
    })

    if (!subscription) {
        return res.json({
            subscription: null,
            plan: 'STARTER'
        })
    }

    res.json({
        subscription: {
            id: subscription.id,
            plan: subscription.plan,
            status: subscription.status,
            amount: subscription.amount,
            currency: subscription.currency,
            currentPeriodEnd: subscription.current_period_end
        },
        plan: subscription.plan || 'STARTER'
    })
}))

/**
 * POST /api/subscriptions/cancel
 * Cancel subscription
 */
router.post('/cancel', authenticate, asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId
    const { immediate = false } = req.body

    const subscription = await prisma.subscription.findFirst({
        where: {
            user_id: userId,
            status: 'ACTIVE'
        }
    })

    if (!subscription) {
        throw new AppError('No active subscription found', 404)
    }

    // Cancel in Stripe (assuming subscription ID is stored)
    // You'll need to store Stripe subscription ID in your database
    // For now, just update the database
    await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
            status: immediate ? 'CANCELED' : 'CANCELING',
            current_period_end: immediate ? new Date() : subscription.current_period_end
        }
    })

    // Get user details for email
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, name: true }
    })

    if (user && user.email) {
        // Send cancellation email
        await emailService.sendSubscriptionCancellation({
            email: user.email,
            name: user.name || 'User',
            plan: subscription.plan || 'Professional',
            accessUntil: subscription.current_period_end?.toLocaleDateString() || 'N/A'
        })
    }

    res.json({
        message: immediate
            ? 'Subscription cancelled immediately'
            : 'Subscription will be cancelled at the end of the billing period',
        accessUntil: subscription.current_period_end
    })
}))

/**
 * POST /api/subscriptions/reactivate
 * Reactivate a cancelled subscription
 */
router.post('/reactivate', authenticate, asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId

    const subscription = await prisma.subscription.findFirst({
        where: {
            user_id: userId,
            status: 'CANCELING'
        }
    })

    if (!subscription) {
        throw new AppError('No cancelling subscription found', 404)
    }

    await prisma.subscription.update({
        where: { id: subscription.id },
        data: { status: 'ACTIVE' }
    })

    res.json({
        message: 'Subscription reactivated successfully'
    })
}))

/**
 * GET /api/subscriptions/invoices
 * Get user's invoices
 */
router.get('/invoices', authenticate, asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId

    const invoices = await prisma.invoice.findMany({
        where: { userId },
        orderBy: { created_at: 'desc' },
        take: 20
    })

    res.json({
        invoices: invoices.map(inv => ({
            id: inv.id,
            amount: inv.amount.toString(),
            currency: inv.currency,
            status: inv.status,
            description: inv.description,
            paidAt: inv.paidAt,
            dueDate: inv.dueDate,
            createdAt: inv.created_at
        }))
    })
}))

export default router
