#!/bin/bash

# WHM/cPanel Installation Script

set -e

echo "🔧 Starting WHM/cPanel Installation"
echo "========================================="

# Check system requirements
if [ $(free -m | awk '/^Mem:/{print $2}') -lt 1024 ]; then
    echo "❌ Minimum 1GB RAM required"
    exit 1
fi

# Update system
echo "📦 Updating system..."
yum update -y || apt update -y

# Install wget and perl
yum install -y wget perl || apt install -y wget perl

# Download cPanel installer
echo "📦 Downloading cPanel installer..."
cd /home
wget -N https://securedownloads.cpanel.net/latest

# Make installer executable
chmod +x latest

# Run installer
echo "📦 Running cPanel installer..."
echo "⏱️  This will take 30-60 minutes..."

./latest

# Clean up
rm -f latest

echo "✅ WHM/cPanel Installation Complete!"
echo "========================================="
echo "Access WHM at: https://your-server-ip:2087"
echo "Username: root"
echo "Password: Your root password"
echo ""
echo "⚠️  Complete the initial setup wizard in WHM"
