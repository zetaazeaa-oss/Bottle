#!/bin/bash

# Pterodactyl Panel Restore Script

set -e

echo "♻️ Starting Panel Restore"
echo "========================================="

BACKUP_DIR="/var/backups/pterodactyl"

# List available backups
echo "Available backups:"
ls -lh $BACKUP_DIR/*_files.tar.gz | awk '{print $9}' | xargs -n1 basename

# Get latest backup
LATEST_BACKUP=$(ls -t $BACKUP_DIR/*_files.tar.gz | head -1 | xargs basename | sed 's/_files.tar.gz//')

echo ""
echo "Using latest backup: $LATEST_BACKUP"
read -p "Continue? (y/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
fi

# Stop services
echo "📦 Stopping services..."
systemctl stop nginx
systemctl stop pteroq

# Restore files
echo "📦 Restoring panel files..."
rm -rf /var/www/pterodactyl
mkdir -p /var/www/pterodactyl
tar -xzf "${BACKUP_DIR}/${LATEST_BACKUP}_files.tar.gz" -C /var/www

# Restore database
echo "📦 Restoring database..."
gunzip -c "${BACKUP_DIR}/${LATEST_BACKUP}_database.sql.gz" | mysql -u pterodactyl panel

# Fix permissions
echo "📦 Fixing permissions..."
chown -R www-data:www-data /var/www/pterodactyl/*
chmod -R 755 /var/www/pterodactyl/storage/* /var/www/pterodactyl/bootstrap/cache/

# Start services
echo "📦 Starting services..."
systemctl start nginx
systemctl start pteroq

echo "✅ Restore Complete!"
echo "========================================="
echo "Panel restored from: $LATEST_BACKUP"
