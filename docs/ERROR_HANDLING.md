# Error Handling Guide

This document covers common errors and their solutions.

## Installation Errors

### Error: `pnpm: command not found`

**Cause**: pnpm is not installed globally

**Solution**:
```bash
npm install -g pnpm
```

### Error: `Cannot find module 'typescript'`

**Cause**: Dependencies not installed

**Solution**:
```bash
pnpm install
```

### Error: `EACCES: permission denied`

**Cause**: Insufficient permissions

**Solution**:
```bash
# Linux/Mac
sudo chown -R $USER:$USER .
pnpm install

# Windows: Run terminal as Administrator
```

## Database Errors

### Error: `Can't reach database server`

**Cause**: PostgreSQL not running

**Solution**:
```bash
# Start PostgreSQL with Docker
docker-compose up -d postgres

# Wait 5 seconds
sleep 5

# Verify it's running
docker-compose ps
```

### Error: `P1001: Can't reach database server at localhost:5432`

**Cause**: Wrong DATABASE_URL or PostgreSQL not ready

**Solution**:
```bash
# Check .env file
cat .env | grep DATABASE_URL

# Should be:
# DATABASE_URL="postgresql://ideameet:ideameet123@localhost:5432/ideameet"

# Restart PostgreSQL
docker-compose restart postgres
```

### Error: `P1003: Database does not exist`

**Cause**: Database not created

**Solution**:
```bash
cd apps/backend
pnpm prisma migrate deploy
```

### Error: `P1012: Schema parsing error`

**Cause**: Invalid Prisma schema

**Solution**:
```bash
cd apps/backend
pnpm prisma format
pnpm prisma validate
```

### Error: `Prisma Client not generated`

**Cause**: Prisma client needs to be generated

**Solution**:
```bash
cd apps/backend
pnpm prisma generate
```

## Backend Errors

### Error: `Port 3001 is already in use`

**Cause**: Another process using port 3001

**Solution**:
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3001 | xargs kill -9

# Or change port in .env
PORT=3002
```

### Error: `Cannot find module '@nestjs/core'`

**Cause**: Backend dependencies not installed

**Solution**:
```bash
cd apps/backend
pnpm install
```

### Error: `JWT_SECRET is not defined`

**Cause**: Missing environment variable

**Solution**:
```bash
# Add to .env file
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
```

### Error: `FLAMEBLUE_API_KEY is not defined`

**Cause**: LLM API key not configured

**Solution**:
```bash
# Add to .env file (optional for testing)
FLAMEBLUE_API_KEY="your-api-key"
OPENAI_API_KEY="your-openai-key"

# Or the app will log warnings but still work for non-chat features
```

### Error: `Module not found: Can't resolve 'bcrypt'`

**Cause**: Native module not compiled

**Solution**:
```bash
cd apps/backend
pnpm rebuild bcrypt
```

## Frontend Errors

### Error: `Port 3000 is already in use`

**Cause**: Another process using port 3000

**Solution**:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9

# Or change port
cd apps/frontend
# Edit package.json dev script: "next dev -p 3001"
```

### Error: `Cannot find module 'next'`

**Cause**: Frontend dependencies not installed

**Solution**:
```bash
cd apps/frontend
pnpm install
```

### Error: `Module not found: Can't resolve '@/lib/api'`

**Cause**: TypeScript path mapping issue

**Solution**:
```bash
# Restart your IDE/editor
# Or rebuild
cd apps/frontend
rm -rf .next
pnpm build
```

### Error: `Hydration failed`

**Cause**: Server/client mismatch

**Solution**:
```bash
# Clear Next.js cache
cd apps/frontend
rm -rf .next
pnpm dev
```

### Error: `localStorage is not defined`

**Cause**: Using localStorage in server component

**Solution**:
- Add `'use client'` directive at top of file
- Or use cookies for SSR

## Docker Errors

### Error: `docker: command not found`

**Cause**: Docker not installed

**Solution**:
- Install Docker Desktop from https://www.docker.com/products/docker-desktop/

### Error: `Cannot connect to the Docker daemon`

**Cause**: Docker not running

**Solution**:
- Start Docker Desktop
- Wait for it to fully start

### Error: `docker-compose: command not found`

**Cause**: Docker Compose not installed

**Solution**:
```bash
# Docker Desktop includes Compose
# Or install separately
pip install docker-compose
```

### Error: `Error response from daemon: Conflict`

**Cause**: Container name already in use

**Solution**:
```bash
docker-compose down
docker-compose up -d
```

### Error: `no space left on device`

**Cause**: Docker disk full

**Solution**:
```bash
# Clean up Docker
docker system prune -a
docker volume prune
```

## Authentication Errors

### Error: `401 Unauthorized`

**Cause**: Invalid or expired token

**Solution**:
- Login again to get new token
- Check token is being sent in Authorization header
- Verify JWT_SECRET matches between requests

