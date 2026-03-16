#!/bin/bash

# Quick Deploy to Existing AWS Instance
# This script deploys the latest code to your running AWS instance

set -e

echo "🚀 Deploying to aegislegal.ai..."
echo "================================"
echo ""

# Check if we can reach the server
echo "📡 Checking server connectivity..."
if ! ping -c 1 aegislegal.ai &> /dev/null; then
    echo "⚠️  Warning: Cannot ping aegislegal.ai"
    echo "Continuing anyway..."
fi

echo ""
echo "🔗 Connecting to AWS instance via SSH..."
echo ""

# Deploy via SSH
# Note: Adjust the SSH key path if needed
SSH_KEY="${SSH_KEY:-$HOME/.ssh/videoavatar-deploy-key.pem}"

if [ ! -f "$SSH_KEY" ]; then
    echo "❌ Error: SSH key not found at $SSH_KEY"
    echo "Please set SSH_KEY environment variable or update this script"
    exit 1
fi

echo "Using SSH key: $SSH_KEY"
echo ""

# Connect and deploy
ssh -i "$SSH_KEY" ubuntu@aegislegal.ai << 'ENDSSH'
    set -e
    
    echo "📥 Step 1: Pulling latest code from GitHub..."
    cd /home/ubuntu/DeployFlow-Guard
    git pull origin main
    
    echo ""
    echo "🔧 Step 2: Checking environment configuration..."
    
    # Check if .env exists, if not create from template
    if [ ! -f .env ]; then
        echo "⚠️  .env not found, creating from .env.production..."
        cp .env.production .env
        echo "❗ IMPORTANT: Review and update .env file!"
    else
        echo "✅ .env file exists"
    fi
    
    echo ""
    echo "🛑 Step 3: Stopping existing containers..."
    docker-compose down
    
    echo ""
    echo "🔨 Step 4: Building Docker images..."
    docker-compose build --no-cache
    
    echo ""
    echo "🚀 Step 5: Starting services..."
    docker-compose up -d
    
    echo ""
    echo "⏳ Step 6: Waiting for services to initialize..."
    sleep 20
    
    echo ""
    echo "📊 Step 7: Checking service status..."
    docker-compose ps
    
    echo ""
    echo "🗄️  Step 8: Running database migrations..."
    docker-compose exec -T backend npx prisma migrate deploy || echo "⚠️  Migrations may have already been applied"
    
    echo ""
    echo "🏥 Step 9: Health check..."
    sleep 5
    
    HEALTH=$(curl -s http://localhost:3001/health || echo '{"status":"failed"}')
    echo "$HEALTH" | grep -q "healthy" && echo "✅ Backend is healthy!" || echo "⚠️  Backend health check failed"
    
    echo ""
    echo "📋 Step 10: Recent logs..."
    docker-compose logs --tail=30
    
    echo ""
    echo "✅ Deployment complete!"
    echo ""
    echo "🔗 Your application is running at:"
    echo "   Frontend: https://aegislegal.ai"
    echo "   API: https://aegislegal.ai/api/health"
    echo ""
    echo "📊 Useful commands:"
    echo "   View logs: docker-compose logs -f"
    echo "   Restart: docker-compose restart"
    echo "   Status: docker-compose ps"
    echo ""
ENDSSH

echo ""
echo "✅ Deployment script completed!"
echo ""
echo "🧪 Testing deployment..."
echo ""

# Test the deployment
echo "Testing health endpoint..."
curl -s https://aegislegal.ai/api/health | jq '.' || echo "⚠️  Could not reach health endpoint"

echo ""
echo "Testing frontend..."
curl -s -o /dev/null -w "HTTP Status: %{http_code}\n" https://aegislegal.ai

echo ""
echo "🎉 Deployment finished!"
echo ""
echo "Next steps:"
echo "  1. Verify at: https://aegislegal.ai"
echo "  2. Test subscription: https://aegislegal.ai/billing"
echo "  3. Update Stripe webhook URL if not done: https://dashboard.stripe.com/webhooks"
echo "  4. Monitor logs: ssh -i $SSH_KEY ubuntu@aegislegal.ai 'cd /home/ubuntu/DeployFlow-Guard && docker-compose logs -f'"
echo ""
