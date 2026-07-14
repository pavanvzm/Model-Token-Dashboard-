# NexusGuard User Manual

## Roles Overview

### Admin
- Manage all users and roles
- View system-wide analytics
- Access audit logs
- Configure alerts

### User
- Create and manage own API keys
- View personal token usage
- Set up alerts
- Rotate keys

### Viewer
- Read-only dashboard access
- View assigned analytics

## Getting Started

### 1. Login
Navigate to http://localhost:3000/login and enter credentials.

### 2. Add API Key
1. Go to "API Keys" section
2. Click "Add New Key"
3. Enter provider (OpenAI, Anthropic, etc.)
4. Paste your API key (encrypted immediately)
5. Set optional quota limits

### 3. View Dashboard
- **The Pulse**: Real-time token health gauge
- **Usage Charts**: Live token consumption graphs
- **Provider Cards**: Status and quota per provider
- **Heatmap**: API call activity calendar

### 4. Set Alerts
1. Navigate to "Alerts"
2. Choose metric (usage, cost, quota)
3. Set threshold
4. Select notification channel (Email/Slack/Discord)

## Security Features

- **Zero-Knowledge**: Keys encrypted with AES-256-GCM
- **Never Visible**: No plaintext exposure, even to admins
- **Audit Logs**: All actions logged immutably
- **Auto-Rotation**: Seamless key rotation support

## Best Practices

1. Rotate keys regularly
2. Set quota alerts at 80%
3. Use role-based access
4. Monitor audit logs weekly

For technical details, see [ARCHITECTURE.md](ARCHITECTURE.md).
