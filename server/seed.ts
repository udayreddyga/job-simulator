import { db } from "./db";
import { users, jobs, posts } from "@shared/schema";
import { eq } from "drizzle-orm";

export async function seedDemoData() {
  try {
    console.log("🌱 Seeding demo data...");

    // Check if demo users already exist
    const existingUser1 = await db.select().from(users).where(eq(users.id, "demo-user-1"));
    const existingUser2 = await db.select().from(users).where(eq(users.id, "demo-user-2"));

    // Create demo users if they don't exist
    if (existingUser1.length === 0) {
      await db.insert(users).values({
        id: "demo-user-1",
        username: "sarah_dev",
        password: "$2b$10$demopasswordhash1", // In production, this would be properly hashed
        firstName: "Sarah",
        lastName: "Johnson",
        bio: "Senior Full-Stack Developer with 8+ years of experience building scalable web applications. Passionate about React, Node.js, and emerging technologies.",
        title: "Senior Full-Stack Developer",
        skills: ["React", "TypeScript", "Node.js", "GraphQL", "AWS"],
        location: "San Francisco, CA",
        profileImageUrl: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=400&h=400&fit=crop&crop=face",
        isVerified: true,
      });
      console.log("✅ Created demo user: Sarah Johnson");
    }

    if (existingUser2.length === 0) {
      await db.insert(users).values({
        id: "demo-user-2",
        username: "alex_blockchain",
        password: "$2b$10$demopasswordhash2", // In production, this would be properly hashed
        firstName: "Alex",
        lastName: "Chen",
        bio: "Blockchain Developer and Smart Contract Security Expert. Building the future of decentralized finance with secure, audited smart contracts.",
        title: "Blockchain Engineer",
        skills: ["Solidity", "Web3", "DeFi", "Smart Contracts", "Ethereum", "Rust"],
        location: "Austin, TX",
        profileImageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
        isVerified: true,
      });
      console.log("✅ Created demo user: Alex Chen");
    }

    // Check if demo jobs already exist
    const existingJobs = await db.select().from(jobs).where(eq(jobs.id, "demo-job-1"));
    
    if (existingJobs.length === 0) {
      // Create demo jobs
      await db.insert(jobs).values([
        {
          id: "demo-job-1",
          title: "Senior React Developer - Remote",
          description: "We are looking for a skilled React developer to join our growing team. You will work on building modern web applications using React, TypeScript, and other cutting-edge technologies. This is a remote position with flexible hours and competitive compensation.",
          skills: ["React", "TypeScript", "Node.js", "GraphQL"],
          budget: "$120k - $150k",
          location: "Remote",
          company: "TechFlow Inc",
          companyLogoUrl: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=100&h=100&fit=crop",
          authorId: "demo-user-1",
          isActive: true,
          paymentVerified: false,
        },
        {
          id: "demo-job-2",
          title: "Blockchain Smart Contract Developer",
          description: "Join our DeFi protocol team as a Smart Contract Developer. You will design and implement secure smart contracts on Ethereum and other EVM-compatible chains. Experience with Solidity, testing frameworks, and DeFi protocols required.",
          skills: ["Solidity", "Web3", "DeFi", "Smart Contracts", "Ethereum"],
          budget: "$100k - $180k",
          location: "New York, NY",
          company: "CryptoVault",
          companyLogoUrl: "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=100&h=100&fit=crop",
          authorId: "demo-user-2",
          isActive: true,
          paymentVerified: false,
        }
      ]);
      console.log("✅ Created demo jobs");
    }

    // Check if demo posts already exist
    const existingPosts = await db.select().from(posts).where(eq(posts.id, "demo-post-1"));
    
    if (existingPosts.length === 0) {
      // Create demo posts
      await db.insert(posts).values([
        {
          id: "demo-post-1",
          content: "Just launched my new DeFi protocol! 🚀 After months of development and security audits, CryptoVault is now live on Ethereum mainnet. Features include automated yield farming, flash loans, and cross-chain swaps. Check it out and let me know what you think!",
          authorId: "demo-user-2",
          type: "post",
          likes: 15,
          comments: 8,
          shares: 3,
          createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        },
        {
          id: "demo-post-2",
          content: "Excited to share that I just completed a major refactor of our React application! Migrated from class components to hooks, improved performance by 40%, and added TypeScript support. The power of modern React never ceases to amaze me. What are your favorite React patterns?",
          authorId: "demo-user-1",
          type: "post",
          likes: 22,
          comments: 12,
          shares: 5,
          createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000), // 2 days ago
        },
        {
          id: "demo-post-3",
          content: "Looking for talented developers to join our blockchain team! We are building the next generation of DeFi infrastructure. If you are passionate about Web3 and want to work with cutting-edge technology, send me a message. Remote work available!",
          authorId: "demo-user-2",
          type: "post",
          likes: 8,
          comments: 4,
          shares: 2,
          createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000), // 3 days ago
        }
      ]);
      console.log("✅ Created demo posts");
    }

    console.log("🌱 Demo data seeding completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding demo data:", error);
    throw error;
  }
}

// Auto-run seeding in production
if (process.env.NODE_ENV === "production") {
  seedDemoData().catch(console.error);
}