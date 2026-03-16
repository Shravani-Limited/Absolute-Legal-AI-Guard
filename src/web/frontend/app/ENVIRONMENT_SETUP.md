# Environment Setup Guide

## Overview
This application uses environment variables for all sensitive configuration. **Never hardcode credentials** in the source code.

## Quick Start

1. **Copy the example environment file:**
   ```bash
   cp .env.example .env
   ```

2. **Edit `.env` with your actual credentials:**
   ```bash
   nano .env  # or use your preferred editor
   ```

3. **Restart the development server:**
   ```bash
   npm run dev
   ```

## Environment Variables

### Required Variables

#### Stripe Configuration
```env
VITE_STRIPE_PUBLIC_KEY=pk_test_...
```
- **Description**: Your Stripe publishable key
- **Where to get it**: [Stripe Dashboard](https://dashboard.stripe.com/apikeys)
- **Note**: Use `pk_test_` for development, `pk_live_` for production

#### API Configuration
```env
VITE_API_BASE_URL=http://localhost:8000
```
- **Description**: Base URL for your backend API
- **Development**: Usually `http://localhost:8000`
- **Production**: Your production API URL (e.g., `https://api.aegislegal.ai`)

#### Application Configuration
```env
VITE_APP_NAME=Aegis Legal
VITE_APP_URL=http://localhost:5173
```
- **Description**: Application name and URL
- **Used for**: Branding, redirects, and metadata

### Optional Variables (Backend Only)

These should **NEVER** be in the frontend `.env` file:

```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

⚠️ **Security Warning**: Secret keys should only be used on the backend server, never in the frontend code.

## Stripe Price IDs (Optional)

For production Stripe integration, add your price IDs:

```env
VITE_STRIPE_PRICE_PRO_MONTHLY=price_1234567890
VITE_STRIPE_PRICE_PRO_YEARLY=price_0987654321
VITE_STRIPE_PRICE_ENTERPRISE_MONTHLY=price_1122334455
VITE_STRIPE_PRICE_ENTERPRISE_YEARLY=price_5544332211
```

## Getting Stripe Credentials

### 1. Create a Stripe Account
- Go to [stripe.com](https://stripe.com)
- Sign up for a free account

### 2. Get API Keys
- Navigate to [Dashboard → Developers → API Keys](https://dashboard.stripe.com/apikeys)
- Copy your **Publishable key** (starts with `pk_test_`)
- Keep your **Secret key** secure (starts with `sk_test_`)

### 3. Create Products and Prices
- Go to [Dashboard → Products](https://dashboard.stripe.com/products)
- Create products for each plan (Pro, Enterprise)
- Create prices for monthly and yearly billing
- Copy the price IDs (start with `price_`)

### 4. Set Up Webhooks (Production)
- Go to [Dashboard → Developers → Webhooks](https://dashboard.stripe.com/webhooks)
- Add endpoint: `https://your-domain.com/api/webhook`
- Select events to listen to
- Copy the webhook signing secret (starts with `whsec_`)

## Environment Files

### `.env` (Local Development)
- Contains your development credentials
- **Never commit to git** (already in `.gitignore`)
- Each developer has their own `.env` file

### `.env.example` (Template)
- Template showing required variables
- **Safe to commit to git**
- No actual credentials, just placeholders

### `.env.production` (Production)
- Production credentials
- Stored securely on your hosting platform
- Never commit to git

## Security Best Practices

### ✅ DO:
- Use environment variables for all credentials
- Keep `.env` in `.gitignore`
- Use different keys for development and production
- Rotate keys regularly
- Use Stripe test mode for development
- Validate environment variables on startup

### ❌ DON'T:
- Hardcode API keys in source code
- Commit `.env` files to git
- Share credentials in chat/email
- Use production keys in development
- Expose secret keys in frontend code
- Log sensitive credentials

## Configuration Files

### `src/config/env.ts`
Centralized configuration that reads from environment variables:

```typescript
import config from '@/config/env'

// Access configuration
const apiUrl = config.api.baseUrl
const stripePubKey = config.stripe.publicKey
```

### `src/services/stripe.ts`
Stripe service that uses configuration:

```typescript
import stripeService from '@/services/stripe'

// Use Stripe service
const stripe = await stripeService.getStripe()
```

## Deployment

### Vercel
```bash
vercel env add VITE_STRIPE_PUBLIC_KEY
vercel env add VITE_API_BASE_URL
vercel env add VITE_APP_URL
```

### Netlify
Add environment variables in:
- Site settings → Build & deploy → Environment

### Docker
```dockerfile
ENV VITE_STRIPE_PUBLIC_KEY=${VITE_STRIPE_PUBLIC_KEY}
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}
```

### Traditional Hosting
Create `.env.production` on the server:
```bash
ssh user@server
cd /var/www/app
nano .env.production
```

## Troubleshooting

### "Stripe is not configured" Warning
- Check that `VITE_STRIPE_PUBLIC_KEY` is set in `.env`
- Ensure the key starts with `pk_test_` or `pk_live_`
- Restart the development server after changing `.env`

### Environment Variables Not Loading
- Vite requires variables to start with `VITE_`
- Restart dev server after changing `.env`
- Check for typos in variable names
- Ensure `.env` is in the project root

### API Connection Errors
- Verify `VITE_API_BASE_URL` is correct
- Check that backend server is running
- Ensure CORS is configured on backend

## Testing

### Test Mode (Development)
```env
VITE_STRIPE_PUBLIC_KEY=pk_test_...
```
- Use Stripe test cards
- No real charges
- Test webhooks with Stripe CLI

### Live Mode (Production)
```env
VITE_STRIPE_PUBLIC_KEY=pk_live_...
```
- Real payment processing
- Actual charges
- Production webhooks

## Stripe Test Cards

For testing in development:

| Card Number | Description |
|-------------|-------------|
| 4242 4242 4242 4242 | Successful payment |
| 4000 0000 0000 9995 | Declined payment |
| 4000 0025 0000 3155 | Requires authentication |

Use any future expiry date and any 3-digit CVC.

## Support

For environment setup issues:
1. Check this documentation
2. Verify all required variables are set
3. Check the browser console for configuration warnings
4. Review the [Stripe documentation](https://stripe.com/docs)

## Additional Resources

- [Vite Environment Variables](https://vitejs.dev/guide/env-and-mode.html)
- [Stripe API Keys](https://stripe.com/docs/keys)
- [Stripe Testing](https://stripe.com/docs/testing)
- [Stripe Webhooks](https://stripe.com/docs/webhooks)
