import { z } from "zod";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import {
  pgTable,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  jsonb,
  decimal,
  uuid,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
// Note: Will be imported when database tables are created

// Farm Ecosystem Management
export const farms = pgTable("farms", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("user_id").notNull(),
  name: varchar("name").notNull(),
  farmType: varchar("farm_type").notNull(), // grain-crop, dairy, etc.
  location: jsonb("location").$type<{
    address: string;
    coordinates: { lat: number; lng: number };
    region: string;
    climate_zone: string;
  }>(),
  totalAcreage: decimal("total_acreage", { precision: 10, scale: 2 }),
  establishedYear: integer("established_year"),
  certifications: jsonb("certifications").$type<string[]>().default([]),
  soilData: jsonb("soil_data").$type<{
    ph: number;
    organic_matter: number;
    nitrogen: number;
    phosphorus: number;
    potassium: number;
    last_tested: string;
  }>(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("farms_user_id_idx").on(table.userId),
  index("farms_farm_type_idx").on(table.farmType),
]);

// Field/Plot Management within Farms
export const fields = pgTable("fields", {
  id: uuid("id").primaryKey().defaultRandom(),
  farmId: uuid("farm_id").notNull(),
  name: varchar("name").notNull(),
  acreage: decimal("acreage", { precision: 8, scale: 2 }).notNull(),
  coordinates: jsonb("coordinates").$type<{
    boundary: Array<{ lat: number; lng: number }>;
    center: { lat: number; lng: number };
  }>(),
  currentCrop: varchar("current_crop"),
  soilType: varchar("soil_type"),
  irrigationType: varchar("irrigation_type"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("fields_farm_id_idx").on(table.farmId),
]);

// Crop Planning and Rotation
export const cropPlans = pgTable("crop_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  fieldId: uuid("field_id").notNull(),
  season: varchar("season").notNull(), // spring-2025, fall-2024
  cropType: varchar("crop_type").notNull(),
  variety: varchar("variety"),
  plantingDate: timestamp("planting_date"),
  expectedHarvestDate: timestamp("expected_harvest_date"),
  estimatedYield: decimal("estimated_yield", { precision: 10, scale: 2 }),
  actualYield: decimal("actual_yield", { precision: 10, scale: 2 }),
  costs: jsonb("costs").$type<{
    seeds: number;
    fertilizer: number;
    pesticides: number;
    labor: number;
    equipment: number;
    other: number;
  }>(),
  revenue: decimal("revenue", { precision: 10, scale: 2 }),
  status: varchar("status").default("planned"), // planned, planted, growing, harvested
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("crop_plans_field_id_idx").on(table.fieldId),
  index("crop_plans_season_idx").on(table.season),
]);

// Equipment and Asset Management
export const equipment = pgTable("equipment", {
  id: uuid("id").primaryKey().defaultRandom(),
  farmId: uuid("farm_id").notNull(),
  name: varchar("name").notNull(),
  type: varchar("type").notNull(), // tractor, harvester, irrigation, etc.
  manufacturer: varchar("manufacturer"),
  model: varchar("model"),
  year: integer("year"),
  serialNumber: varchar("serial_number"),
  purchasePrice: decimal("purchase_price", { precision: 10, scale: 2 }),
  currentValue: decimal("current_value", { precision: 10, scale: 2 }),
  maintenanceSchedule: jsonb("maintenance_schedule").$type<Array<{
    type: string;
    frequency: string;
    last_performed: string;
    next_due: string;
    cost: number;
  }>>(),
  operatingHours: integer("operating_hours").default(0),
  fuelConsumption: decimal("fuel_consumption", { precision: 6, scale: 2 }),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("equipment_farm_id_idx").on(table.farmId),
  index("equipment_type_idx").on(table.type),
]);

// IoT Sensor Data
export const sensorData = pgTable("sensor_data", {
  id: uuid("id").primaryKey().defaultRandom(),
  fieldId: uuid("field_id").notNull(),
  sensorType: varchar("sensor_type").notNull(), // soil_moisture, temperature, ph, etc.
  location: jsonb("location").$type<{ lat: number; lng: number }>(),
  readings: jsonb("readings").$type<{
    value: number;
    unit: string;
    quality_score: number;
    anomaly_detected: boolean;
  }>(),
  timestamp: timestamp("timestamp").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("sensor_data_field_id_idx").on(table.fieldId),
  index("sensor_data_timestamp_idx").on(table.timestamp),
  index("sensor_data_sensor_type_idx").on(table.sensorType),
]);

// Weather Integration
export const weatherData = pgTable("weather_data", {
  id: uuid("id").primaryKey().defaultRandom(),
  farmId: uuid("farm_id").notNull(),
  date: timestamp("date").notNull(),
  temperature: jsonb("temperature").$type<{
    high: number;
    low: number;
    average: number;
  }>(),
  precipitation: decimal("precipitation", { precision: 6, scale: 2 }),
  humidity: integer("humidity"),
  windSpeed: decimal("wind_speed", { precision: 4, scale: 1 }),
  soilTemperature: decimal("soil_temperature", { precision: 4, scale: 1 }),
  evapotranspiration: decimal("evapotranspiration", { precision: 6, scale: 2 }),
  growingDegreeDays: decimal("growing_degree_days", { precision: 6, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("weather_data_farm_id_idx").on(table.farmId),
  index("weather_data_date_idx").on(table.date),
]);

// Supply Chain and Traceability
export const supplyChain = pgTable("supply_chain", {
  id: uuid("id").primaryKey().defaultRandom(),
  cropPlanId: uuid("crop_plan_id").notNull(),
  batchNumber: varchar("batch_number").notNull(),
  harvestDate: timestamp("harvest_date"),
  processingSteps: jsonb("processing_steps").$type<Array<{
    step: string;
    facility: string;
    date: string;
    operator: string;
    quality_checks: Record<string, any>;
  }>>(),
  qualityCertifications: jsonb("quality_certifications").$type<string[]>(),
  distributionPath: jsonb("distribution_path").$type<Array<{
    destination: string;
    date: string;
    transport_method: string;
    temperature_controlled: boolean;
  }>>(),
  blockchainHash: varchar("blockchain_hash"),
  status: varchar("status").default("harvested"), // harvested, processed, shipped, delivered
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("supply_chain_crop_plan_id_idx").on(table.cropPlanId),
  uniqueIndex("supply_chain_batch_number_idx").on(table.batchNumber),
]);

// Farmer Network and Collaboration
export const farmerNetwork = pgTable("farmer_network", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("user_id").notNull(),
  networkType: varchar("network_type").notNull(), // cooperative, buyers_group, knowledge_share
  name: varchar("name").notNull(),
  description: text("description"),
  location: varchar("location"),
  memberCount: integer("member_count").default(1),
  isPublic: boolean("is_public").default(true),
  requirements: jsonb("requirements").$type<{
    farm_type?: string[];
    min_acreage?: number;
    certifications?: string[];
    experience_years?: number;
  }>(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("farmer_network_user_id_idx").on(table.userId),
  index("farmer_network_type_idx").on(table.networkType),
]);

// Network Memberships
export const networkMemberships = pgTable("network_memberships", {
  id: uuid("id").primaryKey().defaultRandom(),
  networkId: uuid("network_id").notNull(),
  userId: varchar("user_id").notNull(),
  role: varchar("role").default("member"), // member, admin, moderator
  joinedAt: timestamp("joined_at").defaultNow(),
  isActive: boolean("is_active").default(true),
}, (table) => [
  index("network_memberships_network_id_idx").on(table.networkId),
  index("network_memberships_user_id_idx").on(table.userId),
  uniqueIndex("network_memberships_unique").on(table.networkId, table.userId),
]);

// Knowledge Sharing
export const knowledgeArticles = pgTable("knowledge_articles", {
  id: uuid("id").primaryKey().defaultRandom(),
  authorId: varchar("author_id").notNull(),
  title: varchar("title").notNull(),
  content: text("content").notNull(),
  category: varchar("category").notNull(), // crop_management, pest_control, equipment, etc.
  tags: jsonb("tags").$type<string[]>().default([]),
  farmTypes: jsonb("farm_types").$type<string[]>().default([]),
  difficulty: varchar("difficulty").default("beginner"), // beginner, intermediate, advanced
  estimatedReadTime: integer("estimated_read_time"),
  viewCount: integer("view_count").default(0),
  likeCount: integer("like_count").default(0),
  isVerified: boolean("is_verified").default(false),
  verifiedBy: varchar("verified_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("knowledge_articles_author_id_idx").on(table.authorId),
  index("knowledge_articles_category_idx").on(table.category),
  index("knowledge_articles_created_at_idx").on(table.createdAt),
]);

// Resource Sharing (Equipment, Labor, etc.)
export const resourceSharing = pgTable("resource_sharing", {
  id: uuid("id").primaryKey().defaultRandom(),
  ownerId: varchar("owner_id").notNull(),
  resourceType: varchar("resource_type").notNull(), // equipment, labor, land, expertise
  title: varchar("title").notNull(),
  description: text("description"),
  availability: jsonb("availability").$type<{
    start_date: string;
    end_date: string;
    flexible: boolean;
    recurring: boolean;
  }>(),
  location: jsonb("location").$type<{
    address: string;
    coordinates: { lat: number; lng: number };
    radius_km: number;
  }>(),
  pricing: jsonb("pricing").$type<{
    rate: number;
    unit: string; // hour, day, acre
    negotiable: boolean;
    currency: string;
  }>(),
  requirements: text("requirements"),
  status: varchar("status").default("available"), // available, booked, maintenance
  rating: decimal("rating", { precision: 3, scale: 2 }),
  reviewCount: integer("review_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("resource_sharing_owner_id_idx").on(table.ownerId),
  index("resource_sharing_type_idx").on(table.resourceType),
  index("resource_sharing_status_idx").on(table.status),
]);

// Ecosystem Analytics and Insights
export const ecosystemMetrics = pgTable("ecosystem_metrics", {
  id: uuid("id").primaryKey().defaultRandom(),
  farmId: uuid("farm_id").notNull(),
  metricType: varchar("metric_type").notNull(), // productivity, sustainability, financial
  period: varchar("period").notNull(), // daily, weekly, monthly, seasonal, yearly
  periodDate: timestamp("period_date").notNull(),
  metrics: jsonb("metrics").$type<{
    yield_per_acre?: number;
    cost_per_unit?: number;
    water_usage?: number;
    carbon_footprint?: number;
    energy_consumption?: number;
    labor_efficiency?: number;
    equipment_utilization?: number;
    market_price_achieved?: number;
    profit_margin?: number;
    sustainability_score?: number;
  }>(),
  benchmarks: jsonb("benchmarks").$type<{
    regional_average?: number;
    industry_best?: number;
    previous_period?: number;
    target?: number;
  }>(),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  index("ecosystem_metrics_farm_id_idx").on(table.farmId),
  index("ecosystem_metrics_type_idx").on(table.metricType),
  index("ecosystem_metrics_period_date_idx").on(table.periodDate),
]);

// Relations - will be activated when main user schema is imported
export const farmRelations = relations(farms, ({ many }) => ({
  // user: one(users, {
  //   fields: [farms.userId], 
  //   references: [users.id],
  // }),
  fields: many(fields),
  equipment: many(equipment),
  weatherData: many(weatherData),
  metrics: many(ecosystemMetrics),
}));

export const fieldRelations = relations(fields, ({ one, many }) => ({
  farm: one(farms, {
    fields: [fields.farmId],
    references: [farms.id],
  }),
  cropPlans: many(cropPlans),
  sensorData: many(sensorData),
}));

export const cropPlanRelations = relations(cropPlans, ({ one, many }) => ({
  field: one(fields, {
    fields: [cropPlans.fieldId],
    references: [fields.id],
  }),
  supplyChain: many(supplyChain),
}));

export const equipmentRelations = relations(equipment, ({ one }) => ({
  farm: one(farms, {
    fields: [equipment.farmId],
    references: [farms.id],
  }),
}));

export const sensorDataRelations = relations(sensorData, ({ one }) => ({
  field: one(fields, {
    fields: [sensorData.fieldId],
    references: [fields.id],
  }),
}));

export const weatherDataRelations = relations(weatherData, ({ one }) => ({
  farm: one(farms, {
    fields: [weatherData.farmId],
    references: [farms.id],
  }),
}));

export const supplyChainRelations = relations(supplyChain, ({ one }) => ({
  cropPlan: one(cropPlans, {
    fields: [supplyChain.cropPlanId],
    references: [cropPlans.id],
  }),
}));

export const farmerNetworkRelations = relations(farmerNetwork, ({ many }) => ({
  // creator: one(users, {
  //   fields: [farmerNetwork.userId],
  //   references: [users.id],
  // }),
  memberships: many(networkMemberships),
}));

export const networkMembershipRelations = relations(networkMemberships, ({ one }) => ({
  network: one(farmerNetwork, {
    fields: [networkMemberships.networkId],
    references: [farmerNetwork.id],
  }),
  // user: one(users, {
  //   fields: [networkMemberships.userId],
  //   references: [users.id],
  // }),
}));

export const knowledgeArticleRelations = relations(knowledgeArticles, ({}) => ({
  // author: one(users, {
  //   fields: [knowledgeArticles.authorId],
  //   references: [users.id],
  // }),
}));

export const resourceSharingRelations = relations(resourceSharing, ({}) => ({
  // owner: one(users, {
  //   fields: [resourceSharing.ownerId],
  //   references: [users.id],
  // }),
}));

export const ecosystemMetricsRelations = relations(ecosystemMetrics, ({ one }) => ({
  farm: one(farms, {
    fields: [ecosystemMetrics.farmId],
    references: [farms.id],
  }),
}));

// Zod schemas for validation
export const insertFarmSchema = createInsertSchema(farms);
export const selectFarmSchema = createSelectSchema(farms);
export const insertFieldSchema = createInsertSchema(fields);
export const selectFieldSchema = createSelectSchema(fields);
export const insertCropPlanSchema = createInsertSchema(cropPlans);
export const selectCropPlanSchema = createSelectSchema(cropPlans);
export const insertEquipmentSchema = createInsertSchema(equipment);
export const selectEquipmentSchema = createSelectSchema(equipment);
export const insertSensorDataSchema = createInsertSchema(sensorData);
export const selectSensorDataSchema = createSelectSchema(sensorData);
export const insertWeatherDataSchema = createInsertSchema(weatherData);
export const selectWeatherDataSchema = createSelectSchema(weatherData);
export const insertSupplyChainSchema = createInsertSchema(supplyChain);
export const selectSupplyChainSchema = createSelectSchema(supplyChain);
export const insertFarmerNetworkSchema = createInsertSchema(farmerNetwork);
export const selectFarmerNetworkSchema = createSelectSchema(farmerNetwork);
export const insertNetworkMembershipSchema = createInsertSchema(networkMemberships);
export const selectNetworkMembershipSchema = createSelectSchema(networkMemberships);
export const insertKnowledgeArticleSchema = createInsertSchema(knowledgeArticles);
export const selectKnowledgeArticleSchema = createSelectSchema(knowledgeArticles);
export const insertResourceSharingSchema = createInsertSchema(resourceSharing);
export const selectResourceSharingSchema = createSelectSchema(resourceSharing);
export const insertEcosystemMetricsSchema = createInsertSchema(ecosystemMetrics);
export const selectEcosystemMetricsSchema = createSelectSchema(ecosystemMetrics);

// Types
export type Farm = typeof farms.$inferSelect;
export type InsertFarm = typeof farms.$inferInsert;
export type Field = typeof fields.$inferSelect;
export type InsertField = typeof fields.$inferInsert;
export type CropPlan = typeof cropPlans.$inferSelect;
export type InsertCropPlan = typeof cropPlans.$inferInsert;
export type Equipment = typeof equipment.$inferSelect;
export type InsertEquipment = typeof equipment.$inferInsert;
export type SensorData = typeof sensorData.$inferSelect;
export type InsertSensorData = typeof sensorData.$inferInsert;
export type WeatherData = typeof weatherData.$inferSelect;
export type InsertWeatherData = typeof weatherData.$inferInsert;
export type SupplyChain = typeof supplyChain.$inferSelect;
export type InsertSupplyChain = typeof supplyChain.$inferInsert;
export type FarmerNetwork = typeof farmerNetwork.$inferSelect;
export type InsertFarmerNetwork = typeof farmerNetwork.$inferInsert;
export type NetworkMembership = typeof networkMemberships.$inferSelect;
export type InsertNetworkMembership = typeof networkMemberships.$inferInsert;
export type KnowledgeArticle = typeof knowledgeArticles.$inferSelect;
export type InsertKnowledgeArticle = typeof knowledgeArticles.$inferInsert;
export type ResourceSharing = typeof resourceSharing.$inferSelect;
export type InsertResourceSharing = typeof resourceSharing.$inferInsert;
export type EcosystemMetrics = typeof ecosystemMetrics.$inferSelect;
export type InsertEcosystemMetrics = typeof ecosystemMetrics.$inferInsert;