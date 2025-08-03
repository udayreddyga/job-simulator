# JobChain - Professional Networking & Web3 Jobs Platform

## Overview

JobChain is a full-stack web application that functions as a Job & Networking Portal with Web3 blockchain integration. The platform combines traditional job posting and professional networking features with modern blockchain payments and AI-powered job matching. Users can post jobs, connect with professionals, and utilize AI features for skill extraction and job recommendations, all while making payments through cryptocurrency wallets like MetaMask or Phantom.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite build system
- **UI Framework**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Mobile-First Design**: Responsive design optimized for mobile devices with dedicated mobile components

### Backend Architecture
- **Runtime**: Node.js with Express.js REST API
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **API Structure**: RESTful endpoints organized by feature (auth, jobs, users, messages, etc.)

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon serverless hosting
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Connection Pooling**: Neon serverless connection pooling with WebSocket support

### Authentication and Authorization
- **Strategy**: JWT token-based authentication
- **Password Security**: bcrypt hashing for password storage
- **Session Management**: Token stored in localStorage with automatic refresh handling
- **Protected Routes**: Middleware-based route protection for authenticated endpoints

### AI Integration
- **Provider**: OpenAI GPT-4o for AI-powered features
- **Job Matching**: NLP-based candidate-to-job matching with scoring algorithms
- **Skill Extraction**: Automated skill identification from user bios and resumes
- **Smart Recommendations**: AI-driven job and connection suggestions
- **Design Analysis**: AI-powered UI/UX analysis with intelligent design recommendations and trend insights

### Web3 Blockchain Integration
- **Wallets Supported**: MetaMask (EVM chains) and Phantom (Solana)
- **Multi-Chain Support**: Ethereum, Polygon, BSC, Avalanche, Arbitrum, Optimism, Fantom, and Solana
- **Payment Processing**: Platform fee collection before job posting with network-specific rates
- **Network Switching**: Automatic network detection and switching capabilities
- **Transaction Verification**: On-chain payment verification across all supported networks

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database operations and migrations

### AI Services
- **OpenAI API**: GPT-4o model for natural language processing and AI features

### Blockchain Services
- **MetaMask**: Ethereum and Polygon wallet connection
- **Phantom Wallet**: Solana wallet integration
- **Web3 Libraries**: @solana/web3.js for Solana interactions, ethers.js for Ethereum operations

### UI and Component Libraries
- **Radix UI**: Accessible component primitives for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Icon library for consistent iconography

### Development and Build Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds

### Authentication and Security
- **bcrypt**: Password hashing library
- **jsonwebtoken**: JWT token generation and verification

### State Management and Data Fetching
- **TanStack Query**: Server state management with caching and synchronization
- **Wouter**: Lightweight routing library for React

## Quick Actions - All Functional
- **Post Button (Plus Icon)**: Opens job posting modal from any page via bottom navigation
- **Notification Bell**: Clickable notification center (shows unread count badge)
- **Wallet Connect**: Toggles wallet connection modal with MetaMask/Phantom support
- **Apply Now**: Functional job application with loading states and success/error handling
- **Bookmark Jobs**: Toggle job bookmarking with visual feedback
- **Social Actions**: Like, comment, and share functionality on network posts
- **Navigation**: All bottom navigation tabs work and navigate between pages
- **AI Design Analysis**: Intelligent design suggestion widget with real-time UI/UX recommendations

## Demo Data Management
- **Automatic Seeding**: Production environment automatically seeds demo data on startup
- **Demo Users**: Sarah Johnson (Full-Stack Developer) and Alex Chen (Blockchain Engineer)
- **Demo Jobs**: Active job listings with complete details and company information
- **Demo Posts**: Social feed content with engagement metrics and professional networking posts
- **Production Ready**: Demo data ensures immediate content visibility in production deployment

## Deployment Configuration (Render Ready)
- **Health Check Endpoint**: `/api/health` for monitoring
- **Environment Variables**: Configured for production deployment with .env.example template
- **Build Scripts**: Production build pipeline with TypeScript compilation and ESBuild bundling
- **Docker Support**: Dockerfile for containerized deployment
- **Database**: PostgreSQL with automatic schema deployment via Drizzle ORM
- **Port Configuration**: Dynamic port binding for cloud deployment (PORT=10000 for Render)
- **Render Blueprint**: render.yaml configured for automated deployment with database service
- **Clean Dependencies**: Removed Replit-specific plugins for universal deployment
- **TypeScript Compliance**: All TypeScript errors resolved for production build
- **Web3 Service**: Fixed admin wallet validation with proper error handling for production
- **Responsive Design**: Professional desktop and mobile interface ready for production use
- **Production Testing**: Build verified successful with optimized bundles (frontend: 1.2MB, backend: 67KB)