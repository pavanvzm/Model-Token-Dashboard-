# NexusGuard Visual Preview

## 🎨 Design System: "Neon Glass & Deep Space"

### Color Palette
- **Background**: `#0a0a12` (Deep Midnight)
- **Primary Accent**: `#00f3ff` (Electric Blue)
- **Secondary Accent**: `#bc13fe` (Cyber Purple)
- **Success/Status**: `#0aff60` (Signal Green)
- **Glass Effect**: `rgba(255, 255, 255, 0.05)` with `backdrop-filter: blur(12px)`

---

## 📱 Dashboard Screenshots & Mockups

### 1. Hero Section - "The Pulse"
```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│          ╭─────────────────────────────────╮               │
│          │      GLOBAL TOKEN HEALTH        │               │
│          │                                 │               │
│          │         ╭───────────╮           │               │
│          │        ╱             ╲          │               │
│          │       │    94.2%    │          │               │
│          │        ╲   ██████   ╱           │               │
│          │         ╰───────────╯           │               │
│          │     ● System Optimal            │               │
│          ╰─────────────────────────────────╯               │
│                                                             │
│   [OpenAI]  [Anthropic]  [Gemini]  [Azure]  [AWS]          │
│   ████░░░░   ██████░░   ████████   ███░░░░   ██████░░       │
│   68%        82%        95%        45%       71%           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```
*Features: Animated circular gauge, particle network background (Three.js), real-time provider status cards with neon glow.*

---

### 2. Live Token Usage Analytics
```
┌─────────────────────────────────────────────────────────────┐
│  TOKEN CONSUMPTION (Last 24h)                  [Live ●]    │
│                                                             │
│  50k ┤                              ╭──╮                    │
│      │                         ╭───╯  ╰╮                   │
│  40k ┤                    ╭────╯       ╰──╮                │
│      │               ╭───╯                ╰╮               │
│  30k ┤          ╭────╯                     ╰───╮           │
│      │     ╭───╯                               ╰╮          │
│  20k ┤────╯                                     ╰───╮      │
│      │                                              ╰╮     │
│  10k ┤                                               ╰─    │
│      └──────────────────────────────────────────────────    │
│       00:00  04:00  08:00  12:00  16:00  20:00  24:00      │
│                                                             │
│  Gradient Fill: Electric Blue → Cyber Purple               │
└─────────────────────────────────────────────────────────────┘
```
*Features: Glowing line charts with gradient fills, WebSocket real-time updates, interactive tooltips.*

---

### 3. API Key Management (Zero-Knowledge)
```
┌─────────────────────────────────────────────────────────────┐
│  MANAGE API KEYS                              [+ Add Key]   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 🔑 OpenAI Production              ● Active          │   │
│  │    sk-•••••••••••••••••••••••••••••abcd             │   │
│  │    Used: 45,230 tokens | Limit: 100,000             │   │
│  │    ████████████████████░░░░░░░░ 68%                 │   │
│  │    [Rotate] [Revoke] [View Audit]                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ 🔑 Anthropic Research             ● Active          │   │
│  │    sk-ant-••••••••••••••••••••••••••wxyz             │   │
│  │    Used: 82,105 tokens | Limit: 100,000             │   │
│  │    ██████████████████████████░░ 82%                 │   │
│  │    [Rotate] [Revoke] [View Audit]                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ⚠️ Keys are encrypted at rest. Plaintext is never visible. │
└─────────────────────────────────────────────────────────────┘
```
*Features: Frosted glass cards, masked key display, animated progress bars, pulsing status indicators.*

---

### 4. Activity Heatmap Calendar
```
┌─────────────────────────────────────────────────────────────┐
│  API CALL ACTIVITY (Last 90 Days)                           │
│                                                             │
│       Jan  Feb  Mar  Apr  May  Jun                          │
│  Mon  ░░   ██   ███  ██   ░░   ██                           │
│  Tue  ▒▒   ██   ███  ███  ▒▒   ███                          │
│  Wed  ██   ███  ████ ██   ██   ████                         │
│  Thu  ██   ██   ███  ███  ▒▒   ███                          │
│  Fri  ███  ███  ████ ███  ██   ████                         │
│  Sat  ░░   ▒▒   ██   ░░   ░░   ▒▒                           │
│  Sun  ░░   ▒▒   ██   ░░   ░░   ▒▒                           │
│                                                             │
│  Legend: ░░ Low  ▒▒ Medium  ██ High  ████ Peak             │
└─────────────────────────────────────────────────────────────┘
```
*Features: GitHub-style contribution graph, color intensity based on call volume, hover details.*

