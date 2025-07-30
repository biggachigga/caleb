import { 
  type User, 
  type InsertUser, 
  type CropAdvisory, 
  type InsertCropAdvisory,
  type PestDetection,
  type InsertPestDetection,
  type Expense,
  type InsertExpense,
  users,
  cropAdvisories,
  pestDetections,
  expenses
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Crop advisory methods
  createCropAdvisory(advisory: InsertCropAdvisory & { recommendation: string }): Promise<CropAdvisory>;
  getCropAdvisoriesByUser(userId: string): Promise<CropAdvisory[]>;
  
  // Pest detection methods
  createPestDetection(detection: InsertPestDetection): Promise<PestDetection>;
  getPestDetectionsByUser(userId: string): Promise<PestDetection[]>;
  
  // Expense methods
  createExpense(expense: InsertExpense): Promise<Expense>;
  getExpensesByUser(userId: string): Promise<Expense[]>;
  getExpensesByUserAndMonth(userId: string, month: number, year: number): Promise<Expense[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async createCropAdvisory(insertAdvisory: InsertCropAdvisory & { recommendation: string }): Promise<CropAdvisory> {
    const [advisory] = await db
      .insert(cropAdvisories)
      .values(insertAdvisory)
      .returning();
    return advisory;
  }

  async getCropAdvisoriesByUser(userId: string): Promise<CropAdvisory[]> {
    return await db
      .select()
      .from(cropAdvisories)
      .where(eq(cropAdvisories.userId, userId));
  }

  async createPestDetection(insertDetection: InsertPestDetection): Promise<PestDetection> {
    const [detection] = await db
      .insert(pestDetections)
      .values(insertDetection)
      .returning();
    return detection;
  }

  async getPestDetectionsByUser(userId: string): Promise<PestDetection[]> {
    return await db
      .select()
      .from(pestDetections)
      .where(eq(pestDetections.userId, userId));
  }

  async createExpense(insertExpense: InsertExpense): Promise<Expense> {
    const [expense] = await db
      .insert(expenses)
      .values(insertExpense)
      .returning();
    return expense;
  }

  async getExpensesByUser(userId: string): Promise<Expense[]> {
    return await db
      .select()
      .from(expenses)
      .where(eq(expenses.userId, userId));
  }

  async getExpensesByUserAndMonth(userId: string, month: number, year: number): Promise<Expense[]> {
    const allExpenses = await db
      .select()
      .from(expenses)
      .where(eq(expenses.userId, userId));
    
    return allExpenses.filter((expense) => {
      if (!expense.createdAt) return false;
      const expenseDate = new Date(expense.createdAt);
      return expenseDate.getMonth() === month && expenseDate.getFullYear() === year;
    });
  }
}

export const storage = new DatabaseStorage();
