# API Documentation

Complete API reference for IdeaMeet backend.

Base URL: `http://localhost:3001` (development) or your production URL

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### Authentication

#### Register User

```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "John Doe",
  "role": "FOUNDER" | "INVESTOR" | "ADMIN"
}
```

**Response**: `200 OK`
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "FOUNDER",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "jwt-token"
}
```

#### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response**: `200 OK`
```json
{
  "user": { ... },
  "token": "jwt-token"
}
```

#### Get Current User

```http
GET /auth/me
Authorization: Bearer <token>
```

**Response**: `200 OK`
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "role": "FOUNDER"
}
```

---

### Startups

#### List Startups

```http
GET /startups?page=1&limit=20&industry=Healthcare&stage=MVP
```

**Query Parameters**:
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20)
- `industry` (optional): Filter by industry
- `stage` (optional): Filter by stage (IDEA, MVP, REVENUE, GROWTH)
- `geography` (optional): Filter by location
- `minAsking` (optional): Minimum asking amount
- `maxAsking` (optional): Maximum asking amount

**Response**: `200 OK`
```json
{
  "data": [
    {
      "id": "uuid",
      "companyName": "HealthAI",
      "industry": "Healthcare",
      "stage": "MVP",
      "askingAmount": 500000,
      "askingEquity": 10,
      "tractionText": "5,000 users, $15K MRR",
      "metrics": { "users": 5000, "revenue": 15000 },
      "founder": {
        "id": "uuid",
        "name": "Sarah Chen",
        "email": "sarah@healthai.com"
      },
      "evaluations": [
        {
          "totalScore": 81.25,
          "tractionScore": 75,
          "stageFitScore": 80,
          "clarityScore": 85,
          "riskScore": -15
        }
      ]
    }
  ],
  "meta": {
    "total": 50,
    "page": 1,
    "limit": 20,
    "totalPages": 3
  }
}
```

#### Get Top Picks

```http
GET /startups/top-picks
```

**Response**: `200 OK` - Returns top 3 startups by traction score

#### Get Startup by ID

```http
GET /startups/:id
```

**Response**: `200 OK`
```json
{
  "id": "uuid",
  "companyName": "HealthAI",
  "industry": "Healthcare",
  "stage": "MVP",
  "askingAmount": 500000,
  "askingEquity": 10,
  "tractionText": "5,000 users, $15K MRR",
  "geography": "San Francisco, CA",
  "problemStatement": "Healthcare providers spend 40% of time on admin",
  "marketSize": {
    "TAM": "50B",
    "SAM": "10B",
    "SOM": "500M"
  },
  "competitiveAdvantage": "Proprietary AI model with 95% accuracy",
  "whyNow": "Post-pandemic digital health adoption at all-time high",
  "riskFactors": {
    "regulatory": {
      "weight": 30,
      "description": "FDA approval required"
    }
  },
  "metrics": { "users": 5000, "revenue": 15000 },
  "founder": { ... },
  "evaluations": [ ... ]
}
```

#### Create Startup

```http
POST /startups
Authorization: Bearer <token>
Content-Type: application/json

{
  "companyName": "My Startup",
  "industry": "FinTech",
  "stage": "MVP",
  "askingAmount": 500000,
  "askingEquity": 10,
  "tractionText": "1000 users, $10K MRR",
  "metrics": {
    "users": 1000,
    "revenue": 10000
  },
  "geography": "New York, NY",
  "problemStatement": "Problem description",
  "marketSize": {
    "TAM": "100B",
    "SAM": "20B",
    "SOM": "1B"
  }
}
```

**Response**: `201 Created`

#### Update Startup

```http
PUT /startups/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "tractionText": "Updated traction",
  "metrics": { "users": 2000, "revenue": 20000 }
}
```

**Response**: `200 OK`

#### Delete Startup

```http
DELETE /startups/:id
Authorization: Bearer <token>
```

**Response**: `200 OK`

---

### Investors

#### List Investors

```http
GET /investors?page=1&limit=20
```

**Response**: `200 OK`
```json
{
  "data": [
    {
      "id": "uuid",
      "firm": "TechVentures Capital",
      "minCheck": 250000,
      "maxCheck": 2000000,
      "industries": ["Healthcare", "FinTech"],
      "stagePreferences": ["MVP", "REVENUE"],
      "portfolio": ["MedTech Inc", "PayFlow"],
      "avoidingFactors": ["Pre-revenue startups"],
      "geography": "US, Canada",
      "user": {
        "id": "uuid",
        "name": "Alex Rivera",
        "email": "alex@techventures.com"
      }
    }
  ],
  "meta": { ... }
}
```

#### Get My Investor Profile

```http
GET /investors/me
Authorization: Bearer <token>
```

**Response**: `200 OK`

#### Get Investor by ID

```http
GET /investors/:id
```

**Response**: `200 OK`

#### Create Investor Profile

```http
POST /investors
Authorization: Bearer <token>
Content-Type: application/json

{
  "firm": "My VC Fund",
  "minCheck": 100000,
  "maxCheck": 1000000,
  "industries": ["SaaS", "FinTech"],
  "stagePreferences": ["MVP", "REVENUE"],
  "portfolio": ["Startup A", "Startup B"],
  "avoidingFactors": ["Hardware", "B2C"],
  "geography": "US"
}
```

**Response**: `201 Created`

#### Update Investor Profile

```http
PUT /investors
Authorization: Bearer <token>
Content-Type: application/json

{
  "maxCheck": 2000000,
  "industries": ["SaaS", "FinTech", "Healthcare"]
}
```

**Response**: `200 OK`

---

### Chat

#### Create Conversation

