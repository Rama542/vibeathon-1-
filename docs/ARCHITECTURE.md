# IdeaMeet Architecture

## System Overview

IdeaMeet is a full-stack AI-powered funding assistant built with a modern, scalable architecture.

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│                    (Next.js 14 + React)                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Investor │  │ Founder  │  │  Admin   │  │   Chat   │   │
│  │Dashboard │  │Dashboard │  │Dashboard │  │    UI    │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
                    ┌───────┴───────┐
                    │               │
                REST API        WebSocket
                    │               │
┌───────────────────┴───────────────┴─────────────────────────┐
│                         Backend                              │
│                    (NestJS + TypeScript)                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Auth   │  │ Startups │  │Investors │  │   Chat   │   │
│  │  Module  │  │  Module  │  │  Module  │  │  Gateway │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   LLM    │  │Evaluation│  │  Admin   │  │  Prisma  │   │
│  │ Adapter  │  │  Module  │  │  Module  │  │  Client  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                            │
                    ┌───────┴───────┐
                    │               │
              FlameBlue API    PostgreSQL
              (+ OpenAI)       Database
```

## Technology Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **UI Library**: React 18
- **Styling**: Tailwind CSS
- **State Management**: React Hooks
- **Real-time**: Socket.IO Client
- **HTTP Client**: Axios
- **Testing**: Playwright (E2E)

### Backend
- **Framework**: NestJS 10
- **Language**: TypeScript
- **Database**: PostgreSQL 16
- **ORM**: Prisma 5
- **Authentication**: JWT + Passport
- **Real-time**: Socket.IO
- **API Docs**: Swagger/OpenAPI
- **Testing**: Jest

### Infrastructure
- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **CI/CD**: GitHub Actions
- **Deployment**: AWS ECS / Vercel + Heroku / DigitalOcean

## Module Architecture

### 1. Auth Module
**Responsibility**: User authentication and authorization

**Components**:
- `AuthService`: Handles registration, login, JWT generation
- `JwtStrategy`: Validates JWT tokens
- `GoogleStrategy`: OAuth integration
- `RolesGuard`: Role-based access control

**Endpoints**:
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/me` - Get current user

### 2. Startups Module
**Responsibility**: Startup CRUD operations and filtering

**Components**:
- `StartupsService`: Business logic for startups
- `StartupsController`: REST endpoints

**Endpoints**:
- `GET /startups` - List startups with filters
- `GET /startups/top-picks` - Get top 3 startups
- `GET /startups/:id` - Get startup details
- `POST /startups` - Create startup
- `PUT /startups/:id` - Update startup
- `DELETE /startups/:id` - Delete startup

### 3. Investors Module
**Responsibility**: Investor profile management

**Components**:
- `InvestorsService`: Business logic for investors
- `InvestorsController`: REST endpoints

**Endpoints**:
- `GET /investors` - List investors
- `GET /investors/me` - Get my profile
- `GET /investors/:id` - Get investor details
- `POST /investors` - Create profile
- `PUT /investors` - Update profile

### 4. Chat Module
**Responsibility**: Conversational AI and real-time messaging

**Components**:
- `ChatService`: Conversation management and LLM integration
- `ChatGateway`: WebSocket gateway for real-time chat
- `ChatController`: REST endpoints for conversations

**WebSocket Events**:
- `join-conversation` - Join a conversation room
- `send-message` - Send a message
- `new-message` - Receive new message
- `typing` - User typing indicator

**Endpoints**:
- `POST /chat/conversations` - Create conversation
- `GET /chat/conversations` - List conversations
- `GET /chat/conversations/:id` - Get conversation
- `POST /chat/conversations/:id/messages` - Send message
- `GET /chat/conversations/:id/export` - Export transcript

### 5. Evaluations Module
**Responsibility**: Startup evaluation and scoring

**Components**:
- `ScoringService`: Calculates evaluation scores
- `EvaluationsService`: Manages evaluations
- `EvaluationsController`: REST endpoints

**Scoring Formula**:
```
Total Score = (Traction × 0.4) + (Stage Fit × 0.3) + (Clarity × 0.2) + (Risk × 0.1)
```

**Endpoints**:
- `POST /evaluations` - Create evaluation
- `POST /evaluations/:id/recompute` - Recompute scores
- `GET /evaluations/startup/:id` - Get startup evaluations

### 6. LLM Module
**Responsibility**: AI model integration with fallback

**Components**:
- `LlmService`: Abstracted LLM adapter

**Features**:
- Primary: FlameBlue API
- Fallback: OpenAI API
- Secure server-side proxy
- Context window management
- Token usage tracking

### 7. Admin Module
**Responsibility**: System administration and analytics

**Components**:
- `AdminService`: Admin operations
- `AdminController`: Admin endpoints

