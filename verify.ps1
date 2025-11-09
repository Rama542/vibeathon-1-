# PowerShell verification script for Windows

Write-Host "🔍 Verifying IdeaMeet Setup..." -ForegroundColor Cyan
Write-Host ""

$ERRORS = 0

# Check Node.js
Write-Host "Checking Node.js..." -ForegroundColor Cyan
if (Get-Command node -ErrorAction SilentlyContinue) {
    $nodeVersion = node -v
    Write-Host "✅ Node.js installed: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "❌ Node.js not found. Please install Node.js 18+" -ForegroundColor Red
    $ERRORS++
}

# Check pnpm
Write-Host "Checking pnpm..." -ForegroundColor Cyan
if (Get-Command pnpm -ErrorAction SilentlyContinue) {
    $pnpmVersion = pnpm -v
    Write-Host "✅ pnpm installed: $pnpmVersion" -ForegroundColor Green
} else {
    Write-Host "❌ pnpm not found. Run: npm install -g pnpm" -ForegroundColor Red
    $ERRORS++
}

# Check Docker
Write-Host "Checking Docker..." -ForegroundColor Cyan
if (Get-Command docker -ErrorAction SilentlyContinue) {
    try {
        docker info | Out-Null
        Write-Host "✅ Docker installed and running" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Docker installed but not running. Please start Docker." -ForegroundColor Yellow
        $ERRORS++
    }
} else {
    Write-Host "❌ Docker not found. Please install Docker Desktop" -ForegroundColor Red
    $ERRORS++
}

# Check if dependencies are installed
Write-Host "Checking dependencies..." -ForegroundColor Cyan
if (Test-Path "node_modules") {
    Write-Host "✅ Root dependencies installed" -ForegroundColor Green
} else {
    Write-Host "⚠️  Root dependencies not installed. Run: pnpm install" -ForegroundColor Yellow
    $ERRORS++
}

if (Test-Path "apps\backend\node_modules") {
    Write-Host "✅ Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "⚠️  Backend dependencies not installed. Run: pnpm install" -ForegroundColor Yellow
    $ERRORS++
}

if (Test-Path "apps\frontend\node_modules") {
    Write-Host "✅ Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "⚠️  Frontend dependencies not installed. Run: pnpm install" -ForegroundColor Yellow
    $ERRORS++
}

# Check .env file
Write-Host "Checking environment configuration..." -ForegroundColor Cyan
if (Test-Path ".env") {
    Write-Host "✅ .env file exists" -ForegroundColor Green
    
    $envContent = Get-Content .env -Raw
    
    if ($envContent -match "DATABASE_URL") {
        Write-Host "✅ DATABASE_URL configured" -ForegroundColor Green
    } else {
        Write-Host "⚠️  DATABASE_URL not found in .env" -ForegroundColor Yellow
        $ERRORS++
    }
    
    if ($envContent -match "JWT_SECRET") {
        Write-Host "✅ JWT_SECRET configured" -ForegroundColor Green
    } else {
        Write-Host "⚠️  JWT_SECRET not found in .env" -ForegroundColor Yellow
        $ERRORS++
    }
} else {
    Write-Host "❌ .env file not found. Run: Copy-Item .env.example .env" -ForegroundColor Red
    $ERRORS++
}

# Check Prisma client
Write-Host "Checking Prisma client..." -ForegroundColor Cyan
if (Test-Path "apps\backend\node_modules\.prisma") {
    Write-Host "✅ Prisma client generated" -ForegroundColor Green
} else {
    Write-Host "⚠️  Prisma client not generated. Run: cd apps\backend; pnpm prisma generate" -ForegroundColor Yellow
    $ERRORS++
}

# Check PostgreSQL
Write-Host "Checking PostgreSQL..." -ForegroundColor Cyan
try {
    $containers = docker ps --format "{{.Names}}"
    if ($containers -match "ideameet-postgres") {
        Write-Host "✅ PostgreSQL container running" -ForegroundColor Green
    } else {
        Write-Host "⚠️  PostgreSQL container not running. Run: docker-compose up -d postgres" -ForegroundColor Yellow
        $ERRORS++
    }
} catch {
    Write-Host "⚠️  Could not check PostgreSQL status" -ForegroundColor Yellow
    $ERRORS++
}

# Check if migrations are run
Write-Host "Checking database migrations..." -ForegroundColor Cyan
if (Test-Path "apps\backend\prisma\migrations") {
    $migrationCount = (Get-ChildItem "apps\backend\prisma\migrations" -Directory).Count
    if ($migrationCount -gt 0) {
        Write-Host "✅ Database migrations exist ($migrationCount migrations)" -ForegroundColor Green
    } else {
        Write-Host "⚠️  No migrations found" -ForegroundColor Yellow
        $ERRORS++
    }
} else {
    Write-Host "⚠️  Migrations directory not found" -ForegroundColor Yellow
    $ERRORS++
}

# Check file structure
Write-Host "Checking project structure..." -ForegroundColor Cyan
$requiredFiles = @(
    "apps\backend\src\main.ts",
    "apps\backend\src\app.module.ts",
    "apps\backend\src\auth\auth.module.ts",
    "apps\backend\src\prisma\prisma.service.ts",
    "apps\frontend\src\app\page.tsx",
    "apps\frontend\src\app\layout.tsx",
    "docker-compose.yml",
    "package.json"
)

foreach ($file in $requiredFiles) {
    if (Test-Path $file) {
        Write-Host "✅ $file exists" -ForegroundColor Green
    } else {
        Write-Host "❌ $file missing" -ForegroundColor Red
        $ERRORS++
    }
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
if ($ERRORS -eq 0) {
    Write-Host "✅ All checks passed! You're ready to start development." -ForegroundColor Green
    Write-Host ""
    Write-Host "To start the application:" -ForegroundColor Cyan
    Write-Host "  Terminal 1: cd apps\backend; pnpm dev"
    Write-Host "  Terminal 2: cd apps\frontend; pnpm dev"
    Write-Host ""
    Write-Host "Or use Docker Compose:" -ForegroundColor Cyan
    Write-Host "  docker-compose up"
} else {
    Write-Host "⚠️  Found $ERRORS issue(s). Please fix them before starting." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Quick fixes:" -ForegroundColor Cyan
    Write-Host "  1. Install dependencies: pnpm install"
    Write-Host "  2. Copy environment: Copy-Item .env.example .env"
    Write-Host "  3. Start PostgreSQL: docker-compose up -d postgres"
    Write-Host "  4. Generate Prisma: cd apps\backend; pnpm prisma generate"
    Write-Host "  5. Run migrations: cd apps\backend; pnpm prisma migrate deploy"
    Write-Host ""
    Write-Host "Or run the automated setup:" -ForegroundColor Cyan
    Write-Host "  .\setup.ps1"
}
Write-Host "================================" -ForegroundColor Cyan

exit $ERRORS
