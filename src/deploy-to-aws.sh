#!/bin/bash

# Aegis Legal - AWS Deployment Helper Script
# This script helps you deploy to your AWS EC2 instance

set -e

echo "🚀 Aegis Legal - AWS Deployment Helper"
echo "========================================"
echo ""

# Configuration
AWS_HOST="${AWS_HOST:-your-ec2-ip-or-domain}"
AWS_USER="${AWS_USER:-ubuntu}"
AWS_KEY="${AWS_KEY:-~/.ssh/your-key.pem}"
REMOTE_DIR="/home/ubuntu/DeployFlow-Guard"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if SSH key exists
if [ ! -f "$AWS_KEY" ]; then
    echo -e "${RED}❌ Error: SSH key not found at $AWS_KEY${NC}"
    echo "Please set AWS_KEY environment variable or update this script"
    exit 1
fi

echo -e "${YELLOW}📋 Deployment Configuration:${NC}"
echo "   Host: $AWS_HOST"
echo "   User: $AWS_USER"
echo "   Key: $AWS_KEY"
echo "   Remote Dir: $REMOTE_DIR"
echo ""

read -p "Continue with deployment? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Deployment cancelled"
    exit 1
fi

echo ""
echo "📦 Step 1: Committing latest changes..."
git add .
git commit -m "Production deployment $(date +%Y-%m-%d_%H:%M:%S)" || echo "No changes to commit"

echo ""
echo "📤 Step 2: Pushing to repository..."
git push origin main || echo "⚠️  Warning: Could not push to remote"

echo ""
echo "🔗 Step 3: Connecting to AWS instance..."
ssh -i "$AWS_KEY" "$AWS_USER@$AWS_HOST" << 'ENDSSH'
    set -e
    
    echo "📥 Pulling latest code..."
    cd /home/ubuntu/DeployFlow-Guard
    git pull origin main
    
    echo ""
    echo "🔧 Checking environment file..."
    if [ ! -f .env ]; then
        echo "⚠️  Warning: .env file not found!"
        echo "Creating from .env.production template..."
        cp .env.production .env
        echo "❗ IMPORTANT: Edit .env file with your actual credentials!"
        echo "Run: nano .env"
    else
        echo "✅ .env file exists"
    fi
    
    echo ""
    echo "🛑 Stopping existing containers..."
    docker-compose down || echo "No containers to stop"
    
    echo ""
    echo "🔨 Building Docker images..."
    docker-compose build
    
    echo ""
    echo "🚀 Starting services..."
    docker-compose up -d
    
    echo ""
    echo "⏳ Waiting for services to start..."
    sleep 15
    
    echo ""
    echo "📊 Service Status:"
    docker-compose ps
    
    echo ""
    echo "🗄️  Running database migrations..."
    docker-compose exec -T backend npx prisma migrate deploy || echo "⚠️  Migrations may have already been applied"
    
    echo ""
    echo "🏥 Checking backend health..."
    sleep 5
    curl -s http://localhost:3001/health | jq '.' || echo "⚠️  Health check failed or jq not installed"
    
    echo ""
    echo "✅ Deployment complete!"
    echo ""
    echo "📋 Next steps:"
    echo "  1. Verify services: docker-compose ps"
    echo "  2. Check logs: docker-compose logs -f"
    echo "  3. Create super admin: docker-compose exec backend node scripts/create-super-admin.js"
    echo "  4. Test frontend: https://aegislegal.ai"
    echo "  5. Test API: https://aegislegal.ai/api/health"
    echo ""
ENDSSH

echo ""
echo -e "${GREEN}✅ Deployment script completed!${NC}"
echo ""
echo "🔗 Useful commands:"
echo "  SSH to server: ssh -i $AWS_KEY $AWS_USER@$AWS_HOST"
echo "  View logs: ssh -i $AWS_KEY $AWS_USER@$AWS_HOST 'cd $REMOTE_DIR && docker-compose logs -f'"
echo "  Restart services: ssh -i $AWS_KEY $AWS_USER@$AWS_HOST 'cd $REMOTE_DIR && docker-compose restart'"
echo ""
