# JobChain - Deployment Guide for Render

This guide will help you deploy JobChain to Render, a cloud platform for hosting web applications.

## Prerequisites

- A Render account (sign up at [render.com](https://render.com))
- Your JobChain repository pushed to GitHub
- Required environment variables/API keys

## Quick Deploy

1. **Fork or Clone** this repository to your GitHub account

2. **Connect to Render**:
   - Go to [render.com](https://render.com) and sign in
   - Click "New +" and select "Blueprint"
   - Connect your GitHub repository
   - Select the repository containing JobChain

3. **Configure Environment Variables**:
   The following environment variables will be automatically configured:
   - `NODE_ENV`: Set to `production`
   - `DATABASE_URL`: Automatically connected to PostgreSQL database
   - `SESSION_SECRET`: Auto-generated secure secret
   - `PORT`: Set to `10000`

   **You need to manually add**:
   - `OPENAI_API_KEY`: Your OpenAI API key for AI features

## Manual Deployment Steps

If you prefer manual setup instead of using the Blueprint:

### 1. Create PostgreSQL Database

- Go to Render Dashboard
- Click "New +" → "PostgreSQL"
- Name: `jobchain-db`
- Plan: Free tier
- Click "Create Database"
- Note the connection details

### 2. Create Web Service

- Click "New +" → "Web Service"
- Connect your GitHub repository
- Configure:
  - **Name**: `jobchain-app`
  - **Environment**: `Node`
  - **Build Command**: `cp package.json.render package.json && npm ci && cp vite.config.production.ts vite.config.ts && npm run build`
  - **Start Command**: `npm start`
  - **Plan**: Starter ($7/month) or Free tier

### 3. Environment Variables

Add these environment variables in your web service settings:

```
NODE_ENV=production
DATABASE_URL=[Your PostgreSQL connection string from step 1]
OPENAI_API_KEY=[Your OpenAI API key]
SESSION_SECRET=[Generate a random secure string]
PORT=10000
```

### 4. Health Check

- Set Health Check Path: `/api/health`

## Database Setup

After deployment, the database tables will be automatically created when the application starts. The schema is defined in `shared/schema.ts` using Drizzle ORM.

To manually run database migrations:
```bash
npm run db:push
```

## Domain Configuration

Your app will be available at: `https://your-service-name.onrender.com`

To use a custom domain:
1. Go to your service settings
2. Click "Custom Domains"
3. Add your domain and follow DNS setup instructions

## Environment Variables Reference

| Variable | Description | Required |
|----------|-------------|----------|
| `NODE_ENV` | Application environment | ✅ |
| `DATABASE_URL` | PostgreSQL connection string | ✅ |
| `OPENAI_API_KEY` | OpenAI API key for AI features | ✅ |
| `SESSION_SECRET` | Secret for session encryption | ✅ |
| `PORT` | Port number (10000 for Render) | ✅ |

## Troubleshooting

### Build Failures
- **Error**: Cannot find Replit packages
  - **Solution**: Build command automatically uses production Vite config
- **Error**: npm engine warnings
  - **Solution**: Node 18+ and npm 9+ are enforced in package.json
- **Error**: Module resolution issues
  - **Solution**: All dependencies properly listed in production package.json

### Database Connection Issues
- Verify `DATABASE_URL` is correctly set in Render dashboard
- Check database is running and accessible in Neon console
- Review connection string format matches PostgreSQL standard

### Application Not Starting
- Check that `PORT` environment variable is set to `10000`
- Verify health check endpoint `/api/health` responds
- Review application logs in Render dashboard for specific errors

For detailed troubleshooting, see `DEPLOYMENT_FIXES.md`

## Features Included

✅ **Full-Stack Web Application**
- React frontend with TypeScript
- Express.js backend API
- PostgreSQL database with Drizzle ORM

✅ **Professional Networking**
- User profiles and connections
- Social feed with posts and interactions
- Job posting and application system

✅ **Web3 Integration**
- MetaMask and Phantom wallet support
- Multi-chain payment processing
- Blockchain transaction verification

✅ **AI-Powered Features**
- Job matching algorithms
- Skill extraction from profiles
- Intelligent recommendations

✅ **Production Ready**
- Health check endpoints
- Error handling and logging
- Secure authentication system
- Mobile-responsive design

## Support

For deployment issues:
1. Check Render's documentation
2. Review application logs in Render dashboard
3. Ensure all environment variables are correctly set

## Cost Estimation

**Free Tier**:
- PostgreSQL Database: Free (shared, limited storage)
- Web Service: Free (750 hours/month, sleeps after 15min inactivity)

**Paid Tier** (Recommended for production):
- PostgreSQL Database: $7/month (dedicated, 1GB storage)
- Web Service: $7/month (always-on, custom domains)

Total estimated cost: **$14/month** for production deployment.