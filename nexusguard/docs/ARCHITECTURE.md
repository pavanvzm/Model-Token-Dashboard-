# NexusGuard Architecture Guide

## System Overview

NexusGuard is built on a **Zero-Knowledge Security Model** where API keys are encrypted at rest and in transit, ensuring that **no user—including Super Admins—can ever view plaintext API keys**.

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │   Browser   │  │   Mobile    │  │     CLI     │              │
│  │   (Next.js) │  │    App      │  │   Tools     │              │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘              │
│         │                │                │                      │
│         └────────────────┴────────────────┘                      │
│                          │                                       │
│                    HTTPS/TLS                                     │
└──────────────────────────┼───────────────────────────────────────┘
                           │
┌──────────────────────────┼───────────────────────────────────────┐
│                    API GATEWAY LAYER                              │
│         ┌─────────────────▼─────────────────┐                     │
│         │        Nginx Reverse Proxy        │                     │
│         │    Rate Limiting + SSL Termination │                    │
│         └─────────────────┬─────────────────┘                     │
│                           │                                       │
│         ┌─────────────────▼─────────────────┐                     │
│         │       Express/Fastify API         │                     │
│         │    Authentication + Validation    │                     │
│         └─────────────────┬─────────────────┘                     │
└───────────────────────────┼───────────────────────────────────────┘
                            │
┌───────────────────────────┼───────────────────────────────────────┐
│                     SERVICE LAYER                                 │
│  ┌────────────┐  ┌────────┴────────┐  ┌────────────┐             │
│  │   Auth     │  │    Key Mgmt     │  │ Analytics  │             │
│  │  Service   │  │    Service      │  │  Service   │             │
│  │            │  │  (Encrypt/Store)│  │            │             │
│  └────────────┘  └─────────────────┘  └────────────┘             │
│                                                                    │
│  ┌────────────┐  ┌─────────────────┐  ┌────────────┐             │
│  │   Audit    │  │   Notification  │  │   Quota    │             │
│  │  Logging   │  │     Service     │  │  Detection │             │
│  └────────────┘  └─────────────────┘  └────────────┘             │
└───────────────────────────┬───────────────────────────────────────┘
                            │
┌───────────────────────────┼───────────────────────────────────────┐
│                     DATA LAYER                                    │
│  ┌────────────┐  ┌────────┴────────┐  ┌────────────┐             │
│  │ PostgreSQL │  │     Redis       │  │    Logs    │             │
│  │  (Primary) │  │   (Cache/Sess)  │  │  Storage   │             │
│  │            │  │                 │  │            │             │
│  │ - Users    │  │ - Sessions      │  │ - Audit    │             │
│  │ - Keys*    │  │ - Token Counts  │  │ - Metrics  │             │
│  │ - Usage    │  │ - Rate Limits   │  │            │             │
│  └────────────┘  └─────────────────┘  └────────────┘             │
└───────────────────────────────────────────────────────────────────┘

*API Keys stored as AES-256-GCM encrypted blobs
```

## Security Flow

### Key Storage (Zero-Knowledge)

```
User Input          Backend              Database
    │                  │                    │
    │  API Key         │                    │
    │─────────────────>│                    │
    │                  │                    │
    │                  │ AES-256-GCM        │
    │                  │ Encrypt            │
    │                  │                    │
    │                  │ IV:Tag:Ciphertext  │
    │                  │───────────────────>│
    │                  │                    │
    │  Confirmation    │                    │
    │<─────────────────│                    │
    │                  │                    │
```

### Authentication Flow

```
Client              Backend              PostgreSQL          Redis
  │                   │                     │                 │
  │ Login Request     │                     │                 │
  │──────────────────>│                     │                 │
  │                   │                     │                 │
  │                   │ Query User          │                 │
  │                   │────────────────────>│                 │
  │                   │                     │                 │
  │                   │ User Data           │                 │
  │                   │<────────────────────│                 │
  │                   │                     │                 │
  │                   │ Verify Password     │                 │
  │                   │ (bcrypt)            │                 │
  │                   │                     │                 │
  │                   │ Generate JWT        │                 │
  │                   │ Store Session       │                 │
  │                   │────────────────────────────────────>│
  │                   │                     │                 │
  │ JWT Token         │                     │                 │
  │<──────────────────│                     │                 │
  │                   │                     │                 │
```

## Database Schema

### Core Tables

```sql
users
├── id (SERIAL PRIMARY KEY)
├── email (VARCHAR UNIQUE)
├── password_hash (VARCHAR) -- bcrypt hashed
├── role (ENUM: admin, user, viewer)
├── created_at (TIMESTAMP)
└── last_login (TIMESTAMP)

