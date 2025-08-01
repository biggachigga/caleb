import { 
  User, 
  CropAdvisory, 
  PestDetection, 
  Expense,
  MarketplaceItem,
  MarketplaceInquiry,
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
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  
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
  
  // Marketplace methods - Real user-generated content
  getMarketplaceItems(): Promise<MarketplaceItem[]>;
  createMarketplaceItem(item: InsertMarketplaceItem): Promise<MarketplaceItem>;
  getMarketplaceItemById(id: string): Promise<MarketplaceItem | undefined>;
  updateMarketplaceItemViews(id: string): Promise<void>;
  getMarketplaceItemsByUser(userId: string): Promise<MarketplaceItem[]>;
  updateMarketplaceItem(id: string, updates: Partial<MarketplaceItem>): Promise<MarketplaceItem | undefined>;
  deleteMarketplaceItem(id: string): Promise<boolean>;
  
  // Marketplace inquiry methods
  createMarketplaceInquiry(inquiry: {
    itemId: string;
    buyerUserId: string;
    buyerName: string;
    buyerEmail: string;
    buyerPhone?: string;
    message: string;
  }): Promise<MarketplaceInquiry>;
  getMarketplaceInquiriesByItem(itemId: string): Promise<MarketplaceInquiry[]>;
  getMarketplaceInquiriesByUser(userId: string): Promise<MarketplaceInquiry[]>;
  
  // Financial planning methods
  createFinancialPlan(plan: InsertFinancialPlan & { advice: string }): Promise<FinancialPlan>;
  getFinancialPlansByUser(userId: string): Promise<FinancialPlan[]>;
  
  // Discount code methods
  createDiscountCode(code: any): Promise<DiscountCode>;
  getDiscountCodeByCode(code: string): Promise<DiscountCode | undefined>;
  updateDiscountCodeUses(id: string, uses: number): Promise<DiscountCode>;
  getAllDiscountCodes(): Promise<DiscountCode[]>;
}

import { RealMarketplaceStorage } from "./storage-real-marketplace";

// Use real marketplace storage for user-generated content
export const storage: IStorage = new RealMarketplaceStorage();