# NexusGuard - Secure API Token Dashboard

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com/)
[![Security](https://img.shields.io/badge/Security-Zero--Knowledge-green.svg)](docs/ARCHITECTURE.md)

**Production-ready, visually stunning, platform-independent web application for managing API keys with zero-knowledge security.**

## 🌟 Features

- **🔐 Zero-Knowledge Security**: AES-256-GCM encryption, API keys never visible in plaintext
- **🎨 Cyber-Minimalist UI**: Neon glass theme with deep space aesthetics
- **📸 Visual Preview**: [See Dashboard Mockups](docs/assets/DASHBOARD_PREVIEW.md)
- **📊 Real-Time Analytics**: Live token usage tracking with predictive forecasts
- **👥 Role-Based Access**: Admin, User, and Viewer roles with granular permissions
- **🚀 Multi-Provider Support**: OpenAI, Anthropic, Google Gemini, Azure, AWS Bedrock
- **⚡ Platform Independent**: Deploy anywhere with Docker, VPS, or Kubernetes
- **📝 Complete Audit Logs**: Immutable logging of all operations
- **🔔 Smart Alerts**: Threshold-based notifications via Email, Slack, Discord

## 🛠️ Tech Stack

**Frontend:**
- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion
- Recharts

**Backend:**
- Node.js + Express
- PostgreSQL
- Redis
- JWT Authentication

**Infrastructure:**
- Docker & Docker Compose
- Nginx (reverse proxy)

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development)

### Docker Deployment (Recommended)

```bash
# Clone the repository
git clone <your-repo-url>
cd nexusguard

# Configure environment variables
cp .env.example .env
# Edit .env with your secrets:
# - JWT_SECRET (generate with: openssl rand -hex 32)
# - ENCRYPTION_KEY (generate with: openssl rand -hex 32)

# Start all services
docker-compose up -d --build

# Access the dashboard
open http://localhost:3000
```

### Local Development

```bash
# Backend setup
cd backend
npm install
npm run dev

# Frontend setup (new terminal)
cd frontend
npm install
npm run dev
```

## 📁 Project Structure

```
nexusguard/
├── .gitignore              # Git ignore rules
├── .env.example            # Environment variables template
├── README.md               # This file
├── LICENSE                 # MIT License
├── docker-compose.yml      # Full stack orchestration
├── Dockerfile.backend      # Backend container
├── Dockerfile.frontend     # Frontend container
├── nginx.conf              # Reverse proxy config
├── docs/
│   ├── ARCHITECTURE.md     # System design & security
│   ├── SETUP_GUIDE.md      # Installation guide
│   └── USER_MANUAL.md      # User documentation
├── scripts/
│   └── init-db.sql         # Database initialization
├── backend/
│   ├── package.json
│   └── src/
│       ├── index.js        # Express server
│       ├── config/         # Database & Redis config
│       ├── middleware/     # Auth & error handling
│       ├── routes/         # API endpoints
│       └── utils/          # Encryption & logging
└── frontend/
    ├── package.json
    ├── next.config.js
    ├── tailwind.config.js
    └── src/
        ├── app/            # Next.js pages
        ├── styles/         # Global styles
        └── lib/            # API client & types
```

## 🔒 Security Model

NexusGuard implements a **Zero-Knowledge Architecture**:

1. **Client-Side Encryption**: API keys are encrypted before transmission
2. **AES-256-GCM**: Military-grade encryption at rest
3. **No Plaintext Storage**: Keys never stored unencrypted
4. **Role-Based Access**: Granular permissions (Admin/User/Viewer)
5. **Audit Logging**: All operations logged immutably

See [ARCHITECTURE.md](docs/ARCHITECTURE.md) for detailed security flow diagrams.

## 📚 Documentation

- **[Architecture Guide](docs/ARCHITECTURE.md)**: System design, security flows, database schema
- **[Setup Guide](docs/SETUP_GUIDE.md)**: Installation, deployment, troubleshooting
- **[User Manual](docs/USER_MANUAL.md)**: End-user and admin guide

## 🎨 Visual Design

**Theme: "Neon Glass & Deep Space"**

- Deep midnight backgrounds (`#0a0a12`)
- Vibrant neon accents (Electric Blue, Cyber Purple, Signal Green)
- Glassmorphism effects with backdrop blur
- Smooth micro-interactions and animations
- Monospaced fonts for data (*JetBrains Mono*)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by modern cybersecurity dashboards
- Built with love for the open-source community

---

**Ready to deploy?** Follow the [Setup Guide](docs/SETUP_GUIDE.md) to get started!
