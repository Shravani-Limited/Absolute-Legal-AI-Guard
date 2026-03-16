# 🚀 Deployment Guide - Aegis Legal

## Pre-Deployment Checklist

### ✅ Environment Configuration

#### Backend Environment Variables
Ensure these are set in your production environment:

```bash
# Node Environment
NODE_ENV=production

# Server Configuration
PORT=3001

# Database (Production)
DATABASE_URL="postgres://postgres:nqLrsJUrLxrlax37HI30Hz8l0WLYJ3l2yOL4YuwuqQcNZtI3GRPqYab6vC1HK28C@y4c00gk8g0g8g00w80o4ggsg:5432/postgres?sslmode=require"

# JWT Secrets (KEEP THESE SECURE!)
JWT_SECRET="aegis-legal-jwt-secret-change-this-in-production-2026"
JWT_REFRESH_SECRET="aegis-legal-refresh-secret-change-this-in-production-2026"
JWT_EXPIRES_IN="7d"
JWT_REFRESH_EXPIRES_IN="30d"

# Sender.net Email API
SENDER_API_TOKEN="eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9..."
SENDER_FROM_EMAIL="noreply@aegislegal.ai"
SENDER_FROM_NAME="Aegis Legal"

# reCAPTCHA (Get production keys from Google)
RECAPTCHA_SECRET_KEY="6Le952ssAAAAANoRsgrn44YAwlwVY2IOpW44p7sP"
RECAPTCHA_SCORE_THRESHOLD="0.5"

# Stripe (Live Keys)
STRIPE_SECRET_KEY="[REDACTED_STRIPE_KEY]"
STRIPE_PUBLISHABLE_KEY="pk_live_51T1FcUEsRXCfUG02KV4qLeOw9IqHuw8VenwjLCNdEVexJMhCI25na1gPmvMLEwE9avTr9GdIemb6fFTbWKif3zLa00uPKEPL4L"
STRIPE_WEBHOOK_SECRET="whsec_H3EYtMRgidc9Lprl4wclyyvEZx2JLGtX"

# Frontend URL (Update with your production domain)
FRONTEND_URL="https://your-production-domain.com"
VITE_APP_URL="https://your-production-domain.com"
```

#### Frontend Environment Variables
```bash
VITE_APP_NAME="Aegis Legal"
VITE_APP_URL="https://your-production-domain.com"
VITE_API_BASE_URL="https://your-api-domain.com/api"
VITE_STRIPE_PUBLIC_KEY="pk_live_51T1FcUEsRXCfUG02KV4qLeOw9IqHuw8VenwjLCNdEVexJMhCI25na1gPmvMLEwE9avTr9GdIemb6fFTbWKif3zLa00uPKEPL4L"
VITE_RECAPTCHA_SITE_KEY="your-production-site-key"
```

### 🗄️ Database Setup

1. **Run Migrations:**
```bash
cd backend
npx prisma migrate deploy
```

2. **Create Super Admin:**
```bash
node scripts/create-super-admin.js
```

3. **Verify Database Connection:**
```bash
npx prisma db pull
```

### 📧 Email Configuration

- [ ] Verify domain in Sender.net
- [ ] Set up SPF record: `v=spf1 include:_spf.sender.net ~all`
- [ ] Set up DKIM in Sender.net dashboard
- [ ] Set up DMARC record
- [ ] Test email sending

### 💳 Stripe Configuration

- [x] Products created
- [x] Price IDs configured
- [x] Webhook endpoint configured
- [ ] Update webhook URL to production domain
- [ ] Test webhook delivery
- [ ] Verify live mode is enabled

### 🔒 Security Checklist

- [ ] Change JWT secrets to strong random values
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS for production domain
- [ ] Set secure cookie flags
- [ ] Enable rate limiting
- [ ] Configure CSP headers
- [ ] Review and update reCAPTCHA keys for production

### 🏗️ Build Process

#### Backend Build
```bash
cd backend
npm run build
```

#### Frontend Build
```bash
cd app
npm run build
```

## 🚀 Deployment Steps

### Option 1: Deploy to Vercel/Netlify (Frontend) + Railway/Render (Backend)

#### Frontend (Vercel)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
cd app
vercel --prod
```

#### Backend (Railway/Render)
1. Connect GitHub repository
2. Set environment variables
3. Deploy from main branch

### Option 2: Deploy to VPS (Ubuntu)

#### 1. Install Dependencies
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL (if not using external DB)
sudo apt install -y postgresql postgresql-contrib

# Install Nginx
sudo apt install -y nginx

# Install PM2
sudo npm install -g pm2
```

