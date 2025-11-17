# Pterodactyl Telegram Bot

A comprehensive Telegram bot for automated installation and management of Pterodactyl Panel, Wings, WHM/cPanel, Windows OS, and themes.

## Features

- ✅ Bot verification via website API
- 💳 Quota management system
- 🎯 Interactive menu with inline keyboards
- 📦 Automated installations (Pterodactyl, Wings, WHM, Windows, Themes)
- 📊 System monitoring and health checks
- 🔧 Auto-fix for common issues
- 💾 Backup and restore functionality
- 🔄 Panel update system
- 🔨 Utility tools (password generator, SSH key generator)

## Installation

1. Install dependencies:
```bash
cd bot
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your bot credentials
```

3. Start the bot:
```bash
npm start
```

## Environment Variables

- `BOT_TOKEN`: Your Telegram bot token from @BotFather
- `BOT_ID`: Your bot's ID
- `OWNER_ID`: Your Telegram user ID (for unlimited quota)
- `VERIFICATION_URL`: URL of your verification website

## Commands

### User Commands
- `/start` - Welcome message and quota info
- `/menu` - Display interactive menu
- `/cek_quota` - Check remaining quota
- `/install_ptero` - Install Pterodactyl Panel
- `/install_wings` - Install Wings
- `/install_whm` - Install WHM/cPanel
- `/install_theme` - Install Pterodactyl theme
- `/check_system` - Display system information
- `/monitor` - Real-time monitoring
- `/check_panel <domain>` - Check panel status
- `/tools` - Open tools menu

### Owner Commands
- `/add_quota <user_id> <amount>` - Add quota to user

## Directory Structure

```
bot/
├── bot.js              # Main bot file
├── config.js           # Configuration
├── quota.json          # Quota storage
├── package.json        # Dependencies
├── utils/              # Utility modules
│   ├── logger.js
│   ├── verifyBot.js
│   ├── systemChecker.js
│   └── monitoring.js
├── scripts/            # Installation scripts
│   ├── install_ptero.sh
│   ├── install_wings.sh
│   ├── install_theme.sh
│   └── ...
└── logs/              # Bot logs
```

## License

MIT
