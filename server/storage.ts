import { 
  type User, 
  type InsertUser, 
  type CropAdvisory, 
  type InsertCropAdvisory,
  type PestDetection,
  type InsertPestDetection,
  type Expense,
  type InsertExpense
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Crop advisory methods
  createCropAdvisory(advisory: InsertCropAdvisory): Promise<CropAdvisory>;
  getCropAdvisoriesByUser(userId: string): Promise<CropAdvisory[]>;
  
  // Pest detection methods
  createPestDetection(detection: InsertPestDetection): Promise<PestDetection>;
  getPestDetectionsByUser(userId: string): Promise<PestDetection[]>;
  
  // Expense methods
  createExpense(expense: InsertExpense): Promise<Expense>;
  getExpensesByUser(userId: string): Promise<Expense[]>;
  getExpensesByUserAndMonth(userId: string, month: number, year: number): Promise<Expense[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private cropAdvisories: Map<string, CropAdvisory>;
  private pestDetections: Map<string, PestDetection>;
  private expenses: Map<string, Expense>;

  constructor() {
    this.users = new Map();
    this.cropAdvisories = new Map();
    this.pestDetections = new Map();
    this.expenses = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      userType: insertUser.userType || 'commercial',
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async createCropAdvisory(insertAdvisory: InsertCropAdvisory): Promise<CropAdvisory> {
    const id = randomUUID();
    const advisory: CropAdvisory = {
      ...insertAdvisory,
      id,
      userId: insertAdvisory.userId || null,
      soilType: insertAdvisory.soilType || null,
      fieldSize: insertAdvisory.fieldSize || null,
      gardenSize: insertAdvisory.gardenSize || null,
      conditions: insertAdvisory.conditions || null,
      createdAt: new Date()
    };
    this.cropAdvisories.set(id, advisory);
    return advisory;
  }

  async getCropAdvisoriesByUser(userId: string): Promise<CropAdvisory[]> {
    return Array.from(this.cropAdvisories.values()).filter(
      (advisory) => advisory.userId === userId
    );
  }

  async createPestDetection(insertDetection: InsertPestDetection): Promise<PestDetection> {
    const id = randomUUID();
    const detection: PestDetection = {
      ...insertDetection,
      id,
      userId: insertDetection.userId || null,
      imageUrl: insertDetection.imageUrl || null,
      treatment: insertDetection.treatment || null,
      createdAt: new Date()
    };
    this.pestDetections.set(id, detection);
    return detection;
  }

  async getPestDetectionsByUser(userId: string): Promise<PestDetection[]> {
    return Array.from(this.pestDetections.values()).filter(
      (detection) => detection.userId === userId
    );
  }

  async createExpense(insertExpense: InsertExpense): Promise<Expense> {
    const id = randomUUID();
    const expense: Expense = {
      ...insertExpense,
      id,
      userId: insertExpense.userId || null,
      description: insertExpense.description || null,
      createdAt: new Date()
    };
    this.expenses.set(id, expense);
    return expense;
  }

  async getExpensesByUser(userId: string): Promise<Expense[]> {
    return Array.from(this.expenses.values()).filter(
      (expense) => expense.userId === userId
    );
  }

  async getExpensesByUserAndMonth(userId: string, month: number, year: number): Promise<Expense[]> {
    return Array.from(this.expenses.values()).filter((expense) => {
      if (expense.userId !== userId || !expense.createdAt) return false;
      const expenseDate = new Date(expense.createdAt);
      return expenseDate.getMonth() === month && expenseDate.getFullYear() === year;
    });
  }
}

export const storage = new MemStorage();
