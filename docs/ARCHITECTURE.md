# NexusGuard Architecture

## System Overview

NexusGuard is a secure API token management dashboard built on a zero-knowledge security model. The system ensures that API keys are never stored or transmitted in plaintext.

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │   Admin     │  │    User     │  │   Viewer    │             │
│  │  Dashboard  │  │  Dashboard  │  │   (Read)    │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                         │
│                    Next.js 14 + TypeScript                      │
│              Tailwind CSS + Framer Motion + Recharts            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       APPLICATION LAYER                         │
│                  Express.js API Server                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │   Auth   │  │   Keys   │  │  Users   │  │Analytics │       │
│  │  Routes  │  │  Routes  │  │  Routes  │  │  Routes  │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        SECURITY LAYER                           │
│  ┌──────────────────┐  ┌──────────────────┐                    │
│  │ AES-256-GCM      │  │ JWT + bcrypt     │                    │
│  │ Encryption       │  │ Authentication   │                    │
│  └──────────────────┘  └──────────────────┘                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         DATA LAYER                              │
│  ┌──────────────────┐  ┌──────────────────┐                    │
│  │   PostgreSQL     │  │      Redis       │                    │
│  │   (Persistent)   │  │    (Cache)       │                    │
│  └──────────────────┘  └──────────────────┘                    │
└─────────────────────────────────────────────────────────────────┘
```

## Security Flow

### Zero-Knowledge Key Management

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Client     │     │   Backend    │     │   Database   │
│  (Browser)   │     │   (API)      │     │  (PostgreSQL)│
└──────────────┘     └──────────────┘     └──────────────┘
       │                     │                     │
       │  1. Enter API Key   │                     │
       │────────────────────>│                     │
       │                     │                     │
       │                     │  2. Encrypt with    │
       │                     │  AES-256-GCM        │
       │                     │────────────────────>│
       │                     │                     │
       │                     │  3. Store encrypted │
       │                     │     blob only       │
       │                     │                     │
       │  4. Confirm saved   │                     │
       │<────────────────────│                     │
       │                     │                     │
       │  5. Request usage   │                     │
       │────────────────────>│                     │
       │                     │                     │
       │                     │  6. Fetch encrypted │
       │                     │<────────────────────│
       │                     │                     │
       │                     │  7. Decrypt server- │
       │                     │     side, use only  │
       │                     │                     │
       │  8. Return usage    │                     │
       │     stats (no key)  │                     │
       │<────────────────────│                     │
       │                     │                     │
```

**Key Security Principles:**

1. **Never expose plaintext keys to UI**: API keys are encrypted immediately upon receipt
2. **Server-side decryption only**: Keys are decrypted only when making external API calls
3. **No key logging**: Decrypted keys never written to logs or audit trails
4. **Encrypted at rest**: All keys stored as AES-256-GCM ciphertext
5. **Encrypted in transit**: TLS for all communications

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'user', 'viewer')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### API Keys Table
```sql
CREATE TABLE api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    provider VARCHAR(50) NOT NULL,
    key_name VARCHAR(100) NOT NULL,
    encrypted_key BYTEA NOT NULL,
    iv BYTEA NOT NULL,
    auth_tag BYTEA NOT NULL,
    quota_limit INTEGER,
    quota_used INTEGER DEFAULT 0,
    rate_limit INTEGER,
    is_active BOOLEAN DEFAULT true,
    last_used_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Audit Logs Table
```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50),
    resource_id UUID,
    ip_address INET,
    user_agent TEXT,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Token Usage Table
```sql
CREATE TABLE token_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    api_key_id UUID REFERENCES api_keys(id) ON DELETE CASCADE,
    tokens_input INTEGER NOT NULL,
    tokens_output INTEGER NOT NULL,
    total_tokens INTEGER NOT NULL,
    cost_usd DECIMAL(10,6),
    endpoint VARCHAR(255),
    model VARCHAR(100),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Component Architecture

### Frontend Components

```
src/
├── app/
│   ├── layout.tsx          # Root layout with theme
│   ├── page.tsx            # Landing page
│   ├── login/
│   │   └── page.tsx        # Login page
│   ├── dashboard/
│   │   ├── page.tsx        # Main dashboard
│   │   ├── keys/           # Key management
│   │   ├── analytics/      # Usage analytics
│   │   └── settings/       # User settings
│   └── admin/
│       ├── page.tsx        # Admin dashboard
│       ├── users/          # User management
│       └── logs/           # Audit logs
├── components/
│   ├── ui/                 # Base UI components
│   ├── charts/             # Recharts components
│   ├── keys/               # Key management components
│   └── layout/             # Layout components
├── lib/
│   ├── api.ts              # API client
│   ├── types.ts            # TypeScript types
│   └── utils.ts            # Utility functions
└── styles/
    └── globals.css         # Global styles with theme