### Error: `403 Forbidden`

**Cause**: Insufficient permissions

**Solution**:
- Check user role (ADMIN, FOUNDER, INVESTOR)
- Verify endpoint requires correct role
- Check RBAC implementation

### Error: `Invalid credentials`

**Cause**: Wrong email or password

**Solution**:
- Use default credentials from README
- Reset password (if implemented)
- Check database for user

## API Errors

### Error: `Network Error`

**Cause**: Backend not running or wrong URL

**Solution**:
```bash
# Check backend is running
curl http://localhost:3001/api

# Check NEXT_PUBLIC_API_URL in frontend .env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Error: `CORS Error`

**Cause**: CORS not configured

**Solution**:
```typescript
// In apps/backend/src/main.ts
const app = await NestFactory.create(AppModule, {
  cors: {
    origin: ['http://localhost:3000', 'your-frontend-url'],
    credentials: true,
  },
});
```

### Error: `429 Too Many Requests`

**Cause**: Rate limit exceeded

**Solution**:
- Wait 60 seconds
- Or increase rate limit in .env:
```bash
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=200
```

## WebSocket Errors

### Error: `WebSocket connection failed`

**Cause**: Backend not running or wrong URL

**Solution**:
```bash
# Check NEXT_PUBLIC_WS_URL in frontend .env
NEXT_PUBLIC_WS_URL=http://localhost:3001

# Verify backend WebSocket is enabled
# Check apps/backend/src/chat/chat.gateway.ts
```

### Error: `WebSocket is closed before the connection is established`

**Cause**: Connection timing issue

**Solution**:
- Ensure backend is fully started
- Check reconnection logic in socket.ts
- Verify no firewall blocking WebSocket

## Testing Errors

### Error: `Jest: Cannot find module`

**Cause**: Test dependencies not installed

**Solution**:
```bash
cd apps/backend
pnpm install
pnpm test
```

### Error: `Playwright: Browser not found`

**Cause**: Playwright browsers not installed

**Solution**:
```bash
cd apps/frontend
npx playwright install
```

### Error: `Test timeout exceeded`

**Cause**: Test taking too long

**Solution**:
```typescript
// Increase timeout in test
test('my test', async ({ page }) => {
  test.setTimeout(60000); // 60 seconds
  // ...
});
```

## Build Errors

### Error: `TypeScript error: Cannot find name`

**Cause**: Missing type definitions

**Solution**:
```bash
# Install type definitions
pnpm add -D @types/node @types/react

# Or check tsconfig.json
```

### Error: `Module parse failed`

**Cause**: Webpack/Next.js configuration issue

**Solution**:
```bash
# Clear cache and rebuild
rm -rf .next node_modules
pnpm install
pnpm build
```

### Error: `Out of memory`

**Cause**: Build process using too much memory

**Solution**:
```bash
# Increase Node memory
export NODE_OPTIONS="--max-old-space-size=4096"
pnpm build
```

## Deployment Errors

### Error: `Heroku: Application error`

**Cause**: Various deployment issues

**Solution**:
```bash
# Check logs
heroku logs --tail -a your-app-name

# Common fixes:
# 1. Set environment variables
# 2. Run migrations
# 3. Check Procfile
```

### Error: `Vercel: Build failed`

**Cause**: Build error in CI

**Solution**:
- Check build logs in Vercel dashboard
- Verify environment variables are set
- Test build locally: `pnpm build`

### Error: `AWS ECS: Task failed to start`

**Cause**: Container configuration issue

**Solution**:
- Check CloudWatch logs
- Verify environment variables
- Check security groups
- Verify IAM roles

## Performance Issues

### Issue: Slow API responses

**Solution**:
- Add database indexes
- Implement caching (Redis)
- Optimize queries
- Use pagination

### Issue: High memory usage

**Solution**:
- Check for memory leaks
- Optimize database queries
- Implement connection pooling
- Scale horizontally

### Issue: Frontend slow to load

**Solution**:
- Optimize images
- Implement code splitting
- Use lazy loading
- Enable compression

## Getting More Help

If you encounter an error not listed here:

1. **Check logs**:
   ```bash
   # Backend logs
   cd apps/backend
   pnpm dev

   # Frontend logs
   cd apps/frontend
   pnpm dev

   # Docker logs
   docker-compose logs
   ```

2. **Search documentation**:
   - README.md
   - docs/ARCHITECTURE.md
   - docs/API.md
   - docs/TESTING.md

3. **Check GitHub Issues**:
   - Search existing issues
   - Create new issue with:
     - Error message
     - Steps to reproduce
     - Environment details
     - Logs

4. **Debug mode**:
   ```bash
   # Backend debug
   NODE_ENV=development pnpm dev

   # Frontend debug
   DEBUG=* pnpm dev
   ```

5. **Contact support**:
   - Email: support@ideameet.com
   - GitHub Discussions
   - Discord (if available)
