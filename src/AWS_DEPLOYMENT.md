# 🚀 AWS EC2 Deployment Guide - Aegis Legal

## Prerequisites

- AWS EC2 instance with GPU (for AI model)
  - Recommended: `g5.xlarge` or `g4dn.xlarge`
  - Ubuntu 22.04 LTS
  - At least 50GB storage
- Docker and Docker Compose installed
- Domain name pointed to EC2 instance
- SSL certificate (Let's Encrypt recommended)

## Current Infrastructure

Based on your existing `docker-compose.yml`, your stack includes:

1. **PostgreSQL Database** - User data, subscriptions, audit logs
2. **vLLM AI Server** - Legal AI model (Qwen2.5-14B with LoRA)
3. **Node.js Backend** - REST API, authentication, Stripe integration
4. **React Frontend** - User interface with Nginx

## 🔧 Step-by-Step Deployment

### 1. Connect to Your AWS Instance

```bash
ssh -i your-key.pem ubuntu@your-ec2-ip-address
```

### 2. Install Docker & Docker Compose (if not already installed)

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install NVIDIA Container Toolkit (for GPU support)
distribution=$(. /etc/os-release;echo $ID$VERSION_ID)
curl -s -L https://nvidia.github.io/nvidia-docker/gpgkey | sudo apt-key add -
curl -s -L https://nvidia.github.io/nvidia-docker/$distribution/nvidia-docker.list | sudo tee /etc/apt/sources.list.d/nvidia-docker.list
sudo apt-get update && sudo apt-get install -y nvidia-container-toolkit
sudo systemctl restart docker

# Verify installation
docker --version
docker-compose --version
nvidia-smi
```

### 3. Clone/Update Your Repository

```bash
cd /home/ubuntu
git clone https://github.com/your-repo/DeployFlow-Guard.git
# OR if already cloned:
cd DeployFlow-Guard
git pull origin main
```

### 4. Create Environment File

```bash
cd /home/ubuntu/DeployFlow-Guard
cp .env.example .env
nano .env
```

Add your actual credentials:

```bash
# Hugging Face Token
HF_TOKEN=hf_your_actual_token_here

# JWT Secrets (GENERATE STRONG RANDOM VALUES!)
JWT_SECRET=$(openssl rand -base64 32)
JWT_REFRESH_SECRET=$(openssl rand -base64 32)

# Sender.net Email
SENDER_API_TOKEN=eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9...
SENDER_FROM_EMAIL=noreply@aegislegal.ai
SENDER_FROM_NAME=Aegis Legal

# reCAPTCHA
RECAPTCHA_SECRET_KEY=6Le952ssAAAAANoRsgrn44YAwlwVY2IOpW44p7sP

# Stripe Live Keys
STRIPE_SECRET_KEY=[REDACTED_STRIPE_KEY]...
STRIPE_PUBLISHABLE_KEY=pk_live_51T1FcUEsRXCfUG02...
STRIPE_WEBHOOK_SECRET=whsec_H3EYtMRgidc9Lprl4wclyyvEZx2JLGtX
```

Save and exit (`Ctrl+X`, then `Y`, then `Enter`)

### 5. Update Stripe Webhook URL

1. Go to https://dashboard.stripe.com/webhooks
2. Find your webhook endpoint
3. Update URL to: `https://aegislegal.ai/api/webhooks/stripe`
4. Save changes

### 6. Build and Deploy

```bash
cd /home/ubuntu/DeployFlow-Guard

# Build all services
docker-compose build

# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f
```

### 7. Run Database Migrations

```bash
# Access backend container
docker-compose exec backend sh

# Run Prisma migrations
npx prisma migrate deploy

# Create super admin
node scripts/create-super-admin.js

# Exit container
exit
```

### 8. Verify Deployment

```bash
# Check all services are running
docker-compose ps

# Expected output:
# legal_ai_db        running
# legal_ai_vllm      running
# legal_ai_backend   running
# legal_ai_frontend  running

# Check backend health
curl http://localhost:3001/health

# Check frontend
curl http://localhost:80
```

### 9. Configure SSL (Let's Encrypt)

```bash
# Install Certbot
sudo apt install -y certbot

# Stop nginx temporarily
docker-compose stop frontend

# Get SSL certificate
sudo certbot certonly --standalone -d aegislegal.ai -d www.aegislegal.ai

# Update nginx.conf to use real certificates
sudo nano web/frontend/app/nginx.conf
```

Update SSL paths:
```nginx
ssl_certificate /etc/letsencrypt/live/aegislegal.ai/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/aegislegal.ai/privkey.pem;
```

Update docker-compose.yml to mount certificates:
```yaml
frontend:
  volumes:
    - /etc/letsencrypt:/etc/letsencrypt:ro
```

Restart:
```bash
docker-compose up -d
```

### 10. Set Up Auto-Renewal for SSL

```bash
# Test renewal
sudo certbot renew --dry-run

# Add cron job for auto-renewal
sudo crontab -e

# Add this line:
0 0 * * * certbot renew --quiet && docker-compose restart frontend
```

## 📊 Monitoring & Maintenance

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f vllm
docker-compose logs -f db
```

### Check Resource Usage

```bash
# Docker stats
docker stats

# GPU usage
nvidia-smi

# Disk usage
df -h

# Memory usage
free -h
```

### Restart Services

```bash
# Restart all
docker-compose restart

# Restart specific service
docker-compose restart backend
docker-compose restart frontend
```

### Update Deployment

```bash
cd /home/ubuntu/DeployFlow-Guard

# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose down
docker-compose build
docker-compose up -d

# Run migrations if needed
docker-compose exec backend npx prisma migrate deploy
```

## 🔒 Security Checklist

- [ ] Changed default JWT secrets
- [ ] SSL/HTTPS enabled
- [ ] Firewall configured (only ports 80, 443, 22 open)
- [ ] Strong database password
- [ ] Regular backups configured
- [ ] Monitoring set up
- [ ] Log rotation configured

### Configure Firewall

```bash
# Enable UFW
sudo ufw enable

# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP/HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Check status
sudo ufw status
```

## 💾 Backup Strategy

### Database Backup

```bash
# Create backup script
cat > /home/ubuntu/backup-db.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec -T db pg_dump -U postgres legal_ai_guard > /home/ubuntu/backups/db_$DATE.sql
# Keep only last 7 days
find /home/ubuntu/backups -name "db_*.sql" -mtime +7 -delete
EOF

chmod +x /home/ubuntu/backup-db.sh

# Create backups directory
mkdir -p /home/ubuntu/backups

# Add to crontab (daily at 2 AM)
crontab -e
# Add: 0 2 * * * /home/ubuntu/backup-db.sh
```

### Full System Backup

Consider using AWS EBS snapshots for complete system backups.

## 🆘 Troubleshooting

### Backend Not Starting

```bash
# Check logs
docker-compose logs backend

# Common issues:
# 1. Database not ready - wait for db health check
# 2. Missing environment variables - check .env file
# 3. Port conflict - ensure port 3001 is available
```

### Frontend Not Accessible

```bash
# Check nginx logs
docker-compose logs frontend

# Verify nginx config
docker-compose exec frontend nginx -t

# Check if port 80/443 are open
sudo netstat -tulpn | grep :80
sudo netstat -tulpn | grep :443
```

### AI Model Not Loading

```bash
# Check vLLM logs
docker-compose logs vllm

# Verify GPU is available
nvidia-smi

# Check model files exist
ls -la /home/ubuntu/.cache/huggingface
ls -la /home/ubuntu/DeployFlow-Guard/legal-ai-guard-ultra-master
```

### Database Connection Issues

```bash
# Check database is running
docker-compose ps db

# Test connection
docker-compose exec db psql -U postgres -d legal_ai_guard -c "SELECT 1;"

# Check DATABASE_URL format
docker-compose exec backend printenv DATABASE_URL
```

## 📈 Performance Optimization

### For Production Load

1. **Increase Database Connections:**
   ```yaml
   db:
     command: postgres -c max_connections=200
   ```

2. **Enable Backend Clustering:**
   Update docker-compose to run multiple backend instances with load balancer

3. **Add Redis for Caching:**
   ```yaml
   redis:
     image: redis:alpine
     networks:
       - legal_net
   ```

4. **CDN for Static Assets:**
   Use CloudFront or similar for frontend assets

## 🔄 CI/CD with GitHub Actions

Create `.github/workflows/deploy-aws.yml`:

```yaml
name: Deploy to AWS

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to EC2
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.EC2_HOST }}
          username: ubuntu
          key: ${{ secrets.EC2_SSH_KEY }}
          script: |
            cd /home/ubuntu/DeployFlow-Guard
            git pull origin main
            docker-compose down
            docker-compose build
            docker-compose up -d
            docker-compose exec backend npx prisma migrate deploy
```

## 📞 Support

- **AWS Issues:** Check CloudWatch logs
- **Docker Issues:** `docker-compose logs`
- **Application Issues:** Check backend logs at `/api/health`

---

**Deployment Status:** Ready for AWS deployment!
**Last Updated:** 2026-02-16

## Quick Commands Reference

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Rebuild after code changes
docker-compose build && docker-compose up -d

# Database backup
docker-compose exec -T db pg_dump -U postgres legal_ai_guard > backup.sql

# Database restore
cat backup.sql | docker-compose exec -T db psql -U postgres legal_ai_guard

# Access backend shell
docker-compose exec backend sh

# Run migrations
docker-compose exec backend npx prisma migrate deploy

# Create admin user
docker-compose exec backend node scripts/create-super-admin.js
```
