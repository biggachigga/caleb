// Import the chat completion function from the deepseek service
async function getChatCompletion(messages: Array<{role: string, content: string}>, isPremium: boolean = false): Promise<string> {
  const model = isPremium ? 'deepseek-r1' : 'deepseek-chat';
  const maxTokens = isPremium ? 2500 : 2000;
  
  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: model,
      messages: messages,
      temperature: 0.7,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) {
    throw new Error(`DeepSeek API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

interface FinancialPlan {
  monthlyBudget: number;
  currentIncome: number;
  expectedExpenses: number;
  savingsGoal: number;
  riskTolerance: 'low' | 'medium' | 'high';
  timeHorizon: number;
  farmType: 'commercial' | 'home';
}

interface FinancialAdvice {
  budgetRecommendation: string;
  savingsStrategy: string;  
  investmentAdvice: string;
  riskAssessment: string;
  monthlyPlan: {
    income: number;
    expenses: number;
    savings: number;
    emergency: number;
    investment: number;
  };
  priority: 'low' | 'medium' | 'high';
}

export async function getFinancialAdvice(plan: FinancialPlan, isPremium: boolean = false): Promise<FinancialAdvice> {
  const surplus = plan.currentIncome - plan.expectedExpenses;
  const savingsRate = plan.currentIncome > 0 ? ((surplus) / plan.currentIncome) * 100 : 0;
  
  const prompt = `You are an expert agricultural financial advisor. Provide comprehensive financial planning advice for a ${plan.farmType} farmer/gardener.

**Financial Profile:**
- Monthly Income: $${plan.currentIncome}
- Monthly Expenses: $${plan.expectedExpenses}
- Monthly Surplus: $${surplus}
- Desired Monthly Savings: $${plan.monthlyBudget}
- Long-term Savings Goal: $${plan.savingsGoal}
- Risk Tolerance: ${plan.riskTolerance}
- Planning Timeline: ${plan.timeHorizon} months
- Farm Type: ${plan.farmType === 'commercial' ? 'Commercial farming operation' : 'Home garden/small-scale'}

**Current Financial Health:**
- Savings Rate: ${savingsRate.toFixed(1)}%
- Financial Status: ${surplus < 0 ? 'Budget deficit' : surplus > plan.monthlyBudget ? 'Exceeding savings goals' : 'Meeting basic savings'}

Provide detailed advice in JSON format with the following structure:
{
  "budgetRecommendation": "Specific budget management advice tailored to their farming type",
  "savingsStrategy": "Actionable savings plan with specific steps",
  "investmentAdvice": "Investment recommendations based on risk tolerance and farming income patterns",
  "riskAssessment": "Assessment of financial risks specific to farming and mitigation strategies",
  "monthlyPlan": {
    "income": ${plan.currentIncome},
    "expenses": [calculated recommended expenses],
    "savings": [recommended monthly savings amount],
    "emergency": [recommended emergency fund contribution],
    "investment": [recommended monthly investment amount]
  },
  "priority": "high/medium/low based on urgency of financial situation"
}

Focus on farming-specific financial advice including:
- Seasonal income fluctuations
- Equipment depreciation and replacement planning
- Crop insurance and risk management
- Tax advantages for agricultural operations
- Emergency funds for weather/market risks
- Investment options suitable for farmers`;

  try {
    const response = await getChatCompletion([
      {
        role: "system",
        content: "You are an expert agricultural financial advisor specializing in farm budgeting and investment planning. Always respond with valid JSON."
      },
      {
        role: "user", 
        content: prompt
      }
    ], isPremium);

    // Parse the JSON response - handle markdown formatting
    let parsedAdvice;
    try {
      // Clean up response - remove markdown code blocks if present
      let cleanResponse = response.trim();
      if (cleanResponse.startsWith('```json')) {
        cleanResponse = cleanResponse.replace(/```json\s*/, '').replace(/```\s*$/, '');
      } else if (cleanResponse.startsWith('```')) {
        cleanResponse = cleanResponse.replace(/```\s*/, '').replace(/```\s*$/, '');
      }
      
      parsedAdvice = JSON.parse(cleanResponse);
      
      // Validate the response structure
      if (!parsedAdvice.budgetRecommendation || !parsedAdvice.savingsStrategy || !parsedAdvice.monthlyPlan) {
        throw new Error('Invalid response structure from AI service');
      }
    } catch (parseError) {
      console.error('JSON parsing error:', parseError);
      console.error('Raw AI response:', response);
      
      // Provide structured fallback advice
      parsedAdvice = {
        budgetRecommendation: `Based on your ${plan.farmType} operation, focus on tracking expenses and building cash reserves. Current savings rate: ${savingsRate.toFixed(1)}%.`,
        savingsStrategy: `Aim to save $${Math.min(surplus * 0.4, plan.monthlyBudget).toFixed(2)} monthly from your $${surplus.toFixed(2)} surplus.`,
        investmentAdvice: `With ${plan.riskTolerance} risk tolerance, consider ${plan.riskTolerance === 'high' ? 'growth investments' : plan.riskTolerance === 'medium' ? 'balanced portfolio' : 'conservative investments'}.`,
        riskAssessment: `${plan.farmType === 'commercial' ? 'Commercial farming faces weather and market risks' : 'Home gardening has lower financial risk but consider seasonal variations'}.`,
        monthlyPlan: {
          income: plan.currentIncome,
          expenses: plan.expectedExpenses,
          savings: Math.min(surplus * 0.4, plan.monthlyBudget),
          emergency: Math.max(plan.expectedExpenses * 0.1, 100),
          investment: Math.max(surplus * 0.3, 0)
        },
        priority: surplus < 0 ? 'high' : surplus > plan.monthlyBudget ? 'low' : 'medium'
      };
    }

    return parsedAdvice;
  } catch (error) {
    console.error('Financial advice generation error:', error);
    
    // Fallback advice based on financial calculations
    const emergencyFund = Math.max(plan.expectedExpenses * 0.1, 100);
    const savings = Math.min(surplus * 0.4, plan.monthlyBudget);
    const investment = Math.max(surplus * 0.3, 0);
    
    return {
      budgetRecommendation: `Based on your ${plan.farmType} operation, focus on controlling variable costs and building cash reserves for seasonal fluctuations. Your current savings rate of ${savingsRate.toFixed(1)}% ${savingsRate < 10 ? 'needs improvement' : 'is healthy'}.`,
      savingsStrategy: `Aim to save $${savings.toFixed(2)} monthly. ${plan.farmType === 'commercial' ? 'Consider setting aside funds during peak season for off-season expenses.' : 'Build a garden emergency fund for unexpected plant replacements or equipment repairs.'}`,
      investmentAdvice: `With ${plan.riskTolerance} risk tolerance, consider ${plan.riskTolerance === 'high' ? 'growth-oriented investments and agricultural ETFs' : plan.riskTolerance === 'medium' ? 'balanced portfolio with some agricultural exposure' : 'conservative investments like CDs and treasury bonds'}.`,
      riskAssessment: `${plan.farmType === 'commercial' ? 'Commercial farming faces weather, market price, and equipment risks. Diversify crops and maintain insurance coverage.' : 'Home gardening has lower financial risk but consider crop failure and seasonal variations in food costs.'}`,
      monthlyPlan: {
        income: plan.currentIncome,
        expenses: plan.expectedExpenses,
        savings: savings,
        emergency: emergencyFund,
        investment: investment
      },
      priority: surplus < 0 ? 'high' : savingsRate < 10 ? 'medium' : 'low'
    };
  }
}