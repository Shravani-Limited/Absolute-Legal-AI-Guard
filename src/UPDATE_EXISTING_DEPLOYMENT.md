# 🔄 Update Existing Deployment - Stripe Integration

## What's New in This Update

✅ **Stripe Subscription System**
- Professional Plan (£49/month, £490/year)
- Enterprise Plan (£199/month, £1,990/year)
- Subscription management (upgrade, downgrade, cancel, reactivate)
- Webhook handlers for all subscription events
- Email notifications for subscription events

✅ **New API Endpoints**
- `/api/subscriptions/*` - Subscription management
- `/api/webhooks/stripe` - Stripe webhook handler

✅ **Updated Backend**
- New Stripe service
- Subscription routes
- Webhook routes
- Email notifications for subscriptions

## 📋 Quick Update Steps

### Step 1: Access Your Server

```bash
# Use your existing SSH connection method
ssh -i /Users/harishsagawane/videoavatar-deploy-key.pem ubuntu@aegislegal.ai
```

### Step 2: Pull Latest Code

```bash
cd /home/ubuntu/DeployFlow-Guard
git pull origin main
```

### Step 3: Update Environment Variables

```bash
# Edit backend .env file
nano web/frontend/app/backend/.env
```

**Add these new variables (if not already present):**

```bash
# Stripe Configuration (Live Keys)
STRIPE_SECRET_KEY="[REDACTED_STRIPE_KEY]"
STRIPE_PUBLISHABLE_KEY="pk_live_51T1FcUEsRXCfUG02KV4qLeOw9IqHuw8VenwjLCNdEVexJMhCI25na1gPmvMLEwE9avTr9GdIemb6fFTbWKif3zLa00uPKEPL4L"
STRIPE_WEBHOOK_SECRET="whsec_H3EYtMRgidc9Lprl4wclyyvEZx2JLGtX"

# Update these for production
NODE_ENV=production
DATABASE_URL="postgres://postgres:nqLrsJUrLxrlax37HI30Hz8l0WLYJ3l2yOL4YuwuqQcNZtI3GRPqYab6vC1HK28C@y4c00gk8g0g8g00w80o4ggsg:5432/postgres?sslmode=require"
FRONTEND_URL="https://aegislegal.ai"
VITE_APP_URL="https://aegislegal.ai"

# IMPORTANT: Update JWT secrets (generate new ones)
JWT_SECRET="ANSTPNNCbVn98nhnvR+AIOmUsxe9BbSnJFFS5ibWY5Y="
JWT_REFRESH_SECRET="1XNTeFSgDbE/3nqz7sTDGJHyRR2GPlxthT7M4tGYWJQ="
```

Save and exit (`Ctrl+X`, then `Y`, then `Enter`)

### Step 4: Update Frontend Environment

```bash
nano web/frontend/app/.env
```

**Update these:**

```bash
VITE_APP_URL="https://aegislegal.ai"
VITE_API_BASE_URL="https://aegislegal.ai/api"
VITE_STRIPE_PUBLIC_KEY="pk_live_51T1FcUEsRXCfUG02KV4qLeOw9IqHuw8VenwjLCNdEVexJMhCI25na1gPmvMLEwE9avTr9GdIemb6fFTbWKif3zLa00uPKEPL4L"
```

### Step 5: Rebuild and Restart

```bash
# Stop containers
docker-compose down

# Rebuild with new code
docker-compose build

# Start services
docker-compose up -d

# Wait for services to start
sleep 20

# Check status
docker-compose ps
```

### Step 6: Run Database Migrations

```bash
# This will add the new subscription and invoice tables
docker-compose exec backend npx prisma migrate deploy
```

### Step 7: Verify Deployment

```bash
# Check backend health
curl http://localhost:3001/health

# Should show:
# {
#   "status": "healthy",
#   "database": "connected",
#   "services": {
#     "email": true,
#     "recaptcha": true,
#     "stripe": true  ← Should be true now
#   }
# }

# Check logs
docker-compose logs -f backend
```

### Step 8: Update Stripe Webhook URL

1. Go to: https://dashboard.stripe.com/webhooks
2. Click on your webhook endpoint
3. Update URL to: `https://aegislegal.ai/api/webhooks/stripe`
4. Save changes

## ✅ Verification Checklist

After deployment, verify:

- [ ] All containers running: `docker-compose ps`
- [ ] Backend health check passing: `curl https://aegislegal.ai/api/health`
- [ ] Frontend accessible: `https://aegislegal.ai`
- [ ] Subscription plans endpoint: `curl https://aegislegal.ai/api/subscriptions/plans`
- [ ] No errors in logs: `docker-compose logs --tail=50`

## 🧪 Test Subscription Flow

1. Visit: https://aegislegal.ai
2. Login or register
3. Go to Billing page
4. Click "Upgrade to Professional"
5. Use test card: `4242 4242 4242 4242`
6. Complete checkout
7. Verify:
   - Subscription created in database
   - Webhook event received (check logs)
   - Confirmation email sent

## 🔄 Rollback (If Needed)

If something goes wrong:

```bash
# Stop new version
docker-compose down

# Checkout previous version
git log --oneline -5  # Find previous commit
git checkout <previous-commit-hash>

# Rebuild and restart
docker-compose build
docker-compose up -d
```

## 📊 Monitor After Deployment

```bash
# Watch all logs
docker-compose logs -f

# Watch backend only
docker-compose logs -f backend

# Check for errors
docker-compose logs | grep -i error

# Monitor resources
docker stats
```

## 🆘 Troubleshooting

### Backend Won't Start
```bash
# Check logs
docker-compose logs backend

# Verify environment variables
docker-compose exec backend printenv | grep STRIPE

# Test database connection
docker-compose exec backend npx prisma db pull
```

### Stripe Not Working
```bash
# Verify Stripe keys are set
docker-compose exec backend printenv | grep STRIPE

# Check webhook logs in Stripe Dashboard
# https://dashboard.stripe.com/webhooks

# Test webhook endpoint
curl -X POST https://aegislegal.ai/api/webhooks/stripe
```

### Database Migration Failed
```bash
# Check migration status
docker-compose exec backend npx prisma migrate status

# Force reset (CAUTION: Development only!)
# docker-compose exec backend npx prisma migrate reset

# Apply migrations manually
docker-compose exec backend npx prisma migrate deploy
```

## 📞 Quick Commands

```bash
# Restart services
docker-compose restart

# View logs
docker-compose logs -f

# Check status
docker-compose ps

# Access backend shell
docker-compose exec backend sh

# Backup database
docker-compose exec -T db pg_dump -U postgres legal_ai_guard > backup_$(date +%Y%m%d).sql
```

---

## ⚡ Super Quick Update (If You're Confident)

```bash
cd /home/ubuntu/DeployFlow-Guard
git pull origin main
docker-compose down
docker-compose build
docker-compose up -d
docker-compose exec backend npx prisma migrate deploy
docker-compose logs -f
```

---

**That's it!** Your Stripe integration will be live! 🚀

**Important:** Don't forget to update the Stripe webhook URL in the dashboard!