---

### 5. Admin Audit Log (Terminal Style)
```
┌─────────────────────────────────────────────────────────────┐
│  SYSTEM AUDIT LOG                               [Export]    │
│                                                             │
│  [2024-01-15 14:32:18] USER_ADD      admin → user_john     │
│  [2024-01-15 14:28:05] KEY_ROTATE    user_alice (OpenAI)   │
│  [2024-01-15 14:15:42] LOGIN_SUCCESS user_bob (IP: 192...) │
│  [2024-01-15 13:58:30] ALERT_TRIGGER user_charlie (>90%)   │
│  [2024-01-15 13:45:12] KEY_REVOKE    admin → legacy_key    │
│  [2024-01-15 13:22:08] LOGIN_FAILED  unknown (IP: 10....)  │
│  [2024-01-15 12:55:44] QUOTA_UPDATE  system cron           │
│                                                             │
│  > _                                                         │
└─────────────────────────────────────────────────────────────┘
```
*Features: High-contrast terminal aesthetic, monospaced fonts, immutable log entries, real-time streaming.*

---

### 6. Task Analytics Treemap
```
┌─────────────────────────────────────────────────────────────┐
│  TOKEN USAGE BY PROJECT                                     │
│                                                             │
│  ┌──────────────────────┬──────────────┬─────────────┐     │
│  │                      │  Analytics   │  Chatbot    │     │
│  │   Content Generator  │   Engine     │  Service    │     │
│  │                      │              │             │     │
│  │      125K tokens     │   45K tokens │  32K tokens │     │
│  │      $0.18           │   $0.07      │  $0.05      │     │
│  │                      │              │             │     │
│  ├──────────────────────┼──────────────┴─────────────┤     │
│  │  Image Captioning    │  Data Processing  18K      │     │
│  │      28K tokens      │  tokens         $0.03      │     │
│  │      $0.04           │                             │     │
│  └──────────────────────┴─────────────────────────────┘     │
│                                                             │
│  Size = Token Count | Color = Cost Efficiency               │
└─────────────────────────────────────────────────────────────┘
```
*Features: Interactive treemap, drill-down capability, cost conversion display.*

---

## 🎭 Micro-Interactions

### Hover Effects
- **Cards**: Subtle neon border glow (`box-shadow: 0 0 15px rgba(0, 243, 255, 0.3)`)
- **Buttons**: Liquid fill animation with scale transform
- **Charts**: Smooth tooltip fade-in with data point highlighting

### Transitions
- **Page Loads**: Staggered fade-in with slide-up motion (Framer Motion)
- **Data Updates**: Smooth number counting animations
- **Status Changes**: Pulsing dot animation for live indicators

### Typography
- **Headers**: Inter (Clean sans-serif)
- **Data/Keys**: JetBrains Mono (Monospaced for alignment)
- **Code/Terminal**: Fira Code (With ligatures support)

---

## 🖼️ How to Generate Real Screenshots

Once deployed, capture these views:

1. **Hero Dashboard**: `/dashboard` - Full view with all widgets
2. **Key Management**: `/keys` - Encrypted key list with actions
3. **Analytics**: `/analytics` - Detailed charts and heatmaps
4. **Admin Panel**: `/admin` - Audit logs and system metrics
5. **Settings**: `/settings` - Alert configuration and preferences

**Recommended Tools**:
- Browser DevTools Device Mode (responsive testing)
- Puppeteer/Playwright for automated screenshots
- Lighthouse for performance scores

---

*Design Philosophy: Every element serves both aesthetic and functional purposes. The "Neon Glass" theme creates depth while maintaining readability. Dark mode reduces eye strain during extended monitoring sessions.*
