# Deployment Guide

This guide explains how to deploy both the Telegram Bot and Next.js verification website.

## Prerequisites

- Linux server (Ubuntu 20.04+ recommended)
- Node.js 18+ installed
- PostgreSQL database
- Domain name (for Next.js website)
- Telegram bot token from @BotFather

## Part 1: Deploy Next.js Verification Website

### 1. Setup PostgreSQL Database

```bash
# Install PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib -y

# Create database and user
sudo -u postgres psql
CREATE DATABASE bot_verification;
CREATE USER bot_admin WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE bot_verification TO bot_admin;
\q
```

### 2. Clone and Setup Next.js App

```bash
# Navigate to your web directory
cd /var/www

# Copy the next-app directory
# (Upload via FTP/SCP or git clone)

cd next-app

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
nano .env
```

Edit `.env`:
```env
DATABASE_URL="postgresql://bot_admin:your_secure_password@localhost:5432/bot_verification"
JWT_SECRET="generate-a-random-secret-key-here"
NEXT_PUBLIC_API_URL="https://your-domain.com"
```

### 3. Initialize Database with Prisma

```bash
# Generate Prisma client
npm run prisma:generate

# Push schema to database
npm run prisma:push

# Create first admin user (using Prisma Studio or direct SQL)
npx prisma studio
# Then create an admin with hashed password
```

Or create admin via PostgreSQL:
```bash
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('admin123', 10, (err, hash) => console.log(hash));"
# Copy the hash output
```

```sql
INSERT INTO "Admin" (id, email, password, name, "createdAt", "updatedAt")
VALUES (
  'admin1',
  'admin@example.com',
  'PASTE_HASH_HERE',
  'Admin User',
  NOW(),
  NOW()
);
```

### 4. Build and Run Next.js

```bash
# Build for production
npm run build

# Start the application
npm start
```

### 5. Setup PM2 for Process Management

```bash
# Install PM2
npm install -g pm2

# Start with PM2
pm2 start npm --name "bot-dashboard" -- start

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

### 6. Configure Nginx as Reverse Proxy

```bash
# Install Nginx
sudo apt install nginx -y

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/bot-dashboard
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/bot-dashboard /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### 7. Setup SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal is configured automatically
```

## Part 2: Deploy Telegram Bot

### 1. Setup Bot Directory

```bash
# Create bot directory
mkdir -p /opt/pterodactyl-bot
cd /opt/pterodactyl-bot

# Copy bot files
# (Upload via FTP/SCP or git clone)

# Install dependencies
npm install
```

### 2. Configure Bot Environment

```bash
cp .env.example .env
nano .env
```

Edit `.env`:
```env
BOT_TOKEN=your_telegram_bot_token_from_botfather
BOT_ID=your_bot_id
OWNER_ID=your_telegram_user_id
VERIFICATION_URL=https://your-domain.com
```

**How to get Bot ID and Owner ID:**

1. Get Bot ID: Use [@userinfobot](https://t.me/userinfobot) - send your bot's username
2. Get Owner ID: Use [@userinfobot](https://t.me/userinfobot) - it will show your user ID

### 3. Make Scripts Executable

```bash
chmod +x scripts/*.sh
```

### 4. Register Bot in Dashboard

1. Go to your dashboard: `https://your-domain.com`
2. Login with admin credentials
3. Click "Add Bot"
4. Fill in:
   - Bot ID: (from @userinfobot)
   - Bot Token: (from @BotFather)
   - Owner ID: (your Telegram user ID)
   - Plan: free or premium
   - Install Limit: number of installations allowed

### 5. Start Bot with PM2

```bash
# Start bot
pm2 start bot.js --name "pterodactyl-bot"

# Save configuration
pm2 save
```

### 6. Test Bot

1. Open Telegram
2. Find your bot
3. Send `/start`
4. Send `/menu`
5. Check dashboard for activity logs

## Part 3: Server Requirements for Installations

For the bot to perform installations, the server needs:

```bash
# Install required packages
sudo apt update
sudo apt install -y curl wget git unzip

# For Pterodactyl installations
sudo apt install -y software-properties-common

# For Windows installations (optional)
sudo apt install -y qemu-kvm libvirt-daemon-system
```

## Environment Variables Reference

### Next.js App (.env)

| Variable | Description | Example |
|----------|-------------|---------|
| DATABASE_URL | PostgreSQL connection string | postgresql://user:pass@localhost:5432/db |
| JWT_SECRET | Secret for JWT tokens | random-32-char-string |
| NEXT_PUBLIC_API_URL | Public API URL | https://your-domain.com |

### Telegram Bot (.env)

| Variable | Description | Example |
|----------|-------------|---------|
| BOT_TOKEN | Telegram bot token | 123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11 |
| BOT_ID | Bot's user ID | 123456789 |
| OWNER_ID | Your Telegram user ID | 987654321 |
| VERIFICATION_URL | Dashboard URL | https://your-domain.com |

## Monitoring and Logs

### View Bot Logs
```bash
pm2 logs pterodactyl-bot
```

### View Dashboard Logs
```bash
pm2 logs bot-dashboard
```

### View Installation Script Logs
```bash
tail -f /opt/pterodactyl-bot/logs/bot-*.log
```

## Troubleshooting

### Bot won't start
1. Check environment variables are correct
2. Verify bot is registered in dashboard
3. Check logs: `pm2 logs pterodactyl-bot`

### Dashboard won't load
1. Check if Next.js is running: `pm2 status`
2. Verify Nginx configuration: `sudo nginx -t`
3. Check database connection

### Installations fail
1. Verify scripts are executable: `chmod +x scripts/*.sh`
2. Check server has required packages installed
3. Review installation logs in `/opt/pterodactyl-bot/logs/`

## Security Recommendations

1. **Change default admin password** immediately
2. **Use strong JWT_SECRET** (generate with: `openssl rand -base64 32`)
3. **Enable firewall**:
   ```bash
   sudo ufw allow 22/tcp
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw enable
   ```
4. **Keep packages updated**:
   ```bash
   sudo apt update && sudo apt upgrade -y
   ```
5. **Regular backups** of database and bot quota data
6. **Monitor logs** for suspicious activity

## Updating

### Update Next.js Dashboard
```bash
cd /var/www/next-app
git pull  # or upload new files
npm install
npm run build
pm2 restart bot-dashboard
```

### Update Telegram Bot
```bash
cd /opt/pterodactyl-bot
git pull  # or upload new files
npm install
pm2 restart pterodactyl-bot
```

## Support

For issues and questions:
1. Check logs first
2. Verify all environment variables
3. Ensure database is accessible
4. Check server resources (CPU, RAM, disk)
