# JobChain - Professional Networking & Web3 Jobs Platform

A modern, mobile-first professional networking platform that combines traditional job posting and social networking features with cutting-edge Web3 blockchain integration and AI-powered matching capabilities.

![JobChain Platform](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Web3 Enabled](https://img.shields.io/badge/Web3-Enabled-blue)
![AI Powered](https://img.shields.io/badge/AI-Powered-orange)

## 🚀 Features

### Professional Networking
- **User Profiles**: Complete professional profiles with skills, experience, and bio
- **Social Feed**: Post updates, share achievements, and engage with your network
- **Connections**: Build and manage professional relationships
- **Real-time Interactions**: Like, comment, and share posts with instant updates

### Job Platform
- **Job Posting**: Companies can post job opportunities with detailed requirements
- **Smart Applications**: Apply to jobs with one-click functionality
- **Job Bookmarking**: Save interesting positions for later review
- **AI-Powered Matching**: Get personalized job recommendations based on your profile

### Web3 Integration
- **Multi-Wallet Support**: Connect with MetaMask (Ethereum) or Phantom (Solana)
- **Multi-Chain Payments**: Support for Ethereum, Polygon, BSC, Avalanche, Arbitrum, Optimism, Fantom, and Solana
- **Blockchain Payments**: Pay platform fees using cryptocurrency
- **Network Switching**: Automatic detection and switching between blockchain networks

### AI-Powered Features
- **Job Matching**: Advanced algorithms match candidates with suitable positions
- **Skill Extraction**: Automatically identify skills from user profiles and resumes
- **Smart Recommendations**: Get personalized suggestions for jobs and connections

### Mobile-First Design
- **Responsive UI**: Optimized for mobile devices with native app-like experience
- **Touch-Friendly**: Intuitive touch interactions and smooth animations
- **Offline Support**: Core features work even with limited connectivity

## 🛠 Technology Stack

### Frontend
- **React 18** with TypeScript for type-safe development
- **Vite** for fast build times and hot module replacement
- **Tailwind CSS** for responsive, utility-first styling
- **shadcn/ui** component library built on Radix UI
- **Framer Motion** for smooth animations and transitions
- **TanStack Query** for efficient server state management

### Backend
- **Node.js** with Express.js for robust API development
- **TypeScript** for end-to-end type safety
- **Drizzle ORM** for type-safe database operations
- **PostgreSQL** with Neon serverless hosting
- **JWT Authentication** with bcrypt password hashing

### Web3 & Blockchain
- **ethers.js** for Ethereum-compatible blockchain interactions
- **@solana/web3.js** for Solana blockchain integration
- **MetaMask** and **Phantom** wallet connectivity
- **Multi-chain support** across 8+ blockchain networks

### AI & Machine Learning
- **OpenAI GPT-4o** for natural language processing
- **Custom algorithms** for job matching and skill extraction
- **Real-time recommendations** powered by machine learning

## 🏁 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- OpenAI API key (for AI features)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/jobchain.git
   cd jobchain
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   NODE_ENV=development
   DATABASE_URL=your_postgresql_connection_string
   OPENAI_API_KEY=your_openai_api_key
   SESSION_SECRET=your_secure_session_secret
   PORT=5000
   ```

4. **Set up the database**
   ```bash
   npm run db:push
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:5000` to view the application

## 📱 Usage

### Getting Started
1. **Sign Up**: Create your professional profile with skills and experience
2. **Connect Wallet**: Link your MetaMask or Phantom wallet for Web3 features
3. **Explore Feed**: Browse posts from other professionals in your network
4. **Find Jobs**: Search and apply for positions that match your skills
5. **Build Network**: Connect with other professionals in your industry

### For Job Seekers
- Complete your profile with relevant skills and experience
- Browse job listings and apply with one click
- Get AI-powered job recommendations
- Build your professional network
- Bookmark interesting positions

### For Employers
- Post detailed job descriptions with requirements
- Pay platform fees using cryptocurrency
- Review applications from qualified candidates
- Build your company's professional presence
- Connect with potential hires

### Web3 Features
- Connect your preferred crypto wallet
- Switch between different blockchain networks
- Pay platform fees in cryptocurrency
- Verify transactions on-chain

## 🚀 Deployment

JobChain is production-ready and optimized for deployment on modern cloud platforms.

### Deploy to Render (Recommended)

1. **Prepare for deployment**
   - Ensure all environment variables are configured
   - Review the deployment guide in `README.deploy.md`

2. **Deploy using Render Blueprint**
   - Connect your GitHub repository to Render
   - Use the included `render.yaml` for automated deployment
   - Add your `OPENAI_API_KEY` in the environment variables

3. **Manual deployment**
   - See detailed instructions in `README.deploy.md`

### Docker Deployment

```bash
# Build the Docker image
docker build -t jobchain .

# Run the container
docker run -p 10000:10000 --env-file .env jobchain
```

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run check` - Type check with TypeScript
- `npm run db:push` - Push database schema changes

### Project Structure

```
jobchain/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Application pages
│   │   ├── hooks/          # Custom React hooks
│   │   └── lib/            # Utility functions
│   └── index.html
├── server/                 # Express backend
│   ├── services/           # External service integrations
│   ├── routes.ts           # API route definitions
│   ├── storage.ts          # Database operations
│   └── index.ts            # Server entry point
├── shared/                 # Shared types and schemas
│   └── schema.ts           # Database schema with Drizzle
└── attached_assets/        # Static assets
```

### Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🔐 Security

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for secure password storage
- **Environment Variables**: Sensitive data stored in environment variables
- **Input Validation**: Zod schemas for request validation
- **CORS Protection**: Configured for production security
- **Rate Limiting**: API rate limiting for abuse prevention

## 📊 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/user` - Get current user
- `POST /api/auth/logout` - User logout

### Job Endpoints
- `GET /api/jobs` - List all jobs
- `POST /api/jobs` - Create new job posting
- `GET /api/jobs/:id` - Get specific job
- `POST /api/jobs/:id/apply` - Apply to job

### Social Feed Endpoints
- `GET /api/feed` - Get social feed posts
- `POST /api/posts` - Create new post
- `POST /api/posts/:id/like` - Like a post
- `POST /api/posts/:id/comment` - Comment on post

### Web3 Endpoints
- `GET /api/web3/fees` - Get platform fees for different networks
- `POST /api/web3/verify-payment` - Verify blockchain payment
- `GET /api/web3/wallet-info/:address/:network` - Get wallet information

## 🤝 Support

### Documentation
- [Deployment Guide](README.deploy.md) - Detailed deployment instructions
- [API Reference](docs/api.md) - Complete API documentation

### Community
- Report bugs by opening GitHub issues
- Request features through GitHub discussions
- Join our community Discord server

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [React](https://reactjs.org/) and [Node.js](https://nodejs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Blockchain integration with [ethers.js](https://ethers.org/) and [Solana Web3.js](https://solana-labs.github.io/solana-web3.js/)
- AI features powered by [OpenAI](https://openai.com/)
- Database hosted on [Neon](https://neon.tech/)

---

**JobChain** - Connecting professionals in the Web3 era 🚀

Made with ❤️ for the future of professional networking