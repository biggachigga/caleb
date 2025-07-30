import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.VITE_OPENAI_API_KEY || ""
});

export interface CropAdvisoryRequest {
  cropType: string;
  soilType?: string;
  fieldSize?: number;
  gardenSize?: string;
  userType: 'commercial' | 'home';
  location?: string;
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

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert agricultural advisor with decades of experience in both commercial farming and home gardening. Provide practical, actionable advice based on best practices."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 500,
      temperature: 0.7
    });

    return response.choices[0].message.content || "Unable to generate advice at this time.";
  } catch (error) {
    console.error("Error getting crop advice:", error);
    throw new Error("Failed to generate crop advice. Please check your API configuration.");
  }
}

export async function analyzePestImage(base64Image: string): Promise<PestDetectionResult> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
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
      max_tokens: 300
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      detection: result.detection || "Unable to identify issue",
      confidence: Math.max(0, Math.min(100, result.confidence || 0)),
      treatment: result.treatment || "Consult with local agricultural extension office",
      severity: ['low', 'medium', 'high'].includes(result.severity) ? result.severity : 'medium'
    };
  } catch (error) {
    console.error("Error analyzing pest image:", error);
    throw new Error("Failed to analyze image. Please ensure the image is clear and try again.");
  }
}

export async function generateBudgetInsights(expenses: Array<{category: string, amount: number}>): Promise<BudgetInsight[]> {
  try {
    const expenseData = expenses.map(e => `${e.category}: $${e.amount}`).join(', ');
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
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
      max_tokens: 400
    });

    const result = JSON.parse(response.choices[0].message.content || '{"insights": []}');
    return result.insights || [];
  } catch (error) {
    console.error("Error generating budget insights:", error);
    return [];
  }
}
