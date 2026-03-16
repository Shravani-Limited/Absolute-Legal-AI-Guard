# 🚀 Final Deployment Checklist - Aegis Legal

## 📊 Current Status Overview

### ✅ Completed
- [x] Stripe integration configured (live keys)
- [x] Stripe products and prices created
- [x] Stripe webhook configured
- [x] Email service configured (Sender.net)
- [x] Database configured (production PostgreSQL)
- [x] JWT authentication implemented
- [x] All API endpoints implemented
- [x] Docker configuration updated
- [x] Backend builds successfully
- [x] Frontend builds successfully
- [x] Nginx proxy configured
- [x] Health check endpoint
- [x] Rate limiting enabled
- [x] Error handling implemented

### ⚠️ Needs Attention Before Deployment

#### 1. **Environment Variables - Backend**

**Current `.env` (Development):**
```bash
NODE_ENV=development
DATABASE_URL="postgres://postgres:postgres@127.0.0.1:5434/legal_ai_guard?sslmode=disable"
FRONTEND_URL="http://localhost:5173"
```

**Required for Production:**
```bash
NODE_ENV=production
DATABASE_URL="postgres://postgres:nqLrsJUrLxrlax37HI30Hz8l0WLYJ3l2yOL4YuwuqQcNZtI3GRPqYab6vC1HK28C@y4c00gk8g0g8g00w80o4ggsg:5432/postgres?sslmode=require"
FRONTEND_URL="https://aegislegal.ai"
VITE_APP_URL="https://aegislegal.ai"
```

**Security - Generate New JWT Secrets:**
```bash
# Generate strong random secrets
JWT_SECRET=$(openssl rand -base64 32)
JWT_REFRESH_SECRET=$(openssl rand -base64 32)
```

Current JWT secrets are development placeholders and MUST be changed!

#### 2. **Environment Variables - Frontend**

**Current `.env` (Development):**
```bash
VITE_APP_URL="http://localhost:5173"
VITE_API_BASE_URL="http://localhost:3001/api"
VITE_RECAPTCHA_SITE_KEY=""
```

**Required for Production:**
```bash
VITE_APP_URL="https://aegislegal.ai"
VITE_API_BASE_URL="https://aegislegal.ai/api"
VITE_RECAPTCHA_SITE_KEY="your-production-recaptcha-site-key"
```

#### 3. **Stripe Webhook URL**

**Current:** Configured in Stripe Dashboard
**Action Required:** Update to production URL
- Go to: https://dashboard.stripe.com/webhooks
- Update endpoint URL to: `https://aegislegal.ai/api/webhooks/stripe`
- Verify webhook secret matches `.env`

#### 4. **reCAPTCHA Keys**

**Current:** Test keys
**Action Required:** Get production keys
- Go to: https://www.google.com/recaptcha/admin
- Create new site for `aegislegal.ai`
- Update both `RECAPTCHA_SECRET_KEY` (backend) and `VITE_RECAPTCHA_SITE_KEY` (frontend)

## 📋 Pre-Deployment Steps

### Step 1: Create Production Environment File

On your AWS EC2 instance:

```bash
cd /home/ubuntu/DeployFlow-Guard

# Create .env file
cat > .env << 'EOF'
# Hugging Face Token
HF_TOKEN=your_huggingface_token_here

# JWT Secrets (GENERATE NEW ONES!)
JWT_SECRET=REPLACE_WITH_RANDOM_VALUE
JWT_REFRESH_SECRET=REPLACE_WITH_RANDOM_VALUE

# Sender.net Email
SENDER_API_TOKEN=eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9...
SENDER_FROM_EMAIL=noreply@aegislegal.ai
SENDER_FROM_NAME=Aegis Legal

# reCAPTCHA (GET PRODUCTION KEYS!)
RECAPTCHA_SECRET_KEY=your_production_secret_key

# Stripe Live Keys
STRIPE_SECRET_KEY=[REDACTED_STRIPE_KEY]
STRIPE_PUBLISHABLE_KEY=pk_live_51T1FcUEsRXCfUG02KV4qLeOw9IqHuw8VenwjLCNdEVexJMhCI25na1gPmvMLEwE9avTr9GdIemb6fFTbWKif3zLa00uPKEPL4L
STRIPE_WEBHOOK_SECRET=whsec_H3EYtMRgidc9Lprl4wclyyvEZx2JLGtX
EOF

# Generate strong JWT secrets
echo "JWT_SECRET=$(openssl rand -base64 32)" >> .env
echo "JWT_REFRESH_SECRET=$(openssl rand -base64 32)" >> .env
```

### Step 2: Update Backend .env for Production

```bash
nano web/frontend/app/backend/.env
```

Update these lines:
```bash
NODE_ENV=production
DATABASE_URL="postgres://postgres:nqLrsJUrLxrlax37HI30Hz8l0WLYJ3l2yOL4YuwuqQcNZtI3GRPqYab6vC1HK28C@y4c00gk8g0g8g00w80o4ggsg:5432/postgres?sslmode=require"
FRONTEND_URL="https://aegislegal.ai"
VITE_APP_URL="https://aegislegal.ai"
JWT_SECRET="<paste-generated-secret>"
JWT_REFRESH_SECRET="<paste-generated-secret>"
RECAPTCHA_SECRET_KEY="<your-production-key>"
```

### Step 3: Update Frontend .env for Production

```bash
nano web/frontend/app/.env
```

