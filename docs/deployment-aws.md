# AWS Deployment Guide

This guide covers deploying IdeaMeet to AWS using ECS (Elastic Container Service) and RDS (Relational Database Service).

## Prerequisites

- AWS Account
- AWS CLI installed and configured
- Docker installed locally
- ECR (Elastic Container Registry) repositories created

## Architecture

```
┌─────────────┐
│   Route 53  │ (DNS)
└──────┬──────┘
       │
┌──────▼──────┐
│     ALB     │ (Application Load Balancer)
└──────┬──────┘
       │
┌──────▼──────────────────┐
│   ECS Cluster           │
│  ┌──────────────────┐   │
│  │  Frontend Tasks  │   │
│  │  (Next.js)       │   │
│  └──────────────────┘   │
│  ┌──────────────────┐   │
│  │  Backend Tasks   │   │
│  │  (NestJS)        │   │
│  └──────────────────┘   │
└─────────────────────────┘
       │
┌──────▼──────┐
│  RDS        │ (PostgreSQL)
└─────────────┘
```

## Step 1: Create RDS PostgreSQL Database

```bash
aws rds create-db-instance \
  --db-instance-identifier ideameet-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 16.1 \
  --master-username ideameet \
  --master-user-password YOUR_SECURE_PASSWORD \
  --allocated-storage 20 \
  --vpc-security-group-ids sg-xxxxx \
  --db-subnet-group-name your-subnet-group \
  --backup-retention-period 7 \
  --publicly-accessible false
```

## Step 2: Build and Push Docker Images

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com

# Build and push backend
docker build -t ideameet-backend:latest -f apps/backend/Dockerfile .
docker tag ideameet-backend:latest YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/ideameet-backend:latest
docker push YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/ideameet-backend:latest

# Build and push frontend
docker build -t ideameet-frontend:latest -f apps/frontend/Dockerfile .
docker tag ideameet-frontend:latest YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/ideameet-frontend:latest
docker push YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/ideameet-frontend:latest
```

## Step 3: Create ECS Task Definitions

Create `backend-task-definition.json`:

```json
{
  "family": "ideameet-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "YOUR_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/ideameet-backend:latest",
      "portMappings": [
        {
          "containerPort": 3001,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        },
        {
          "name": "PORT",
          "value": "3001"
        }
      ],
      "secrets": [
        {
          "name": "DATABASE_URL",
          "valueFrom": "arn:aws:secretsmanager:us-east-1:YOUR_ACCOUNT_ID:secret:ideameet/database-url"
        },
        {
          "name": "JWT_SECRET",
          "valueFrom": "arn:aws:secretsmanager:us-east-1:YOUR_ACCOUNT_ID:secret:ideameet/jwt-secret"
        },
        {
          "name": "FLAMEBLUE_API_KEY",
          "valueFrom": "arn:aws:secretsmanager:us-east-1:YOUR_ACCOUNT_ID:secret:ideameet/flameblue-key"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/ideameet-backend",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
```

Register task definition:

```bash
aws ecs register-task-definition --cli-input-json file://backend-task-definition.json
```

## Step 4: Create ECS Services

```bash
# Create backend service
aws ecs create-service \
  --cluster ideameet-cluster \
  --service-name ideameet-backend \
  --task-definition ideameet-backend \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxxxx],securityGroups=[sg-xxxxx],assignPublicIp=ENABLED}" \
  --load-balancers "targetGroupArn=arn:aws:elasticloadbalancing:us-east-1:YOUR_ACCOUNT_ID:targetgroup/ideameet-backend-tg,containerName=backend,containerPort=3001"

# Create frontend service
aws ecs create-service \
  --cluster ideameet-cluster \
  --service-name ideameet-frontend \
  --task-definition ideameet-frontend \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxxxx],securityGroups=[sg-xxxxx],assignPublicIp=ENABLED}" \
  --load-balancers "targetGroupArn=arn:aws:elasticloadbalancing:us-east-1:YOUR_ACCOUNT_ID:targetgroup/ideameet-frontend-tg,containerName=frontend,containerPort=3000"
```

## Step 5: Configure Application Load Balancer

1. Create target groups for frontend (port 3000) and backend (port 3001)
2. Create ALB with listeners:
   - Port 80 → Frontend target group
   - Port 443 → Frontend target group (with SSL certificate)
   - Path `/api/*` → Backend target group

## Step 6: Run Database Migrations

```bash
# Connect to ECS task
aws ecs execute-command \
  --cluster ideameet-cluster \
  --task TASK_ID \
  --container backend \
  --interactive \
  --command "/bin/sh"

# Inside container
cd /app/apps/backend
pnpm prisma migrate deploy
pnpm prisma db seed
```

## Step 7: Configure Auto Scaling

```bash
# Register scalable target
aws application-autoscaling register-scalable-target \
  --service-namespace ecs \
  --resource-id service/ideameet-cluster/ideameet-backend \
  --scalable-dimension ecs:service:DesiredCount \
  --min-capacity 2 \
  --max-capacity 10

# Create scaling policy
aws application-autoscaling put-scaling-policy \
  --service-namespace ecs \
  --resource-id service/ideameet-cluster/ideameet-backend \
  --scalable-dimension ecs:service:DesiredCount \
  --policy-name cpu-scaling \
  --policy-type TargetTrackingScaling \
  --target-tracking-scaling-policy-configuration file://scaling-policy.json
```

## Monitoring

- CloudWatch Logs: `/ecs/ideameet-backend` and `/ecs/ideameet-frontend`
- CloudWatch Metrics: CPU, Memory, Request Count
- X-Ray: Distributed tracing (optional)

## Cost Estimation

- RDS db.t3.micro: ~$15/month
- ECS Fargate (2 tasks): ~$30/month
- ALB: ~$20/month
- Data transfer: Variable
- **Total: ~$65-100/month**

## Security Checklist

- [ ] Enable SSL/TLS on ALB
- [ ] Store secrets in AWS Secrets Manager
- [ ] Enable VPC Flow Logs
- [ ] Configure security groups (least privilege)
- [ ] Enable RDS encryption at rest
- [ ] Enable automated backups
- [ ] Set up CloudWatch alarms
- [ ] Enable AWS WAF (optional)
