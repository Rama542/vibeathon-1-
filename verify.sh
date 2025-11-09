#!/bin/bash

echo "🔍 Verifying IdeaMeet Setup..."
echo ""

ERRORS=0

# Check Node.js
echo "Checking Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo "✅ Node.js installed: $NODE_VERSION"
else
    echo "❌ Node.js not found. Please install Node.js 18+"
    ERRORS=$((ERRORS + 1))
fi

# Check pnpm
echo "Checking pnpm..."
if command -v pnpm &> /dev/null; then
    PNPM_VERSION=$(pnpm -v)
    echo "✅ pnpm installed: $PNPM_VERSION"
else
    echo "❌ pnpm not found. Run: npm install -g pnpm"
    ERRORS=$((ERRORS + 1))
fi

# Check Docker
echo "Checking Docker..."
if command -v docker &> /dev/null; then
    if docker info &> /dev/null; then
        echo "✅ Docker installed and running"
    else
        echo "⚠️  Docker installed but not running. Please start Docker."
        ERRORS=$((ERRORS + 1))
    fi
else
    echo "❌ Docker not found. Please install Docker Desktop"
    ERRORS=$((ERRORS + 1))
fi

# Check if dependencies are installed
echo "Checking dependencies..."
if [ -d "node_modules" ]; then
    echo "✅ Root dependencies installed"
else
    echo "⚠️  Root dependencies not installed. Run: pnpm install"
    ERRORS=$((ERRORS + 1))
fi

if [ -d "apps/backend/node_modules" ]; then
    echo "✅ Backend dependencies installed"
else
    echo "⚠️  Backend dependencies not installed. Run: pnpm install"
    ERRORS=$((ERRORS + 1))
fi

if [ -d "apps/frontend/node_modules" ]; then
    echo "✅ Frontend dependencies installed"
else
    echo "⚠️  Frontend dependencies not installed. Run: pnpm install"
    ERRORS=$((ERRORS + 1))
fi

# Check .env file
echo "Checking environment configuration..."
if [ -f ".env" ]; then
    echo "✅ .env file exists"
    
    # Check for required variables
    if grep -q "DATABASE_URL" .env; then
        echo "✅ DATABASE_URL configured"
    else
        echo "⚠️  DATABASE_URL not found in .env"
        ERRORS=$((ERRORS + 1))
    fi
    
    if grep -q "JWT_SECRET" .env; then
        echo "✅ JWT_SECRET configured"
    else
        echo "⚠️  JWT_SECRET not found in .env"
        ERRORS=$((ERRORS + 1))
    fi
else
    echo "❌ .env file not found. Run: cp .env.example .env"
    ERRORS=$((ERRORS + 1))
fi

# Check Prisma client
echo "Checking Prisma client..."
if [ -d "apps/backend/node_modules/.prisma" ]; then
    echo "✅ Prisma client generated"
else
    echo "⚠️  Prisma client not generated. Run: cd apps/backend && pnpm prisma generate"
    ERRORS=$((ERRORS + 1))
fi

# Check PostgreSQL
echo "Checking PostgreSQL..."
if docker ps | grep -q "ideameet-postgres"; then
    echo "✅ PostgreSQL container running"
else
    echo "⚠️  PostgreSQL container not running. Run: docker-compose up -d postgres"
    ERRORS=$((ERRORS + 1))
fi

# Check if migrations are run
echo "Checking database migrations..."
if [ -d "apps/backend/prisma/migrations" ]; then
    MIGRATION_COUNT=$(ls -1 apps/backend/prisma/migrations | wc -l)
    if [ $MIGRATION_COUNT -gt 0 ]; then
        echo "✅ Database migrations exist ($MIGRATION_COUNT migrations)"
    else
        echo "⚠️  No migrations found"
        ERRORS=$((ERRORS + 1))
    fi
else
    echo "⚠️  Migrations directory not found"
    ERRORS=$((ERRORS + 1))
fi

# Check file structure
echo "Checking project structure..."
REQUIRED_FILES=(
    "apps/backend/src/main.ts"
    "apps/backend/src/app.module.ts"
    "apps/backend/src/auth/auth.module.ts"
    "apps/backend/src/prisma/prisma.service.ts"
    "apps/frontend/src/app/page.tsx"
    "apps/frontend/src/app/layout.tsx"
    "docker-compose.yml"
    "package.json"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file missing"
        ERRORS=$((ERRORS + 1))
    fi
done

echo ""
echo "================================"
if [ $ERRORS -eq 0 ]; then
    echo "✅ All checks passed! You're ready to start development."
    echo ""
    echo "To start the application:"
    echo "  Terminal 1: cd apps/backend && pnpm dev"
    echo "  Terminal 2: cd apps/frontend && pnpm dev"
    echo ""
    echo "Or use Docker Compose:"
    echo "  docker-compose up"
else
    echo "⚠️  Found $ERRORS issue(s). Please fix them before starting."
    echo ""
    echo "Quick fixes:"
    echo "  1. Install dependencies: pnpm install"
    echo "  2. Copy environment: cp .env.example .env"
    echo "  3. Start PostgreSQL: docker-compose up -d postgres"
    echo "  4. Generate Prisma: cd apps/backend && pnpm prisma generate"
    echo "  5. Run migrations: cd apps/backend && pnpm prisma migrate deploy"
    echo ""
    echo "Or run the automated setup:"
    echo "  ./setup.sh"
fi
echo "================================"

exit $ERRORS