```http
POST /chat/conversations
Authorization: Bearer <token>
Content-Type: application/json

{
  "mode": "FOUNDER" | "INVESTOR"
}
```

**Response**: `201 Created`
```json
{
  "id": "uuid",
  "userId": "uuid",
  "mode": "FOUNDER",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

#### List Conversations

```http
GET /chat/conversations
Authorization: Bearer <token>
```

**Response**: `200 OK`
```json
[
  {
    "id": "uuid",
    "mode": "FOUNDER",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "messages": [
      {
        "id": "uuid",
        "sender": "USER",
        "content": "I need funding",
        "timestamp": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
]
```

#### Get Conversation

```http
GET /chat/conversations/:id
Authorization: Bearer <token>
```

**Response**: `200 OK`

#### Send Message

```http
POST /chat/conversations/:id/messages
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "I'm looking for seed funding"
}
```

**Response**: `200 OK`
```json
{
  "userMessage": {
    "id": "uuid",
    "sender": "USER",
    "content": "I'm looking for seed funding",
    "timestamp": "2024-01-01T00:00:00.000Z"
  },
  "assistantMessage": {
    "id": "uuid",
    "sender": "ASSISTANT",
    "content": "Great! What stage is your startup at?",
    "timestamp": "2024-01-01T00:00:01.000Z"
  }
}
```

#### Export Conversation

```http
GET /chat/conversations/:id/export?format=json
Authorization: Bearer <token>
```

**Query Parameters**:
- `format`: `json` or `text`

**Response**: `200 OK` - Returns conversation transcript

#### Delete Conversation

```http
DELETE /chat/conversations/:id
Authorization: Bearer <token>
```

**Response**: `200 OK`

---

### Evaluations

#### Create Evaluation

```http
POST /evaluations
Authorization: Bearer <token>
Content-Type: application/json

{
  "startupId": "uuid",
  "evaluatorId": "uuid",
  "investorId": "uuid" // optional
}
```

**Response**: `201 Created`
```json
{
  "id": "uuid",
  "startupId": "uuid",
  "tractionScore": 75,
  "stageFitScore": 80,
  "clarityScore": 85,
  "riskScore": -15,
  "totalScore": 81.25,
  "computedAt": "2024-01-01T00:00:00.000Z"
}
```

#### Recompute Evaluation

```http
POST /evaluations/:id/recompute
Authorization: Bearer <token>
```

**Response**: `200 OK`

#### Get Startup Evaluations

```http
GET /evaluations/startup/:startupId
Authorization: Bearer <token>
```

**Response**: `200 OK`

---

### Admin (Admin Role Required)

#### Get Dashboard Metrics

```http
GET /admin/metrics
Authorization: Bearer <admin-token>
```

**Response**: `200 OK`
```json
{
  "totalUsers": 100,
  "totalStartups": 50,
  "totalInvestors": 30,
  "totalConversations": 200,
  "conversationsToday": 15,
  "avgEvaluationScore": 75.5,
  "conversationsByDay": [
    { "date": "2024-01-01", "count": 10 },
    { "date": "2024-01-02", "count": 15 }
  ]
}
```

#### List Users

```http
GET /admin/users?page=1&limit=20
Authorization: Bearer <admin-token>
```

**Response**: `200 OK`

#### List Conversations

```http
GET /admin/conversations?page=1&limit=20
Authorization: Bearer <admin-token>
```

**Response**: `200 OK`

#### Get System Prompt

```http
GET /admin/system-prompt
Authorization: Bearer <admin-token>
```

**Response**: `200 OK`
```json
{
  "prompt": "You are IdeaMeet AI..."
}
```

#### Update System Prompt

```http
PUT /admin/system-prompt
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "prompt": "Updated system prompt..."
}
```

**Response**: `200 OK`

#### Delete User

```http
DELETE /admin/users/:id
Authorization: Bearer <admin-token>
```

**Response**: `200 OK`

#### Get Audit Logs

```http
GET /admin/audit-logs?page=1&limit=50
Authorization: Bearer <admin-token>
```

**Response**: `200 OK`

---

## WebSocket Events

Connect to: `ws://localhost:3001` (or your production URL)

### Client → Server

#### Join Conversation

```javascript
socket.emit('join-conversation', {
  conversationId: 'uuid'
});
```

#### Send Message

```javascript
socket.emit('send-message', {
  conversationId: 'uuid',
  content: 'Hello',
  userId: 'uuid'
});
```

#### Typing Indicator

```javascript
socket.emit('typing', {
  conversationId: 'uuid',
  userId: 'uuid'
});
```

### Server → Client

#### Joined Confirmation

```javascript
socket.on('joined', (data) => {
  console.log('Joined conversation:', data.conversationId);
});
```

#### New Message

```javascript
socket.on('new-message', (data) => {
  console.log('User message:', data.userMessage);
  console.log('Assistant message:', data.assistantMessage);
});
```

#### User Typing

```javascript
socket.on('user-typing', (data) => {
  console.log('User typing:', data.userId);
});
```

#### Error

```javascript
socket.on('error', (data) => {
  console.error('Error:', data.message);
});
```

---

## Error Responses

All errors follow this format:

```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "Bad Request"
}
```

### Common Status Codes

- `200 OK` - Success
- `201 Created` - Resource created
- `400 Bad Request` - Invalid input
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource already exists
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error

---

## Rate Limiting

- Default: 100 requests per 60 seconds
- Applies to all endpoints
- Returns `429 Too Many Requests` when exceeded

---

## Pagination

All list endpoints support pagination:

**Query Parameters**:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)

**Response Format**:
```json
{
  "data": [ ... ],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

---

## Interactive API Documentation

Visit `http://localhost:3001/api` for interactive Swagger documentation where you can test all endpoints.
