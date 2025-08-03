import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { aiService } from "./services/openai";
import { web3Service } from "./services/web3";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { insertUserSchema, insertJobSchema, insertPostSchema, insertJobApplicationSchema, insertConnectionSchema, insertMessageSchema } from "@shared/schema";
import type { Request, Response, NextFunction } from "express";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

interface AuthRequest extends Request {
  userId?: string;
}

// Authentication middleware
const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: 'Username already exists' });
      }

      // Check email only if provided and not empty
      if (userData.email && userData.email.trim() !== '') {
        const existingEmail = await storage.getUserByEmail(userData.email);
        if (existingEmail) {
          return res.status(400).json({ message: 'Email already exists' });
        }
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
        email: userData.email && userData.email.trim() !== '' ? userData.email : null,
      });

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
      
      // Don't send password back
      const { password, ...userWithoutPassword } = user;
      
      res.status(201).json({ 
        user: userWithoutPassword, 
        token 
      });
    } catch (error) {
      console.error('Registration error:', error);
      res.status(400).json({ message: 'Registration failed' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { username, password } = req.body;
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });
      
      // Don't send password back
      const { password: _, ...userWithoutPassword } = user;
      
      res.json({ 
        user: userWithoutPassword, 
        token 
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Login failed' });
    }
  });

  app.get('/api/auth/user', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error('Get user error:', error);
      res.status(500).json({ message: 'Failed to fetch user' });
    }
  });

  // User routes
  app.put('/api/users/profile', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { password, ...updateData } = req.body;
      const user = await storage.updateUser(req.userId!, updateData);
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ message: 'Failed to update profile' });
    }
  });

  app.get('/api/users/search', authenticateToken, async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.status(400).json({ message: 'Search query required' });
      }

      const users = await storage.searchUsers(q);
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error) {
      console.error('Search users error:', error);
      res.status(500).json({ message: 'Failed to search users' });
    }
  });

  // Job routes
  app.post('/api/jobs', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const jobData = insertJobSchema.parse({
        ...req.body,
        authorId: req.userId,
      });

      const job = await storage.createJob(jobData);
      
      // Create a post for the job
      await storage.createPost({
        content: `New job posting: ${job.title}`,
        authorId: req.userId!,
        type: 'job',
        jobId: job.id,
      });

      res.status(201).json(job);
    } catch (error) {
      console.error('Create job error:', error);
      res.status(400).json({ message: 'Failed to create job' });
    }
  });

  app.get('/api/jobs', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const jobs = await storage.getJobs(limit, offset);
      res.json(jobs);
    } catch (error) {
      console.error('Get jobs error:', error);
      res.status(500).json({ message: 'Failed to fetch jobs' });
    }
  });

  app.get('/api/jobs/search', async (req, res) => {
    try {
      const { q, skills } = req.query;
      const skillsArray = skills ? (skills as string).split(',').map(s => s.trim()) : undefined;
      
      const jobs = await storage.searchJobs(q as string || '', skillsArray);
      res.json(jobs);
    } catch (error) {
      console.error('Search jobs error:', error);
      res.status(500).json({ message: 'Failed to search jobs' });
    }
  });

  app.post('/api/jobs/:id/verify-payment', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const { transactionHash, network } = req.body;

      if (!transactionHash || !network) {
        return res.status(400).json({ message: 'Transaction hash and network required' });
      }

      const requiredAmount = web3Service.getRequiredFee(network);
      let verification;

      switch (network.toLowerCase()) {
        case 'ethereum':
          verification = await web3Service.verifyEthereumTransaction(transactionHash, requiredAmount);
          break;
        case 'polygon':
          verification = await web3Service.verifyPolygonTransaction(transactionHash, requiredAmount);
          break;
        case 'bsc':
        case 'binance':
          verification = await web3Service.verifyBscTransaction(transactionHash, requiredAmount);
          break;
        case 'avalanche':
        case 'avax':
          verification = await web3Service.verifyAvalancheTransaction(transactionHash, requiredAmount);
          break;
        case 'arbitrum':
          verification = await web3Service.verifyArbitrumTransaction(transactionHash, requiredAmount);
          break;
        case 'optimism':
          verification = await web3Service.verifyOptimismTransaction(transactionHash, requiredAmount);
          break;
        case 'fantom':
        case 'ftm':
          verification = await web3Service.verifyFantomTransaction(transactionHash, requiredAmount);
          break;
        case 'solana':
          verification = await web3Service.verifySolanaTransaction(transactionHash, requiredAmount);
          break;
        default:
          return res.status(400).json({ message: 'Unsupported network' });
      }

      if (!verification.isValid) {
        return res.status(400).json({ 
          message: 'Payment verification failed',
          verification 
        });
      }

      const job = await storage.verifyJobPayment(id, transactionHash);
      res.json({ job, verification });
    } catch (error) {
      console.error('Payment verification error:', error);
      res.status(500).json({ message: 'Failed to verify payment' });
    }
  });

  // Job application routes
  app.post('/api/jobs/:id/apply', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { id } = req.params;
      const applicationData = insertJobApplicationSchema.parse({
        ...req.body,
        jobId: id,
        applicantId: req.userId,
      });

      const application = await storage.createJobApplication(applicationData);
      
      // Get job and candidate info for AI matching
      const job = await storage.getJob(id);
      const candidate = await storage.getUser(req.userId!);
      
      if (job && candidate) {
        try {
          const matchResult = await aiService.matchJobToCandidate(
            job.description,
            job.skills || [],
            candidate.skills || [],
            candidate.bio || ''
          );
          
          await storage.updateJobApplication(application.id, {
            matchScore: matchResult.matchScore.toString(),
          });
        } catch (aiError) {
          console.error('AI matching error:', aiError);
          // Continue without AI scoring if it fails
        }
      }

      res.status(201).json(application);
    } catch (error) {
      console.error('Apply to job error:', error);
      res.status(400).json({ message: 'Failed to apply to job' });
    }
  });

  // AI routes
  app.post('/api/ai/extract-skills', authenticateToken, async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) {
        return res.status(400).json({ message: 'Text required' });
      }

      const result = await aiService.extractSkillsFromText(text);
      res.json(result);
    } catch (error) {
      console.error('Skill extraction error:', error);
      res.status(500).json({ message: 'Failed to extract skills' });
    }
  });

  app.post('/api/ai/job-recommendations', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      const jobs = await storage.getJobs(50); // Get more jobs for better recommendations
      const jobsForAI = jobs.map(job => ({
        id: job.id,
        title: job.title,
        description: job.description,
        skills: job.skills || [],
      }));

      const recommendations = await aiService.generateJobRecommendations(
        user.skills || [],
        user.bio || '',
        jobsForAI
      );

      res.json(recommendations);
    } catch (error) {
      console.error('Job recommendations error:', error);
      res.status(500).json({ message: 'Failed to generate recommendations' });
    }
  });

  // Feed routes
  app.get('/api/feed', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      const type = req.query.type as string;

      let posts = await storage.getPostsWithAuthors(limit, offset);
      
      if (type === 'jobs') {
        posts = posts.filter(post => post.type === 'job');
      } else if (type === 'network') {
        posts = posts.filter(post => post.type === 'post');
      }

      res.json(posts);
    } catch (error) {
      console.error('Get feed error:', error);
      res.status(500).json({ message: 'Failed to fetch feed' });
    }
  });

  app.post('/api/posts', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const postData = insertPostSchema.parse({
        ...req.body,
        authorId: req.userId,
      });

      const post = await storage.createPost(postData);
      res.status(201).json(post);
    } catch (error) {
      console.error('Create post error:', error);
      res.status(400).json({ message: 'Failed to create post' });
    }
  });

  // Connection routes
  app.post('/api/connections', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const connectionData = insertConnectionSchema.parse({
        ...req.body,
        requesterId: req.userId,
      });

      const connection = await storage.createConnection(connectionData);
      res.status(201).json(connection);
    } catch (error) {
      console.error('Create connection error:', error);
      res.status(400).json({ message: 'Failed to create connection' });
    }
  });

  app.get('/api/connections', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const connections = await storage.getConnections(req.userId!);
      res.json(connections);
    } catch (error) {
      console.error('Get connections error:', error);
      res.status(500).json({ message: 'Failed to fetch connections' });
    }
  });

  // Message routes
  app.post('/api/messages', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const messageData = insertMessageSchema.parse({
        ...req.body,
        senderId: req.userId,
      });

      const message = await storage.createMessage(messageData);
      res.status(201).json(message);
    } catch (error) {
      console.error('Create message error:', error);
      res.status(400).json({ message: 'Failed to send message' });
    }
  });

  app.get('/api/messages/:userId', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;
      const messages = await storage.getMessages(req.userId!, userId);
      res.json(messages);
    } catch (error) {
      console.error('Get messages error:', error);
      res.status(500).json({ message: 'Failed to fetch messages' });
    }
  });

  // Web3 routes
  app.get('/api/web3/wallet-info/:address/:network', async (req, res) => {
    try {
      const { address, network } = req.params;
      
      if (!web3Service.isValidWalletAddress(address, network as any)) {
        return res.status(400).json({ message: 'Invalid wallet address' });
      }

      const walletInfo = await web3Service.getWalletInfo(address, network as any);
      res.json(walletInfo);
    } catch (error) {
      console.error('Get wallet info error:', error);
      res.status(500).json({ message: 'Failed to fetch wallet info' });
    }
  });

  app.get('/api/web3/fees', (req, res) => {
    res.json({
      ethereum: web3Service.getRequiredFee('ethereum'),
      polygon: web3Service.getRequiredFee('polygon'),
      solana: web3Service.getRequiredFee('solana'),
      adminWallet: web3Service.getAdminWallet(),
    });
  });

  // AI Design Analysis
  app.post('/api/ai/design-analysis', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { currentPage, userAgent, screenWidth, screenHeight, timestamp } = req.body;
      
      if (!openaiClient) {
        // Fallback analysis for demo
        const demoResult = {
          overallScore: 78,
          suggestions: [
            {
              id: '1',
              category: 'accessibility',
              title: 'Improve Color Contrast',
              description: 'Some text elements have insufficient contrast ratios for accessibility compliance.',
              impact: 'high',
              effort: 'easy',
              reasoning: 'Better contrast improves readability for users with visual impairments and creates a more professional appearance.',
              priority: 1
            },
            {
              id: '2',
              category: 'layout',
              title: 'Optimize Mobile Navigation',
              description: 'Consider implementing a hamburger menu for better mobile experience.',
              impact: 'medium',
              effort: 'moderate',
              reasoning: 'Mobile users make up a significant portion of traffic, and simplified navigation improves user engagement.',
              priority: 2
            },
            {
              id: '3',
              category: 'ux',
              title: 'Add Loading States',
              description: 'Implement skeleton loaders and progress indicators for better perceived performance.',
              impact: 'medium',
              effort: 'easy',
              reasoning: 'Loading states reduce perceived wait time and improve user satisfaction.',
              priority: 3
            }
          ],
          trends: [
            'Dark mode is increasingly popular in professional applications',
            'Micro-interactions improve user engagement by 23%',
            'Glassmorphism and subtle shadows are trending in 2024'
          ],
          userExperienceIssues: [
            'Long loading times on slower connections',
            'Navigation could be more intuitive for new users'
          ]
        };
        
        return res.json(demoResult);
      }

      // AI-powered design analysis
      const prompt = `
      Analyze the current design of a professional networking web application with the following context:
      
      Current Page: ${currentPage}
      User Agent: ${userAgent}
      Screen Resolution: ${screenWidth}x${screenHeight}
      Analysis Time: ${timestamp}
      
      The application is a Web3-enabled job and networking portal with:
      - Modern purple gradient design scheme
      - Mobile-first responsive layout
      - Professional networking features
      - Job posting and application system
      - AI-powered matching
      - Blockchain wallet integration
      
      Please analyze and provide suggestions for:
      1. UI/UX improvements
      2. Accessibility enhancements
      3. Performance optimizations
      4. Modern design trends
      5. User experience issues
      
      Return a JSON response with this structure:
      {
        "overallScore": 85,
        "suggestions": [
          {
            "id": "unique-id",
            "category": "layout|color|typography|ux|accessibility|performance",
            "title": "Improvement Title",
            "description": "Brief description",
            "impact": "low|medium|high",
            "effort": "easy|moderate|complex",
            "reasoning": "Detailed explanation of why this matters",
            "priority": 1
          }
        ],
        "trends": ["Current design trends relevant to this application"],
        "userExperienceIssues": ["Potential UX problems identified"]
      }
      
      Focus on actionable, specific recommendations that would improve user engagement and professional appeal.
      `;

      const completion = await openaiClient.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      });

      const aiResponse = completion.choices[0].message.content;
      const analysisResult = JSON.parse(aiResponse || '{"overallScore":75,"suggestions":[],"trends":[],"userExperienceIssues":[]}');
      
      res.json(analysisResult);
    } catch (error: any) {
      console.error('AI design analysis error:', error);
      res.status(500).json({ message: 'Failed to analyze design' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
