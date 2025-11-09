#!/bin/bash

echo "🚀 Setting up IdeaMeet..."

# Check if pnpm is installed
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is not installed. Installing pnpm..."
    npm install -g pnpm
fi

# Install dependencies
echo "📦 Installing dependencies..."
pnpm install

# Copy environment file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please edit .env file with your API keys"
fi

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "⚠️  Docker is not running. Please start Docker to use docker-compose."
else
    echo "🐳 Starting PostgreSQL with Docker..."
    docker-compose up -d postgres
    
    # Wait for PostgreSQL to be ready
    echo "⏳ Waiting for PostgreSQL to be ready..."
    sleep 5
fi

# Generate Prisma client
echo "🔧 Generating Prisma client..."
cd apps/backend
pnpm prisma generate

# Run migrations
echo "🗄️  Running database migrations..."
pnpm prisma migrate deploy

# Seed database
echo "🌱 Seeding database..."
pnpm prisma db seed

cd ../..

echo "✅ Setup complete!"
echo ""
echo "To start the development servers:"
echo "  Terminal 1: cd apps/backend && pnpm dev"
echo "  Terminal 2: cd apps/frontend && pnpm dev"
echo ""
echo "Or use Docker Compose:"
echo "  docker-compose up"
echo ""
echo "Default credentials:"
echo "  Admin: admin@ideameet.com / Admin123!"
echo "  Founder: founder1@ideameet.com / Founder123!"
echo "  Investor: investor1@ideameet.com / Investor123!"
