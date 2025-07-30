import { 
  User, 
  CropAdvisory, 
  PestDetection, 
  Expense,
  InsertUser,
  InsertCropAdvisory,
  InsertPestDetection,
  InsertExpense
} from "@shared/schema";
import { FirestoreStorage } from "./firestore";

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

// Use Firestore storage
export const storage: IStorage = new FirestoreStorage();