api_keys
├── id (VARCHAR PRIMARY KEY) -- Secure random ID
├── user_id (FK → users.id)
├── provider (ENUM)
├── encrypted_key (TEXT) -- AES-256-GCM encrypted
├── key_prefix (VARCHAR) -- First 8 chars for identification
├── name (VARCHAR)
├── is_active (BOOLEAN)
├── created_at (TIMESTAMP)
├── last_used (TIMESTAMP)
└── rotated_at (TIMESTAMP)

token_usage
├── id (SERIAL PRIMARY KEY)
├── key_id (FK → api_keys.id)
├── user_id (FK → users.id)
├── prompt_tokens (INTEGER)
├── completion_tokens (INTEGER)
├── total_tokens (INTEGER)
├── cost_usd (DECIMAL)
├── model (VARCHAR)
├── timestamp (TIMESTAMP)
└── endpoint (VARCHAR)

audit_logs (IMMUTABLE)
├── id (SERIAL PRIMARY KEY)
├── user_id (FK → users.id)
├── action (VARCHAR)
├── details (TEXT)
├── ip_address (VARCHAR)
├── user_agent (TEXT)
└── timestamp (TIMESTAMP)
```

## Encryption Implementation

### AES-256-GCM Encryption

```javascript
// Encryption format: base64(IV):base64(AUTH_TAG):base64(CIPHERTEXT)
const encrypt = (plaintext) => {
  const key = Buffer.from(ENCRYPTION_KEY, 'utf8').slice(0, 32);
  const iv = crypto.randomBytes(16);
  
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  let encrypted = cipher.update(plaintext, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  
  const authTag = cipher.getAuthTag().toString('base64');
  
  return `${iv.toString('base64')}:${authTag}:${encrypted}`;
};
```

### Key Properties

- **Algorithm**: AES-256-GCM (authenticated encryption)
- **Key Size**: 256 bits (32 bytes)
- **IV**: 128 bits (16 bytes), randomly generated per encryption
- **Auth Tag**: 128 bits (16 bytes), ensures integrity
- **Output Format**: Base64-encoded concatenation

## RBAC Model

| Permission | Admin | User | Viewer |
|------------|-------|------|--------|
| View all users | ✅ | ❌ | ❌ |
| Manage users | ✅ | ❌ | ❌ |
| View audit logs | ✅ | ❌ | ❌ |
| Add API keys | ✅ | ✅ (own) | ❌ |
| View own keys | ✅ | ✅ | ✅ (read-only) |
| Delete own keys | ✅ | ✅ | ❌ |
| View analytics | ✅ (all) | ✅ (own) | ✅ (assigned) |
| Configure alerts | ✅ | ✅ (own) | ❌ |

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Authenticate and get JWT
- `GET /api/auth/me` - Get current user profile

### API Keys
- `GET /api/keys` - List keys (filtered by role)
- `POST /api/keys` - Add new encrypted key
- `DELETE /api/keys/:id` - Delete key
- `POST /api/keys/:id/rotate` - Rotate key

### Analytics
- `GET /api/analytics/overview` - Usage summary
- `GET /api/analytics/usage` - Time-series usage
- `GET /api/analytics/audit-logs` - Audit trail (Admin)
- `GET /api/analytics/providers` - Provider breakdown

### Users (Admin)
- `GET /api/users` - List all users
- `PUT /api/users/:id/role` - Update role
- `DELETE /api/users/:id` - Delete user

## Deployment Architecture

```
┌────────────────────────────────────────────────────┐
│              Production Environment                 │
│                                                     │
│  ┌──────────┐                                      │
│  │  Nginx   │ (SSL, Load Balancing)                │
│  │  :443    │                                      │
│  └────┬─────┘                                      │
│       │                                             │
│  ┌────▼─────────────────────────────────────┐      │
│  │         Docker Containers                 │      │
│  │                                           │      │
│  │  ┌─────────────┐  ┌─────────────┐        │      │
│  │  │  Frontend   │  │   Backend   │        │      │
│  │  │   Next.js   │  │  Express    │        │      │
│  │  │   :3000     │  │   :3001     │        │      │
│  │  └──────┬──────┘  └──────┬──────┘        │      │
│  │         │                │                │      │
│  │  ┌──────▼────────────────▼──────┐        │      │
│  │  │    Internal Network          │        │      │
│  │  └──────┬────────────────┬──────┘        │      │
│  │         │                │                │      │
│  │  ┌──────▼──────┐  ┌──────▼──────┐        │      │
│  │  │ PostgreSQL  │  │    Redis    │        │      │
│  │  │   :5432     │  │   :6379     │        │      │
│  │  └─────────────┘  └─────────────┘        │      │
│  └───────────────────────────────────────────┘      │
└────────────────────────────────────────────────────┘
```
