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
import { IStorage } from "./storage";
import { nanoid } from "nanoid";

export class MemStorage implements IStorage {
  private users = new Map<string, User>();
  private cropAdvisories = new Map<string, CropAdvisory>();
  private pestDetections = new Map<string, PestDetection>();
  private expenses = new Map<string, Expense>();
  private marketplaceItems = new Map<string, MarketplaceItem>();
  private financialPlans = new Map<string, FinancialPlan>();
  private discountCodes = new Map<string, DiscountCode>();

  constructor() {
    // Initialize with some demo marketplace items
    this.seedData();
  }

  private seedData() {
    // Add demo marketplace items
    const demoItems: MarketplaceItem[] = [
      {
        id: "1",
        title: "John Deere X350 Lawn Tractor",
        description: "42-inch cutting deck, automatic transmission, excellent condition",
        price: 2500,
        location: "Iowa, USA",
        condition: "good",
        seller: "John Farm",
        images: [],
        category: "Tractors",
        userId: "demo-seller-1",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "2", 
        title: "Kubota RTV-X900 Utility Vehicle",
        description: "4WD, hydraulic dump bed, 900cc engine, low hours",
        price: 8500,
        location: "Texas, USA",
        condition: "good",
        seller: "Mike's Ranch",
        images: [],
        category: "UTVs",
        userId: "demo-seller-2",
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    demoItems.forEach(item => {
      this.marketplaceItems.set(item.id, item);
    });

    // Add demo discount codes
    const demoCodes: DiscountCode[] = [
      {
        id: "1",
        code: "FREE100",
        discountPercent: 100,
        description: "100% free access to premium features",
        maxUses: 1000,
        currentUses: 0,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    demoCodes.forEach(code => {
      this.discountCodes.set(code.id, code);
    });
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    for (const user of this.users.values()) {
      if (user.username === username) {
        return user;
      }
    }
    return undefined;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const user: User = {
      id: nanoid(),
      username: userData.username,
      email: userData.email,
      passwordHash: userData.passwordHash,
      farmType: userData.farmType,
      location: userData.location,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.set(user.id, user);
    return user;
  }

  // Crop advisory methods
  async createCropAdvisory(advisoryData: InsertCropAdvisory & { recommendation: string }): Promise<CropAdvisory> {
    const advisory: CropAdvisory = {
      id: nanoid(),
      userId: advisoryData.userId,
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
      detection: detectionData.detection,
      confidence: detectionData.confidence,
      treatment: detectionData.treatment,
      severity: detectionData.severity,
      imagePath: detectionData.imagePath,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.pestDetections.set(detection.id, detection);
    return detection;
  }

  async getPestDetectionsByUser(userId: string): Promise<PestDetection[]> {
    return Array.from(this.pestDetections.values()).filter(d => d.userId === userId);
  }

  // Expense methods
  async createExpense(expenseData: InsertExpense): Promise<Expense> {
    const expense: Expense = {
      id: nanoid(),
      userId: expenseData.userId,
      category: expenseData.category,
      amount: expenseData.amount,
      description: expenseData.description,
      date: expenseData.date || new Date(),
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
    return Array.from(this.expenses.values()).filter(e => 
      e.userId === userId && 
      e.date.getMonth() === month - 1 && 
      e.date.getFullYear() === year
    );
  }

  // Marketplace methods
  async getMarketplaceItems(): Promise<MarketplaceItem[]> {
    return Array.from(this.marketplaceItems.values());
  }

  async createMarketplaceItem(itemData: InsertMarketplaceItem & { seller?: string }): Promise<MarketplaceItem> {
    const item: MarketplaceItem = {
      id: nanoid(),
      title: itemData.title,
      description: itemData.description,
      price: itemData.price,
      location: itemData.location,
      condition: itemData.condition,
      seller: itemData.seller || "Anonymous",
      contactInfo: itemData.contactInfo,
      images: itemData.images || [],
      category: itemData.category,
      userId: itemData.userId,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.marketplaceItems.set(item.id, item);
    return item;
  }

  // Financial planning methods
  async createFinancialPlan(planData: InsertFinancialPlan & { advice: string }): Promise<FinancialPlan> {
    const plan: FinancialPlan = {
      id: nanoid(),
      userId: planData.userId,
      monthlyIncome: planData.monthlyIncome,
      monthlyExpenses: planData.monthlyExpenses,
      savingsGoal: planData.savingsGoal,
      riskTolerance: planData.riskTolerance,
      timeframe: planData.timeframe,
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