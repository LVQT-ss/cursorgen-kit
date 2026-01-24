#!/bin/bash

echo "🚀 Installing DailyAcc247 Backend dependencies..."

# Clean npm cache
echo "🧹 Cleaning npm cache..."
npm cache clean --force

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Generate Prisma client
echo "🗄️ Generating Prisma client..."
npx prisma generate

echo "✅ Installation complete!"
echo ""
echo "📋 Next steps:"
echo "1. Copy .env.example to .env and configure your settings"
echo "2. Run: npx prisma migrate dev"
echo "3. Run: npm run db:test-seed"
echo "4. Run: npm run start:dev"
echo ""
echo "🌐 Test URLs:"
echo "- API: http://localhost:3001/api/v1"
echo "- Docs: http://localhost:3001/api/docs"
echo "- Test UI: Backend/test-ui.html"