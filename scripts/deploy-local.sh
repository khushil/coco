#!/bin/bash
# Deployment script for local Ubuntu server

set -e

echo "======================================"
echo "Deploying Strudel Co-Composer Phase 0"
echo "======================================"

# Pull latest changes
echo "Pulling latest changes..."
git pull origin 001-strudel-cocomposer-phase0

# Install and build backend
echo "Building backend..."
cd backend
npm install
npm run build
cd ..

# Install and build frontend
echo "Building frontend..."
cd frontend
npm install
npm run build
cd ..

# Restart backend with PM2
echo "Restarting backend service..."
pm2 restart strudel-backend || pm2 start backend/dist/server.js --name strudel-backend

echo "======================================"
echo "Deployment complete!"
echo "======================================"
