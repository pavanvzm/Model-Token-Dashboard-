# NexusGuard Setup Guide

## Prerequisites

- Docker & Docker Compose (v2.0+)
- Git
- At least 2GB RAM available
- Node.js 18+ (for local development)

## Quick Start (Docker)

### 1. Clone Repository

```bash
git clone https://github.com/your-org/nexusguard.git
cd nexusguard
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and set these **required** variables:

```bash
# Security - CHANGE THESE IN PRODUCTION!
JWT_SECRET=generate-a-secure-random-string-min-32-chars
ENCRYPTION_KEY=generate-another-secure-32-char-string

# Admin Credentials - CHANGE IMMEDIATELY!
ADMIN_EMAIL=admin@nexusguard.local
ADMIN_PASSWORD=ChangeMe123!
```

### 3. Generate Secure Keys

```bash
# Generate JWT Secret (32+ chars)
openssl rand -base64 32

# Generate Encryption Key (32 chars exactly for AES-256)
openssl rand -hex 16
```

### 4. Start Services

```bash
docker-compose up -d
```

### 5. Verify Deployment

```bash
# Check container status
docker-compose ps

# View logs
docker-compose logs -f backend

# Test health endpoint
curl http://localhost:3001/health
```

### 6. Access Dashboard

Open browser to `http://localhost:3000`

**Default Admin Login:**
- Email: `admin@nexusguard.local`
- Password: `ChangeMe123!`

⚠️ **IMPORTANT**: Change the admin password immediately after first login!

---

## Local Development Setup

### Backend

```bash
cd backend
npm install
cp ../.env.example .env
# Edit .env with your values
npm run dev
```

Backend runs on `http://localhost:3001`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`

### Database (Local PostgreSQL)

```bash
# Start only database
docker-compose up -d postgres redis

# Run migrations
psql postgresql://nexusguard:nexusguard_pass@localhost:5432/nexusguard -f scripts/init-db.sql
```

---

## Production Deployment

### Environment Variables

Required production settings:

```bash
NODE_ENV=production
LOG_LEVEL=warn

# Use strong random values
JWT_SECRET=<32+ random characters>
ENCRYPTION_KEY=<32 character hex string>
BCRYPT_ROUNDS=14

# Database (use external managed DB in production)
DATABASE_URL=postgresql://user:pass@db-host:5432/nexusguard

# Redis (use external managed Redis)
REDIS_URL=redis://redis-host:6379

# CORS
ALLOWED_ORIGINS=https://yourdomain.com

# Email for alerts
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-key
```

### SSL/TLS Configuration

For production, enable the Nginx service with SSL:

```bash
# Create SSL certificates
mkdir -p ssl
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout ssl/server.key -out ssl/server.crt

# Start with production profile
docker-compose --profile production up -d
```

### Health Checks

```bash
# Backend health
curl https://yourdomain.com/api/health

# Database connection
docker-compose exec backend wget -qO- http://localhost:3001/health
```

---

## Troubleshooting

### Container Won't Start

```bash
# Check logs
docker-compose logs backend

# Verify environment
docker-compose config

# Restart services
docker-compose down && docker-compose up -d
```

### Database Connection Issues

```bash
# Check PostgreSQL is running
docker-compose ps postgres

# Test connection
docker-compose exec postgres pg_isready -U nexusguard

# View database logs
docker-compose logs postgres
```

### Permission Errors

```bash
# Fix file permissions
sudo chown -R $(whoami):$(whoami) .

# Rebuild containers
docker-compose build --no-cache
```

### Reset Everything

```bash
# Stop and remove all containers/volumes
docker-compose down -v

# Remove node_modules
rm -rf backend/node_modules frontend/node_modules

# Start fresh
docker-compose up -d
```

---

## Backup & Restore

### Database Backup

```bash
# Backup
docker-compose exec postgres pg_dump -U nexusguard nexusguard > backup.sql

# Restore
docker-compose exec -T postgres psql -U nexusguard nexusguard < backup.sql
```

### Redis Backup

```bash
# Trigger Redis snapshot
docker-compose exec redis redis-cli BGSAVE

# Copy dump file
docker cp nexusguard-redis:/data/dump.rdb ./redis-backup.rdb
```

---

## Updating

```bash
# Pull latest changes
git pull origin main

# Rebuild and restart
docker-compose down
docker-compose build --no-cache
docker-compose up -d

# Check logs for errors
docker-compose logs -f
```
