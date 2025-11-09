# Vercel (Frontend) + Heroku (Backend) Deployment Guide

This guide covers deploying IdeaMeet with the frontend on Vercel and backend on Heroku.

## Prerequisites

- Vercel account
- Heroku account
- Heroku CLI installed
- Git repository

## Part 1: Deploy Backend to Heroku

### Step 1: Create Heroku App

```bash
heroku create ideameet-backend
```

### Step 2: Add PostgreSQL Database

```bash
heroku addons:create heroku-postgresql:mini -a ideameet-backend
```

This automatically sets the `DATABASE_URL` environment variable.

### Step 3: Set Environment Variables

```bash
heroku config:set JWT_SECRET="your-super-secret-jwt-key" -a ideameet-backend
heroku config:set FLAMEBLUE_API_KEY="your-flameblue-api-key" -a ideameet-backend
heroku config:set FLAMEBLUE_API_URL="https://api.flameblue.ai/v1" -a ideameet-backend
heroku config:set OPENAI_API_KEY="your-openai-api-key" -a ideameet-backend
heroku config:set NODE_ENV="production" -a ideameet-backend
heroku config:set PORT="3001" -a ideameet-backend
```

### Step 4: Create Procfile

Create `Procfile` in the root:

```
web: cd apps/backend && npm run start:prod
release: cd apps/backend && npx prisma migrate deploy && npx prisma db seed
```

### Step 5: Deploy to Heroku

```bash
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

### Step 6: Verify Deployment

```bash
heroku logs --tail -a ideameet-backend
heroku open -a ideameet-backend
```

Your backend should be available at: `https://ideameet-backend.herokuapp.com`

## Part 2: Deploy Frontend to Vercel

### Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

### Step 2: Login to Vercel

```bash
vercel login
```

### Step 3: Configure Environment Variables

Create `.env.production` in `apps/frontend`:

```env
NEXT_PUBLIC_API_URL=https://ideameet-backend.herokuapp.com
NEXT_PUBLIC_WS_URL=https://ideameet-backend.herokuapp.com
```

### Step 4: Deploy to Vercel

```bash
cd apps/frontend
vercel --prod
```

Follow the prompts:
- Set up and deploy: Yes
- Which scope: Your account
- Link to existing project: No
- Project name: ideameet-frontend
- Directory: ./
- Override settings: No

### Step 5: Set Environment Variables in Vercel Dashboard

1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Add:
   - `NEXT_PUBLIC_API_URL`: `https://ideameet-backend.herokuapp.com`
   - `NEXT_PUBLIC_WS_URL`: `https://ideameet-backend.herokuapp.com`

### Step 6: Redeploy

```bash
vercel --prod
```

Your frontend should be available at: `https://ideameet-frontend.vercel.app`

## Part 3: Configure CORS

Update backend CORS settings in `apps/backend/src/main.ts`:

```typescript
const app = await NestFactory.create(AppModule, {
  cors: {
    origin: [
      'https://ideameet-frontend.vercel.app',
      'http://localhost:3000',
    ],
    credentials: true,
  },
});
```

Redeploy backend:

```bash
git add .
git commit -m "Update CORS settings"
git push heroku main
```

## Part 4: Custom Domain (Optional)

### For Vercel (Frontend)

1. Go to Vercel Dashboard → Your Project → Settings → Domains
2. Add your custom domain (e.g., `app.ideameet.com`)
3. Follow DNS configuration instructions

### For Heroku (Backend)

1. Add custom domain:
```bash
heroku domains:add api.ideameet.com -a ideameet-backend
```

2. Configure DNS:
   - Add CNAME record pointing to the Heroku DNS target

3. Enable SSL:
```bash
heroku certs:auto:enable -a ideameet-backend
```

## Monitoring & Logs

### Heroku Logs

```bash
# View logs
heroku logs --tail -a ideameet-backend

# View specific dyno logs
heroku logs --dyno web -a ideameet-backend
```

### Vercel Logs

View logs in Vercel Dashboard → Your Project → Deployments → Click deployment → Logs

## Scaling

### Heroku

```bash
# Scale web dynos
heroku ps:scale web=2 -a ideameet-backend

# Upgrade database
heroku addons:upgrade heroku-postgresql:standard-0 -a ideameet-backend
```

### Vercel

Vercel automatically scales based on traffic. For more control, upgrade to Pro plan.

## Cost Estimation

### Heroku
- Eco Dyno: $5/month
- Mini PostgreSQL: $5/month
- **Total: ~$10/month**

### Vercel
- Hobby (Free): $0/month
- Pro: $20/month (for team features)

### Combined Total: $10-30/month

## Troubleshooting

### Backend not connecting to database

Check DATABASE_URL:
```bash
heroku config:get DATABASE_URL -a ideameet-backend
```

### Frontend can't reach backend

1. Check CORS settings
2. Verify environment variables in Vercel
3. Check backend is running: `curl https://ideameet-backend.herokuapp.com/api`

### WebSocket connection issues

Heroku supports WebSockets by default. Ensure:
1. Socket.IO is configured correctly
2. Client is connecting to correct URL
3. No proxy/firewall blocking WebSocket connections

## Backup & Recovery

### Database Backup

```bash
# Create backup
heroku pg:backups:capture -a ideameet-backend

# Download backup
heroku pg:backups:download -a ideameet-backend

# Restore backup
heroku pg:backups:restore BACKUP_ID DATABASE_URL -a ideameet-backend
```

## CI/CD with GitHub Actions

Add Heroku API key to GitHub Secrets, then update `.github/workflows/ci.yml`:

```yaml
- name: Deploy to Heroku
  if: github.ref == 'refs/heads/main'
  env:
    HEROKU_API_KEY: ${{ secrets.HEROKU_API_KEY }}
  run: |
    git push https://heroku:$HEROKU_API_KEY@git.heroku.com/ideameet-backend.git main
```

For Vercel, install Vercel GitHub integration for automatic deployments.
