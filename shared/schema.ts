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

// Type definitions for inserts
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertCropAdvisory = z.infer<typeof insertCropAdvisorySchema>;
export type InsertPestDetection = z.infer<typeof insertPestDetectionSchema>;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;