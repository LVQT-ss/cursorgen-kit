#!/bin/bash

# DailyAcc247 Backend Docker Setup Script
# This script sets up the complete development environment with Docker

set -e

echo "🚀 DailyAcc247 Backend - Docker Setup"
echo "====================================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker Desktop first."
    echo "Download: https://www.docker.com/products/docker-desktop"
    exit 1
fi

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not available. Please install Docker Desktop."
    exit 1
fi

echo "✅ Docker is available"

# Install npm dependencies
echo "📦 Installing npm dependencies..."
npm install

# Generate Prisma client
echo "🗄️ Generating Prisma client..."
npx prisma generate

# Copy Docker environment file
echo "⚙️ Setting up environment..."
cp .env.docker .env

# Start database services
echo "🐘 Starting PostgreSQL and Redis..."
docker-compose up -d postgres redis

# Wait for databases to be ready
echo "⏳ Waiting for databases to be ready..."
sleep 10

# Check if PostgreSQL is ready
echo "🔍 Checking PostgreSQL connection..."
timeout=60
while [ $timeout -gt 0 ]; do
    if docker-compose exec -T postgres pg_isready -U postgres > /dev/null 2>&1; then
        break
    fi
    echo "Waiting for PostgreSQL... ($timeout seconds remaining)"
    sleep 5
    timeout=$((timeout - 5))
done

if [ $timeout -le 0 ]; then
    echo "❌ PostgreSQL failed to start"
    exit 1
fi

echo "✅ PostgreSQL is ready"

# Run database migrations
echo "🗃️ Running database migrations..."
npx prisma migrate dev --name init

# Seed database
echo "🌱 Seeding database..."
npm run db:test-seed

# Start full stack
echo "🚀 Starting full stack..."
docker-compose up api

echo ""
echo "🎉 Setup complete!"
echo ""
echo "📋 Access URLs:"
echo "• API: http://localhost:3001/api/v1"
echo "• Swagger Docs: http://localhost:3001/api/docs"
echo "• Test UI: Backend/test-ui.html"
echo ""
echo "🛑 To stop: docker-compose down"
echo "📊 View logs: docker-compose logs -f api"
echo "🔄 Restart: docker-compose restart api"