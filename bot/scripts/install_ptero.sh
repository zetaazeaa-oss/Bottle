#!/bin/bash

# Pterodactyl Panel Installation Script
# Supports Ubuntu 22.04 and 24.04

set -e

echo "🚀 Starting Pterodactyl Panel Installation"
echo "========================================="

# Detect OS Version
if [ -f /etc/os-release ]; then
    . /etc/os-release
    OS=$ID
    VER=$VERSION_ID
else
    echo "❌ Cannot detect OS version"
    exit 1
fi

echo "📋 Detected: $OS $VER"

# Update system
echo "📦 Updating system packages..."
apt update -y
apt upgrade -y

# Install dependencies
echo "📦 Installing dependencies..."
apt install -y software-properties-common curl apt-transport-https ca-certificates gnupg

# Add PHP repository
echo "📦 Adding PHP repository..."
LC_ALL=C.UTF-8 add-apt-repository -y ppa:ondrej/php
apt update -y

# Install PHP and extensions
echo "📦 Installing PHP 8.3..."
apt install -y php8.3 php8.3-{common,cli,gd,mysql,mbstring,bcmath,xml,fpm,curl,zip}

# Install Composer
echo "📦 Installing Composer..."
curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer

# Install MariaDB
echo "📦 Installing MariaDB..."
curl -sS https://downloads.mariadb.com/MariaDB/mariadb_repo_setup | bash
apt install -y mariadb-server

# Start and enable MariaDB
systemctl start mariadb
systemctl enable mariadb

# Create database and user
echo "📦 Setting up database..."
DB_PASSWORD=$(openssl rand -base64 32)
mysql -u root <<EOF
CREATE DATABASE IF NOT EXISTS panel;
CREATE USER IF NOT EXISTS 'pterodactyl'@'127.0.0.1' IDENTIFIED BY '${DB_PASSWORD}';
GRANT ALL PRIVILEGES ON panel.* TO 'pterodactyl'@'127.0.0.1' WITH GRANT OPTION;
FLUSH PRIVILEGES;
EOF

echo "Database created with password: ${DB_PASSWORD}"

# Install Nginx
echo "📦 Installing Nginx..."
apt install -y nginx

# Download Pterodactyl
echo "📦 Downloading Pterodactyl Panel..."
mkdir -p /var/www/pterodactyl
cd /var/www/pterodactyl

curl -Lo panel.tar.gz https://github.com/pterodactyl/panel/releases/latest/download/panel.tar.gz
tar -xzvf panel.tar.gz
chmod -R 755 storage/* bootstrap/cache/

# Install dependencies
echo "📦 Installing Pterodactyl dependencies..."
composer install --no-dev --optimize-autoloader

# Generate encryption key
echo "📦 Configuring environment..."
cp .env.example .env
php artisan key:generate --force

# Database setup
echo "📦 Setting up database..."
php artisan p:environment:setup \
    --new-salt \
    --url=http://localhost \
    --timezone=UTC \
    --cache=redis \
    --session=redis \
    --queue=redis \
    --redis-host=127.0.0.1 \
    --redis-pass= \
    --redis-port=6379

php artisan p:environment:database \
    --host=127.0.0.1 \
    --port=3306 \
    --database=panel \
    --username=pterodactyl \
    --password="${DB_PASSWORD}"

# Run migrations
php artisan migrate --seed --force

# Create admin user
echo "📦 Creating admin user..."
ADMIN_PASSWORD=$(openssl rand -base64 16)
php artisan p:user:make \
    --email=admin@example.com \
    --username=admin \
    --name-first=Admin \
    --name-last=User \
    --password="${ADMIN_PASSWORD}" \
    --admin=1

echo "Admin created - Email: admin@example.com, Password: ${ADMIN_PASSWORD}"

# Set permissions
echo "📦 Setting permissions..."
chown -R www-data:www-data /var/www/pterodactyl/*

# Configure Nginx
echo "📦 Configuring Nginx..."
cat > /etc/nginx/sites-available/pterodactyl <<'NGINXCONF'
server {
    listen 80;
    server_name _;
    root /var/www/pterodactyl/public;
    index index.html index.htm index.php;
    charset utf-8;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    access_log off;
    error_log  /var/log/nginx/pterodactyl.app-error.log error;

    client_max_body_size 100m;
    client_body_timeout 120s;

    sendfile off;

    location ~ \.php$ {
        fastcgi_split_path_info ^(.+\.php)(/.+)$;
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
        fastcgi_index index.php;
        include fastcgi_params;
        fastcgi_param PHP_VALUE "upload_max_filesize = 100M \n post_max_size=100M";
        fastcgi_param SCRIPT_FILENAME $document_root$fastcgi_script_name;
        fastcgi_param HTTP_PROXY "";
        fastcgi_intercept_errors off;
        fastcgi_buffer_size 16k;
        fastcgi_buffers 4 16k;
        fastcgi_connect_timeout 300;
        fastcgi_send_timeout 300;
        fastcgi_read_timeout 300;
    }

    location ~ /\.ht {
        deny all;
    }
}
NGINXCONF

ln -sf /etc/nginx/sites-available/pterodactyl /etc/nginx/sites-enabled/pterodactyl

# Remove default Nginx site
rm -f /etc/nginx/sites-enabled/default

# Test and reload Nginx
nginx -t
systemctl restart nginx

# Setup Cron
echo "📦 Setting up cron jobs..."
(crontab -l 2>/dev/null; echo "* * * * * php /var/www/pterodactyl/artisan schedule:run >> /dev/null 2>&1") | crontab -

# Create systemd service for queue worker
echo "📦 Creating queue worker service..."
cat > /etc/systemd/system/pteroq.service <<'SERVICE'
[Unit]
Description=Pterodactyl Queue Worker
After=redis-server.service

[Service]
User=www-data
Group=www-data
Restart=always
ExecStart=/usr/bin/php /var/www/pterodactyl/artisan queue:work --queue=high,standard,low --sleep=3 --tries=3
StartLimitInterval=180
StartLimitBurst=30
RestartSec=5s

[Install]
WantedBy=multi-user.target
SERVICE

systemctl enable pteroq.service
systemctl start pteroq.service

echo "✅ Pterodactyl Panel Installation Complete!"
echo "========================================="
echo "Admin Email: admin@example.com"
echo "Admin Password: ${ADMIN_PASSWORD}"
echo "Database Password: ${DB_PASSWORD}"
echo ""
echo "Access your panel at: http://your-server-ip"
