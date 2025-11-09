# PowerShell setup script for Windows

Write-Host "🚀 Setting up IdeaMeet..." -ForegroundColor Green

# Check if pnpm is installed
if (!(Get-Command pnpm -ErrorAction SilentlyContinue)) {
    Write-Host "❌ pnpm is not installed. Installing pnpm..." -ForegroundColor Red
    npm install -g pnpm
}

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Cyan
pnpm install

# Copy environment file if it doesn't exist
if (!(Test-Path .env)) {
    Write-Host "📝 Creating .env file..." -ForegroundColor Cyan
    Copy-Item .env.example .env
    Write-Host "⚠️  Please edit .env file with your API keys" -ForegroundColor Yellow
}

# Check if Docker is running
try {
    docker info | Out-Null
    Write-Host "🐳 Starting PostgreSQL with Docker..." -ForegroundColor Cyan
    docker-compose up -d postgres
    
    # Wait for PostgreSQL to be ready
    Write-Host "⏳ Waiting for PostgreSQL to be ready..." -ForegroundColor Cyan
    Start-Sleep -Seconds 5
} catch {
    Write-Host "⚠️  Docker is not running. Please start Docker to use docker-compose." -ForegroundColor Yellow
}

# Generate Prisma client
Write-Host "🔧 Generating Prisma client..." -ForegroundColor Cyan
Set-Location apps/backend
pnpm prisma generate

# Run migrations
Write-Host "🗄️  Running database migrations..." -ForegroundColor Cyan
pnpm prisma migrate deploy

# Seed database
Write-Host "🌱 Seeding database..." -ForegroundColor Cyan
pnpm prisma db seed

Set-Location ../..

Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "To start the development servers:" -ForegroundColor Cyan
Write-Host "  Terminal 1: cd apps/backend; pnpm dev"
Write-Host "  Terminal 2: cd apps/frontend; pnpm dev"
Write-Host ""
Write-Host "Or use Docker Compose:" -ForegroundColor Cyan
Write-Host "  docker-compose up"
Write-Host ""
Write-Host "Default credentials:" -ForegroundColor Yellow
Write-Host "  Admin: admin@ideameet.com / Admin123!"
Write-Host "  Founder: founder1@ideameet.com / Founder123!"
Write-Host "  Investor: investor1@ideameet.com / Investor123!"
