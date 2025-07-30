import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  userType: text("user_type").notNull().default("commercial"), // 'commercial' or 'home'
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: text("subscription_status").default("free"), // 'free', 'active', 'canceled'
  createdAt: timestamp("created_at").defaultNow(),
});

export const cropAdvisories = pgTable("crop_advisories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  cropType: text("crop_type").notNull(),
  soilType: text("soil_type"),
  fieldSize: real("field_size"),
  gardenSize: text("garden_size"), // For home gardens
  conditions: json("conditions"), // Weather and other conditions
  recommendation: text("recommendation").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const pestDetections = pgTable("pest_detections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  imageUrl: text("image_url"),
  detection: text("detection").notNull(),
  confidence: real("confidence").notNull(),
  treatment: text("treatment"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const expenses = pgTable("expenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  category: text("category").notNull(), // seeds, fertilizer, tools, etc.
  amount: real("amount").notNull(),
  description: text("description"),
  createdAt: timestamp("created_At").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  userType: true,
});

export const insertCropAdvisorySchema = createInsertSchema(cropAdvisories).omit({
  id: true,
  createdAt: true,
  recommendation: true,
});

export const insertPestDetectionSchema = createInsertSchema(pestDetections).omit({
  id: true,
  createdAt: true,
});

export const insertExpenseSchema = createInsertSchema(expenses).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertCropAdvisory = z.infer<typeof insertCropAdvisorySchema>;
export type CropAdvisory = typeof cropAdvisories.$inferSelect;
export type InsertPestDetection = z.infer<typeof insertPestDetectionSchema>;
export type PestDetection = typeof pestDetections.$inferSelect;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type Expense = typeof expenses.$inferSelect;
