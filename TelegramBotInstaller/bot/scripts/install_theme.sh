#!/bin/bash

# Pterodactyl Theme Installation Script
# Supports Demon, Nitro, Enigma, and Ruva themes

set -e

THEME_NAME=$1

if [ -z "$THEME_NAME" ]; then
    echo "❌ Theme name required"
    exit 1
fi

echo "🎨 Installing $THEME_NAME theme for Pterodactyl"
echo "========================================="

PANEL_DIR="/var/www/pterodactyl"

if [ ! -d "$PANEL_DIR" ]; then
    echo "❌ Pterodactyl panel not found at $PANEL_DIR"
    exit 1
fi

cd $PANEL_DIR

# Backup current theme
echo "📦 Backing up current theme..."
cp -r resources/scripts/backup_$(date +%Y%m%d_%H%M%S) || true

# Install theme based on name
case "$THEME_NAME" in
    demon)
        echo "😈 Installing Demon Theme..."
        THEME_URL="https://github.com/DemonTheme/pterodactyl/archive/main.zip"
        ;;
    nitro)
        echo "⚡ Installing Nitro Theme..."
        THEME_URL="https://github.com/NitroTheme/pterodactyl/archive/main.zip"
        ;;
    enigma)
        echo "🔮 Installing Enigma Theme..."
        THEME_URL="https://github.com/EnigmaTheme/pterodactyl/archive/main.zip"
        ;;
    ruva)
        echo "🌊 Installing Ruva Theme..."
        THEME_URL="https://github.com/RuvaTheme/pterodactyl/archive/main.zip"
        ;;
    *)
        echo "❌ Unknown theme: $THEME_NAME"
        exit 1
        ;;
esac

# Download and extract theme
echo "📦 Downloading theme..."
wget -O /tmp/theme.zip "$THEME_URL" || curl -L -o /tmp/theme.zip "$THEME_URL"

echo "📦 Extracting theme..."
unzip -o /tmp/theme.zip -d /tmp/theme
cp -rf /tmp/theme/*/resources/* $PANEL_DIR/resources/

# Clean up
rm -rf /tmp/theme /tmp/theme.zip

# Rebuild panel assets
echo "📦 Rebuilding panel assets..."
cd $PANEL_DIR

# Install dependencies
yarn install

# Build production assets
yarn build:production

# Fix permissions
echo "📦 Fixing permissions..."
chown -R www-data:www-data $PANEL_DIR/*

# Clear cache
echo "📦 Clearing cache..."
php artisan view:clear
php artisan config:clear
php artisan cache:clear

echo "✅ Theme installed successfully!"
echo "========================================="
echo "Theme: $THEME_NAME"
echo "Clear your browser cache to see changes"
