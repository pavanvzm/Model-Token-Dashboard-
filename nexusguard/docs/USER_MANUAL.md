# NexusGuard User Manual

## Table of Contents

1. [Getting Started](#getting-started)
2. [User Roles](#user-roles)
3. [Managing API Keys](#managing-api-keys)
4. [Dashboard & Analytics](#dashboard--analytics)
5. [Alerts & Notifications](#alerts--notifications)
6. [Security Best Practices](#security-best-practices)

---

## Getting Started

### First Login

1. Navigate to `http://localhost:3000`
2. Click "Sign In"
3. Enter your credentials (provided by admin)
4. You'll be redirected to your dashboard

### Initial Setup

After first login:
1. Go to **Settings** → **Profile**
2. Change your password
3. Configure notification preferences
4. Set up two-factor authentication (if enabled)

---

## User Roles

### Admin

**Capabilities:**
- View and manage all users
- Access system-wide analytics
- View audit logs
- Manage all API keys
- Configure global settings

**Admin Dashboard:**
- User management panel
- System health metrics
- Audit log viewer
- Aggregated token usage

### User

**Capabilities:**
- Add/manage own API keys
- View personal analytics
- Set up alerts
- Rotate own keys

**User Dashboard:**
- Personal key inventory
- Token usage charts
- Alert configuration

### Viewer

**Capabilities:**
- Read-only access to assigned dashboards
- View analytics (no modifications)
- Cannot add or delete keys

---

## Managing API Keys

### Adding a New Key

1. Navigate to **Keys** → **Add New**
2. Select provider (OpenAI, Anthropic, etc.)
3. Enter your API key
4. Optionally add a name/description
5. Click **Store Securely**

**What happens:**
- Key is immediately encrypted with AES-256-GCM
- Only the first 8 characters are stored as a prefix for identification
- Encrypted blob is saved to database
- You cannot view the full key again (zero-knowledge)

### Viewing Keys

Keys are displayed with masked values:
```
Provider: OpenAI
Key: sk-proj-abc...xyz123
Status: ● Active
Last Used: 2 hours ago
```

### Rotating a Key

When you need to rotate an API key:

1. Go to **Keys** → Select key → **Rotate**
2. Enter the new API key value
3. Confirm rotation
4. The key ID remains the same (no downtime)
5. Old key is permanently replaced

### Deleting a Key

⚠️ **Warning**: This action cannot be undone!

1. Go to **Keys** → Select key → **Delete**
2. Confirm deletion
3. All associated usage data is preserved
4. Key is permanently removed

---

## Dashboard & Analytics

### Overview Page

**Metrics Displayed:**
- Total API keys
- Active keys
- Providers in use
- Token consumption (24h, 7d, 30d)
- Estimated costs

### Usage Charts

**Line Chart - Token Usage Over Time**
- Toggle between prompt/completion/total tokens
- Zoom into specific date ranges
- Export data as CSV

**Heatmap - Daily Activity**
- GitHub-style contribution graph
- Shows API call frequency
- Color intensity = usage volume

**Provider Breakdown**
- Pie/bar chart by provider
- Token count per provider
- Cost distribution

### Cost Estimation

Real-time conversion of tokens to USD:
- Based on provider pricing
- Updated hourly
- Includes projected monthly costs

---

## Alerts & Notifications

### Creating an Alert

1. Go to **Settings** → **Alerts**
2. Click **New Alert**
3. Configure:
   - **Trigger**: Token count, cost threshold, quota percentage
   - **Condition**: Greater than, less than, equals
   - **Value**: Numeric threshold
   - **Channel**: Email, Slack, Discord
4. Save alert

### Alert Types

| Type | Description | Example |
|------|-------------|---------|
| Quota Warning | When approaching limit | 80% of monthly quota |
| Cost Alert | When spending exceeds | $100/day |
| Usage Spike | Unusual activity | 2x normal rate |
| Key Expiry | Before key expires | 7 days warning |

### Notification Channels

**Email:**
- Configure SMTP in settings
- Supports HTML templates

**Slack:**
- Incoming webhook URL
- Posts to specified channel

**Discord:**
- Webhook URL
- Rich embed messages

---

## Security Best Practices

### Key Management

✅ **DO:**
- Rotate keys regularly (every 90 days)
- Use separate keys per project
- Set up quota alerts
- Monitor usage daily

❌ **DON'T:**
- Share API keys outside NexusGuard
- Store keys in code repositories
- Use the same key across environments
- Ignore unusual usage patterns

### Account Security

1. **Strong Password**: Minimum 12 characters, mixed case, numbers, symbols
2. **Session Timeout**: Automatically logged out after 1 hour of inactivity
3. **Audit Trail**: All actions are logged and visible to admins
4. **IP Restrictions**: Admin can configure allowed IP ranges

### Understanding Zero-Knowledge

**What it means:**
- Your API keys are encrypted before storage
- Even admins cannot decrypt and view them
- If you lose a key, it must be regenerated with the provider
- Key prefixes allow identification without exposure

**Recovery:**
- Lost keys cannot be recovered from NexusGuard
- Generate new key from provider
- Use rotation feature to update
- Delete old key entry

---

## Troubleshooting

### Common Issues

**"Invalid credentials"**
- Check caps lock
- Verify email address
- Contact admin if locked out

**"Key not working"**
- Verify key is active (green status)
- Check provider's service status
- Ensure sufficient quota remaining

**"Can't view analytics"**
- Verify role permissions
- Check date range selection
- Refresh browser cache

### Getting Help

1. Check this manual
2. Review error messages
3. Contact your administrator
4. Check audit logs (admin only)

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + K` | Quick search |
| `Ctrl/Cmd + N` | New key |
| `Ctrl/Cmd + R` | Refresh data |
| `?` | Show shortcuts |

---

## API Reference

For programmatic access, see the [API Documentation](./ARCHITECTURE.md#api-endpoints).

Authentication required for all endpoints:
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     https://yourdomain.com/api/keys
```
