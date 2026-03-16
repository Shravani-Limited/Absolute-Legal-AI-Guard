#!/usr/bin/env node
/**
 * Email Service Test Script
 * 
 * Tests the Sender.net email integration
 * Run: node scripts/test-email.js <your-email@example.com>
 */

import 'dotenv/config'
import { emailService } from '../services/email.service.js'

const testEmail = process.argv[2]

if (!testEmail) {
    console.error('❌ Please provide an email address to test')
    console.log('Usage: node scripts/test-email.js your-email@example.com')
    process.exit(1)
}

// Validate email format
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
if (!emailRegex.test(testEmail)) {
    console.error('❌ Invalid email format')
    process.exit(1)
}

console.log('🧪 Testing Email Service Configuration\n')
console.log('━'.repeat(60))

// Check environment variables
console.log('\n📋 Configuration Check:')
console.log(`   API Token: ${process.env.SENDER_API_TOKEN ? '✅ Set' : '❌ Missing'}`)
console.log(`   From Email: ${process.env.SENDER_FROM_EMAIL || 'noreply@aegislegal.ai'}`)
console.log(`   From Name: ${process.env.SENDER_FROM_NAME || 'Aegis Legal'}`)
console.log(`   Test Email: ${testEmail}`)

if (!process.env.SENDER_API_TOKEN) {
    console.error('\n❌ SENDER_API_TOKEN is not set in .env file')
    process.exit(1)
}

console.log('\n━'.repeat(60))

async function runTests() {
    console.log('\n🚀 Starting Email Tests...\n')

    // Test 1: Welcome Email
    console.log('1️⃣  Testing Welcome Email...')
    try {
        const result = await emailService.sendWelcomeEmail({
            email: testEmail,
            name: 'Test User'
        })

        if (result.success) {
            console.log('   ✅ Welcome email sent successfully')
        } else {
            console.log(`   ❌ Failed: ${result.error}`)
        }
    } catch (error) {
        console.log(`   ❌ Error: ${error.message}`)
    }

    // Wait a bit between emails to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Test 2: Password Reset Email
    console.log('\n2️⃣  Testing Password Reset Email...')
    try {
        const result = await emailService.sendPasswordReset({
            email: testEmail,
            name: 'Test User',
            resetUrl: 'https://aegislegal.ai/reset-password?token=test123'
        })

        if (result.success) {
            console.log('   ✅ Password reset email sent successfully')
        } else {
            console.log(`   ❌ Failed: ${result.error}`)
        }
    } catch (error) {
        console.log(`   ❌ Error: ${error.message}`)
    }

    await new Promise(resolve => setTimeout(resolve, 2000))

    // Test 3: Compliance Alert Email
    console.log('\n3️⃣  Testing Compliance Alert Email...')
    try {
        const result = await emailService.sendComplianceAlert({
            email: testEmail,
            name: 'Test User',
            alertTitle: 'New ICO Guidance Published',
            alertDescription: 'The ICO has published new guidance on data protection impact assessments (DPIAs). Please review the updated requirements.',
            severity: 'medium',
            actionUrl: 'https://aegislegal.ai/dashboard'
        })

        if (result.success) {
            console.log('   ✅ Compliance alert email sent successfully')
        } else {
            console.log(`   ❌ Failed: ${result.error}`)
        }
    } catch (error) {
        console.log(`   ❌ Error: ${error.message}`)
    }

    console.log('\n━'.repeat(60))
    console.log('\n✅ Email testing complete!')
    console.log(`\n📬 Check your inbox at: ${testEmail}`)
    console.log('   (Don\'t forget to check spam/junk folder)')
    console.log('\n💡 Tips for Production:')
    console.log('   • Verify your domain in Sender.net')
    console.log('   • Set up SPF, DKIM, and DMARC records')
    console.log('   • Monitor bounce rates and deliverability')
    console.log('   • Consider using a dedicated sending domain')
    console.log('\n━'.repeat(60))
}

runTests().catch(error => {
    console.error('\n❌ Test failed:', error)
    process.exit(1)
})
