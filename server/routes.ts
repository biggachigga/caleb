import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { getCropAdvice, analyzePestImage, generateBudgetInsights } from "./services/openai";
import { insertCropAdvisorySchema, insertPestDetectionSchema, insertExpenseSchema } from "@shared/schema";
import multer from "multer";
import Stripe from "stripe";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-07-30.basil",
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Crop Advisory endpoint
  app.post("/api/crop-advisory", async (req, res) => {
    try {
      const validatedData = insertCropAdvisorySchema.parse(req.body);
      
      // Get AI recommendation
      const recommendation = await getCropAdvice({
        cropType: validatedData.cropType,
        soilType: validatedData.soilType || undefined,
        fieldSize: validatedData.fieldSize || undefined,
        gardenSize: validatedData.gardenSize || undefined,
        userType: validatedData.userId ? 'commercial' : 'home', // Simplified logic
        location: typeof validatedData.conditions === 'object' && validatedData.conditions ? (validatedData.conditions as any).location : undefined
      });

      // Save to storage
      const advisory = await storage.createCropAdvisory({
        ...validatedData,
        recommendation
      } as any);

      res.json(advisory);
    } catch (error) {
      console.error("Crop advisory error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to generate crop advice" 
      });
    }
  });

  // Get crop advisories for user
  app.get("/api/crop-advisory/:userId", async (req, res) => {
    try {
      const advisories = await storage.getCropAdvisoriesByUser(req.params.userId);
      res.json(advisories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch advisories" });
    }
  });

  // Pest detection endpoint
  app.post("/api/pest-detection", upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image provided" });
      }

      const base64Image = req.file.buffer.toString('base64');
      
      // Analyze image with AI
      const analysis = await analyzePestImage(base64Image);
      
      // Save detection result
      const detection = await storage.createPestDetection({
        userId: req.body.userId || null,
        imageUrl: null, // Not storing actual image in demo
        detection: analysis.detection,
        confidence: analysis.confidence / 100, // Convert to decimal
        treatment: analysis.treatment
      });

      res.json({
        ...detection,
        severity: analysis.severity
      });
    } catch (error) {
      console.error("Pest detection error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to analyze image" 
      });
    }
  });

  // Get pest detections for user
  app.get("/api/pest-detection/:userId", async (req, res) => {
    try {
      const detections = await storage.getPestDetectionsByUser(req.params.userId);
      res.json(detections);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch detections" });
    }
  });

  // Expense tracking endpoints
  app.post("/api/expenses", async (req, res) => {
    try {
      const validatedData = insertExpenseSchema.parse(req.body);
      const expense = await storage.createExpense(validatedData);
      res.json(expense);
    } catch (error) {
      res.status(400).json({ message: "Invalid expense data" });
    }
  });

  app.get("/api/expenses/:userId", async (req, res) => {
    try {
      const expenses = await storage.getExpensesByUser(req.params.userId);
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch expenses" });
    }
  });

  app.get("/api/expenses/:userId/:month/:year", async (req, res) => {
    try {
      const month = parseInt(req.params.month);
      const year = parseInt(req.params.year);
      const expenses = await storage.getExpensesByUserAndMonth(req.params.userId, month, year);
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch monthly expenses" });
    }
  });

  // Budget insights endpoint
  app.post("/api/budget-insights", async (req, res) => {
    try {
      const { expenses } = req.body;
      const insights = await generateBudgetInsights(expenses);
      res.json({ insights });
    } catch (error) {
      console.error("Budget insights error:", error);
      res.status(500).json({ message: "Failed to generate insights" });
    }
  });

  // Subscription endpoint
  app.post('/api/create-subscription', async (req, res) => {
    try {
      const { userId } = req.body;
      
      // For demo purposes, create a test subscription
      // In production, you'd get user details from the database
      const customer = await stripe.customers.create({
        email: 'demo@agroai.com',
        name: 'Demo User',
      });

      const subscription = await stripe.subscriptions.create({
        customer: customer.id,
        items: [{
          price_data: {
            currency: 'usd',
            unit_amount: 1999, // $19.99 in cents
            recurring: {
              interval: 'month',
            },
            product_data: {
              name: 'AgroAI Premium',
              description: 'Advanced AI farming features and analytics',
            },
          },
        }],
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
      });

      const invoice = subscription.latest_invoice as any;
      const paymentIntent = invoice?.payment_intent;

      res.send({
        subscriptionId: subscription.id,
        clientSecret: paymentIntent?.client_secret,
      });
    } catch (error: any) {
      console.error('Subscription error:', error);
      return res.status(400).send({ error: { message: error.message } });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
