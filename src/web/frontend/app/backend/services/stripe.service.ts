/**
 * Stripe Service
 * 
 * Handles all Stripe payment and subscription operations
 */

import Stripe from 'stripe'

if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('STRIPE_SECRET_KEY is not set in environment variables')
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2026-01-28.clover',
    typescript: true
})

// Subscription Plans Configuration
export const SUBSCRIPTION_PLANS = {
    STARTER: {
        name: 'Starter',
        priceId: {
            monthly: 'price_starter_monthly',  // You'll need to create these in Stripe Dashboard
            yearly: 'price_starter_yearly'
        },
        price: {
            monthly: 0,
            yearly: 0
        },
        features: [
            '5 Legislative Searches / mo',
            'Core Swarm Access',
            'UK GDPR Baseline',
            'Community Support'
        ]
    },
    PROFESSIONAL: {
        name: 'Pro',
        priceId: {
            monthly: 'price_1T1Fw6EsRXCfUG02yH1kU5hz',
            yearly: 'price_1T1Fw6EsRXCfUG0279JQyQKM'
        },
        price: {
            monthly: 2900,  // £29.00 in pence
            yearly: 29000   // £290.00 in pence (2 months free)
        },
        features: [
            'Unlimited Audits',
            'Full Reasoning Swarm',
            'DPA 2018 Special Rules',
            'Priority 24/7 Support',
            'Custom Doc Generation'
        ]
    },
    ENTERPRISE: {
        name: 'Enterprise',
        priceId: {
            monthly: 'price_1T1Fw7EsRXCfUG02aMKD6M9X',
            yearly: 'price_1T1Fw7EsRXCfUG02AYiOHlma'
        },
        price: {
            monthly: 19900,  // £199.00 in pence
            yearly: 199000   // £1,990.00 in pence
        },
        features: [
            'On-Premise Deployment',
            'Private Knowledge Graphs',
            'Bletchley Safety Accord Alignment',
            'SLA Guarantees',
            'Dedicated Legal Engineer'
        ]
    }
}

class StripeService {
    /**
     * Create a checkout session for subscription
     */
    async createCheckoutSession(params: {
        userId: string
        userEmail: string
        plan: 'PROFESSIONAL' | 'ENTERPRISE'
        billingPeriod: 'monthly' | 'yearly'
        successUrl: string
        cancelUrl: string
    }) {
        const planConfig = SUBSCRIPTION_PLANS[params.plan]
        const priceId = planConfig.priceId[params.billingPeriod]

        const session = await stripe.checkout.sessions.create({
            customer_email: params.userEmail,
            client_reference_id: params.userId,
            mode: 'subscription',
            payment_method_types: ['card'],
            line_items: [
                {
                    price: priceId,
                    quantity: 1
                }
            ],
            subscription_data: {
                metadata: {
                    userId: params.userId,
                    plan: params.plan,
                    billingPeriod: params.billingPeriod
                }
            },
            success_url: params.successUrl,
            cancel_url: params.cancelUrl,
            allow_promotion_codes: true,
            billing_address_collection: 'required'
        })

        return session
    }

    /**
     * Create a customer portal session for managing subscriptions
     */
    async createPortalSession(customerId: string, returnUrl: string) {
        const session = await stripe.billingPortal.sessions.create({
            customer: customerId,
            return_url: returnUrl
        })

        return session
    }

    /**
     * Get subscription details
     */
    async getSubscription(subscriptionId: string) {
        return await stripe.subscriptions.retrieve(subscriptionId)
    }

    /**
     * Cancel subscription
     */
    async cancelSubscription(subscriptionId: string, cancelAtPeriodEnd = true) {
        if (cancelAtPeriodEnd) {
            // Cancel at end of billing period
            return await stripe.subscriptions.update(subscriptionId, {
                cancel_at_period_end: true
            })
        } else {
            // Cancel immediately
            return await stripe.subscriptions.cancel(subscriptionId)
        }
    }

    /**
     * Reactivate a cancelled subscription
     */
    async reactivateSubscription(subscriptionId: string) {
        return await stripe.subscriptions.update(subscriptionId, {
            cancel_at_period_end: false
        })
    }

    /**
     * Update subscription (upgrade/downgrade)
     */
    async updateSubscription(params: {
        subscriptionId: string
        newPlan: 'PROFESSIONAL' | 'ENTERPRISE'
        newBillingPeriod: 'monthly' | 'yearly'
    }) {
        const subscription = await stripe.subscriptions.retrieve(params.subscriptionId)
        const planConfig = SUBSCRIPTION_PLANS[params.newPlan]
        const newPriceId = planConfig.priceId[params.newBillingPeriod]

        return await stripe.subscriptions.update(params.subscriptionId, {
            items: [
                {
                    id: subscription.items.data[0].id,
                    price: newPriceId
                }
            ],
            proration_behavior: 'create_prorations',
            metadata: {
                ...subscription.metadata,
                plan: params.newPlan,
                billingPeriod: params.newBillingPeriod
            }
        })
    }

    /**
     * Pause subscription
     */
    async pauseSubscription(subscriptionId: string) {
        return await stripe.subscriptions.update(subscriptionId, {
            pause_collection: {
                behavior: 'mark_uncollectible'
            }
        })
    }

    /**
     * Resume paused subscription
     */
    async resumeSubscription(subscriptionId: string) {
        return await stripe.subscriptions.update(subscriptionId, {
            pause_collection: null
        })
    }

    /**
     * Get customer by ID
     */
    async getCustomer(customerId: string) {
        return await stripe.customers.retrieve(customerId)
    }

    /**
     * Get customer by email
     */
    async getCustomerByEmail(email: string) {
        const customers = await stripe.customers.list({
            email,
            limit: 1
        })
        return customers.data[0] || null
    }

    /**
     * Create customer
     */
    async createCustomer(params: {
        email: string
        name: string
        metadata?: Record<string, string>
    }) {
        return await stripe.customers.create({
            email: params.email,
            name: params.name,
            metadata: params.metadata || {}
        })
    }

    /**
     * List customer invoices
     */
    async getCustomerInvoices(customerId: string, limit = 10) {
        return await stripe.invoices.list({
            customer: customerId,
            limit
        })
    }

    /**
   * Get upcoming invoice
   * Note: Method signature varies by Stripe version
   */
    async getUpcomingInvoice(customerId: string) {
        try {
            // Using type assertion for compatibility
            return await (stripe.invoices as any).retrieveUpcoming({
                customer: customerId
            })
        } catch (error) {
            // No upcoming invoice
            return null
        }
    }

    /**
     * Verify webhook signature
     */
    verifyWebhookSignature(payload: string | Buffer, signature: string): Stripe.Event {
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET
        if (!webhookSecret) {
            throw new Error('STRIPE_WEBHOOK_SECRET is not configured')
        }

        return stripe.webhooks.constructEvent(payload, signature, webhookSecret)
    }

    /**
     * Get payment method
     */
    async getPaymentMethod(paymentMethodId: string) {
        return await stripe.paymentMethods.retrieve(paymentMethodId)
    }

    /**
     * List customer payment methods
     */
    async getCustomerPaymentMethods(customerId: string) {
        return await stripe.paymentMethods.list({
            customer: customerId,
            type: 'card'
        })
    }
}

// Export singleton instance
export const stripeService = new StripeService()
export default stripeService
