/**
 * Stripe Webhook Handler
 * 
 * Handles Stripe webhook events for subscriptions and payments
 */

import { Router, Request, Response } from 'express'
import { stripeService } from '../services/stripe.service'
import prisma from '../config/database'
import { emailService } from '../services/email.service'
import Stripe from 'stripe'

const router = Router()

/**
 * POST /api/webhooks/stripe
 * Handle Stripe webhook events
 */
router.post('/stripe', async (req: Request, res: Response) => {
    const signature = req.headers['stripe-signature'] as string

    if (!signature) {
        return res.status(400).json({ error: 'Missing stripe-signature header' })
    }

    let event: Stripe.Event

    try {
        // Verify webhook signature
        event = stripeService.verifyWebhookSignature(
            req.body,
            signature
        )
    } catch (error) {
        console.error('⚠️  Webhook signature verification failed:', error)
        return res.status(400).json({ error: 'Invalid signature' })
    }

    console.log(`📨 Received Stripe webhook: ${event.type}`)

    try {
        switch (event.type) {
            case 'checkout.session.completed':
                await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session)
                break

            case 'customer.subscription.created':
                await handleSubscriptionCreated(event.data.object as Stripe.Subscription)
                break

            case 'customer.subscription.updated':
                await handleSubscriptionUpdated(event.data.object as Stripe.Subscription)
                break

            case 'customer.subscription.deleted':
                await handleSubscriptionDeleted(event.data.object as Stripe.Subscription)
                break

            case 'invoice.paid':
                await handleInvoicePaid(event.data.object as Stripe.Invoice)
                break

            case 'invoice.payment_failed':
                await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice)
                break

            case 'customer.subscription.trial_will_end':
                await handleTrialWillEnd(event.data.object as Stripe.Subscription)
                break

            default:
                console.log(`Unhandled event type: ${event.type}`)
        }

        res.json({ received: true })
    } catch (error) {
        console.error('Error processing webhook:', error)
        res.status(500).json({ error: 'Webhook processing failed' })
    }
})

/**
 * Handle successful checkout
 */
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    const userId = session.client_reference_id
    const customerEmail = session.customer_email

    if (!userId) {
        console.error('No userId in checkout session')
        return
    }

    console.log(`✅ Checkout completed for user ${userId}`)

    // Get subscription details
    if (session.subscription) {
        const subscription = await stripeService.getSubscription(session.subscription as string)

        // Create or update subscription in database
        await prisma.subscription.upsert({
            where: { id: subscription.id },
            create: {
                id: subscription.id,
                user_id: userId,
                plan: subscription.metadata?.plan || 'PROFESSIONAL',
                status: 'ACTIVE',
                amount: subscription.items.data[0]?.price?.unit_amount || 0,
                currency: subscription.currency.toUpperCase(),
                current_period_end: new Date((subscription as any).current_period_end * 1000)
            },
            update: {
                status: 'ACTIVE',
                current_period_end: new Date((subscription as any).current_period_end * 1000)
            }
        })

        // Get user details
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { email: true, name: true }
        })

        if (user && user.email) {
            // Send confirmation email
            await emailService.sendSubscriptionConfirmation({
                email: user.email,
                name: user.name || 'User',
                plan: subscription.metadata.plan || 'Professional',
                amount: `£${((subscription.items.data[0].price.unit_amount || 0) / 100).toFixed(2)}`,
                billingPeriod: subscription.metadata.billingPeriod as 'monthly' | 'yearly' || 'monthly',
                nextBillingDate: new Date((subscription as any).current_period_end * 1000).toLocaleDateString()
            })
        }
    }
}

/**
 * Handle subscription created
 */
async function handleSubscriptionCreated(subscription: Stripe.Subscription) {
    const userId = subscription.metadata.userId

    if (!userId) {
        console.error('No userId in subscription metadata')
        return
    }

    console.log(`✅ Subscription created for user ${userId}`)

    await prisma.subscription.upsert({
        where: { id: subscription.id },
        create: {
            id: subscription.id,
            user_id: userId,
            plan: subscription.metadata.plan || 'PROFESSIONAL',
            status: subscription.status.toUpperCase(),
            amount: subscription.items.data[0].price.unit_amount || 0,
            currency: subscription.currency.toUpperCase(),
            current_period_end: new Date((subscription as any).current_period_end * 1000)
        },
        update: {
            status: subscription.status.toUpperCase(),
            current_period_end: new Date((subscription as any).current_period_end * 1000)
        }
    })
}

/**
 * Handle subscription updated (upgrade/downgrade)
 */
async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
    console.log(`🔄 Subscription updated: ${subscription.id}`)

    await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
            plan: subscription.metadata.plan || 'PROFESSIONAL',
            status: subscription.status.toUpperCase(),
            amount: subscription.items.data[0].price.unit_amount || 0,
            current_period_end: new Date((subscription as any).current_period_end * 1000)
        }
    })
}

/**
 * Handle subscription deleted/cancelled
 */
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
    console.log(`❌ Subscription deleted: ${subscription.id}`)

    await prisma.subscription.update({
        where: { id: subscription.id },
        data: {
            status: 'CANCELED'
        }
    })
}

/**
 * Handle successful invoice payment
 */
async function handleInvoicePaid(invoice: Stripe.Invoice) {
    console.log(`💳 Invoice paid: ${invoice.id}`)

    const subscription = await prisma.subscription.findUnique({
        where: { id: (invoice as any).subscription as string }
    })

    if (!subscription) {
        console.error('Subscription not found for invoice')
        return
    }

    // Create invoice record
    await prisma.invoice.create({
        data: {
            id: invoice.id,
            userId: subscription.user_id || '',
            subscriptionId: ((invoice as any).subscription as string) || undefined,
            amount: invoice.amount_paid / 100,
            currency: invoice.currency.toUpperCase(),
            status: 'PAID',
            description: invoice.description || 'Subscription payment',
            stripeInvoiceId: invoice.id,
            paidAt: new Date(invoice.status_transitions.paid_at! * 1000)
        }
    })

    // Get user details
    const user = await prisma.user.findUnique({
        where: { id: subscription.user_id || '' },
        select: { email: true, name: true }
    })

    if (user && user.email) {
        // Send invoice receipt email
        await emailService.sendInvoiceReceipt({
            email: user.email,
            name: user.name || 'User',
            invoiceId: invoice.number || invoice.id,
            amount: `£${(invoice.amount_paid / 100).toFixed(2)}`,
            description: invoice.description || 'Subscription payment',
            date: new Date(invoice.created * 1000).toLocaleDateString(),
            downloadUrl: invoice.invoice_pdf || undefined
        })
    }
}

/**
 * Handle failed invoice payment
 */
async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
    console.log(`⚠️  Invoice payment failed: ${invoice.id}`)

    const subscription = await prisma.subscription.findUnique({
        where: { id: (invoice as any).subscription as string }
    })

    if (!subscription) {
        return
    }

    // Update subscription status
    await prisma.subscription.update({
        where: { id: subscription.id },
        data: { status: 'PAST_DUE' }
    })

    // TODO: Send payment failed email notification
}

/**
 * Handle trial ending soon
 */
async function handleTrialWillEnd(subscription: Stripe.Subscription) {
    console.log(`⏰ Trial ending soon: ${subscription.id}`)
    // TODO: Send trial ending notification email
}

export default router
