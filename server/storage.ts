import { 
  User, 
  CropAdvisory, 
  PestDetection, 
  Expense,
  MarketplaceItem,
  FinancialPlan,
  DiscountCode,
  InsertUser,
  InsertCropAdvisory,
  InsertPestDetection,
  InsertExpense,
  InsertMarketplaceItem,
  InsertFinancialPlan
} from "@shared/schema";
import { FirestoreStorage } from "./firestore";
import { MemStorage } from "./storage-mem";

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
  
  // Marketplace methods
  getMarketplaceItems(): Promise<MarketplaceItem[]>;
  createMarketplaceItem(item: InsertMarketplaceItem & { seller?: string }): Promise<MarketplaceItem>;
  
  // Financial planning methods
  createFinancialPlan(plan: InsertFinancialPlan & { advice: string }): Promise<FinancialPlan>;
  getFinancialPlansByUser(userId: string): Promise<FinancialPlan[]>;
  
  // Discount code methods
  createDiscountCode(code: any): Promise<DiscountCode>;
  getDiscountCodeByCode(code: string): Promise<DiscountCode | undefined>;
  updateDiscountCodeUses(id: string, uses: number): Promise<DiscountCode>;
  getAllDiscountCodes(): Promise<DiscountCode[]>;
}

// Use in-memory storage due to Firebase permission issues
export const storage: IStorage = new MemStorage();