```

### Backend Structure

```
src/
├── index.js                # Express app entry
├── config/
│   ├── database.js         # PostgreSQL connection
│   └── redis.js            # Redis connection
├── middleware/
│   ├── auth.js             # JWT authentication
│   ├── rbac.js             # Role-based access control
│   └── errorHandler.js     # Global error handling
├── routes/
│   ├── auth.js             # Login/register endpoints
│   ├── keys.js             # CRUD for API keys
│   ├── users.js            # User management (admin)
│   └── analytics.js        # Usage statistics
└── utils/
    ├── encryption.js       # AES-256-GCM encryption
    └── logger.js           # Winston logging
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### API Keys
- `GET /api/keys` - List user's keys (encrypted metadata only)
- `POST /api/keys` - Add new encrypted key
- `PUT /api/keys/:id` - Update key metadata
- `DELETE /api/keys/:id` - Delete key
- `POST /api/keys/:id/rotate` - Rotate key

### Analytics
- `GET /api/analytics/usage` - Token usage statistics
- `GET /api/analytics/cost` - Cost analysis
- `GET /api/analytics/predict` - Usage predictions
- `GET /api/analytics/providers` - Provider breakdown

### Admin (Admin role only)
- `GET /api/admin/users` - List all users
- `PUT /api/admin/users/:id/role` - Change user role
- `GET /api/admin/logs` - Audit logs
- `GET /api/admin/metrics` - System metrics

## Deployment Architecture

```
                    ┌─────────────┐
                    │   Nginx     │
                    │  (Port 80)  │
                    └──────┬──────┘
                           │
           ┌───────────────┴───────────────┐
           │                               │
    ┌──────▼──────┐                 ┌──────▼──────┐
    │  Frontend   │                 │   Backend   │
    │  (Next.js)  │                 │  (Express)  │
    │  Port 3000  │                 │  Port 8080  │
    └─────────────┘                 └──────┬──────┘
                                           │
                          ┌────────────────┴────────────────┐
                          │                                 │
                   ┌──────▼──────┐                   ┌──────▼──────┐
                   │ PostgreSQL  │                   │    Redis    │
                   │  Port 5432  │                   │  Port 6379  │
                   └─────────────┘                   └─────────────┘
```

## Technology Choices

| Component | Technology | Rationale |
|-----------|-----------|-----------|
| Frontend Framework | Next.js 14 | SSR/SSG, App Router, performance |
| Styling | Tailwind CSS | Utility-first, small bundle size |
| Charts | Recharts | Lightweight, customizable |
| Animations | Framer Motion | Smooth, declarative animations |
| Backend Runtime | Node.js | Async I/O, large ecosystem |
| Web Framework | Express | Minimal, flexible, well-understood |
| Database | PostgreSQL | ACID compliance, JSONB support |
| Cache | Redis | Fast, pub/sub for real-time updates |
| Containerization | Docker | Platform independence |
| Reverse Proxy | Nginx | Performance, SSL termination |

## Security Checklist

- [x] AES-256-GCM encryption for API keys
- [x] bcrypt password hashing (cost factor 12)
- [x] JWT authentication with short expiry
- [x] Role-based access control (RBAC)
- [x] Rate limiting on all endpoints
- [x] Input validation and sanitization
- [x] SQL injection prevention (parameterized queries)
- [x] XSS prevention (Content Security Policy)
- [x] CORS configuration
- [x] Secure headers (Helmet.js)
- [x] Audit logging for all sensitive operations
- [x] No plaintext key storage
- [x] Environment variable protection
- [x] Non-root container users

## Performance Optimizations

1. **Database Indexing**: Indexed columns for frequent queries
2. **Redis Caching**: Token counts cached with TTL
3. **Connection Pooling**: PostgreSQL connection pool
4. **Lazy Loading**: Frontend components loaded on demand
5. **Code Splitting**: Next.js automatic code splitting
6. **Compression**: Gzip compression in Nginx
7. **HTTP/2**: Enabled in production

## Scalability Considerations

- **Horizontal Scaling**: Stateless backend services
- **Database Replication**: Read replicas for analytics
- **Redis Cluster**: For high-availability caching
- **Load Balancing**: Nginx upstream configuration
- **Microservices Ready**: Modular architecture for future split
