# 🚀 DEPLOYMENT INSTRUCTIONS - READ THIS FIRST!

## ✅ What's Been Done

1. **Code Committed & Pushed** ✅
   - All Stripe integration code
   - Subscription management system
   - Docker configuration for AWS
   - Production environment templates
   - Deployment scripts
   - Comprehensive documentation

2. **Production Secrets Generated** ✅
   - JWT_SECRET: `ANSTPNNCbVn98nhnvR+AIOmUsxe9BbSnJFFS5ibWY5Y=`
   - JWT_REFRESH_SECRET: `1XNTeFSgDbE/3nqz7sTDGJHyRR2GPlxthT7M4tGYWJQ=`

3. **Stripe Configuration** ✅
   - Products created (Professional & Enterprise)
   - Prices configured
   - Webhook secret configured
   - All endpoints tested

## 🎯 NEXT STEPS - Deploy to AWS

### Option 1: Manual Deployment (Recommended for First Time)

#### Step 1: SSH to Your AWS Instance

```bash
ssh -i ~/.ssh/your-key.pem ubuntu@your-ec2-ip-address
```

#### Step 2: Pull Latest Code

```bash
cd /home/ubuntu/DeployFlow-Guard
git pull origin main
```

#### Step 3: Create Production Environment File

```bash
# Copy the production template
cp .env.production .env

# Edit with your actual values
nano .env
```

**Important:** Update these values in `.env`:
- `HF_TOKEN` - Your Hugging Face token (for AI model)
- `RECAPTCHA_SECRET_KEY` - Get production key from https://www.google.com/recaptcha/admin

The JWT secrets, Stripe keys, and email config are already set correctly!

#### Step 4: Deploy with Docker Compose

```bash
# Stop existing containers
docker-compose down

# Build new images
docker-compose build

# Start all services
docker-compose up -d

# Wait for services to start
sleep 15

# Check status
docker-compose ps
```

#### Step 5: Run Database Migrations

```bash
docker-compose exec backend npx prisma migrate deploy
```

#### Step 6: Create Super Admin

```bash
docker-compose exec backend node scripts/create-super-admin.js
```

Follow the prompts to create your admin account.

#### Step 7: Verify Deployment

```bash
# Check backend health
curl http://localhost:3001/health

# Should return:
# {
#   "status": "healthy",
#   "database": "connected",
#   "services": {
#     "email": true,
#     "recaptcha": true,
#     "stripe": true
#   }
# }

# Check frontend
curl http://localhost:80

# View logs
docker-compose logs -f
```

### Option 2: Automated Deployment (After First Setup)

Once you've done the manual deployment once, you can use the automated script:

```bash
# On your local machine
cd /Users/harishsagawane/Downloads/Project/LLM/DeployFlow-Guard

# Update the script with your AWS details
nano deploy-to-aws.sh
# Set: AWS_HOST, AWS_USER, AWS_KEY

# Run deployment
./deploy-to-aws.sh
```

## ⚠️ IMPORTANT POST-DEPLOYMENT TASKS

### 1. Update Stripe Webhook URL

1. Go to: https://dashboard.stripe.com/webhooks
2. Click on your webhook endpoint
3. Update URL to: `https://aegislegal.ai/api/webhooks/stripe`
4. Save changes

### 2. Get Production reCAPTCHA Keys

1. Go to: https://www.google.com/recaptcha/admin
2. Add new site for `aegislegal.ai`
3. Get the keys:
   - Site Key → Update frontend `.env`: `VITE_RECAPTCHA_SITE_KEY`
   - Secret Key → Update backend `.env`: `RECAPTCHA_SECRET_KEY`
4. Restart services: `docker-compose restart`

### 3. Configure SSL Certificate (If Not Already Done)

```bash
# On AWS instance
sudo apt install -y certbot

# Stop nginx temporarily
docker-compose stop frontend

# Get certificate
sudo certbot certonly --standalone -d aegislegal.ai -d www.aegislegal.ai

# Update nginx.conf to use real certificates
nano web/frontend/app/nginx.conf

# Update SSL paths:
# ssl_certificate /etc/letsencrypt/live/aegislegal.ai/fullchain.pem;
# ssl_certificate_key /etc/letsencrypt/live/aegislegal.ai/privkey.pem;

# Update docker-compose.yml to mount certificates
nano docker-compose.yml

# Add under frontend volumes:
#   - /etc/letsencrypt:/etc/letsencrypt:ro

# Restart
docker-compose up -d
```

