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
import { IStorage } from "./storage";
import { nanoid } from "nanoid";

export class RealMarketplaceStorage implements IStorage {
  private users = new Map<string, User>();
  private cropAdvisories = new Map<string, CropAdvisory>();
  private pestDetections = new Map<string, PestDetection>();
  private expenses = new Map<string, Expense>();
  private marketplaceItems = new Map<string, MarketplaceItem>();
  private marketplaceInquiries = new Map<string, MarketplaceInquiry>();
  private financialPlans = new Map<string, FinancialPlan>();
  private discountCodes = new Map<string, DiscountCode>();

  constructor() {
    console.log("Initialized real marketplace system - users can now post their own listings");
  }

  // User management
  async createUser(userData: InsertUser): Promise<User> {
    const user: User = {
      id: nanoid(),
      username: userData.username,
      email: userData.email || userData.username + "@agroai.com", // Use provided email or demo
      passwordHash: userData.password, // In production, hash this
      farmType: userData.userType === 'commercial' ? 'Commercial Farm' : 'Home Garden',
      location: "Iowa, USA", // Default location
      isEmailVerified: userData.isEmailVerified || false,
      emailVerificationCode: userData.emailVerificationCode,
      verificationCodeExpiry: userData.verificationCodeExpiry,
      wantsPromotionalEmails: userData.wantsPromotionalEmails || false,
      ...userData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.set(user.id, user);
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.email === email);
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const existingUser = this.users.get(id);
    if (!existingUser) {
      throw new Error('User not found');
    }

    const updatedUser: User = {
      ...existingUser,
      ...updates,
      updatedAt: new Date()
    };

    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Crop advisory methods
  async createCropAdvisory(advisoryData: InsertCropAdvisory & { recommendation: string }): Promise<CropAdvisory> {
    const advisory: CropAdvisory = {
      id: nanoid(),
      userId: advisoryData.userId || "demo-user",
      cropType: advisoryData.cropType,
      soilType: advisoryData.soilType,
      fieldSize: advisoryData.fieldSize,
      gardenSize: advisoryData.gardenSize,
      conditions: advisoryData.conditions,
      recommendation: advisoryData.recommendation,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.cropAdvisories.set(advisory.id, advisory);
    return advisory;
  }

  async getCropAdvisoriesByUser(userId: string): Promise<CropAdvisory[]> {
    return Array.from(this.cropAdvisories.values()).filter(a => a.userId === userId);
  }

  // Pest detection methods
  async createPestDetection(detectionData: InsertPestDetection): Promise<PestDetection> {
    const detection: PestDetection = {
      id: nanoid(),
      userId: detectionData.userId,
      imagePath: detectionData.imagePath,
      detection: detectionData.detection,
      confidence: detectionData.confidence,
      treatment: detectionData.treatment,
      severity: detectionData.severity as 'low' | 'medium' | 'high',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.pestDetections.set(detection.id, detection);
    return detection;
  }

  async getPestDetectionsByUser(userId: string): Promise<PestDetection[]> {
    return Array.from(this.pestDetections.values()).filter(d => d.userId === userId);
  }

  // Expense tracking methods
  async createExpense(expenseData: InsertExpense): Promise<Expense> {
    const expense: Expense = {
      id: nanoid(),
      userId: expenseData.userId,
      category: expenseData.category,
      amount: expenseData.amount,
      description: expenseData.description,
      date: new Date(), // Set current date
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.expenses.set(expense.id, expense);
    return expense;
  }

  async getExpensesByUser(userId: string): Promise<Expense[]> {
    return Array.from(this.expenses.values()).filter(e => e.userId === userId);
  }

  async getExpensesByUserAndMonth(userId: string, month: number, year: number): Promise<Expense[]> {
    return Array.from(this.expenses.values()).filter(e => {
      const expenseDate = new Date(e.date);
      return e.userId === userId && 
             expenseDate.getMonth() === month - 1 && 
             expenseDate.getFullYear() === year;
    });
  }

  // REAL MARKETPLACE METHODS - User-generated content
  async getMarketplaceItems(): Promise<MarketplaceItem[]> {
    return Array.from(this.marketplaceItems.values()).filter(item => item.isActive);
  }

  async createMarketplaceItem(itemData: InsertMarketplaceItem): Promise<MarketplaceItem> {
    const item: MarketplaceItem = {
      id: nanoid(),
      userId: itemData.userId,
      sellerName: itemData.sellerName,
      sellerEmail: itemData.sellerEmail,
      sellerPhone: itemData.sellerPhone,
      title: itemData.title,
      description: itemData.description,
      category: itemData.category,
      condition: itemData.condition,
      price: itemData.price,
      location: itemData.location,
      imageUrls: itemData.imageUrls || [],
      views: 0,
      featured: false,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.marketplaceItems.set(item.id, item);
    return item;
  }

  async getMarketplaceItemById(id: string): Promise<MarketplaceItem | undefined> {
    return this.marketplaceItems.get(id);
  }

  async updateMarketplaceItemViews(id: string): Promise<void> {
    const item = this.marketplaceItems.get(id);
    if (item) {
      item.views += 1;
      item.updatedAt = new Date();
      this.marketplaceItems.set(id, item);
    }
  }

  async getMarketplaceItemsByUser(userId: string): Promise<MarketplaceItem[]> {
    return Array.from(this.marketplaceItems.values()).filter(item => item.userId === userId);
  }

  async updateMarketplaceItem(id: string, updates: Partial<MarketplaceItem>): Promise<MarketplaceItem | undefined> {
    const item = this.marketplaceItems.get(id);
    if (item) {
      const updatedItem = { ...item, ...updates, updatedAt: new Date() };
      this.marketplaceItems.set(id, updatedItem);
      return updatedItem;
    }
    return undefined;
  }

  async deleteMarketplaceItem(id: string): Promise<boolean> {
    return this.marketplaceItems.delete(id);
  }

  // Marketplace inquiry methods
  async createMarketplaceInquiry(inquiryData: {
    itemId: string;
    buyerUserId: string;
    buyerName: string;
    buyerEmail: string;
    buyerPhone?: string;
    message: string;
  }): Promise<MarketplaceInquiry> {
    const inquiry: MarketplaceInquiry = {
      id: nanoid(),
      itemId: inquiryData.itemId,
      buyerUserId: inquiryData.buyerUserId,
      buyerName: inquiryData.buyerName,
      buyerEmail: inquiryData.buyerEmail,
      buyerPhone: inquiryData.buyerPhone,
      message: inquiryData.message,
      status: 'pending',
      createdAt: new Date()
    };
    this.marketplaceInquiries.set(inquiry.id, inquiry);
    return inquiry;
  }

  async getMarketplaceInquiriesByItem(itemId: string): Promise<MarketplaceInquiry[]> {
    return Array.from(this.marketplaceInquiries.values()).filter(inquiry => inquiry.itemId === itemId);
  }

  async getMarketplaceInquiriesByUser(userId: string): Promise<MarketplaceInquiry[]> {
    return Array.from(this.marketplaceInquiries.values()).filter(inquiry => inquiry.buyerUserId === userId);
  }

  // Financial planning methods
  async createFinancialPlan(planData: InsertFinancialPlan & { advice: string }): Promise<FinancialPlan> {
    const plan: FinancialPlan = {
      id: nanoid(),
      userId: planData.userId,
      monthlyBudget: planData.monthlyBudget,
      currentIncome: planData.currentIncome,
      expectedExpenses: planData.expectedExpenses,
      savingsGoal: planData.savingsGoal,
      riskTolerance: planData.riskTolerance,
      timeHorizon: planData.timeHorizon,
      farmType: planData.farmType,
      advice: planData.advice,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.financialPlans.set(plan.id, plan);
    return plan;
  }

  async getFinancialPlansByUser(userId: string): Promise<FinancialPlan[]> {
    return Array.from(this.financialPlans.values()).filter(p => p.userId === userId);
  }

  // Discount code methods
  async createDiscountCode(codeData: any): Promise<DiscountCode> {
    const code: DiscountCode = {
      id: nanoid(),
      code: codeData.code,
      discountPercent: codeData.discountPercent,
      description: codeData.description,
      maxUses: codeData.maxUses,
      currentUses: codeData.currentUses || 0,
      isActive: codeData.isActive !== false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.discountCodes.set(code.id, code);
    return code;
  }

  async getDiscountCodeByCode(codeStr: string): Promise<DiscountCode | undefined> {
    for (const code of this.discountCodes.values()) {
      if (code.code.toUpperCase() === codeStr.toUpperCase()) {
        return code;
      }
    }
    return undefined;
  }

  async updateDiscountCodeUses(id: string, uses: number): Promise<DiscountCode> {
    const code = this.discountCodes.get(id);
    if (!code) {
      throw new Error('Discount code not found');
    }
    
    code.currentUses = uses;
    code.updatedAt = new Date();
    this.discountCodes.set(id, code);
    return code;
  }

  async getAllDiscountCodes(): Promise<DiscountCode[]> {
    return Array.from(this.discountCodes.values());
  }
}