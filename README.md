# Pterodactyl Telegram Bot System

A comprehensive system consisting of a Telegram bot for automated server software installation and a Next.js admin dashboard for bot management and verification.

## 🌟 Features

### Telegram Bot
- ✅ **Automated Installations**
  - Pterodactyl Panel & Wings
  - WHM/cPanel
  - Windows OS (10, 11, Server)
  - Pterodactyl Themes (Demon, Nitro, Enigma, Ruva)

- 💳 **Quota Management**
  - Owner unlimited quota
  - User-based quota system
  - Tracked in JSON file

- 📊 **System Management**
  - Real-time monitoring (CPU, RAM, Disk)
  - System health checker
  - Auto-fix for common issues
  - Panel status checker
  - Backup & restore functionality

- 🔨 **Utility Tools**
  - Password generator
  - SSH key generator
  - Username generator

- 🎯 **Interactive Menu**
  - Inline keyboard navigation
  - Easy-to-use commands
  - Real-time status updates

### Next.js Dashboard
- 🔐 **Secure Authentication**
  - JWT-based auth with HTTP-only cookies
  - Bcrypt password hashing

- 📋 **Bot Management**
  - Register and manage multiple bots
  - View bot status and statistics
  - Track quota usage

- 📈 **Analytics**
  - Total bots overview
  - Activity tracking
  - User engagement metrics

- 🔍 **API Integration**
  - Bot verification endpoint
  - Activity logging
  - Panel status checking

## 📁 Project Structure

```
.
├── bot/                      # Telegram Bot
│   ├── bot.js               # Main bot file
│   ├── config.js            # Configuration
│   ├── quota.json           # Quota storage
│   ├── package.json         # Dependencies
│   ├── utils/               # Utility modules
│   │   ├── logger.js
│   │   ├── verifyBot.js
│   │   ├── systemChecker.js
│   │   └── monitoring.js
│   ├── scripts/             # Installation scripts
│   │   ├── install_ptero.sh
│   │   ├── install_wings.sh
│   │   ├── install_theme.sh
│   │   ├── install_whm.sh
│   │   ├── autofix.sh
│   │   ├── backup_panel.sh
│   │   └── ...
│   └── logs/                # Bot logs
│
├── next-app/                # Next.js Dashboard
│   ├── app/                 # Next.js 14 App Router
│   │   ├── api/             # API routes
│   │   ├── login/           # Login page
│   │   ├── dashboard/       # Dashboard page
│   │   └── bots/[id]/       # Bot details page
│   ├── components/          # React components
│   ├── lib/                 # Utilities
│   │   ├── prisma.ts        # Prisma client
│   │   └── auth.ts          # Auth helpers
│   ├── prisma/              # Database schema
│   └── package.json         # Dependencies
│
└── DEPLOYMENT.md            # Deployment guide
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL database
- Linux server (for bot installations)
- Telegram bot token

### 1. Setup Next.js Dashboard

```bash
cd next-app

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your database and JWT secret

# Initialize database
npm run prisma:generate
npm run prisma:push

# Run development server
npm run dev
```

### 2. Setup Telegram Bot

```bash
cd bot

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your bot token and verification URL

# Start bot
npm start
```

### 3. Register Bot in Dashboard

1. Access dashboard at `http://localhost:3000`
2. Login with default credentials (see login page)
3. Add your bot with Bot ID, Token, and Owner ID
4. Bot will verify on startup

## 📚 Documentation

- [Deployment Guide](DEPLOYMENT.md) - Complete deployment instructions
- [Bot README](bot/README.md) - Telegram bot documentation

## 🔧 Bot Commands

### User Commands
- `/start` - Start bot and show quota
- `/menu` - Display interactive menu
- `/cek_quota` - Check quota balance
- `/install_ptero` - Install Pterodactyl Panel
- `/install_wings` - Install Wings
- `/install_whm` - Install WHM/cPanel
- `/install_theme` - Install theme
- `/check_system` - System information
- `/monitor` - Real-time monitoring
- `/check_panel <domain>` - Check panel status
- `/tools` - Utility tools menu
- `/backup_panel` - Backup panel
- `/restore_panel` - Restore panel
- `/update_ptero` - Update Pterodactyl
- `/autofix` - Auto-fix issues

### Owner Commands
- `/add_quota <user_id> <amount>` - Add quota to user

## 🔐 API Endpoints

### POST /api/verify
Verify bot credentials
```json
{
  "bot_token": "string",
  "bot_id": "string",
  "owner_id": "string"
}
```

### POST /api/log_bot_activity
Log bot activity
```json
{
  "bot_id": "string",
  "user_id": "string",
  "command": "string",
  "detail": "string"
}
```

### GET /api/check_panel?domain=example.com
Check panel status

## 🛠️ Technology Stack

### Telegram Bot
- Node.js
- node-telegram-bot-api
- Axios
- Bash scripts

### Next.js Dashboard
- Next.js 14 (App Router)
- TypeScript
- TailwindCSS
- Prisma ORM
- PostgreSQL
- JWT Authentication

## 🔒 Security

- JWT tokens with HTTP-only cookies
- Bcrypt password hashing
- Environment variable protection
- API verification system
- Secure bot token handling

## 📊 Database Schema

### Admin
- id, email, password (hashed), name
- Used for dashboard authentication

### Bot
- id, botId, botToken, ownerId
- status (active/suspended)
- plan (free/premium)
- installLimit, quotaUsed
- Tracks registered bots

### BotActivity
- id, botId, userId, command, detail
- Logs all bot activities

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create pull request

## 📝 License

MIT License - See LICENSE file for details

## 🆘 Support

For issues or questions:
1. Check [DEPLOYMENT.md](DEPLOYMENT.md) for setup help
2. Review logs (bot and dashboard)
3. Verify environment variables
4. Check database connectivity

## 🎯 Roadmap

- [ ] Multi-language support
- [ ] Web-based theme customization
- [ ] Automated backup scheduling
- [ ] Discord bot integration
- [ ] Advanced analytics dashboard
- [ ] Docker support
- [ ] Kubernetes deployment configs

## ⚡ Performance

- Lightweight bot (< 100MB RAM)
- Fast response times
- Concurrent installation support
- Efficient database queries
- Optimized shell scripts

---

**Made with ❤️ for the Pterodactyl community**
