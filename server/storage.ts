import {
  users,
  jobs,
  posts,
  jobApplications,
  connections,
  messages,
  notifications,
  type User,
  type UpsertUser,
  type InsertUser,
  type Job,
  type InsertJob,
  type Post,
  type InsertPost,
  type JobApplication,
  type InsertJobApplication,
  type Connection,
  type InsertConnection,
  type Message,
  type InsertMessage,
  type Notification,
  type InsertNotification,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<User>): Promise<User>;
  searchUsers(query: string): Promise<User[]>;

  // Job operations
  createJob(job: InsertJob): Promise<Job>;
  getJob(id: string): Promise<Job | undefined>;
  getJobs(limit?: number, offset?: number): Promise<Job[]>;
  getUserJobs(userId: string): Promise<Job[]>;
  updateJob(id: string, job: Partial<Job>): Promise<Job>;
  deleteJob(id: string): Promise<void>;
  searchJobs(query: string, skills?: string[]): Promise<Job[]>;
  verifyJobPayment(jobId: string, txHash: string): Promise<Job>;

  // Post operations
  createPost(post: InsertPost): Promise<Post>;
  getPost(id: string): Promise<Post | undefined>;
  getPosts(limit?: number, offset?: number): Promise<Post[]>;
  getUserPosts(userId: string): Promise<Post[]>;
  updatePost(id: string, post: Partial<Post>): Promise<Post>;
  deletePost(id: string): Promise<void>;

  // Job application operations
  createJobApplication(application: InsertJobApplication): Promise<JobApplication>;
  getJobApplications(jobId: string): Promise<JobApplication[]>;
  getUserApplications(userId: string): Promise<JobApplication[]>;
  updateJobApplication(id: string, application: Partial<JobApplication>): Promise<JobApplication>;

  // Connection operations
  createConnection(connection: InsertConnection): Promise<Connection>;
  getConnections(userId: string): Promise<Connection[]>;
  updateConnection(id: string, connection: Partial<Connection>): Promise<Connection>;
  getUserConnections(userId: string): Promise<User[]>;

  // Message operations
  createMessage(message: InsertMessage): Promise<Message>;
  getMessages(senderId: string, recipientId: string): Promise<Message[]>;
  getUserConversations(userId: string): Promise<Message[]>;
  markMessageAsRead(id: string): Promise<Message>;

  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string): Promise<Notification[]>;
  markNotificationAsRead(id: string): Promise<Notification>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    if (!email || email.trim() === '') return undefined;
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  async updateUser(id: string, userData: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...userData, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async searchUsers(query: string): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .where(
        or(
          ilike(users.firstName, `%${query}%`),
          ilike(users.lastName, `%${query}%`),
          ilike(users.username, `%${query}%`),
          ilike(users.title, `%${query}%`)
        )
      )
      .limit(20);
  }

  // Job operations
  async createJob(jobData: InsertJob): Promise<Job> {
    const [job] = await db.insert(jobs).values(jobData).returning();
    return job;
  }

  async getJob(id: string): Promise<Job | undefined> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    return job;
  }

  async getJobs(limit = 20, offset = 0): Promise<Job[]> {
    return await db
      .select()
      .from(jobs)
      .where(eq(jobs.isActive, true))
      .orderBy(desc(jobs.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getUserJobs(userId: string): Promise<Job[]> {
    return await db
      .select()
      .from(jobs)
      .where(eq(jobs.authorId, userId))
      .orderBy(desc(jobs.createdAt));
  }

  async updateJob(id: string, jobData: Partial<Job>): Promise<Job> {
    const [job] = await db
      .update(jobs)
      .set({ ...jobData, updatedAt: new Date() })
      .where(eq(jobs.id, id))
      .returning();
    return job;
  }

  async deleteJob(id: string): Promise<void> {
    await db.delete(jobs).where(eq(jobs.id, id));
  }

  async searchJobs(query: string, skills?: string[]): Promise<Job[]> {
    let whereCondition = and(
      eq(jobs.isActive, true),
      or(
        ilike(jobs.title, `%${query}%`),
        ilike(jobs.description, `%${query}%`),
        ilike(jobs.company, `%${query}%`)
      )
    );

    if (skills && skills.length > 0) {
      whereCondition = and(
        whereCondition,
        sql`${jobs.skills} && ${skills}`
      );
    }

    return await db
      .select()
      .from(jobs)
      .where(whereCondition)
      .orderBy(desc(jobs.createdAt))
      .limit(20);
  }

  async verifyJobPayment(jobId: string, txHash: string): Promise<Job> {
    const [job] = await db
      .update(jobs)
      .set({
        paymentTxHash: txHash,
        paymentVerified: true,
        updatedAt: new Date(),
      })
      .where(eq(jobs.id, jobId))
      .returning();
    return job;
  }

  // Post operations
  async createPost(postData: InsertPost): Promise<Post> {
    const [post] = await db.insert(posts).values(postData).returning();
    return post;
  }

  async getPost(id: string): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post;
  }

  async getPosts(limit = 20, offset = 0): Promise<Post[]> {
    return await db
      .select()
      .from(posts)
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getPostsWithAuthors(limit = 20, offset = 0): Promise<any[]> {
    return await db
      .select({
        id: posts.id,
        content: posts.content,
        authorId: posts.authorId,
        type: posts.type,
        likes: posts.likes,
        comments: posts.comments,
        shares: posts.shares,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
        author: {
          id: users.id,
          firstName: users.firstName,
          lastName: users.lastName,
          username: users.username,
          title: users.title,
          profileImageUrl: users.profileImageUrl,
          location: users.location,
        }
      })
      .from(posts)
      .leftJoin(users, eq(posts.authorId, users.id))
      .orderBy(desc(posts.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getUserPosts(userId: string): Promise<Post[]> {
    return await db
      .select()
      .from(posts)
      .where(eq(posts.authorId, userId))
      .orderBy(desc(posts.createdAt));
  }

  async updatePost(id: string, postData: Partial<Post>): Promise<Post> {
    const [post] = await db
      .update(posts)
      .set({ ...postData, updatedAt: new Date() })
      .where(eq(posts.id, id))
      .returning();
    return post;
  }

  async deletePost(id: string): Promise<void> {
    await db.delete(posts).where(eq(posts.id, id));
  }

  // Job application operations
  async createJobApplication(applicationData: InsertJobApplication): Promise<JobApplication> {
    const [application] = await db.insert(jobApplications).values(applicationData).returning();
    return application;
  }

  async getJobApplications(jobId: string): Promise<JobApplication[]> {
    return await db
      .select()
      .from(jobApplications)
      .where(eq(jobApplications.jobId, jobId))
      .orderBy(desc(jobApplications.createdAt));
  }

  async getUserApplications(userId: string): Promise<JobApplication[]> {
    return await db
      .select()
      .from(jobApplications)
      .where(eq(jobApplications.applicantId, userId))
      .orderBy(desc(jobApplications.createdAt));
  }

  async updateJobApplication(id: string, applicationData: Partial<JobApplication>): Promise<JobApplication> {
    const [application] = await db
      .update(jobApplications)
      .set({ ...applicationData, updatedAt: new Date() })
      .where(eq(jobApplications.id, id))
      .returning();
    return application;
  }

  // Connection operations
  async createConnection(connectionData: InsertConnection): Promise<Connection> {
    const [connection] = await db.insert(connections).values(connectionData).returning();
    return connection;
  }

  async getConnections(userId: string): Promise<Connection[]> {
    return await db
      .select()
      .from(connections)
      .where(
        or(
          eq(connections.requesterId, userId),
          eq(connections.recipientId, userId)
        )
      )
      .orderBy(desc(connections.createdAt));
  }

  async updateConnection(id: string, connectionData: Partial<Connection>): Promise<Connection> {
    const [connection] = await db
      .update(connections)
      .set({ ...connectionData, updatedAt: new Date() })
      .where(eq(connections.id, id))
      .returning();
    return connection;
  }

  async getUserConnections(userId: string): Promise<User[]> {
    const acceptedConnections = await db
      .select({ 
        user: users 
      })
      .from(connections)
      .innerJoin(
        users,
        or(
          and(eq(connections.requesterId, userId), eq(users.id, connections.recipientId)),
          and(eq(connections.recipientId, userId), eq(users.id, connections.requesterId))
        )
      )
      .where(eq(connections.status, "accepted"));

    return acceptedConnections.map(row => row.user);
  }

  // Message operations
  async createMessage(messageData: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(messageData).returning();
    return message;
  }

  async getMessages(senderId: string, recipientId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(
        or(
          and(eq(messages.senderId, senderId), eq(messages.recipientId, recipientId)),
          and(eq(messages.senderId, recipientId), eq(messages.recipientId, senderId))
        )
      )
      .orderBy(messages.createdAt);
  }

  async getUserConversations(userId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(
        or(
          eq(messages.senderId, userId),
          eq(messages.recipientId, userId)
        )
      )
      .orderBy(desc(messages.createdAt));
  }

  async markMessageAsRead(id: string): Promise<Message> {
    const [message] = await db
      .update(messages)
      .set({ isRead: true })
      .where(eq(messages.id, id))
      .returning();
    return message;
  }

  // Notification operations
  async createNotification(notificationData: InsertNotification): Promise<Notification> {
    const [notification] = await db.insert(notifications).values(notificationData).returning();
    return notification;
  }

  async getUserNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(50);
  }

  async markNotificationAsRead(id: string): Promise<Notification> {
    const [notification] = await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id))
      .returning();
    return notification;
  }
}

export const storage = new DatabaseStorage();
