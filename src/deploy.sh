#!/bin/bash

# Aegis Legal - AWS Deployment Script
# This script automates the deployment process on AWS EC2

set -e  # Exit on error

echo "🚀 Aegis Legal - AWS Deployment Script"
echo "========================================"
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found!"
    echo "Please create .env file from .env.example"
    echo "Run: cp .env.example .env"
    echo "Then edit .env with your actual credentials"
    exit 1
fi

echo "✅ Environment file found"
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Error: Docker is not running!"
    echo "Please start Docker and try again"
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Pull latest code (if in git repo)
if [ -d .git ]; then
    echo "📥 Pulling latest code..."
    git pull origin main || echo "⚠️  Warning: Could not pull latest code"
    echo ""
fi

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose down
echo ""

# Build images
echo "🔨 Building Docker images..."
docker-compose build
echo ""

# Start services
echo "🚀 Starting services..."
docker-compose up -d
echo ""

# Wait for services to be healthy
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check service status
echo ""
echo "📊 Service Status:"
docker-compose ps
echo ""

# Run database migrations
echo "🗄️  Running database migrations..."
docker-compose exec -T backend npx prisma migrate deploy || echo "⚠️  Warning: Migrations may have already been applied"
echo ""

# Check backend health
echo "🏥 Checking backend health..."
sleep 5
HEALTH_CHECK=$(curl -s http://localhost:3001/health || echo "failed")

if echo "$HEALTH_CHECK" | grep -q "healthy"; then
    echo "✅ Backend is healthy!"
else
    echo "⚠️  Warning: Backend health check failed"
    echo "Response: $HEALTH_CHECK"
fi
echo ""

# Display logs
echo "📋 Recent logs:"
docker-compose logs --tail=20
echo ""

echo "✅ Deployment complete!"
echo ""
echo "📌 Next steps:"
echo "  1. Verify all services are running: docker-compose ps"
echo "  2. Check logs: docker-compose logs -f"
echo "  3. Test frontend: https://aegislegal.ai"
echo "  4. Test backend: https://aegislegal.ai/api/health"
echo "  5. Create super admin: docker-compose exec backend node scripts/create-super-admin.js"
echo ""
echo "🔗 Useful commands:"
echo "  - View logs: docker-compose logs -f"
echo "  - Restart: docker-compose restart"
echo "  - Stop: docker-compose down"
echo "  - Shell access: docker-compose exec backend sh"
echo ""
