import { z } from "zod";

// Email verification schemas
export const emailVerificationSchema = z.object({
  email: z.string().email("Valid email is required"),
  verificationCode: z.string().length(6, "Verification code must be 6 digits"),
});

export const resendVerificationSchema = z.object({
  email: z.string().email("Valid email is required"),
});

export const signUpSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  fullName: z.string().min(2, "Full name is required").optional(),
  address: z.string().min(5, "Address is required").optional(),
  location: z.string().min(2, "Location is required").optional(),
  farmType: z.string().optional(),
  wantsPromotionalEmails: z.boolean().default(false),
});

// Firebase Firestore schema definitions
export interface User {
  id: string;
  username: string;
  email?: string;
  passwordHash: string;
  fullName?: string;
  address?: string;
  farmType?: string;
  location?: string;
  userType?: 'commercial' | 'home';
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  subscriptionStatus?: 'free' | 'active' | 'canceled';
  isEmailVerified: boolean;
  emailVerificationCode?: string;
  verificationCodeExpiry?: Date;
  wantsPromotionalEmails: boolean;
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
  sellerName: string;
  sellerEmail: string;
  sellerPhone?: string;
  title: string;
  description: string;
  category: string;
  condition: 'new' | 'like-new' | 'good' | 'fair' | 'poor';
  price: number;
  location: string;
  imageUrls: string[];
  views: number;
  featured: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MarketplaceInquiry {
  id: string;
  itemId: string;
  buyerUserId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone?: string;
  message: string;
  status: 'pending' | 'responded' | 'closed';
  createdAt: Date;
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
  email: z.string().email().optional(),
  password: z.string().min(1),
  userType: z.enum(['commercial', 'home']).default('commercial'),
  farmType: z.string().optional(),
  location: z.string().optional(),
  isEmailVerified: z.boolean().optional(),
  emailVerificationCode: z.string().optional(),
  verificationCodeExpiry: z.date().optional(),
  wantsPromotionalEmails: z.boolean().optional(),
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
  sellerName: z.string().min(1),
  sellerEmail: z.string().email(),
  sellerPhone: z.string().optional(),
  title: z.string().min(1),
  description: z.string().min(10, "Description must be at least 10 characters"),
  category: z.string().min(1),
  condition: z.enum(['new', 'like-new', 'good', 'fair', 'poor']),
  price: z.number().min(1, "Price must be greater than $0"),
  location: z.string().min(1),
  imageUrls: z.array(z.string()).optional().default([]),
});

export const insertMarketplaceInquirySchema = z.object({
  itemId: z.string().min(1),
  buyerUserId: z.string().min(1),
  buyerName: z.string().min(1),
  buyerEmail: z.string().email(),
  buyerPhone: z.string().optional(),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

// User Profile interface for marketplace
export interface UserProfile {
  id: string;
  username: string;
  email: string;
  farmType: string;
  location: string;
  rating: number;
  reviewCount: number;
  joinedDate: string;
  bio?: string;
  profileImage?: string;
}

// Message system for marketplace communication
export interface MarketplaceMessage {
  id: string;
  inquiryId: string;
  senderId: string;
  receiverId: string;
  message: string;
  timestamp: string;
  isRead: boolean;
}

export const insertMarketplaceMessageSchema = z.object({
  inquiryId: z.string().min(1),
  senderId: z.string().min(1),
  receiverId: z.string().min(1),
  message: z.string().min(1, "Message cannot be empty"),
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
export type EmailVerification = z.infer<typeof emailVerificationSchema>;
export type ResendVerification = z.infer<typeof resendVerificationSchema>;
export type SignUp = z.infer<typeof signUpSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertCropAdvisory = z.infer<typeof insertCropAdvisorySchema>;
export type InsertPestDetection = z.infer<typeof insertPestDetectionSchema>;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type InsertMarketplaceItem = z.infer<typeof insertMarketplaceItemSchema>;
export type InsertFinancialPlan = z.infer<typeof insertFinancialPlanSchema>;
export type InsertDiscountCode = z.infer<typeof insertDiscountCodeSchema>;