### 4. Set Up Auto-Renewal for SSL

```bash
# Test renewal
sudo certbot renew --dry-run

# Add cron job
sudo crontab -e

# Add this line:
0 0 * * * certbot renew --quiet && cd /home/ubuntu/DeployFlow-Guard && docker-compose restart frontend
```

## 🧪 Testing Your Deployment

### 1. Test Frontend
Visit: https://aegislegal.ai

### 2. Test Backend API
```bash
curl https://aegislegal.ai/api/health
```

### 3. Test Authentication
1. Register a new account
2. Login
3. Check dashboard

### 4. Test Subscription Flow
1. Go to Billing page
2. Click "Upgrade to Professional"
3. Use test card: `4242 4242 4242 4242`
4. Complete checkout
5. Verify subscription created
6. Check webhook logs in Stripe Dashboard

### 5. Test Email
```bash
# On AWS instance
docker-compose exec backend node scripts/test-email.js
```

## 📊 Monitoring

### View Logs
```bash
# All services
docker-compose logs -f

# Backend only
docker-compose logs -f backend

# Frontend only
docker-compose logs -f frontend

# Database only
docker-compose logs -f db
```

### Check Service Status
```bash
docker-compose ps
```

### Check Resource Usage
```bash
# Docker stats
docker stats

# GPU usage (for AI model)
nvidia-smi

# Disk usage
df -h
```

## 🆘 Troubleshooting

### Backend Not Starting
```bash
# Check logs
docker-compose logs backend

# Verify environment variables
docker-compose exec backend printenv | grep -E "DATABASE_URL|JWT_SECRET|STRIPE"

# Test database connection
docker-compose exec backend npx prisma db pull
```

### Frontend Not Accessible
```bash
# Check nginx logs
docker-compose logs frontend

# Verify nginx config
docker-compose exec frontend nginx -t

# Check if ports are open
sudo netstat -tulpn | grep :80
sudo netstat -tulpn | grep :443
```

### Webhook Not Working
1. Check Stripe Dashboard → Webhooks → Your endpoint
2. View delivery attempts and responses
3. Verify webhook secret matches `.env`
4. Check backend logs for webhook events

### Database Connection Issues
```bash
# Check database is running
docker-compose ps db

# Test connection
docker-compose exec db psql -U postgres -d legal_ai_guard -c "SELECT 1;"

# Check DATABASE_URL
docker-compose exec backend printenv DATABASE_URL
```

## 📞 Quick Reference

### Restart Services
```bash
docker-compose restart
```

### Rebuild After Code Changes
```bash
git pull origin main
docker-compose down
docker-compose build
docker-compose up -d
```

### Backup Database
```bash
docker-compose exec -T db pg_dump -U postgres legal_ai_guard > backup_$(date +%Y%m%d).sql
```

### Restore Database
```bash
cat backup.sql | docker-compose exec -T db psql -U postgres legal_ai_guard
```

### Access Backend Shell
```bash
docker-compose exec backend sh
```

## ✅ Deployment Checklist

Before marking deployment as complete:

- [ ] Code pulled from GitHub
- [ ] `.env` file created with production values
- [ ] All Docker containers running
- [ ] Database migrations applied
- [ ] Super admin account created
- [ ] Health check passing
- [ ] Frontend accessible
- [ ] API endpoints working
- [ ] Stripe webhook URL updated
- [ ] Production reCAPTCHA keys configured
- [ ] SSL certificate installed (if applicable)
- [ ] Test subscription flow completed
- [ ] Email notifications working
- [ ] Logs being monitored
- [ ] Backups configured

## 🎉 Success Criteria

Your deployment is successful when:

1. ✅ `https://aegislegal.ai` loads the frontend
2. ✅ `https://aegislegal.ai/api/health` returns healthy status
3. ✅ You can register and login
4. ✅ Dashboard loads with user data
5. ✅ Subscription checkout works
6. ✅ Webhook events are received
7. ✅ Emails are being sent
8. ✅ All Docker containers are running

---

**Ready to Deploy!** 🚀

Follow the steps above and you'll have Aegis Legal running in production!

**Need Help?** Check the comprehensive guides:
- `AWS_DEPLOYMENT.md` - Detailed AWS deployment guide
- `API_ENV_AUDIT.md` - All API endpoints and environment variables
- `DEPLOYMENT_CHECKLIST.md` - Complete deployment checklist
- `STRIPE_READY.md` - Stripe testing guide
