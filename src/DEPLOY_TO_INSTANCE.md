# 🚀 Manual Deployment Instructions for AWS Instance i-00e673796e947fec8

## Current Status
- ✅ Code committed and pushed to GitHub
- ✅ Website is live at https://aegislegal.ai (behind Cloudflare)
- ✅ Stripe integration ready to deploy
- ⚠️ Need to access AWS instance to deploy updates

## 🔍 Find Your Instance IP

### Option 1: AWS Console
1. Go to: https://console.aws.amazon.com/ec2
2. Search for instance: `i-00e673796e947fec8`
3. Copy the "Public IPv4 address"

### Option 2: AWS CLI (if configured)
```bash
aws ec2 describe-instances --instance-ids i-00e673796e947fec8 \
  --query 'Reservations[0].Instances[0].PublicIpAddress' --output text
```

## 📋 Deployment Steps

Once you have the IP address, follow these steps:

### Step 1: SSH to Instance

```bash
# Replace <INSTANCE_IP> with your actual IP
ssh -i /Users/harishsagawane/videoavatar-deploy-key.pem ubuntu@<INSTANCE_IP>
```

### Step 2: Navigate to Project

```bash
cd /home/ubuntu/DeployFlow-Guard
```

### Step 3: Check Current Status

```bash
# Check what's currently running
docker-compose ps

# Check current git status
git status
git log --oneline -5
```

### Step 4: Pull Latest Code

```bash
# Pull the latest updates
git pull origin main

# You should see the new Stripe files being pulled
```

### Step 5: Update Environment Variables

```bash
# Edit backend .env
nano web/frontend/app/backend/.env
```

**Add/Update these variables:**

```bash
# Stripe Configuration (REQUIRED)
STRIPE_SECRET_KEY="[REDACTED_STRIPE_KEY]"
STRIPE_PUBLISHABLE_KEY="pk_live_51T1FcUEsRXCfUG02KV4qLeOw9IqHuw8VenwjLCNdEVexJMhCI25na1gPmvMLEwE9avTr9GdIemb6fFTbWKif3zLa00uPKEPL4L"
STRIPE_WEBHOOK_SECRET="whsec_H3EYtMRgidc9Lprl4wclyyvEZx2JLGtX"

# Production Settings (UPDATE THESE)
NODE_ENV=production
DATABASE_URL="postgres://postgres:nqLrsJUrLxrlax37HI30Hz8l0WLYJ3l2yOL4YuwuqQcNZtI3GRPqYab6vC1HK28C@y4c00gk8g0g8g00w80o4ggsg:5432/postgres?sslmode=require"
FRONTEND_URL="https://aegislegal.ai"
VITE_APP_URL="https://aegislegal.ai"

# JWT Secrets (IMPORTANT: Use these new strong secrets)
JWT_SECRET="ANSTPNNCbVn98nhnvR+AIOmUsxe9BbSnJFFS5ibWY5Y="
JWT_REFRESH_SECRET="1XNTeFSgDbE/3nqz7sTDGJHyRR2GPlxthT7M4tGYWJQ="
```

Save and exit (`Ctrl+X`, `Y`, `Enter`)

```bash
# Also update frontend .env
nano web/frontend/app/.env
```

**Update:**
```bash
VITE_APP_URL="https://aegislegal.ai"
VITE_API_BASE_URL="https://aegislegal.ai/api"
VITE_STRIPE_PUBLIC_KEY="pk_live_51T1FcUEsRXCfUG02KV4qLeOw9IqHuw8VenwjLCNdEVexJMhCI25na1gPmvMLEwE9avTr9GdIemb6fFTbWKif3zLa00uPKEPL4L"
```

### Step 6: Deploy Updates

```bash
# Stop current containers
docker-compose down

# Rebuild images with new code
docker-compose build

# Start services
docker-compose up -d

# Wait for services to start
sleep 20
```

### Step 7: Run Database Migrations

```bash
# This adds the subscription and invoice tables
docker-compose exec backend npx prisma migrate deploy
```

### Step 8: Verify Deployment

```bash
# Check all services are running
docker-compose ps

# Check backend health
curl http://localhost:3001/health

# Expected output:
# {
#   "status": "healthy",
#   "database": "connected",
#   "services": {
#     "email": true,
#     "recaptcha": true,
#     "stripe": true  ← Should be true!
#   }
# }

# Check logs
docker-compose logs --tail=50
```

### Step 9: Test from Outside

```bash
# Exit SSH
exit

# Test from your local machine
curl https://aegislegal.ai/api/health
curl https://aegislegal.ai/api/subscriptions/plans
```

## ⚠️ Post-Deployment Tasks

### 1. Update Stripe Webhook URL

1. Go to: https://dashboard.stripe.com/webhooks
2. Click on your webhook endpoint
3. Update URL to: `https://aegislegal.ai/api/webhooks/stripe`
4. Save changes

### 2. Test Subscription Flow

1. Visit: https://aegislegal.ai
2. Login or register
3. Go to Billing page
4. Try upgrading to Professional plan
5. Use test card: `4242 4242 4242 4242`
6. Verify subscription is created

## 🔄 If Something Goes Wrong

### Rollback to Previous Version

```bash
# On the instance
cd /home/ubuntu/DeployFlow-Guard

# Stop containers
docker-compose down

# Checkout previous version
git log --oneline -10  # Find the commit before the update
git checkout <previous-commit-hash>

# Rebuild and restart
docker-compose build
docker-compose up -d
```

### Check Logs for Errors

```bash
# All logs
docker-compose logs -f

# Backend only
docker-compose logs -f backend

# Search for errors
docker-compose logs | grep -i error
```

## 📊 What's New

After this deployment, you'll have:

- ✅ **Subscription Plans**: Professional (£49/month) & Enterprise (£199/month)
- ✅ **Stripe Checkout**: Integrated payment flow
- ✅ **Subscription Management**: Upgrade, downgrade, cancel, reactivate
- ✅ **Webhook Handling**: Automatic processing of Stripe events
- ✅ **Email Notifications**: Subscription confirmations, cancellations, invoices
- ✅ **Customer Portal**: Self-service subscription management
- ✅ **Invoice Management**: View and download invoices

## 📞 Quick Reference Commands

```bash
# SSH to instance
ssh -i /Users/harishsagawane/videoavatar-deploy-key.pem ubuntu@<INSTANCE_IP>

# Navigate to project
cd /home/ubuntu/DeployFlow-Guard

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Restart services
docker-compose restart

# Rebuild after code changes
docker-compose down && docker-compose build && docker-compose up -d
```

## ✅ Deployment Checklist

- [ ] Found instance IP address
- [ ] SSH'd to instance successfully
- [ ] Pulled latest code from GitHub
- [ ] Updated backend .env with Stripe keys
- [ ] Updated frontend .env with Stripe public key
- [ ] Ran `docker-compose down`
- [ ] Ran `docker-compose build`
- [ ] Ran `docker-compose up -d`
- [ ] Ran database migrations
- [ ] Verified all containers are running
- [ ] Tested health endpoint
- [ ] Updated Stripe webhook URL
- [ ] Tested subscription flow

---

**Need the Instance IP?**

You can find it in:
1. AWS Console: https://console.aws.amazon.com/ec2
2. Search for: `i-00e673796e947fec8`
3. Look for "Public IPv4 address"

Once you have the IP, just follow the steps above! 🚀
