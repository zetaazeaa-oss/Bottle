#!/bin/bash

# SSH Key Generation Script

set -e

echo "🔐 Generating SSH Key Pair"
echo "========================================="

KEY_DIR="/tmp/ssh_keys_$(date +%Y%m%d_%H%M%S)"
mkdir -p $KEY_DIR

# Generate key pair
ssh-keygen -t rsa -b 4096 -f "${KEY_DIR}/id_rsa" -N "" -C "generated_by_bot"

echo "✅ SSH Key Pair Generated!"
echo "========================================="
echo "Location: $KEY_DIR"
echo ""
echo "Public Key:"
cat "${KEY_DIR}/id_rsa.pub"
echo ""
echo "Private Key:"
cat "${KEY_DIR}/id_rsa"
echo ""
echo "⚠️  Keep your private key secure!"
