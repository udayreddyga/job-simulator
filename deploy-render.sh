#!/bin/bash

# JobChain Render Deployment Script
# This script prepares the project for deployment on Render

echo "🚀 Preparing JobChain for Render deployment..."

# Step 1: Use clean package.json without Replit dependencies
echo "📦 Setting up clean package.json..."
cp package.json.render package.json

# Step 2: Install dependencies with clean lockfile
echo "📥 Installing dependencies..."
npm ci

# Step 3: Use production Vite configuration
echo "⚙️ Setting up production Vite config..."
cp vite.config.production.ts vite.config.ts

# Step 4: Build the application
echo "🔨 Building application..."
npm run build

echo "✅ Build complete! Ready for deployment."
echo ""
echo "📋 Next steps:"
echo "1. Push your code to GitHub"
echo "2. Connect your repository to Render"
echo "3. Set your OPENAI_API_KEY environment variable"
echo "4. Deploy!"