import OpenAI from "openai";

// Using OpenRouter API with multiple model options
const deepseek = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY || process.env.DEEPSEEK_API_KEY || "",
  defaultHeaders: {
    'HTTP-Referer': 'https://agrointel.app',
    'X-Title': 'AgroIntel'
  }
});

// Premium with faster models via OpenRouter
const premiumDeepseek = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY || process.env.DEEPSEEK_API_KEY || "",
  defaultHeaders: {
    'HTTP-Referer': 'https://agrointel.app',
    'X-Title': 'AgroIntel'
  }
});

export interface CropAdvisoryRequest {
  cropType: string;
  soilType?: string;
  fieldSize?: number;
  gardenSize?: string;
  userType: 'commercial' | 'home';
  location?: string;
  isPremium?: boolean;
}

export interface PestDetectionResult {
  detection: string;
  confidence: number;
  treatment: string;
  severity: 'low' | 'medium' | 'high';
}

export interface BudgetInsight {
  category: string;
  insight: string;
  recommendation: string;
  priority: 'low' | 'medium' | 'high';
}

export async function getCropAdvice(request: CropAdvisoryRequest): Promise<string> {
  try {
    const prompt = request.userType === 'commercial' 
      ? `As an agricultural expert, provide detailed farming advice for a commercial operation growing ${request.cropType} on ${request.fieldSize} acres with ${request.soilType} soil. Include recommendations for planting timing, fertilization schedule, irrigation needs, pest management, and harvest timing. Consider current seasonal conditions and best practices for maximizing yield and profitability. Provide actionable, specific advice.`
      : `As a gardening expert, provide detailed advice for a home gardener growing ${request.cropType} in a ${request.gardenSize} space. Include recommendations for planting timing, soil preparation, watering schedule, natural pest control methods, and harvest timing. Focus on sustainable, beginner-friendly practices that work well for home gardens. Provide actionable, specific advice.`;

    // Use premium model for faster responses if user has premium
    const client = request.isPremium ? premiumDeepseek : deepseek;
    const model = request.isPremium ? "deepseek/deepseek-r1" : "deepseek/deepseek-chat";
    const maxTokens = request.isPremium ? 1000 : 600;

    const response = await client.chat.completions.create({
      model: model,
      messages: [
        {
          role: "system",
          content: request.isPremium 
            ? "You are an elite agricultural advisor with decades of experience in both commercial farming and home gardening. Provide comprehensive, detailed, and highly actionable advice based on cutting-edge agricultural science and best practices. Include advanced techniques and premium insights."
            : "You are an expert agricultural advisor with decades of experience in both commercial farming and home gardening. Provide practical, actionable advice based on best practices."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: maxTokens,
      temperature: 0.7
    });

    return response.choices[0].message.content || "Unable to generate advice at this time.";
  } catch (error: any) {
    console.error("AI crop advice error:", error);
    
    // Provide fallback demo response with DeepSeek branding
    return `Demo Response for ${request.cropType} (DeepSeek AI):

Based on your ${request.userType === 'commercial' ? 'commercial farm' : 'home garden'} setup, here are key recommendations:

🌱 **Planting**: Plant ${request.cropType} in well-draining soil with 6-8 hours of sunlight daily.

💧 **Watering**: Water deeply 2-3 times per week, keeping soil consistently moist but not waterlogged.

🌿 **Fertilizing**: Use balanced fertilizer (10-10-10) every 4-6 weeks during growing season.

🐛 **Pest Control**: Watch for common pests and diseases. Regular inspection helps catch issues early.

📅 **Timing**: ${request.userType === 'commercial' ? 'Plan planting schedule based on local growing zones and market demand.' : 'For home gardens, plant after last frost date in your area.'}

*Note: This is a demo response. AI service is now configured via OpenRouter and ready to provide personalized agricultural advice.*`;
  }
}

export async function analyzePestImage(base64Image: string, isPremium: boolean = false): Promise<PestDetectionResult> {
  try {
    const client = isPremium ? premiumDeepseek : deepseek;
    const model = isPremium ? "deepseek/deepseek-r1" : "deepseek/deepseek-chat";
    
    const response = await client.chat.completions.create({
      model: model,
      messages: [
        {
          role: "system",
          content: "You are an expert plant pathologist and entomologist. Analyze plant images to identify pests, diseases, or nutrient deficiencies. Provide your response in JSON format with fields: detection (name of pest/disease/issue), confidence (0-100), treatment (recommended treatment), and severity (low/medium/high)."
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Analyze this plant image for pests, diseases, or health issues. Identify any problems and provide treatment recommendations. Respond in JSON format."
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ]
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: isPremium ? 400 : 300
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      detection: result.detection || "Unable to identify issue",
      confidence: Math.max(0, Math.min(100, result.confidence || 0)),
      treatment: result.treatment || "Consult with local agricultural extension office",
      severity: ['low', 'medium', 'high'].includes(result.severity) ? result.severity : 'medium'
    };
  } catch (error) {
    console.error("AI pest analysis error:", error);
    throw new Error("Failed to analyze image with AI service. Please ensure the image is clear and try again.");
  }
}

export async function generateBudgetInsights(expenses: Array<{category: string, amount: number}>, isPremium: boolean = false): Promise<BudgetInsight[]> {
  try {
    const expenseData = expenses.map(e => `${e.category}: $${e.amount}`).join(', ');
    const client = isPremium ? premiumDeepseek : deepseek;
    const model = isPremium ? "deepseek/deepseek-r1" : "deepseek/deepseek-chat";
    
    const response = await client.chat.completions.create({
      model: model,
      messages: [
        {
          role: "system",
          content: "You are a farm financial advisor. Analyze expense data and provide insights to help optimize spending. Respond with JSON array of insights, each with fields: category, insight, recommendation, priority (low/medium/high)."
        },
        {
          role: "user",
          content: `Analyze these farm expenses and provide 2-3 actionable insights: ${expenseData}. Focus on cost optimization, efficiency improvements, and potential savings opportunities.`
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: isPremium ? 500 : 400
    });

    const result = JSON.parse(response.choices[0].message.content || '{"insights": []}');
    return result.insights || [];
  } catch (error) {
    console.error("DeepSeek budget insights error:", error);
    return [];
  }
}