Update these lines:
```bash
VITE_APP_URL="https://aegislegal.ai"
VITE_API_BASE_URL="https://aegislegal.ai/api"
VITE_RECAPTCHA_SITE_KEY="<your-production-site-key>"
```

### Step 4: Update Stripe Webhook

1. Go to https://dashboard.stripe.com/webhooks
2. Click on your webhook endpoint
3. Update URL to: `https://aegislegal.ai/api/webhooks/stripe`
4. Save changes

### Step 5: Deploy

```bash
cd /home/ubuntu/DeployFlow-Guard

# Run deployment script
./deploy.sh
```

## 🧪 Post-Deployment Verification

### 1. Check Services Status
```bash
docker-compose ps
```

All services should show "Up" status.

### 2. Test Health Endpoint
```bash
curl https://aegislegal.ai/health
```

Expected response:
```json
{
  "status": "healthy",
  "environment": "production",
  "database": "connected",
  "services": {
    "email": true,
    "recaptcha": true,
    "stripe": true
  }
}
```

### 3. Test Frontend
```bash
curl https://aegislegal.ai
```

Should return HTML content.

### 4. Test API
```bash
curl https://aegislegal.ai/api/subscriptions/plans
```

Should return subscription plans.

### 5. Create Super Admin
```bash
docker-compose exec backend node scripts/create-super-admin.js
```

### 6. Test Subscription Flow

1. Visit: https://aegislegal.ai
2. Register a new account
3. Go to Billing page
4. Click "Upgrade to Professional"
5. Complete checkout with test card: `4242 4242 4242 4242`
6. Verify webhook event received
7. Check subscription in database

### 7. Monitor Logs
```bash
# Watch all logs
docker-compose logs -f

# Watch backend only
docker-compose logs -f backend

# Watch for errors
docker-compose logs -f | grep -i error
```

## 🔒 Security Checklist

- [ ] JWT secrets changed from defaults
- [ ] Production database with SSL enabled
- [ ] HTTPS/SSL certificate installed
- [ ] Firewall configured (ports 80, 443, 22 only)
- [ ] CORS restricted to production domain
- [ ] Rate limiting enabled
- [ ] Error messages don't expose sensitive info
- [ ] Webhook signatures verified
- [ ] Production reCAPTCHA keys
- [ ] No test/development keys in production

## 📊 Monitoring Setup

### Set Up Alerts

1. **Uptime Monitoring**
   - Use UptimeRobot or similar
   - Monitor: https://aegislegal.ai/health

2. **Error Tracking**
   - Consider Sentry for error tracking
   - Monitor backend logs

3. **Performance**
   - Monitor response times
   - Check database query performance
   - Monitor GPU usage (for AI model)

### Log Rotation

```bash
# Configure Docker log rotation
sudo nano /etc/docker/daemon.json
```

Add:
```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
```

Restart Docker:
```bash
sudo systemctl restart docker
```

## 🔄 Backup Strategy

### Database Backup

```bash
# Manual backup
docker-compose exec -T db pg_dump -U postgres legal_ai_guard > backup_$(date +%Y%m%d).sql

# Automated daily backups (add to crontab)
0 2 * * * cd /home/ubuntu/DeployFlow-Guard && docker-compose exec -T db pg_dump -U postgres legal_ai_guard > /home/ubuntu/backups/db_$(date +\%Y\%m\%d).sql
```

### Full System Backup

Use AWS EBS snapshots for complete system backups.

## 📞 Troubleshooting

### Backend Won't Start
```bash
# Check logs
docker-compose logs backend

# Verify environment variables
docker-compose exec backend printenv

# Test database connection
docker-compose exec backend npx prisma db pull
```

### Webhook Not Working
```bash
# Check Stripe webhook logs
# https://dashboard.stripe.com/webhooks

# Verify webhook secret
docker-compose exec backend printenv STRIPE_WEBHOOK_SECRET

# Test webhook manually
curl -X POST https://aegislegal.ai/api/webhooks/stripe \
  -H "Content-Type: application/json" \
  -d '{}'
```

### SSL Issues
```bash
# Verify certificate
openssl s_client -connect aegislegal.ai:443 -servername aegislegal.ai

# Check nginx config
docker-compose exec frontend nginx -t

# Renew Let's Encrypt certificate
sudo certbot renew
```

## 📈 Performance Optimization

### For High Traffic

1. **Enable Caching**
   - Add Redis for session storage
   - Cache subscription data

2. **Database Optimization**
   - Add indexes for frequently queried fields
   - Enable connection pooling

3. **Load Balancing**
   - Run multiple backend instances
   - Use nginx load balancer

4. **CDN**
   - Use CloudFront for static assets
   - Enable gzip compression

## ✅ Final Checklist

Before going live:

- [ ] All environment variables updated for production
- [ ] JWT secrets changed to strong random values
- [ ] Production database URL configured
- [ ] Stripe webhook URL updated
- [ ] reCAPTCHA production keys configured
- [ ] SSL certificate installed
- [ ] Firewall configured
- [ ] Backups configured
- [ ] Monitoring set up
- [ ] Health check passing
- [ ] Test subscription flow works
- [ ] Email notifications working
- [ ] Super admin account created
- [ ] Documentation reviewed
- [ ] Team notified of deployment

---

**Deployment Status:** Ready with minor configuration updates needed
**Priority Actions:**
1. Generate new JWT secrets
2. Update environment variables for production
3. Get production reCAPTCHA keys
4. Update Stripe webhook URL
5. Deploy!

**Estimated Time to Deploy:** 30 minutes
