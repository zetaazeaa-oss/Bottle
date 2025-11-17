#!/bin/bash

# Auto Fix Script for common issues

set -e

echo "🛠 Running Auto Fix..."
echo "========================================="

# Fix MySQL
echo "📦 Fixing MySQL..."
systemctl restart mysql || systemctl restart mariadb || true

# Fix snap
echo "📦 Fixing snap..."
systemctl restart snapd || true

# Fix broken packages
echo "📦 Fixing broken packages..."
apt --fix-broken install -y || true
dpkg --configure -a || true

# Fix panel permissions
if [ -d "/var/www/pterodactyl" ]; then
    echo "📦 Fixing Pterodactyl permissions..."
    cd /var/www/pterodactyl
    
    chown -R www-data:www-data *
    chmod -R 755 storage/* bootstrap/cache/
    
    # Fix queue worker
    systemctl restart pteroq || true
    
    # Clear cache
    php artisan cache:clear || true
    php artisan config:clear || true
    php artisan view:clear || true
fi

# Fix Nginx
echo "📦 Restarting Nginx..."
nginx -t && systemctl restart nginx || true

# Fix PHP-FPM
echo "📦 Restarting PHP-FPM..."
systemctl restart php8.3-fpm || systemctl restart php8.2-fpm || systemctl restart php8.1-fpm || true

# Fix Redis
echo "📦 Restarting Redis..."
systemctl restart redis-server || systemctl restart redis || true

echo "✅ Auto fix completed!"
echo "========================================="
