#!/usr/bin/env node
/**
 * Create Stripe Products and Prices
 * 
 * This script creates the subscription products and prices in your Stripe account
 */

import 'dotenv/config'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2026-01-28.clover'
})

async function createProducts() {
    console.log('🚀 Creating Stripe Products and Prices...\n')

    try {
        // Create Pro Plan Product
        console.log('1️⃣  Creating Pro Plan...')
        const professionalProduct = await stripe.products.create({
            name: 'Pro Plan',
            description: 'Powerful legal intelligence for growing firms with unlimited audits and full reasoning swarm access',
            metadata: {
                plan: 'PROFESSIONAL'
            }
        })
        console.log(`   ✅ Product created: ${professionalProduct.id}`)

        // Create Pro Monthly Price
        const professionalMonthly = await stripe.prices.create({
            product: professionalProduct.id,
            unit_amount: 2900, // £29.00 in pence
            currency: 'gbp',
            recurring: {
                interval: 'month'
            },
            nickname: 'Pro - Monthly'
        })
        console.log(`   ✅ Monthly Price ID: ${professionalMonthly.id}`)

        // Create Pro Yearly Price
        const professionalYearly = await stripe.prices.create({
            product: professionalProduct.id,
            unit_amount: 29000, // £290.00 in pence (2 months free)
            currency: 'gbp',
            recurring: {
                interval: 'year'
            },
            nickname: 'Pro - Yearly (2 months free)'
        })
        console.log(`   ✅ Yearly Price ID: ${professionalYearly.id}\n`)

        // Create Enterprise Plan Product
        console.log('2️⃣  Creating Enterprise Plan...')
        const enterpriseProduct = await stripe.products.create({
            name: 'Enterprise Plan',
            description: 'Institutional-grade safety & custom training with Bletchley Alignment and SLA guarantees',
            metadata: {
                plan: 'ENTERPRISE'
            }
        })
        console.log(`   ✅ Product created: ${enterpriseProduct.id}`)

        // Create Enterprise Monthly Price
        const enterpriseMonthly = await stripe.prices.create({
            product: enterpriseProduct.id,
            unit_amount: 19900, // £199.00 in pence
            currency: 'gbp',
            recurring: {
                interval: 'month'
            },
            nickname: 'Enterprise - Monthly'
        })
        console.log(`   ✅ Monthly Price ID: ${enterpriseMonthly.id}`)

        // Create Enterprise Yearly Price
        const enterpriseYearly = await stripe.prices.create({
            product: enterpriseProduct.id,
            unit_amount: 199000, // £1,990.00 in pence (2 months free)
            currency: 'gbp',
            recurring: {
                interval: 'year'
            },
            nickname: 'Enterprise - Yearly (2 months free)'
        })
        console.log(`   ✅ Yearly Price ID: ${enterpriseYearly.id}\n`)

        // Print summary
        console.log('━'.repeat(60))
        console.log('✅ All products and prices created successfully!\n')
        console.log('📋 Price IDs to update in stripe.service.ts:\n')
        console.log('PRO: {')
        console.log('  priceId: {')
        console.log(`    monthly: '${professionalMonthly.id}',`)
        console.log(`    yearly: '${professionalYearly.id}'`)
        console.log('  }')
        console.log('},')
        console.log('ENTERPRISE: {')
        console.log('  priceId: {')
        console.log(`    monthly: '${enterpriseMonthly.id}',`)
        console.log(`    yearly: '${enterpriseYearly.id}'`)
        console.log('  }')
        console.log('}')
        console.log('━'.repeat(60))

        // Return the price IDs
        return {
            professional: {
                monthly: professionalMonthly.id,
                yearly: professionalYearly.id
            },
            enterprise: {
                monthly: enterpriseMonthly.id,
                yearly: enterpriseYearly.id
            }
        }

    } catch (error) {
        console.error('❌ Error creating products:', error.message)
        throw error
    }
}

// Run the script
createProducts()
    .then((priceIds) => {
        console.log('\n✅ Script completed successfully!')
        console.log('\n💡 Next step: Update services/stripe.service.ts with these Price IDs')
        process.exit(0)
    })
    .catch((error) => {
        console.error('\n❌ Script failed:', error)
        process.exit(1)
    })
