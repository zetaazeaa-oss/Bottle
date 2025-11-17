#!/bin/bash

# Pterodactyl Panel Update Script

set -e

echo "🔄 Starting Pterodactyl Panel Update"
echo "========================================="

PANEL_DIR="/var/www/pterodactyl"

if [ ! -d "$PANEL_DIR" ]; then
    echo "❌ Pterodactyl panel not found"
    exit 1
fi

cd $PANEL_DIR

# Put panel in maintenance mode
echo "📦 Enabling maintenance mode..."
php artisan down

# Download latest version
echo "📦 Downloading latest version..."
curl -L https://github.com/pterodactyl/panel/releases/latest/download/panel.tar.gz -o panel.tar.gz

# Backup current installation
echo "📦 Backing up current installation..."
tar -czf /tmp/pterodactyl_pre_update_$(date +%Y%m%d_%H%M%S).tar.gz .

# Extract update
echo "📦 Extracting update..."
tar -xzvf panel.tar.gz
rm panel.tar.gz

# Update dependencies
echo "📦 Updating dependencies..."
composer install --no-dev --optimize-autoloader

# Clear cache
echo "📦 Clearing cache..."
php artisan view:clear
php artisan config:clear
php artisan cache:clear

# Run migrations
echo "📦 Running database migrations..."
php artisan migrate --force --seed

# Set permissions
echo "📦 Setting permissions..."
chown -R www-data:www-data *
chmod -R 755 storage/* bootstrap/cache/

# Restart queue worker
echo "📦 Restarting queue worker..."
systemctl restart pteroq

# Disable maintenance mode
echo "📦 Disabling maintenance mode..."
php artisan up

echo "✅ Update Complete!"
echo "========================================="
php artisan --version
