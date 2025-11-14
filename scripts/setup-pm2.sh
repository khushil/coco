#!/bin/bash
# Setup PM2 process manager for backend

set -e

echo "Setting up PM2 for Strudel Co-Composer backend..."

# Navigate to backend directory
cd backend

# Start backend with PM2
echo "Starting backend with PM2..."
pm2 start npm --name "strudel-backend" -- start

# Save PM2 process list
echo "Saving PM2 process list..."
pm2 save

# Setup PM2 startup script
echo "Setting up PM2 startup on boot..."
pm2 startup

echo "PM2 setup complete!"
echo "View logs with: pm2 logs strudel-backend"
echo "Restart with: pm2 restart strudel-backend"
echo "Stop with: pm2 stop strudel-backend"
