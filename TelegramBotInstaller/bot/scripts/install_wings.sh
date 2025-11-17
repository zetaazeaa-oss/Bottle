#!/bin/bash

# Pterodactyl Wings Installation Script

set -e

echo "🛸 Starting Wings Installation"
echo "========================================="

# Install Docker
echo "📦 Installing Docker..."
curl -sSL https://get.docker.com/ | CHANNEL=stable bash

systemctl enable --now docker

# Create directories
echo "📦 Creating Wings directories..."
mkdir -p /etc/pterodactyl
mkdir -p /var/log/pterodactyl
mkdir -p /var/lib/pterodactyl/{volumes,backups}

# Download Wings
echo "📦 Downloading Wings..."
curl -L -o /usr/local/bin/wings "https://github.com/pterodactyl/wings/releases/latest/download/wings_linux_$([[ "$(uname -m)" == "x86_64" ]] && echo "amd64" || echo "arm64")"

chmod u+x /usr/local/bin/wings

# Create configuration placeholder
echo "📦 Creating configuration file..."
cat > /etc/pterodactyl/config.yml <<'CONFIG'
debug: false
uuid: CHANGE_ME
token_id: CHANGE_ME
token: CHANGE_ME
api:
  host: 0.0.0.0
  port: 8080
  ssl:
    enabled: false
system:
  data: /var/lib/pterodactyl/volumes
  sftp:
    bind_port: 2022
allowed_mounts: []
remote: 'http://your-panel-url'
CONFIG

# Create systemd service
echo "📦 Creating Wings service..."
cat > /etc/systemd/system/wings.service <<'SERVICE'
[Unit]
Description=Pterodactyl Wings Daemon
After=docker.service
Requires=docker.service
PartOf=docker.service

[Service]
User=root
WorkingDirectory=/etc/pterodactyl
LimitNOFILE=4096
PIDFile=/var/run/wings/daemon.pid
ExecStart=/usr/local/bin/wings
Restart=on-failure
StartLimitInterval=180
StartLimitBurst=30
RestartSec=5s

[Install]
WantedBy=multi-user.target
SERVICE

systemctl enable wings

echo "✅ Wings Installation Complete!"
echo "========================================="
echo "⚠️  IMPORTANT: Configure /etc/pterodactyl/config.yml"
echo "1. Go to your panel admin area"
echo "2. Create a new node"
echo "3. Copy the auto-deploy command or configuration"
echo "4. Update /etc/pterodactyl/config.yml"
echo "5. Start Wings: systemctl start wings"
