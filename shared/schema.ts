import { z } from "zod";

// Firebase Firestore schema definitions
export interface User {
  id: string;
  username: string;
  email?: string;
  passwordHash: string;
  farmType?: string;
  location?: string;
  userType?: 'commercial' | 'home';
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  subscriptionStatus?: 'free' | 'active' | 'canceled';
  createdAt: Date;
  updatedAt: Date;
}

export interface CropAdvisory {
  id: string;
  userId?: string; // Optional for demo purposes
  cropType: string;
  soilType?: string | null;
  fieldSize?: number | null; // For commercial farming (acres)
  gardenSize?: string | null; // For home gardening (descriptive)
  conditions?: any; // Weather, location, etc.
  recommendation: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PestDetection {
  id: string;
  userId?: string; // Optional for demo purposes
  imagePath?: string;
  detection: string;
  confidence: number;
  treatment: string;
  severity: 'low' | 'medium' | 'high';
  createdAt: Date;
  updatedAt: Date;
}

export interface Expense {
  id: string;
  userId: string;
  category: string;
  amount: number;
  description?: string;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface MarketplaceItem {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: string;
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  price: number;
  type?: 'sell' | 'trade';
  location: string;
  seller: string;
  contactInfo?: string;
  images?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface FinancialPlan {
  id: string;
  userId: string;
  monthlyIncome?: number;
  monthlyExpenses?: number;
  monthlyBudget?: number;
  currentIncome?: number;
  expectedExpenses?: number;
  savingsGoal: number;
  riskTolerance: 'low' | 'medium' | 'high';
  timeframe?: string;
  timeHorizon?: number;
  farmType?: 'commercial' | 'home';
  advice: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DiscountCode {
  id: string;
  code: string;
  discountPercent: number;
  description: string;
  maxUses?: number;
  currentUses: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DiscountCode {
  id: string;
  code: string;
  discountPercent: number;
  discountAmount?: number;
  expiresAt?: Date;
  usageLimit?: number;
  currentUses: number;
  userId?: string;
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
  expiresAt: z.string().optional().transform(str => str ? new Date(str) : undefined),
  usageLimit: z.number().min(1).optional(),
  userId: z.string().optional(),
  description: z.string().min(1),
});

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
export type InsertDiscountCode = z.infer<typeof insertDiscountCodeSchema>;