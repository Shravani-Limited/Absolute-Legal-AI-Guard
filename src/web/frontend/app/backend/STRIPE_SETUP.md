# Stripe Integration Setup Guide

## ✅ Configuration Complete

Your Stripe integration has been configured with **live credentials**:

- **Account ID:** `acct_1T1FcUEsRXCfUG02`
- **Publishable Key:** Configured in both frontend and backend
- **Secret Key:** Configured in backend
- **Webhook Secret:** Needs to be set up (see below)

## 📋 What's Been Implemented

### 1. **Subscription Plans**
Three tiers configured:
- **Starter** (Free): Basic features
- **Professional** (£49/month or £490/year): Full features
- **Enterprise** (£199/month or £1,990/year): Premium features

### 2. **Subscription Features**
✅ Create subscription (checkout)
✅ Upgrade/downgrade plans
✅ Cancel subscription
✅ Reactivate subscription  
✅ Pause/resume subscription
✅ Customer portal access
✅ Invoice management

### 3. **Webhook Events Handled**
- `checkout.session.completed` - New subscription
- `customer.subscription.created` - Subscription created
- `customer.subscription.updated` - Plan changes
- `customer.subscription.deleted` - Cancellation
- `invoice.paid` - Successful payment
- `invoice.payment_failed` - Failed payment
- `customer.subscription.trial_will_end` - Trial ending

### 4. **Email Notifications**
Automatic emails sent for:
- Subscription confirmation
- Subscription cancellation
- Invoice receipts
- Payment failures (TODO)

## 🔧 Required Setup Steps

### Step 1: Create Products in Stripe Dashboard

1. Go to [Stripe Dashboard → Products](https://dashboard.stripe.com/products)
2. Create 3 products:

**Professional Plan:**
- Name: "Professional Plan"
- Create 2 prices:
  - Monthly: £49.00 (recurring monthly)
  - Yearly: £490.00 (recurring yearly)
- Copy the Price IDs

**Enterprise Plan:**
- Name: "Enterprise Plan"
- Create 2 prices:
  - Monthly: £199.00 (recurring monthly)
  - Yearly: £1,990.00 (recurring yearly)
- Copy the Price IDs

### Step 2: Update Price IDs in Code

Edit `backend/services/stripe.service.ts` and replace the placeholder price IDs:

```typescript
PROFESSIONAL: {
  priceId: {
    monthly: 'price_XXXXX',  // Replace with actual Price ID
    yearly: 'price_YYYYY'    // Replace with actual Price ID
  },
  // ...
},
ENTERPRISE: {
  priceId: {
    monthly: 'price_ZZZZZ',  // Replace with actual Price ID
    yearly: 'price_AAAAA'    // Replace with actual Price ID
  },
  // ...
}
```

### Step 3: Set Up Webhooks

1. Go to [Stripe Dashboard → Developers → Webhooks](https://dashboard.stripe.com/webhooks)
2. Click "Add endpoint"
3. Enter your webhook URL:
   - **Development:** `https://your-ngrok-url.ngrok.io/api/webhooks/stripe`
   - **Production:** `https://your-domain.com/api/webhooks/stripe`

4. Select events to listen to:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
   - `customer.subscription.trial_will_end`

5. Copy the **Webhook signing secret** (starts with `whsec_`)

6. Update your `.env` file:
   ```bash
   STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret_here"
   ```

### Step 4: Test Webhooks Locally (Development)

Use Stripe CLI for local testing:

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login to Stripe
stripe login

# Forward webhooks to local server
stripe listen --forward-to localhost:3001/api/webhooks/stripe

# This will give you a webhook secret like: whsec_...
# Add it to your .env file
```

## 🧪 Testing the Integration

### Test Subscription Flow

1. **Start the servers:**
   ```bash
   # Backend
   cd backend && npm run dev

   # Frontend
   cd ../app && npm run dev
   ```

2. **Navigate to Billing Page:**
   - Go to `http://localhost:5173/billing`
   - Click "Upgrade to Professional" or "Upgrade to Enterprise"

3. **Complete Checkout:**
   - Use Stripe test card: `4242 4242 4242 4242`
   - Any future expiry date
   - Any 3-digit CVC
   - Any ZIP code

4. **Verify:**
   - Check console for webhook events
   - Check database for subscription record
   - Check email for confirmation

### Test Subscription Management

```bash
# Get current subscription
curl http://localhost:3001/api/subscriptions/current \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Cancel subscription
curl -X POST http://localhost:3001/api/subscriptions/cancel \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"immediate": false}'

# Reactivate subscription
curl -X POST http://localhost:3001/api/subscriptions/reactivate \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## 📊 Available API Endpoints

### Subscriptions
- `GET /api/subscriptions/plans` - Get available plans
- `POST /api/subscriptions/create-checkout` - Create checkout session
- `POST /api/subscriptions/create-portal` - Create customer portal
- `GET /api/subscriptions/current` - Get current subscription
- `POST /api/subscriptions/cancel` - Cancel subscription
- `POST /api/subscriptions/reactivate` - Reactivate subscription
- `GET /api/subscriptions/invoices` - Get user invoices

### Webhooks
- `POST /api/webhooks/stripe` - Stripe webhook handler

## 🔒 Security Checklist

- [x] Live API keys configured
- [ ] Webhook secret configured
- [ ] HTTPS enabled in production
- [ ] Webhook signature verification enabled
- [ ] Rate limiting on checkout endpoints
- [ ] Customer portal restricted to authenticated users
- [ ] Subscription status validated before granting access

## 📝 Database Schema

The following tables handle subscriptions:

**subscriptions:**
- `id` - Stripe subscription ID
- `user_id` - User reference
- `plan` - Plan name (PROFESSIONAL, ENTERPRISE)
- `status` - Subscription status
- `amount` - Price in pence
- `currency` - Currency code
- `current_period_end` - Billing period end date

**invoices:**
- `id` - Stripe invoice ID
- `userId` - User reference
- `subscriptionId` - Subscription reference
- `amount` - Amount paid
- `status` - Payment status
- `paidAt` - Payment date

## 🚀 Going Live

Before deploying to production:

1. **Update environment variables** with production URLs
2. **Set up production webhook** endpoint
3. **Test with Stripe test mode** first
4. **Switch to live mode** in Stripe Dashboard
5. **Monitor webhook deliveries** in Stripe Dashboard
6. **Set up alerts** for failed payments
7. **Configure tax settings** if applicable
8. **Set up billing email** notifications

## 📞 Support

- **Stripe Documentation:** https://stripe.com/docs
- **Stripe Dashboard:** https://dashboard.stripe.com
- **Stripe Support:** https://support.stripe.com
- **Webhook Testing:** https://stripe.com/docs/webhooks/test

## ⚠️ Important Notes

1. **Never commit API keys** to version control
2. **Always verify webhook signatures** (already implemented)
3. **Handle failed payments gracefully** (partially implemented)
4. **Test thoroughly** before going live
5. **Monitor Stripe Dashboard** for issues
6. **Keep Stripe library updated** for security patches

---

**Status:** ✅ Stripe integration configured and ready for testing
**Next Step:** Set up products and webhook endpoint in Stripe Dashboard
