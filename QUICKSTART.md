# IdeaMeet - Quick Start Guide

Get IdeaMeet running in 5 minutes!

## Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- Docker Desktop ([Download](https://www.docker.com/products/docker-desktop/))
- Git

## Option 1: Automated Setup (Recommended)

### Windows
```powershell
# Clone the repository
git clone <your-repo-url>
cd ideameet

# Run setup script
.\setup.ps1

# Start development servers
# Terminal 1
cd apps\backend
pnpm dev

# Terminal 2 (new terminal)
cd apps\frontend
pnpm dev
```

### Linux/Mac
```bash
# Clone the repository
git clone <your-repo-url>
cd ideameet

# Run setup script
chmod +x setup.sh
./setup.sh

# Start development servers
# Terminal 1
cd apps/backend
pnpm dev

# Terminal 2 (new terminal)
cd apps/frontend
pnpm dev
```

## Option 2: Manual Setup

### Step 1: Install pnpm
```bash
npm install -g pnpm
```

### Step 2: Install Dependencies
```bash
pnpm install
```

### Step 3: Setup Environment
```bash
# Copy environment template
cp .env.example .env

# Edit .env and add your API keys (optional for testing)
# Minimum required: DATABASE_URL and JWT_SECRET
```

### Step 4: Start PostgreSQL
```bash
docker-compose up -d postgres
```

Wait 5 seconds for PostgreSQL to initialize.

### Step 5: Setup Database
```bash
cd apps/backend

# Generate Prisma client
pnpm prisma generate

# Run migrations
pnpm prisma migrate deploy

# Seed database with sample data
pnpm prisma db seed

cd ../..
```

### Step 6: Start Development Servers

**Terminal 1 - Backend**:
```bash
cd apps/backend
pnpm dev
```

**Terminal 2 - Frontend**:
```bash
cd apps/frontend
pnpm dev
```

## Option 3: Docker Compose (Full Stack)

```bash
# Copy environment file
cp .env.example .env

# Edit .env with your API keys

# Start all services
docker-compose up

# In another terminal, run migrations and seed
docker-compose exec backend sh -c "cd /app/apps/backend && pnpm prisma migrate deploy && pnpm prisma db seed"
```

## Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Documentation**: http://localhost:3001/api

## Default Login Credentials

### Admin Account
- Email: `admin@ideameet.com`
- Password: `Admin123!`

### Founder Account
- Email: `founder1@ideameet.com`
- Password: `Founder123!`

### Investor Account
- Email: `investor1@ideameet.com`
- Password: `Investor123!`

## Test the Application

### 1. Login as Investor
1. Go to http://localhost:3000
2. Click "Get Started as Investor"
3. Login with investor credentials
4. Browse startups
5. Click "Show Top Picks"

### 2. Login as Founder
1. Go to http://localhost:3000
2. Click "Get Started as Founder"
3. Login with founder credentials
4. View investors
5. Click "Start AI Interview" (if chat is implemented)

### 3. Login as Admin
1. Go to http://localhost:3000/login
2. Login with admin credentials
3. View dashboard metrics
4. Edit system prompt
5. View users and conversations

## API Testing

### Using Swagger UI
1. Go to http://localhost:3001/api
2. Click "Authorize"
3. Login to get a token
4. Use the token to test endpoints

### Using Postman
1. Import `docs/IdeaMeet.postman_collection.json`
2. Set `baseUrl` variable to `http://localhost:3001`
3. Login to get a token
4. Token is automatically saved for subsequent requests

## Verify Everything Works

Run these commands to verify the setup:

```bash
# Check backend is running
curl http://localhost:3001/api

# Check frontend is running
curl http://localhost:3000

# Check database connection
cd apps/backend
pnpm prisma studio
# Opens Prisma Studio at http://localhost:5555
```

## Next Steps

1. **Configure LLM APIs** (optional for full chat functionality):
   - Get FlameBlue API key
   - Get OpenAI API key as fallback
   - Add to `.env` file

2. **Explore the Code**:
   - Backend: `apps/backend/src/`
   - Frontend: `apps/frontend/src/`
   - Database: `apps/backend/prisma/schema.prisma`

3. **Read Documentation**:
   - Architecture: `docs/ARCHITECTURE.md`
   - API Reference: `docs/API.md`
   - Testing: `docs/TESTING.md`

4. **Run Tests**:
   ```bash
   # Backend unit tests
   cd apps/backend
   pnpm test

   # Frontend E2E tests
   cd apps/frontend
   pnpm test:e2e
   ```

5. **Deploy to Production**:
   - AWS: See `docs/deployment-aws.md`
   - Vercel + Heroku: See `docs/deployment-vercel-heroku.md`

## Common Issues

### Port Already in Use
```bash
# Find and kill process on port 3000 (frontend)
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9

# Or change port in package.json
```

### Database Connection Error
```bash
# Restart PostgreSQL
docker-compose restart postgres

# Check logs
docker-compose logs postgres
```

### Prisma Client Not Generated
```bash
cd apps/backend
pnpm prisma generate
```

### Dependencies Not Installing
```bash
# Clear cache and reinstall
pnpm store prune
rm -rf node_modules
pnpm install
```

## Getting Help

- Check `README.md` for detailed documentation
- Check `docs/` folder for specific guides
- Check `CONTRIBUTING.md` for development guidelines
- Open an issue on GitHub

## What's Included

✅ 5 Sample Startups (Healthcare, FinTech, EdTech, Supply Chain, Cybersecurity)
✅ 5 Sample Investors (VCs, Angel Networks, Growth Equity)
✅ 3 Founder Users
✅ Sample Evaluations with Scores
✅ Admin Dashboard
✅ Complete API with Swagger Docs
✅ Real-time WebSocket Chat
✅ Authentication & Authorization
✅ Database Migrations & Seeds

## Ready to Build!

You now have a fully functional AI-powered funding assistant. Start customizing it for your needs!

Happy coding! 🚀
