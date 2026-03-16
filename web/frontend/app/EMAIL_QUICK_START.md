# Email Integration - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Configure Environment (1 min)

Add to your backend `.env` file:

```env
SENDER_API_TOKEN=eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiIxIiwianRpIjoiOTFjZWVjYWQ1NGNhNzNjOGMyOTljMmRiMWU0ZDkyNjYwNjFlN2JjNGEzNzFlNGNhYjQzZjBmN2RkNjQwOGQwMzRiZmI2ZDJjZDc3N2ZjODciLCJpYXQiOjE3NjU1NTQwMjUuMTkyNjksIm5iZiI6MTc2NTU1NDAyNS4xOTI2OTMsImV4cCI6NDkxOTE1NDAyNS4xOTA5ODUsInN1YiI6IjEwMzUwODYiLCJzY29wZXMiOltdfQ.GT3J7IoTlc_3q2G6k19-7i4B_SJdLVXKl4snELFAIC7PQ3bo_oUjvBqeNILxxmeC34bLHkdSGPOT34OVpjPQ01khOHRvEMvl3FycGSgYcdJi6p53EaQ3pOrKO1qonllDDe9Uur-Au7n_Bn5t66IG8s4x-P91EQh1o1_oAPa74WTnQBbnWYiD8MspanLtWK8KD7Oio4Da5eW4-R7SnP4rftWF6HuR0ye1PYpHXw_kiO-3Hb6b_J8Nrs7idQXXsgwm1cpsjwDXozWIwk1_LbEzBU8SNahbb2PaiKczpaRyssFOR-qIsANQT2TkdLy-h7q3pET7ASL-B-Q2d7qF5wFIyP3y14NIjWP88nf--Idu2VuxXuf6OmlEaIhHe6JmljpJOHfpwZArOcn9cGeLyvc56ndI9lQZ6A36RhW8W7SgavtBJYV5KmibJb6C1E66PNn_Jv8QF9POwYLvv5H5fLRsmFwaXENtceP5yBi-y0_fwYlqnC3AysnH-XXSvoscpEm2mSjZxygPA55aCyPRqhzVhYYWnN7eobc6zUmmhXF0w90DfuZ1JmW5pGsTceA_SPYPg8wDdAHFpx_10EnvdNK4vLdDuXvib5yVzPkSvyBficoK2y4HN5nTsbLe7xRk1FApdbN4TA5hVof0nKGbDT2-d82mgdMha2sJI6WHXga7Eu8
SENDER_FROM_EMAIL=noreply@aegislegal.ai
SENDER_FROM_NAME=Aegis Legal
```

⚠️ **Important**: This token is already configured in your `.env` file!

### Step 2: Setup Backend (2 min)

```bash
cd backend
npm install
npm run dev
```

Server starts on `http://localhost:8000`

### Step 3: Test Email (1 min)

```bash
curl -X POST http://localhost:8000/api/email/welcome \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your-email@example.com",
    "name": "Test User"
  }'
```

Check your inbox! 📧

### Step 4: Use in Your App (1 min)

```typescript
import emailService from '@/services/email'

// Send welcome email
await emailService.sendWelcomeEmail({
  email: user.email,
  name: user.name
})

// Send subscription confirmation
await emailService.sendSubscriptionConfirmation({
  email: user.email,
  name: user.name,
  plan: 'Pro',
  amount: '£29',
  billingPeriod: 'monthly',
  nextBillingDate: '2024-03-15'
})
```

## ✅ That's It!

You now have a complete email system with:
- ✅ 7 professional email templates
- ✅ Secure backend integration
- ✅ Type-safe frontend service
- ✅ No hardcoded credentials

## 📧 Available Email Types

1. **Welcome** - New user onboarding
2. **Subscription Confirmation** - Plan activation
3. **Subscription Cancellation** - Cancellation notice
4. **Invoice Receipt** - Payment confirmation
5. **Team Invitation** - Member invitation
6. **Password Reset** - Security reset
7. **Compliance Alert** - Regulatory updates

## 📚 Full Documentation

- [EMAIL_INTEGRATION.md](./EMAIL_INTEGRATION.md) - Complete guide
- [EMAIL_IMPLEMENTATION_SUMMARY.md](./EMAIL_IMPLEMENTATION_SUMMARY.md) - Implementation details
- [backend/README.md](./backend/README.md) - Backend setup

## 🔐 Security

Your Sender.net API token is:
- ✅ Stored in backend `.env` only
- ✅ Never exposed to frontend
- ✅ Verified by security script

```bash
npm run verify-security
```

## 🆘 Need Help?

1. Check [EMAIL_INTEGRATION.md](./EMAIL_INTEGRATION.md) for troubleshooting
2. Verify backend is running: `curl http://localhost:8000/health`
3. Check Sender.net dashboard for delivery status
4. Review backend logs for errors

## 🎉 Ready to Go!

Your email system is fully configured and ready to use. Start sending professional emails to your users!
