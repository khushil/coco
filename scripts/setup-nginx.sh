#!/bin/bash
# Setup Nginx reverse proxy for Strudel Co-Composer

set -e

echo "Setting up Nginx configuration..."

# Copy Nginx configuration
sudo cp nginx/strudel-cocomposer.conf /etc/nginx/sites-available/strudel-cocomposer

# Create symbolic link
sudo ln -sf /etc/nginx/sites-available/strudel-cocomposer /etc/nginx/sites-enabled/strudel-cocomposer

# Test Nginx configuration
echo "Testing Nginx configuration..."
sudo nginx -t

# Reload Nginx
echo "Reloading Nginx..."
sudo systemctl reload nginx

echo "Nginx setup complete!"
echo "Application will be available at http://localhost"