**Endpoints**:
- `GET /admin/metrics` - Dashboard metrics
- `GET /admin/users` - List users
- `GET /admin/conversations` - List conversations
- `GET /admin/system-prompt` - Get system prompt
- `PUT /admin/system-prompt` - Update system prompt
- `DELETE /admin/users/:id` - Delete user
- `GET /admin/audit-logs` - Get audit logs

## Database Schema

### Core Tables

**User**
- Stores user accounts (founders, investors, admins)
- Supports both password and OAuth authentication

**Startup**
- Stores startup information
- Includes metrics, traction, and risk factors
- Linked to founder (User)

**Investor**
- Stores investor profiles
- Includes investment criteria and portfolio
- Linked to user account

**Conversation**
- Stores chat conversations
- Supports both investor and founder modes
- Linked to user, startup, and investor

**Message**
- Stores individual messages
- Tracks sender (user/assistant/system)
- Includes metadata (tokens, provider)

**Evaluation**
- Stores evaluation scores
- Tracks traction, stage fit, clarity, and risk scores
- Linked to startup and evaluator

**Interview**
- Stores interview progress
- Tracks step-by-step data collection
- Linked to startup and conversation

**AuditLog**
- Stores system actions for compliance
- Tracks actor and action metadata

**SystemConfig**
- Stores system configuration (e.g., prompts)
- Key-value store for dynamic settings

## Security Architecture

### Authentication Flow

```
1. User submits credentials
2. Backend validates and generates JWT
3. JWT stored in localStorage (frontend)
4. JWT sent in Authorization header for subsequent requests
5. Backend validates JWT on each request
```

### Authorization

- **Role-Based Access Control (RBAC)**
  - Admin: Full system access
  - Founder: Can manage own startups
  - Investor: Can view startups and manage profile

- **Resource Ownership**
  - Users can only modify their own resources
  - Enforced at service layer

### Data Protection

- Passwords hashed with bcrypt (10 rounds)
- JWT secrets stored in environment variables
- API keys never exposed to frontend
- Input validation with class-validator
- SQL injection prevention via Prisma ORM

### Rate Limiting

- Configured via NestJS Throttler
- Default: 100 requests per 60 seconds
- Prevents abuse and DDoS attacks

## Real-time Architecture

### WebSocket Connection Flow

```
1. Client connects to Socket.IO server
2. Client joins conversation room
3. Client sends message via WebSocket
4. Server processes message and calls LLM
5. Server broadcasts response to room
6. All clients in room receive update
```

### Reconnection Handling

- Automatic reconnection with exponential backoff
- Maximum 5 reconnection attempts
- Reconnection delay: 1s to 5s

## Deployment Architecture

### Development

```
docker-compose up
├── PostgreSQL (port 5432)
├── Backend (port 3001)
└── Frontend (port 3000)
```

### Production (AWS ECS)

```
Route 53 (DNS)
    ↓
Application Load Balancer
    ↓
┌───────────────┬───────────────┐
│   ECS Tasks   │   ECS Tasks   │
│   (Frontend)  │   (Backend)   │
└───────────────┴───────────────┘
                    ↓
            RDS PostgreSQL
```

## Scalability Considerations

### Horizontal Scaling

- **Frontend**: Stateless, can scale infinitely
- **Backend**: Stateless (except WebSocket), can scale with load balancer
- **Database**: Vertical scaling + read replicas

### Caching Strategy

- **Redis** (optional): Cache LLM responses
- **CDN**: Static assets (frontend)
- **Database**: Indexed queries for performance

### Performance Optimizations

- Pagination for large datasets
- Database indexes on frequently queried columns
- Lazy loading for frontend components
- WebSocket connection pooling

## Monitoring & Observability

### Logging

- **Backend**: NestJS Logger
- **Frontend**: Console + Error boundaries
- **Production**: CloudWatch / Datadog

### Metrics

- Request count and latency
- Error rates
- Database query performance
- LLM API usage and costs

### Health Checks

- `GET /health` - Backend health
- Database connection check
- LLM API availability check

## Testing Strategy

### Unit Tests

- Service layer logic
- Scoring calculations
- Utility functions

### Integration Tests

- API endpoints
- Database operations
- Authentication flow

### E2E Tests

- User registration and login
- Founder onboarding flow
- Investor top picks flow
- Chat functionality

## Future Enhancements

1. **Email Notifications**: Nodemailer integration for match alerts
2. **File Uploads**: Pitch deck and document storage
3. **Video Calls**: Integration with Zoom/Google Meet
4. **Analytics Dashboard**: Advanced metrics and insights
5. **Mobile App**: React Native application
6. **Multi-language Support**: i18n for global reach
7. **AI Improvements**: Fine-tuned models for better matching
8. **Blockchain Integration**: Smart contracts for investment agreements
