# NexusGuard Setup Guide

## Prerequisites

- **Docker & Docker Compose** (recommended) OR
- **Node.js 18+**, **PostgreSQL 14+**, **Redis 7+** (for manual installation)

## Quick Start with Docker

### 1. Clone the Repository

```bash
git clone https://github.com/pavanvzm/Model-Token-Dashboard-.git
cd Model-Token-Dashboard-
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and set:
- `JWT_SECRET` (generate: `openssl rand -hex 32`)
- `ENCRYPTION_KEY` (generate: `openssl rand -hex 32`, must be 64 hex chars)
- Database and Redis URLs

### 3. Start All Services

```bash
docker compose up -d --build
```

### 4. Access Dashboard

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api/health

### 5. Create Admin User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"SecurePass123!","name":"Admin","role":"admin"}'
```

## Manual Installation

### Backend
```bash
cd backend && npm install
cp ../.env.example .env
# Edit .env, then:
npm run dev
```

### Frontend
```bash
cd frontend && npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:5000" > .env.local
npm run dev
```

## Troubleshooting

**Encryption Key Error**: Must be exactly 64 hex characters (32 bytes)

**No Space**: Run `docker system prune -a` and `npm cache clean --force`

**DB Connection**: Check `docker compose logs postgres`

## Health Checks

```bash
curl http://localhost:5000/api/health
docker compose exec redis redis-cli ping
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for technical details.
