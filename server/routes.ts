import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  authRateLimit, 
  apiRateLimit, 
  getFirewallStatus, 
  blockIP, 
  unblockIP 
} from "./firewall";
import { 
  getCropAdvice, 
  analyzePestImage, 
  generateBudgetInsights,
  generateWeatherInsights,
  generateMarketplaceRecommendations 
} from "./services/deepseek";
import { getFinancialAdvice } from "./services/financial-advisor";
import { analyzeWeatherForCrops } from "./services/weather-analysis";
// import { getCropChatResponse } from "./services/crop-chat";
import { requireAgroIntelMembership, isVerifiedAgroIntelUser, getUserById, registerUser } from "./auth";
import { insertCropAdvisorySchema, insertPestDetectionSchema, insertExpenseSchema, insertMarketplaceItemSchema, insertMarketplaceInquirySchema, insertFinancialPlanSchema, insertDiscountCodeSchema, emailVerificationSchema, resendVerificationSchema, signUpSchema } from "@shared/schema";
import { emailService } from "./email-service";
import { registerEcosystemRoutes } from "./routes-ecosystem";
import multer from "multer";
import Stripe from "stripe";
import OpenAI from "openai";

// DeepSeek AI client for market insights
const deepseek = new OpenAI({
  baseURL: 'https://api.deepseek.com/v1',
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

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
  // Test route to verify API routing works
  app.get("/api/test", (req, res) => {
    res.json({ message: "API routes are working!", timestamp: new Date().toISOString() });
  });
  
  // Firewall monitoring and admin routes
  app.get('/api/admin/firewall/status', apiRateLimit, (req, res) => {
    const status = getFirewallStatus();
    res.json({
      status: 'active',
      timestamp: new Date().toISOString(),
      ...status
    });
  });

  app.post('/api/admin/firewall/block-ip', apiRateLimit, (req, res) => {
    const { ip } = req.body;
    if (!ip) {
      return res.status(400).json({ error: 'IP address is required' });
    }

    try {
      blockIP(ip);
      res.json({ 
        success: true, 
        message: `IP ${ip} has been blocked`,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        error: 'Failed to block IP',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  app.post('/api/admin/firewall/unblock-ip', apiRateLimit, (req, res) => {
    const { ip } = req.body;
    if (!ip) {
      return res.status(400).json({ error: 'IP address is required' });
    }

    try {
      unblockIP(ip);
      res.json({ 
        success: true, 
        message: `IP ${ip} has been unblocked`,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ 
        error: 'Failed to unblock IP',
        message: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Apply authentication rate limiting to login/auth endpoints
  app.use('/api/auth', authRateLimit);
  app.use('/api/login', authRateLimit);
  app.use('/api/signup', authRateLimit);

  // Apply API rate limiting to all API routes
  app.use('/api', apiRateLimit);
  
  // Health check endpoint  
  app.get("/api/health", (req, res) => {
    console.log('Health check endpoint hit');
    res.setHeader('Content-Type', 'application/json');
    res.json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      services: {
        deepseek: !!process.env.DEEPSEEK_API_KEY,
        stripe: !!process.env.STRIPE_SECRET_KEY,
        database: !!process.env.DATABASE_URL,
        email: !!(process.env.GMAIL_USER && process.env.GMAIL_PASS)
      },
      routes: "API routes are working"
    });
  });

  // Email verification endpoints
  app.post("/api/verify-email", async (req, res) => {
    try {
      const validatedData = emailVerificationSchema.parse(req.body);
      const { email, verificationCode } = validatedData;

      // Get user by email
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check if code matches and hasn't expired
      if (user.emailVerificationCode !== verificationCode) {
        return res.status(400).json({ error: "Invalid verification code" });
      }

      if (user.verificationCodeExpiry && user.verificationCodeExpiry < new Date()) {
        return res.status(400).json({ error: "Verification code has expired" });
      }

      // Update user as verified and clear verification code
      const updatedUser = await storage.updateUser(user.id, {
        isEmailVerified: true,
        emailVerificationCode: undefined,
        verificationCodeExpiry: undefined
      });

      // Send welcome email
      await emailService.sendWelcomeEmail(email, user.username, user.wantsPromotionalEmails);

      res.json({ 
        success: true, 
        message: "Email verified successfully",
        user: { ...updatedUser, passwordHash: undefined } // Don't return password hash
      });
    } catch (error) {
      console.error('Email verification error:', error);
      res.status(500).json({ error: "Failed to verify email" });
    }
  });

  app.post("/api/resend-verification", async (req, res) => {
    try {
      const validatedData = resendVerificationSchema.parse(req.body);
      const { email } = validatedData;

      // Get user by email
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (user.isEmailVerified) {
        return res.status(400).json({ error: "Email already verified" });
      }

      // Generate new verification code
      const verificationCode = emailService.generateVerificationCode();
      const verificationCodeExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Update user with new code
      await storage.updateUser(user.id, {
        emailVerificationCode: verificationCode,
        verificationCodeExpiry
      });

      // Send verification email
      await emailService.sendVerificationEmail(email, verificationCode, user.username);

      res.json({ 
        success: true, 
        message: "Verification code sent successfully" 
      });
    } catch (error) {
      console.error('Resend verification error:', error);
      res.status(500).json({ error: "Failed to resend verification code" });
    }
  });

  app.post("/api/signup-with-verification", async (req, res) => {
    try {
      const validatedData = signUpSchema.parse(req.body);
      const { username, email, password, wantsPromotionalEmails } = validatedData;

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: "User already exists with this email" });
      }

      // Generate verification code
      const verificationCode = emailService.generateVerificationCode();
      const verificationCodeExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Create user with verification fields
      const newUser = await storage.createUser({
        username,
        email,
        password,
        fullName: req.body.fullName,
        address: req.body.address,
        location: req.body.location,
        farmType: req.body.farmType,
        userType: 'home', // Default to home user
        isEmailVerified: false,
        emailVerificationCode: verificationCode,
        verificationCodeExpiry,
        wantsPromotionalEmails
      });

      // Send verification email
      await emailService.sendVerificationEmail(email, verificationCode, username);

      res.json({ 
        success: true, 
        message: "Account created successfully. Please check your email for verification code.",
        user: { ...newUser, passwordHash: undefined, emailVerificationCode: undefined } // Don't return sensitive data
      });
    } catch (error) {
      console.error('Signup with verification error:', error);
      res.status(500).json({ error: "Failed to create account" });
    }
  });
  
  // Crop Advisory endpoint (dual routes for compatibility)
  app.post("/api/crop-advisor", async (req, res) => {
    try {
      console.log('Crop advisor endpoint hit with body:', req.body);
      res.setHeader('Content-Type', 'application/json');
      
      // More flexible validation for different frontend request formats
      const validatedData = {
        cropType: req.body.cropType || req.body.question?.match(/grow (\w+)/)?.[1] || 'general crop',
        soilType: req.body.soilType,
        fieldSize: req.body.fieldSize,
        gardenSize: req.body.gardenSize,
        conditions: req.body.conditions,
        question: req.body.question
      };
      console.log('Validated data:', validatedData);
      
      // Check if user has premium subscription
      const isPremium = req.body.isPremium || false;
      
      try {
        // Get AI recommendation with premium model if available
        const recommendation = await getCropAdvice({
          cropType: validatedData.cropType,
          soilType: validatedData.soilType || undefined,
          fieldSize: validatedData.fieldSize || undefined,
          gardenSize: validatedData.gardenSize || undefined,
          userType: validatedData.fieldSize !== undefined ? 'commercial' : 'home', // Detect user type from field presence
          farmType: req.body.farmType || 'general', // Include specific farm type
          location: typeof validatedData.conditions === 'object' && validatedData.conditions ? (validatedData.conditions as any).location : undefined,
          isPremium: isPremium
        });
        console.log('AI recommendation received');

        // Save to storage
        const advisory = await storage.createCropAdvisory({
          ...validatedData,
          recommendation
        } as any);

        console.log('Advisory saved to storage');
        res.json(advisory);
      } catch (aiError: any) {
        console.error('AI service error:', aiError);
        
        // Provide fallback response
        const fallbackRecommendation = `Based on growing ${validatedData.cropType} in ${validatedData.gardenSize || 'your space'}, here are some general recommendations:

🌱 **Getting Started**: Choose a sunny location with well-draining soil
⏰ **Best Timing**: Plant after the last frost in your area
🌿 **Soil Prep**: Add compost or organic matter to improve soil quality
💡 **Care Tips**: Water consistently but avoid overwatering
⚠️ **Watch For**: Common pests and diseases in your area
🏡 **Success Tips**: Start with quality seeds or seedlings from trusted sources

*Note: This is a general guide. For personalized AI analysis, please ensure proper API configuration.*`;

        const advisory = await storage.createCropAdvisory({
          ...validatedData,
          recommendation: fallbackRecommendation
        } as any);

        res.json(advisory);
      }
    } catch (error: any) {
      console.error("Crop advisor error:", error);
      
      // Handle OpenAI quota exceeded with demo response
      if (error.status === 429 || error.code === 'insufficient_quota') {
        const demoAdvice = `Demo Response for ${req.body.cropType || 'your crop'}:

Based on your ${req.body.gardenSize ? 'garden' : 'field'} setup, here are key recommendations:

🌱 **Planting**: Plant ${req.body.cropType || 'crops'} in well-draining soil with 6-8 hours of sunlight daily.

💧 **Watering**: Water deeply 2-3 times per week, keeping soil consistently moist but not waterlogged.

🌿 **Fertilizing**: Use balanced fertilizer (10-10-10) monthly during growing season.

⚠️ **Common Issues**: Watch for pests and diseases. Remove affected leaves immediately.

📅 **Timeline**: Expect harvest in 70-90 days from planting date.

*This is a demo response. For full AI analysis, premium subscription required.*`;

        try {
          const advisory = await storage.createCropAdvisory({
            ...req.body,
            recommendation: demoAdvice
          });
          return res.json(advisory);
        } catch (dbError) {
          console.error("Database error:", dbError);
        }
      }
      
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to generate crop advice" 
      });
    }
  });

  app.post("/api/crop-advisory", async (req, res) => {
    try {
      console.log('Crop advisory endpoint hit with body:', req.body);
      res.setHeader('Content-Type', 'application/json');
      
      // More flexible validation for different frontend request formats
      const validatedData = {
        cropType: req.body.cropType || req.body.question?.match(/grow (\w+)/)?.[1] || 'general crop',
        soilType: req.body.soilType,
        fieldSize: req.body.fieldSize,
        gardenSize: req.body.gardenSize,
        conditions: req.body.conditions,
        question: req.body.question
      };
      console.log('Validated data:', validatedData);
      
      // Check if user has premium subscription
      const isPremium = req.body.isPremium || false;
      
      try {
        // Get AI recommendation with premium model if available
        const recommendation = await getCropAdvice({
          cropType: validatedData.cropType,
          soilType: validatedData.soilType || undefined,
          fieldSize: validatedData.fieldSize || undefined,
          gardenSize: validatedData.gardenSize || undefined,
          userType: validatedData.fieldSize !== undefined ? 'commercial' : 'home', // Detect user type from field presence
          farmType: req.body.farmType || 'general', // Include specific farm type
          location: typeof validatedData.conditions === 'object' && validatedData.conditions ? (validatedData.conditions as any).location : undefined,
          isPremium: isPremium
        });
        console.log('AI recommendation received');

        // Save to storage
        const advisory = await storage.createCropAdvisory({
          ...validatedData,
          recommendation
        } as any);

        console.log('Advisory saved to storage');
        res.json(advisory);
      } catch (aiError: any) {
        console.error('AI service error:', aiError);
        
        // Provide fallback response
        const fallbackRecommendation = `Based on growing ${validatedData.cropType} in ${validatedData.gardenSize || 'your space'}, here are some general recommendations:

🌱 **Getting Started**: Choose a sunny location with well-draining soil
⏰ **Best Timing**: Plant after the last frost in your area
🌿 **Soil Prep**: Add compost or organic matter to improve soil quality
💡 **Care Tips**: Water consistently but avoid overwatering
⚠️ **Watch For**: Common pests and diseases in your area
🏡 **Success Tips**: Start with quality seeds or seedlings from trusted sources

*Note: This is a general guide. For personalized AI analysis, please ensure proper API configuration.*`;

        const advisory = await storage.createCropAdvisory({
          ...validatedData,
          recommendation: fallbackRecommendation
        } as any);

        res.json(advisory);
      }
    } catch (error: any) {
      console.error("Crop advisory error:", error);
      
      // Handle OpenAI quota exceeded with demo response
      if (error.status === 429 || error.code === 'insufficient_quota') {
        const demoAdvice = `Demo Response for ${req.body.cropType || 'your crop'}:

Based on your ${req.body.gardenSize ? 'garden' : 'field'} setup, here are key recommendations:

🌱 **Planting**: Plant ${req.body.cropType || 'crops'} in well-draining soil with 6-8 hours of sunlight daily.

💧 **Watering**: Water deeply 2-3 times per week, keeping soil consistently moist but not waterlogged.

🌿 **Fertilizing**: Use balanced fertilizer (10-10-10) every 4-6 weeks during growing season.

🐛 **Pest Control**: Watch for common pests and diseases. Regular inspection helps catch issues early.

📅 **Timing**: ${req.body.gardenSize ? 'For home gardens, plant after last frost date in your area.' : 'For commercial farming, plan planting based on local climate zones.'}

*Note: This is a demo response. For personalized AI advice, please add OpenAI credits to your account.*`;

        // Save demo advisory to database
        try {
          const advisory = await storage.createCropAdvisory({
            ...req.body,
            recommendation: demoAdvice
          });
          return res.json(advisory);
        } catch (dbError) {
          console.error("Database error:", dbError);
        }
      }
      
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
      console.log('Pest detection request received');
      console.log('Request body keys:', Object.keys(req.body));
      console.log('File info:', req.file ? {
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size
      } : 'No file');

      if (!req.file) {
        console.log('No file in request');
        return res.status(400).json({ message: "No image provided" });
      }

      if (!req.file.buffer) {
        console.log('No file buffer');
        return res.status(400).json({ message: "Invalid image file" });
      }

      console.log('Converting image to base64...');
      const base64Image = req.file.buffer.toString('base64');
      
      // Check if user has premium subscription
      const isPremium = req.body.isPremium === 'true' || false;
      console.log('Premium status:', isPremium);
      
      try {
        console.log('Analyzing image with AI...');
        // Include farm type context in pest analysis
        const farmType = req.body.farmType || 'general';
        const analysis = await analyzePestImage(base64Image, isPremium, farmType);
        console.log('AI analysis result:', analysis);
        
        // Save detection result (clean data for Firestore)
        const detectionData: any = {
          userId: req.body.userId || 'demo-user',
          detection: analysis.detection,
          confidence: analysis.confidence / 100, // Store as decimal (0.85)
          treatment: analysis.treatment,
          severity: analysis.severity
        };
        
        console.log('Saving detection to storage...');
        const detection = await storage.createPestDetection(detectionData);
        console.log('Detection saved:', detection);

        res.json({
          id: detection.id,
          userId: detection.userId,
          detection: detection.detection,
          confidence: detection.confidence, // This is already decimal (0.85)
          treatment: detection.treatment,
          severity: detection.severity,
          createdAt: detection.createdAt,
          updatedAt: detection.updatedAt
        });
      } catch (aiError: any) {
        console.error('AI analysis error:', aiError);
        
        // Provide fallback demo response
        const demoResponse = {
          detection: 'Plant Health Analysis Demo',
          confidence: 85,
          treatment: `Based on the uploaded image, here are general plant care recommendations:

• **Check for pests**: Look for small insects, holes in leaves, or sticky substances
• **Examine soil moisture**: Ensure proper drainage and avoid overwatering
• **Light conditions**: Most plants need 6-8 hours of sunlight daily
• **Nutrients**: Consider using balanced fertilizer if growth seems slow
• **Pruning**: Remove any dead or yellowing leaves to promote healthy growth

*Note: This is a demo response. For detailed AI analysis, please ensure proper API configuration.*`,
          severity: 'medium' as const
        };

        const detectionData = {
          userId: req.body.userId || 'demo-user',
          detection: demoResponse.detection,
          confidence: demoResponse.confidence / 100,
          treatment: demoResponse.treatment,
          severity: demoResponse.severity
        };

        const detection = await storage.createPestDetection(detectionData);
        return res.json({
          id: detection.id,
          userId: detection.userId,
          detection: detection.detection,
          confidence: detection.confidence, // This is already decimal (0.85)
          treatment: detection.treatment,
          severity: detection.severity,
          createdAt: detection.createdAt,
          updatedAt: detection.updatedAt
        });
      }
    } catch (error: any) {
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
  // Expense endpoints - GET all expenses (for default user)
  app.get("/api/expenses", async (req, res) => {
    try {
      const expenses = await storage.getExpensesByUser("demo-user");
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch expenses" });
    }
  });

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

  // Expense tracker endpoints (dual routes for compatibility)
  app.get("/api/expense-tracker", async (req, res) => {
    try {
      const expenses = await storage.getExpensesByUser("demo-user");
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch expenses" });
    }
  });

  app.post("/api/expense-tracker", async (req, res) => {
    try {
      const validatedData = insertExpenseSchema.parse(req.body);
      const expense = await storage.createExpense(validatedData);
      res.json(expense);
    } catch (error) {
      res.status(400).json({ message: "Invalid expense data" });
    }
  });

  app.get("/api/expense-tracker/:userId", async (req, res) => {
    try {
      const expenses = await storage.getExpensesByUser(req.params.userId);
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch expenses" });
    }
  });

  app.get("/api/expense-tracker/:userId/:month/:year", async (req, res) => {
    try {
      const month = parseInt(req.params.month);
      const year = parseInt(req.params.year);
      const expenses = await storage.getExpensesByUserAndMonth(req.params.userId, month, year);
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch monthly expenses" });
    }
  });

  // Budget insights endpoint - Enhanced with real AI analysis
  app.post("/api/budget-insights", async (req, res) => {
    try {
      const { expenses, isPremium, farmType } = req.body;
      console.log(`Processing budget insights request: ${expenses?.length} expenses, premium: ${isPremium}, farm type: ${farmType}`);
      
      // Premium users get faster insights with DeepSeek R1 model
      const insights = await generateBudgetInsights(expenses, isPremium || false, farmType || 'general');
      res.json({ insights });
    } catch (error) {
      console.error("Budget insights error:", error);
      res.status(500).json({ message: "Failed to generate insights" });
    }
  });

  // Weather insights endpoint - New AI-powered feature
  app.post("/api/weather-insights", async (req, res) => {
    try {
      const { weatherData, location, isPremium, farmType } = req.body;
      console.log(`Generating AI weather insights for ${location}, farm type: ${farmType}`);
      
      const insights = await generateWeatherInsights(weatherData, location, isPremium || false, farmType || 'general');
      res.json({ insights });
    } catch (error) {
      console.error("Weather insights error:", error);
      res.status(500).json({ message: "Failed to generate weather insights" });
    }
  });

  // Marketplace recommendations endpoint - New AI-powered feature
  app.post("/api/marketplace-recommendations", async (req, res) => {
    try {
      const { userProfile, isPremium, farmType } = req.body;
      console.log(`Generating AI marketplace recommendations for user, farm type: ${farmType}`);
      
      const recommendations = await generateMarketplaceRecommendations(userProfile, isPremium || false, farmType || 'general');
      res.json({ recommendations });
    } catch (error) {
      console.error("Marketplace recommendations error:", error);
      res.status(500).json({ message: "Failed to generate recommendations" });
    }
  });

  // Subscription endpoint
  app.post('/api/create-subscription', async (req, res) => {
    try {
      const { userId, discountCode } = req.body;
      console.log('Request body:', req.body);
      
      // For demo purposes, create a test subscription
      // In production, you'd get user details from the database
      const customer = await stripe.customers.create({
        email: 'demo@agroai.com',
        name: 'Demo User',
      });

      // Use existing product/price or create new ones
      let priceId = 'price_1RrYourExistingPriceId'; // Replace with your actual price ID from Stripe Dashboard
      
      // If you don't have a price created, create one dynamically
      try {
        await stripe.prices.retrieve(priceId);
      } catch {
        // Create product and price if they don't exist
        const product = await stripe.products.create({
          name: 'AgroIntel Premium',
          description: 'Premium agricultural AI features with advanced insights'
        });

        const price = await stripe.prices.create({
          currency: 'usd',
          unit_amount: 1500, // $15.00 in cents
          recurring: {
            interval: 'month',
          },
          product: product.id,
        });
        priceId = price.id;
      }

      // Prepare subscription options
      const subscriptionOptions: any = {
        customer: customer.id,
        items: [{
          price: priceId,
        }],
        payment_behavior: 'default_incomplete',
        payment_settings: { save_default_payment_method: 'on_subscription' },
        expand: ['latest_invoice.payment_intent'],
        trial_period_days: 14, // 2-week free trial
      };

      // Check for 100% discount codes first
      let is100PercentOff = false;
      console.log('Received discount code:', discountCode);
      if (discountCode) {
        // Check our custom codes first
        if (discountCode.toUpperCase() === 'FREE100') {
          console.log('FREE100 code detected!');
          is100PercentOff = true;
        } else {
          // Check Stripe coupons
          try {
            const coupon = await stripe.coupons.retrieve(discountCode.toUpperCase());
            if (coupon && coupon.valid) {
              subscriptionOptions.coupon = coupon.id;
              if (coupon.percent_off === 100) {
                is100PercentOff = true;
              }
            }
          } catch (couponError) {
            console.log('Coupon not found in Stripe, proceeding without discount');
          }
        }
      }

      // For 100% off, create a subscription that's immediately active
      if (is100PercentOff) {
        console.log('Creating 100% free subscription for code:', discountCode);
        
        // For custom FREE100 code, create a completely free price
        if (discountCode?.toUpperCase() === 'FREE100') {
          // Create a $0 price for the free subscription
          const freePrice = await stripe.prices.create({
            currency: 'usd',
            unit_amount: 0, // $0.00
            recurring: {
              interval: 'month',
            },
            product: (await stripe.products.retrieve((await stripe.prices.retrieve(priceId)).product as string)).id,
          });

          const freeSubscription = await stripe.subscriptions.create({
            customer: customer.id,
            items: [{
              price: freePrice.id,
            }],
          });

          console.log('100% Free subscription created:', freeSubscription.id);
          
          res.send({
            subscriptionId: freeSubscription.id,
            clientSecret: null, // No payment needed
            isTrialSetup: false,
            isFree: true,
          });
          return;
        } else {
          // For Stripe coupons with 100% off
          const freeSubscription = await stripe.subscriptions.create({
            customer: customer.id,
            items: [{
              price: priceId,
            }],
            discounts: subscriptionOptions.coupon ? [{ coupon: subscriptionOptions.coupon }] : undefined,
          });

          console.log('Free subscription with coupon created:', freeSubscription.id);
          
          res.send({
            subscriptionId: freeSubscription.id,
            clientSecret: null, // No payment needed
            isTrialSetup: false,
            isFree: true,
          });
          return;
        }
      }

      const subscription = await stripe.subscriptions.create(subscriptionOptions);

      const invoice = subscription.latest_invoice as any;
      const paymentIntent = invoice?.payment_intent;

      console.log('Subscription created:', subscription.id);
      console.log('Payment Intent:', paymentIntent?.id);
      console.log('Client Secret:', paymentIntent?.client_secret);

      if (!paymentIntent?.client_secret) {
        // If no payment intent (due to trial), create a setup intent for future payments
        const setupIntent = await stripe.setupIntents.create({
          customer: customer.id,
          payment_method_types: ['card'],
          usage: 'off_session',
        });

        res.send({
          subscriptionId: subscription.id,
          clientSecret: setupIntent.client_secret,
          isTrialSetup: true,
        });
      } else {
        res.send({
          subscriptionId: subscription.id,
          clientSecret: paymentIntent.client_secret,
          isTrialSetup: false,
        });
      }
    } catch (error: any) {
      console.error('Subscription error:', error);
      return res.status(400).send({ error: { message: error.message } });
    }
  });

  // REAL MARKETPLACE - User-generated listings only
  app.get("/api/marketplace/items", async (req, res) => {
    try {
      const items = await storage.getMarketplaceItems();
      res.json(items);
    } catch (error: any) {
      console.error("Error fetching marketplace items:", error);
      res.status(500).json({ message: "Failed to fetch marketplace items" });
    }
  });

  // Create new marketplace listing (real users only)
  app.post("/api/marketplace/items", async (req, res) => {
    try {
      const validatedData = insertMarketplaceItemSchema.parse(req.body);
      const item = await storage.createMarketplaceItem(validatedData);
      
      res.status(201).json(item);
    } catch (error: any) {
      console.error("Error creating marketplace item:", error);
      if (error.name === 'ZodError') {
        res.status(400).json({ message: "Invalid input data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create marketplace item" });
      }
    }
  });

  // Get single marketplace item with view tracking
  app.get("/api/marketplace/items/:id", async (req, res) => {
    try {
      const item = await storage.getMarketplaceItemById(req.params.id);
      if (!item) {
        return res.status(404).json({ message: "Item not found" });
      }
      
      // Track view
      await storage.updateMarketplaceItemViews(req.params.id);
      
      res.json(item);
    } catch (error: any) {
      console.error("Error fetching marketplace item:", error);
      res.status(500).json({ message: "Failed to fetch marketplace item" });
    }
  });

  // Get user's marketplace listings
  app.get("/api/marketplace/my-items/:userId", async (req, res) => {
    try {
      const items = await storage.getMarketplaceItemsByUser(req.params.userId);
      res.json(items);
    } catch (error: any) {
      console.error("Error fetching user's marketplace items:", error);
      res.status(500).json({ message: "Failed to fetch your listings" });
    }
  });

  // Create marketplace inquiry (real buyer interest)
  app.post("/api/marketplace/inquiries", async (req, res) => {
    try {
      const validatedData = insertMarketplaceInquirySchema.parse(req.body);
      const inquiry = await storage.createMarketplaceInquiry(validatedData);
      
      res.status(201).json(inquiry);
    } catch (error: any) {
      console.error("Error creating marketplace inquiry:", error);
      if (error.name === 'ZodError') {
        res.status(400).json({ message: "Invalid input data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to send inquiry" });
      }
    }
  });

  // User profile endpoints
  app.get("/api/users/:userId", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error: any) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ message: "Failed to fetch user profile" });
    }
  });

  app.put("/api/users/:userId", async (req, res) => {
    try {
      const updatedUser = await storage.updateUser(req.params.userId, req.body);
      res.json(updatedUser);
    } catch (error: any) {
      console.error("Error updating user profile:", error);
      res.status(500).json({ message: "Failed to update user profile" });
    }
  });

  // Legacy marketplace endpoint for backward compatibility
  app.get("/api/marketplace", async (req, res) => {
    try {
      const items = await storage.getMarketplaceItems();
      res.json(items);
    } catch (error: any) {
      console.error("Error fetching marketplace items:", error);
      res.status(500).json({ message: "Failed to fetch marketplace items" });
    }
  });

  // User registration endpoint for marketplace access
  app.post("/api/register", async (req, res) => {
    try {
      const { username, email, userType } = req.body;
      
      if (!username || !email || !userType) {
        return res.status(400).json({ message: "Username, email, and user type are required" });
      }

      const user = registerUser({
        username,
        email,
        userType: userType as 'commercial' | 'home',
        isVerified: true, // Auto-verify for demo
      });

      res.json({ 
        message: "Successfully registered for AgroIntel marketplace access!",
        user: {
          id: user.id,
          username: user.username,
          userType: user.userType,
          agrointelMemberId: user.agrointelMemberId,
        }
      });
    } catch (error: any) {
      console.error("User registration error:", error);
      res.status(500).json({ message: "Registration failed: " + error.message });
    }
  });

  // Crop chat endpoint
  app.post("/api/chat/crop-advice", async (req, res) => {
    try {
      const { messages, userId, userType, farmType } = req.body;
      
      // Get the last user message
      const lastMessage = messages[messages.length - 1];
      if (!lastMessage || lastMessage.role !== 'user') {
        return res.status(400).json({ message: "Invalid message format" });
      }

      // Import getCropChatResponse dynamically to avoid build errors
      const { getCropChatResponse } = await import("./services/crop-chat");
      const response = await getCropChatResponse(lastMessage.content, userType, messages, farmType || 'general');
      
      res.json({ response });
    } catch (error: any) {
      console.error("Crop chat error:", error);
      res.status(500).json({ message: "Error generating response: " + error.message });
    }
  });

  // Financial advisor endpoint
  app.post("/api/financial-advisor", async (req, res) => {
    try {
      const validatedData = insertFinancialPlanSchema.parse(req.body);
      
      // Check if user has premium subscription
      const isPremium = req.body.isPremium || false;
      
      // Get AI financial advice (premium gets faster DeepSeek R1 model)
      const advice = await getFinancialAdvice(validatedData, isPremium);
      
      // Save financial plan with advice
      const plan = await storage.createFinancialPlan({
        ...validatedData,
        advice: JSON.stringify(advice)
      } as any);

      res.json({ plan, advice });
    } catch (error: any) {
      console.error("Financial advisor error:", error);
      
      // Fallback financial advice
      const fallbackAdvice = {
        budgetRecommendation: "Focus on tracking all expenses and reducing unnecessary costs. Build an emergency fund equal to 3-6 months of expenses.",
        savingsStrategy: "Start with saving 10% of income automatically. Increase savings rate by 1% every 3 months until reaching 20%.",
        investmentAdvice: "Begin with low-cost index funds. Consider agricultural sector investments if comfortable with higher risk.",
        riskAssessment: "Farming involves seasonal income variations. Maintain larger emergency funds than typical recommendations.",
        monthlyPlan: {
          income: parseFloat(req.body.currentIncome) || 0,
          expenses: parseFloat(req.body.expectedExpenses) || 0,
          savings: parseFloat(req.body.monthlyBudget) || 0,
          emergency: Math.max((parseFloat(req.body.expectedExpenses) || 0) * 0.1, 100),
          investment: Math.max((parseFloat(req.body.currentIncome) || 0) * 0.05, 0)
        },
        priority: 'medium' as const
      };

      res.json({ advice: fallbackAdvice });
    }
  });

  // Weather Analysis endpoint
  app.post("/api/weather-analysis", async (req, res) => {
    try {
      const { cropType, location, userType, unitSystem } = req.body;
      
      if (!cropType) {
        return res.status(400).json({ message: "Crop type is required" });
      }

      // Check if user has premium subscription
      const isPremium = req.body.isPremium || false;
      
      const analysis = await analyzeWeatherForCrops(
        cropType,
        location || "General Region",
        userType || 'commercial',
        unitSystem || 'metric',
        isPremium
      );
      
      res.json({ analysis });
    } catch (error: any) {
      console.error("Weather analysis error:", error);
      res.status(500).json({ message: "Error analyzing weather: " + error.message });
    }
  });

  // User profile update endpoint
  app.post("/api/user/profile", async (req, res) => {
    try {
      const { userId, firstName, lastName, email, location, farmType, experience, interests } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: "User ID is required" });
      }
      
      // For demo purposes, we'll return success since we're using localStorage
      // In production, this would update the database
      const updatedProfile = {
        userId,
        firstName,
        lastName,
        email,
        location,
        preferences: {
          farmType,
          experience,
          interests
        },
        updatedAt: new Date().toISOString()
      };
      
      res.json({ 
        success: true, 
        message: "Profile updated successfully",
        profile: updatedProfile 
      });
    } catch (error: any) {
      console.error("Profile update error:", error);
      res.status(500).json({ message: "Failed to update profile: " + error.message });
    }
  });

  // Discount code validation endpoint with Stripe integration
  app.post("/api/validate-discount", async (req, res) => {
    try {
      const { code } = req.body;
      
      if (!code || typeof code !== 'string') {
        return res.status(400).json({ message: "Discount code is required" });
      }
      
      const upperCode = code.toUpperCase();
      console.log("Validating discount code with Stripe:", code);
      
      // Check if it's a Stripe coupon first (use uppercase for coupons)
      try {
        const coupon = await stripe.coupons.retrieve(upperCode);
        
        if (coupon && coupon.valid) {
          return res.json({
            code: coupon.id,
            discountPercent: coupon.percent_off || Math.round((1 - ((coupon.amount_off || 0) / 1500)) * 100),
            description: coupon.name || `${coupon.percent_off || Math.round((1 - ((coupon.amount_off || 0) / 1500)) * 100)}% off`,
            valid: true,
            stripeId: coupon.id
          });
        }
      } catch (stripeError: any) {
        console.log("Stripe coupon not found, trying promotion code:", stripeError.message);
      }

      // Check if it's a Stripe promotion code (use original case for promo codes)
      try {
        const promotionCode = await stripe.promotionCodes.retrieve(code);
        
        if (promotionCode && promotionCode.active && promotionCode.coupon) {
          const coupon = promotionCode.coupon;
          return res.json({
            code: promotionCode.code,
            discountPercent: coupon.percent_off || Math.round((1 - ((coupon.amount_off || 0) / 1500)) * 100),
            description: coupon.name || `${coupon.percent_off || Math.round((1 - ((coupon.amount_off || 0) / 1500)) * 100)}% off`,
            valid: true,
            stripeId: promotionCode.id,
            stripeCouponId: coupon.id
          });
        }
      } catch (promoError: any) {
        console.log("Stripe promotion code not found:", promoError.message);
      }

      // === ADD YOUR CUSTOM CODES HERE ===
      // Example working codes (you can add more here):
      if (upperCode === 'WELCOME25') {
        return res.json({
          code: 'WELCOME25',
          discountPercent: 25,
          description: '25% off welcome discount',
          valid: true
        });
      }

      // 100% off test code
      if (upperCode === 'FREE100') {
        return res.json({
          code: 'FREE100',
          discountPercent: 100,
          description: '100% off - completely free!',
          valid: true
        });
      }
      
      // Add more custom codes here:
      // if (upperCode === 'YOURCODE30') {
      //   return res.json({
      //     code: 'YOURCODE30',
      //     discountPercent: 30,
      //     description: '30% off special offer',
      //     valid: true
      //   });
      // }
      
      return res.status(404).json({ message: "Invalid discount code" });
    } catch (error: any) {
      console.error("Validate discount code error:", error);
      res.status(500).json({ message: "Error validating discount code: " + error.message });
    }
  });

  // Create discount code endpoint (creates Stripe coupon)
  app.post("/api/discount-codes", async (req, res) => {
    try {
      const { code, discountPercent, description, expiresAt, usageLimit, userId } = req.body;
      
      if (!code || !discountPercent || !description) {
        return res.status(400).json({ message: "Code, discount percent, and description are required" });
      }
      
      const upperCode = code.toUpperCase();
      
      // Create coupon in Stripe
      const stripeCoupon = await stripe.coupons.create({
        id: upperCode,
        percent_off: Number(discountPercent),
        name: description,
        duration: 'forever', // Can be 'once', 'repeating', or 'forever'
        max_redemptions: usageLimit ? Number(usageLimit) : undefined,
        redeem_by: expiresAt ? Math.floor(new Date(expiresAt).getTime() / 1000) : undefined,
      });
      
      console.log('Created Stripe coupon:', stripeCoupon);
      
      res.json({
        id: stripeCoupon.id,
        code: stripeCoupon.id,
        discountPercent: stripeCoupon.percent_off,
        description: stripeCoupon.name,
        expiresAt: stripeCoupon.redeem_by ? new Date(stripeCoupon.redeem_by * 1000) : null,
        usageLimit: stripeCoupon.max_redemptions,
        createdAt: new Date(stripeCoupon.created * 1000),
        isActive: stripeCoupon.valid,
        stripeId: stripeCoupon.id
      });
    } catch (error: any) {
      console.error("Create Stripe coupon error:", error);
      if (error.code === 'resource_already_exists') {
        return res.status(400).json({ message: "Discount code already exists in Stripe" });
      }
      res.status(500).json({ message: "Error creating discount code: " + error.message });
    }
  });

  // Get all discount codes endpoint (admin only)
  app.get("/api/discount-codes", async (req, res) => {
    try {
      const discountCodes = await storage.getAllDiscountCodes();
      res.json(discountCodes);
    } catch (error: any) {
      console.error("Get discount codes error:", error);
      res.status(500).json({ message: "Error fetching discount codes: " + error.message });
    }
  });

  // Commodity Markets endpoint
  app.get("/api/commodity-markets", async (req, res) => {
    try {
      const category = req.query.category as string || 'grains';
      
      // Demo commodity data - in production, this would fetch from a real commodity API
      const commodityData = {
        grains: [
          {
            symbol: "CBOT:ZW",
            name: "Wheat",
            price: 645.25,
            change: 12.75,
            changePercent: 2.02,
            unit: "bushel",
            lastUpdate: new Date().toISOString(),
            high52Week: 892.50,
            low52Week: 543.75,
            volume: 45632
          },
          {
            symbol: "CBOT:ZC",
            name: "Corn",
            price: 435.50,
            change: -8.25,
            changePercent: -1.86,
            unit: "bushel",
            lastUpdate: new Date().toISOString(),
            high52Week: 587.25,
            low52Week: 398.75,
            volume: 89247
          },
          {
            symbol: "CBOT:ZR",
            name: "Rice",
            price: 16.82,
            change: 0.47,
            changePercent: 2.87,
            unit: "cwt",
            lastUpdate: new Date().toISOString(),
            high52Week: 19.95,
            low52Week: 13.42,
            volume: 12543
          },
          {
            symbol: "CBOT:ZO",
            name: "Oats",
            price: 387.25,
            change: -5.50,
            changePercent: -1.40,
            unit: "bushel",
            lastUpdate: new Date().toISOString(),
            high52Week: 456.75,
            low52Week: 298.50,
            volume: 3421
          }
        ],
        oilseeds: [
          {
            symbol: "CBOT:ZS",
            name: "Soybeans",
            price: 1247.75,
            change: 23.50,
            changePercent: 1.92,
            unit: "bushel",
            lastUpdate: new Date().toISOString(),
            high52Week: 1687.25,
            low52Week: 1089.75,
            volume: 67432
          },
          {
            symbol: "CBOT:ZL",
            name: "Soybean Oil",
            price: 47.32,
            change: -1.24,
            changePercent: -2.55,
            unit: "lb",
            lastUpdate: new Date().toISOString(),
            high52Week: 65.87,
            low52Week: 41.23,
            volume: 34521
          },
          {
            symbol: "ICE:RS",
            name: "Canola",
            price: 587.40,
            change: 8.90,
            changePercent: 1.54,
            unit: "tonne",
            lastUpdate: new Date().toISOString(),
            high52Week: 742.50,
            low52Week: 498.25,
            volume: 15632
          }
        ],
        livestock: [
          {
            symbol: "CME:LC",
            name: "Live Cattle",
            price: 182.45,
            change: 2.15,
            changePercent: 1.19,
            unit: "cwt",
            lastUpdate: new Date().toISOString(),
            high52Week: 194.75,
            low52Week: 158.25,
            volume: 23451
          },
          {
            symbol: "CME:LH",
            name: "Lean Hogs",
            price: 78.92,
            change: -1.87,
            changePercent: -2.31,
            unit: "cwt",
            lastUpdate: new Date().toISOString(),
            high52Week: 95.25,
            low52Week: 65.40,
            volume: 18234
          }
        ],
        dairy: [
          {
            symbol: "CME:DA",
            name: "Class III Milk",
            price: 18.75,
            change: 0.32,
            changePercent: 1.74,
            unit: "cwt",
            lastUpdate: new Date().toISOString(),
            high52Week: 24.50,
            low52Week: 15.25,
            volume: 8934
          }
        ],
        softs: [
          {
            symbol: "ICE:CT",
            name: "Cotton",
            price: 72.84,
            change: -0.95,
            changePercent: -1.29,
            unit: "lb",
            lastUpdate: new Date().toISOString(),
            high52Week: 89.75,
            low52Week: 64.25,
            volume: 12847
          },
          {
            symbol: "ICE:SB",
            name: "Sugar",
            price: 19.47,
            change: 0.28,
            changePercent: 1.46,
            unit: "lb",
            lastUpdate: new Date().toISOString(),
            high52Week: 26.35,
            low52Week: 17.89,
            volume: 45621
          }
        ]
      };

      const prices = commodityData[category as keyof typeof commodityData] || [];
      
      // Generate AI insights based on current market trends
      const insights = await generateMarketInsights(prices, category);

      res.json({
        category,
        prices,
        insights,
        lastUpdate: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error fetching commodity data:", error);
      res.status(500).json({ error: "Failed to fetch commodity data" });
    }
  });

  // Commodity News endpoint
  app.get("/api/commodity-news", async (req, res) => {
    try {
      // Demo news data - in production, this would fetch from agriculture news APIs
      const news = [
        {
          id: "1",
          title: "Global Wheat Prices Rise on Supply Concerns",
          summary: "Wheat futures climbed 2% today as drought conditions in major producing regions raise concerns about global supply. Traders are closely monitoring weather patterns in the US Great Plains and Australia.",
          date: new Date().toISOString(),
          source: "Agricultural Market Report"
        },
        {
          id: "2", 
          title: "Corn Demand Softens as Ethanol Production Slows",
          summary: "Corn prices declined amid reports of reduced ethanol production capacity. Lower fuel demand and increased regulatory pressure are contributing to the downturn in corn-based ethanol production.",
          date: new Date(Date.now() - 86400000).toISOString(),
          source: "Commodity Weekly"
        },
        {
          id: "3",
          title: "Soybean Export Sales Show Strong Weekly Gains",
          summary: "USDA reported strong weekly export sales for soybeans, with China leading purchases. The positive export momentum is supporting soybean futures despite concerns about South American competition.",
          date: new Date(Date.now() - 172800000).toISOString(),
          source: "Farm Bureau News"
        }
      ];

      res.json({
        news,
        lastUpdate: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error fetching commodity news:", error);
      res.status(500).json({ error: "Failed to fetch commodity news" });
    }
  });

  // Register ecosystem routes
  registerEcosystemRoutes(app);

  const httpServer = createServer(app);
  return httpServer;
}

// AI function to generate market insights
async function generateMarketInsights(prices: any[], category: string): Promise<string> {
  try {
    if (!process.env.DEEPSEEK_API_KEY) {
      return "AI market insights require DeepSeek API configuration. Please contact support to enable this feature.";
    }

    const priceData = prices.map(p => `${p.name}: $${p.price}/${p.unit} (${p.changePercent > 0 ? '+' : ''}${p.changePercent.toFixed(2)}%)`).join(', ');
    
    const prompt = `As an agricultural market analyst, analyze these current ${category} commodity prices and provide a brief insight (2-3 sentences) for farmers:

Current prices: ${priceData}

Focus on:
- Key trends affecting farmers
- Potential selling/buying opportunities
- Brief market outlook

Keep it practical and farmer-friendly.`;

    // Use DeepSeek AI directly for market insights
    const response = await deepseek.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: "You are an experienced agricultural market analyst. Provide brief, practical insights for farmers in 2-3 sentences. Be conversational and helpful."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 200,
      temperature: 0.7
    });
    
    const insightText = response.choices[0].message.content;
    
    return insightText || "Market analysis temporarily unavailable. Check back for AI-powered insights.";
  } catch (error) {
    console.error("Error generating market insights:", error);
    return "Market insights will be generated based on current commodity trends and price movements.";
  }
}