#### 2. Clone Repository
```bash
git clone https://github.com/your-repo/aegis-legal.git
cd aegis-legal
```

#### 3. Setup Backend
```bash
cd web/frontend/app/backend

# Install dependencies
npm install

# Create .env file
nano .env
# Paste production environment variables

# Build
npm run build

# Start with PM2
pm2 start dist/server.js --name aegis-backend
pm2 save
pm2 startup
```

#### 4. Setup Frontend
```bash
cd ../app

# Install dependencies
npm install

# Create .env file
nano .env
# Paste production environment variables

# Build
npm run build

# Serve with Nginx (see Nginx config below)
```

#### 5. Configure Nginx

Create `/etc/nginx/sites-available/aegis-legal`:

```nginx
# Frontend
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    root /path/to/aegis-legal/web/frontend/app/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}

# Backend API
server {
    listen 80;
    server_name api.your-domain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable the site:
```bash
sudo ln -s /etc/nginx/sites-available/aegis-legal /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 6. Setup SSL with Let's Encrypt
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com -d api.your-domain.com
```

#### 7. Configure Firewall
```bash
sudo ufw allow 'Nginx Full'
sudo ufw allow OpenSSH
sudo ufw enable
```

### Option 3: Deploy to Docker

#### Create Dockerfile for Backend
```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3001

CMD ["node", "dist/server.js"]
```

#### Create Dockerfile for Frontend
```dockerfile
FROM node:20-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### Docker Compose
```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - JWT_SECRET=${JWT_SECRET}
      # ... other env vars
    restart: unless-stopped

  frontend:
    build: ./app
    ports:
      - "80:80"
    depends_on:
      - backend
    restart: unless-stopped

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_PASSWORD=${DB_PASSWORD}
      - POSTGRES_DB=aegis_legal
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

volumes:
  postgres_data:
```

Deploy:
```bash
docker-compose up -d
```

## 📊 Post-Deployment Verification

### 1. Health Checks
```bash
# Backend health
curl https://api.your-domain.com/health

# Expected response:
{
  "status": "healthy",
  "database": "connected",
  "services": {
    "email": true,
    "recaptcha": true,
    "stripe": true
  }
}
```

### 2. Test Critical Flows

- [ ] User registration
- [ ] User login
- [ ] Password reset
- [ ] Subscription checkout
- [ ] Webhook events
- [ ] Email delivery
- [ ] Admin dashboard access

### 3. Monitor Logs

```bash
# PM2 logs
pm2 logs aegis-backend

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# Application logs
tail -f /path/to/app/logs/app.log
```

### 4. Performance Monitoring

- Set up monitoring (e.g., New Relic, DataDog)
- Configure error tracking (e.g., Sentry)
- Set up uptime monitoring (e.g., UptimeRobot)

## 🔄 Continuous Deployment

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      
      - name: Build Backend
        run: |
          cd web/frontend/app/backend
          npm ci
          npm run build
      
      - name: Build Frontend
        run: |
          cd web/frontend/app
          npm ci
          npm run build
      
      - name: Deploy to Server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /path/to/aegis-legal
            git pull
            cd web/frontend/app/backend
            npm ci
            npm run build
            pm2 restart aegis-backend
            cd ../app
            npm ci
            npm run build
```

## 🆘 Troubleshooting

### Common Issues

**Database Connection Failed:**
```bash
# Check DATABASE_URL format
# Verify SSL mode is correct
# Test connection manually
psql $DATABASE_URL
```

**Webhook Not Receiving Events:**
- Verify webhook URL is accessible
- Check Stripe webhook logs
- Ensure STRIPE_WEBHOOK_SECRET is correct
- Test with Stripe CLI

**Email Not Sending:**
- Verify SENDER_API_TOKEN
- Check domain verification
- Review Sender.net logs
- Test with email test script

**Build Failures:**
- Clear node_modules and reinstall
- Check Node.js version (should be 20+)
- Verify all environment variables are set

## 📞 Support Contacts

- **Hosting Issues:** Contact your hosting provider
- **Stripe Issues:** https://support.stripe.com
- **Email Issues:** https://sender.net/support
- **Database Issues:** Check PostgreSQL logs

---

**Deployment Status:** Ready to deploy!
**Last Updated:** 2026-02-16
