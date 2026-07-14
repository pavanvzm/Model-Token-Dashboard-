# NexusGuard - Secure API Token Dashboard

[![Status](https://img.shields.io/badge/status-production--ready-success)]()
[![License](https://img.shields.io/badge/license-MIT-blue)]()
[![Docker](https://img.shields.io/badge/docker-ready-blue)]()

## 🔐 Zero-Knowledge API Key Management

**NexusGuard** is a production-ready, visually stunning web application for managing API keys and monitoring token usage with **military-grade security**. Built on a **Zero-Knowledge Security Model** where API keys are encrypted at rest and in transit—**never visible in plaintext to any user, including Super Admins**.

![Dashboard Preview](docs/assets/dashboard-preview.png)

---

## ✨ Features

### Security-First
- 🔒 **AES-256-GCM Encryption** for all API keys
- 🚫 **Zero-Knowledge Architecture** - No plaintext key exposure
- 👥 **Role-Based Access Control** (Admin, User, Viewer)
- 📝 **Immutable Audit Logs** for all operations
- 🔄 **Seamless Key Rotation** without downtime

### Real-Time Analytics
- ⚡ **Live Token Tracking** via WebSocket/SSE
- 📊 **Interactive Dashboards** with glowing charts
- 🔮 **Predictive Usage Forecasts** (AI-driven)
- 💰 **Real-Time Cost Estimation** (tokens → fiat)
- 🔔 **Custom Alerts** (Email, Slack, Discord)

### Multi-Provider Support
- 🤖 OpenAI
- 🧠 Anthropic
- 💎 Google Gemini
- ☁️ Azure OpenAI
- 🛏️ AWS Bedrock
- 🔌 Extensible plugin architecture

### Visual Excellence
- 🌌 **"Neon Glass & Deep Space"** theme
- 💎 **Glassmorphism** UI components
- ✨ **Micro-interactions** & smooth animations
- 📱 **Responsive design** for all devices

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 14+, Tailwind CSS, Framer Motion, Recharts |
| **Backend** | Node.js, Express/Fastify |
| **Database** | PostgreSQL (metadata), Redis (cache/sessions) |
| **Security** | AES-256-GCM, bcrypt, JWT |
| **Infrastructure** | Docker, Docker Compose, Nginx |

---

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/your-org/nexusguard.git
cd nexusguard
```

### 2. Configure Environment Variables
```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Launch with Docker
```bash
docker-compose up -d
```

### 4. Access the Dashboard
Open your browser to `http://localhost:3000`

**Default Admin Credentials:**
- Email: `admin@nexusguard.local`
- Password: `ChangeMe123!` (⚠️ Change immediately!)

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [Architecture Guide](docs/ARCHITECTURE.md) | System design, security flow, diagrams |
| [Setup Guide](docs/SETUP_GUIDE.md) | Detailed installation & deployment instructions |
| [User Manual](docs/USER_MANUAL.md) | End-user and admin guide |

---

## 🏗️ Project Structure

```
nexusguard/
├── .gitignore              # Git ignore rules
├── .env.example            # Environment variables template
├── docker-compose.yml      # Container orchestration
├── Dockerfile              # Production image build
├── README.md               # This file
├── LICENSE                 # MIT License
├── docs/                   # Documentation
│   ├── ARCHITECTURE.md
│   ├── SETUP_GUIDE.md
│   └── USER_MANUAL.md
├── backend/                # Node.js API server
│   ├── src/
│   │   ├── config/         # Configuration
│   │   ├── controllers/    # Business logic
│   │   ├── middleware/     # Auth, validation
│   │   ├── models/         # Database schemas
│   │   ├── routes/         # API endpoints
│   │   └── utils/          # Helpers (encryption, etc.)
│   └── package.json
├── frontend/               # Next.js application
│   ├── src/
│   │   ├── app/            # App Router pages
│   │   ├── components/     # React components
│   │   ├── lib/            # Utilities
│   │   ├── styles/         # Global styles
│   │   └── types/          # TypeScript types
│   └── package.json
└── scripts/
    └── init-db.sql         # Database initialization
```

---

## 🔐 Security Audit Checklist

- [x] AES-256-GCM encryption for all sensitive data
- [x] Keys encrypted before database storage
- [x] No decryption endpoints exposed
- [x] Role-based access control implemented
- [x] Audit logging for all mutations
- [x] Rate limiting on authentication endpoints
- [x] HTTPS enforcement in production
- [x] SQL injection prevention (parameterized queries)
- [x] XSS protection (Content-Security-Policy)
- [x] CSRF tokens for state-changing operations

---

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guidelines](CONTRIBUTING.md) first.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

Built with ❤️ using modern web technologies. Special thanks to the open-source community.
