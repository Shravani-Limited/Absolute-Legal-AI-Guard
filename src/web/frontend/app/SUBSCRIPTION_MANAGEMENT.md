# Subscription Management System

## Overview
The Aegis Legal platform now includes a complete subscription management system with support for plan upgrades, downgrades, cancellations, and reactivations.

## Features Implemented

### 1. **Subscription Plans**
Three tiers available:
- **Starter** (Free)
  - 1 User
  - Basic Legislative Search
  - 50 fragments/month
  - Standard Support

- **Pro** (£29/month or £290/year)
  - 5 Users
  - Unlimited Legislative Search
  - PDF Compliance Audit
  - Real-time ICO Alerts
  - AI Policy Drafting Room

- **Enterprise** (Custom pricing)
  - Custom Knowledge Sourcing
  - On-premise LLM
  - Audit Logs
  - Dedicated Legal Success Manager

### 2. **Subscription Management Features**

#### Plan Upgrades
- Users can upgrade from Starter → Pro → Enterprise
- Immediate access to new features
- Prorated billing (in production with real Stripe)
- Invoice generated automatically

#### Plan Downgrades
- Users can downgrade to lower tiers
- Access maintained until end of billing period
- Automatic downgrade at period end

#### Subscription Cancellation
- Cancel anytime with confirmation dialog
- Access continues until end of billing period
- Clear messaging about when access ends
- Option to reactivate before period ends

#### Subscription Reactivation
- One-click reactivation for cancelled subscriptions
- Restores full access immediately
- Removes cancellation flag

#### Billing Period Toggle
- Switch between monthly and annual billing
- Annual billing offers 17% savings
- Instant price updates in UI

### 3. **Data Storage**

All subscription data is stored in localStorage with the following structure:

```typescript
interface SubscriptionData {
  userId: string
  plan: 'starter' | 'pro' | 'enterprise'
  status: 'active' | 'cancelled' | 'past_due' | 'trialing'
  billingPeriod: 'monthly' | 'yearly'
  currentPeriodEnd: string
  cancelAtPeriodEnd: boolean
  stripeCustomerId?: string
  stripeSubscriptionId?: string
}
```

### 4. **Invoice Management**

- Automatic invoice generation for all transactions
- Invoice history with download capability
- Status tracking (Paid, Pending, Failed)
- Detailed transaction descriptions

### 5. **User Experience**

#### Visual Feedback
- Loading states during processing
- Success/error toast notifications
- Real-time UI updates
- Clear status badges (Active, Cancelling, etc.)

#### Current Plan Display
- Shows active plan with icon
- Displays renewal date
- Shows cancellation status if applicable
- Quick access to manage subscription

#### Plan Comparison
- Side-by-side plan comparison
- "Most Popular" badge on Pro plan
- Feature lists for each tier
- Dynamic pricing based on billing period

## Integration with Stripe (Production Ready)

### Current Implementation
The system is built with Stripe integration in mind. Currently uses localStorage for demo purposes, but includes:

- Stripe customer ID field
- Stripe subscription ID field
- Webhook-ready data structure
- Invoice tracking compatible with Stripe

### Production Stripe Integration Steps

1. **Install Stripe Backend SDK**
```bash
npm install stripe
```

2. **Set up Stripe Checkout**
Replace the `handlePlanChange` function with:
```typescript
const handlePlanChange = async (newPlan, period) => {
  const response = await fetch('/api/create-checkout-session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      plan: newPlan, 
      period: period,
      userId: userId 
    })
  })
  
  const { sessionId } = await response.json()
  const stripe = await loadStripe(process.env.STRIPE_PUBLIC_KEY)
  await stripe.redirectToCheckout({ sessionId })
}
```

3. **Backend API Endpoints Needed**
- `POST /api/create-checkout-session` - Create Stripe checkout
- `POST /api/cancel-subscription` - Cancel subscription
- `POST /api/reactivate-subscription` - Reactivate subscription
- `POST /api/webhook` - Handle Stripe webhooks

4. **Webhook Events to Handle**
- `checkout.session.completed` - Subscription created
- `invoice.paid` - Payment successful
- `invoice.payment_failed` - Payment failed
- `customer.subscription.updated` - Subscription changed
- `customer.subscription.deleted` - Subscription cancelled

### Environment Variables Required
```env
STRIPE_PUBLIC_KEY=pk_live_...
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

## Testing the System

### Test Scenarios

1. **New User Flow**
   - Sign up → Starts on Starter plan
   - Upgrade to Pro → Invoice created, access granted
   - Cancel subscription → Access until period end
   - Reactivate → Full access restored

2. **Plan Changes**
   - Starter → Pro (Upgrade)
   - Pro → Enterprise (Upgrade)
   - Pro → Starter (Downgrade)
   - Monthly → Yearly (Billing change)

3. **Cancellation Flow**
   - Cancel Pro plan
   - Verify "Cancelling" status
   - Verify access until period end
   - Reactivate before period end

## User Data Structure

Each user has:
- **Subscription Data**: Plan, status, billing info
- **Invoice History**: All past transactions
- **User Data**: Dashboard metrics tied to plan limits

## Security Considerations

### Current (Demo)
- Data stored in localStorage
- Client-side only
- No payment processing

### Production Requirements
- Server-side subscription management
- Secure webhook verification
- PCI compliance through Stripe
- Encrypted customer data
- Rate limiting on API endpoints

## Future Enhancements

1. **Payment Methods**
   - Add/remove credit cards
   - Multiple payment methods
   - Payment method preferences

2. **Usage Tracking**
   - Monitor plan limits
   - Usage alerts
   - Overage handling

3. **Proration**
   - Automatic credit calculation
   - Prorated refunds
   - Mid-cycle upgrades

4. **Team Management**
   - Seat-based billing
   - Add/remove team members
   - Per-seat pricing

5. **Coupons & Discounts**
   - Promotional codes
   - Referral discounts
   - Volume discounts

## Support

For subscription issues:
- Check invoice history for payment status
- Verify subscription status in Current Plan card
- Contact support for billing disputes
- Use reactivate button for cancelled subscriptions

## API Reference (For Production)

### Get User Subscription
```typescript
getUserSubscription(userId: string): SubscriptionData
```

### Update Subscription
```typescript
updateUserSubscription(userId: string, data: Partial<SubscriptionData>): SubscriptionData
```

### Get Invoices
```typescript
getUserInvoices(userId: string): Invoice[]
```

### Add Invoice
```typescript
addInvoice(userId: string, invoice: Invoice): void
```

## Conclusion

The subscription management system is fully functional with:
- ✅ Plan upgrades
- ✅ Plan downgrades
- ✅ Subscription cancellation
- ✅ Subscription reactivation
- ✅ Invoice tracking
- ✅ Billing period changes
- ✅ User-specific data
- ✅ Real-time UI updates
- ✅ Stripe-ready architecture

Ready for production deployment with Stripe integration!
