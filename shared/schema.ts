import { z } from "zod";

// Firebase Firestore schema definitions
export interface User {
  id: string;
  username: string;
  password: string;
  userType: 'commercial' | 'home';
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  subscriptionStatus: 'free' | 'active' | 'canceled';
  createdAt: Date;
}

export interface CropAdvisory {
  id: string;
  userId?: string; // Optional for demo purposes
  cropType: string;
  soilType?: string;
  fieldSize?: number; // For commercial farming (acres)
  gardenSize?: string; // For home gardening (descriptive)
  conditions?: any; // Weather, location, etc.
  recommendation: string;
  createdAt: Date;
}

export interface PestDetection {
  id: string;
  userId?: string; // Optional for demo purposes
  imagePath?: string;
  detection: string;
  confidence: number;
  treatment: string;
  severity: string;
  createdAt: Date;
}

export interface Expense {
  id: string;
  userId: string;
  category: string;
  amount: number;
  description?: string;
  createdAt: Date;
}

export interface MarketplaceItem {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: string;
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  price: number;
  type: 'sell' | 'trade';
  location: string;
  seller: string;
  images?: string[];
  createdAt: Date;
}

export interface FinancialPlan {
  id: string;
  userId: string;
  monthlyBudget: number;
  currentIncome: number;
  expectedExpenses: number;
  savingsGoal: number;
  riskTolerance: 'low' | 'medium' | 'high';
  timeHorizon: number;
  farmType: 'commercial' | 'home';
  advice: string;
  createdAt: Date;
}

export interface DiscountCode {
  id: string;
  code: string;
  discountPercent: number;
  discountAmount?: number;
  validFrom: Date;
  validUntil: Date;
  maxUses: number;
  currentUses: number;
  isActive: boolean;
  description: string;
  createdAt: Date;
}

// Zod schemas for validation
export const insertUserSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
  userType: z.enum(['commercial', 'home']).default('commercial'),
});

export const insertCropAdvisorySchema = z.object({
  userId: z.string().optional(),
  cropType: z.string().min(1),
  soilType: z.union([z.string(), z.null()]).optional(),
  fieldSize: z.union([z.number(), z.null()]).optional(),
  gardenSize: z.union([z.string(), z.null()]).optional(),
  conditions: z.any().optional(),
});

export const insertPestDetectionSchema = z.object({
  userId: z.string().optional(),
  imagePath: z.string().optional(),
  detection: z.string().min(1),
  confidence: z.number(),
  treatment: z.string().min(1),
  severity: z.string().min(1),
});

export const insertExpenseSchema = z.object({
  userId: z.string().min(1),
  category: z.string().min(1),
  amount: z.number(),
  description: z.string().optional(),
});

export const insertMarketplaceItemSchema = z.object({
  userId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  category: z.string().min(1),
  condition: z.enum(['new', 'like-new', 'good', 'fair', 'poor']),
  price: z.number(),
  type: z.enum(['sell', 'trade']),
  location: z.string().min(1),
  seller: z.string().optional(),
  images: z.array(z.string()).optional(),
});

export const insertDiscountCodeSchema = z.object({
  code: z.string().min(1),
  discountPercent: z.number().min(0).max(100),
  discountAmount: z.number().optional(),
  validFrom: z.date(),
  validUntil: z.date(),
  maxUses: z.number().min(1),
  description: z.string().min(1),
  isActive: z.boolean().default(true),
});

export type InsertDiscountCode = z.infer<typeof insertDiscountCodeSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertCropAdvisory = z.infer<typeof insertCropAdvisorySchema>;
export type InsertPestDetection = z.infer<typeof insertPestDetectionSchema>;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type InsertMarketplaceItem = z.infer<typeof insertMarketplaceItemSchema>;
export type InsertFinancialPlan = z.infer<typeof insertFinancialPlanSchema>;

export const insertFinancialPlanSchema = z.object({
  userId: z.string().min(1),
  monthlyBudget: z.number(),
  currentIncome: z.number(),
  expectedExpenses: z.number(),
  savingsGoal: z.number(),
  riskTolerance: z.enum(['low', 'medium', 'high']),
  timeHorizon: z.number(),
  farmType: z.enum(['commercial', 'home']),
});

// Type definitions for inserts
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertCropAdvisory = z.infer<typeof insertCropAdvisorySchema>;
export type InsertPestDetection = z.infer<typeof insertPestDetectionSchema>;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type InsertMarketplaceItem = z.infer<typeof insertMarketplaceItemSchema>;
export type InsertFinancialPlan = z.infer<typeof insertFinancialPlanSchema>;