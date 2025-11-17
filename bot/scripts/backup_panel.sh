#!/bin/bash

# Pterodactyl Panel Backup Script

set -e

echo "💾 Starting Panel Backup"
echo "========================================="

BACKUP_DIR="/var/backups/pterodactyl"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="pterodactyl_backup_${TIMESTAMP}"

# Create backup directory
mkdir -p $BACKUP_DIR

echo "📦 Backing up panel files..."
tar -czf "${BACKUP_DIR}/${BACKUP_NAME}_files.tar.gz" -C /var/www pterodactyl

echo "📦 Backing up database..."
mysqldump -u pterodactyl panel > "${BACKUP_DIR}/${BACKUP_NAME}_database.sql"
gzip "${BACKUP_DIR}/${BACKUP_NAME}_database.sql"

# Create backup info file
cat > "${BACKUP_DIR}/${BACKUP_NAME}_info.txt" <<EOF
Backup Created: $(date)
Panel Version: $(cd /var/www/pterodactyl && php artisan --version)
Files: ${BACKUP_NAME}_files.tar.gz
Database: ${BACKUP_NAME}_database.sql.gz
EOF

# Set permissions
chmod 600 ${BACKUP_DIR}/${BACKUP_NAME}*

echo "✅ Backup Complete!"
echo "========================================="
echo "Backup location: $BACKUP_DIR"
echo "Files: ${BACKUP_NAME}_files.tar.gz"
echo "Database: ${BACKUP_NAME}_database.sql.gz"

# Clean old backups (keep last 5)
cd $BACKUP_DIR
ls -t *_files.tar.gz | tail -n +6 | xargs -r rm
ls -t *_database.sql.gz | tail -n +6 | xargs -r rm
ls -t *_info.txt | tail -n +6 | xargs -r rm

echo "Old backups cleaned (kept last 5)"
