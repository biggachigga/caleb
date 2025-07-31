// Crop chat service using DeepSeek AI
async function getChatCompletion(messages: Array<{role: string, content: string}>): Promise<string> {
  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000,
    }),
  });

  if (!response.ok) {
    throw new Error(`DeepSeek API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export async function getCropChatResponse(
  userMessage: string, 
  userType: 'commercial' | 'home',
  conversationHistory: ChatMessage[] = []
): Promise<string> {
  try {
    // Build conversation context
    const contextMessages = conversationHistory.slice(-10).map(msg => ({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content
    }));

    const systemPrompt = userType === 'commercial' 
      ? `You are an expert agricultural consultant specializing in commercial farming operations. Provide detailed, professional advice for large-scale crop production, including:

• Commercial crop varieties and yield optimization
• Large-scale irrigation and fertilization systems  
• Integrated pest management for commercial operations
• Equipment recommendations for tractors, harvesters, etc.
• Market timing and crop rotation strategies
• Regulatory compliance and certification requirements
• Cost analysis and profit optimization

Always provide specific, actionable advice based on current agricultural best practices. Include relevant timing, quantities, and commercial considerations.`
      : `You are a friendly gardening expert helping home gardeners grow healthy plants. Provide clear, practical advice for small-scale gardening, including:

• Vegetable and flower garden planning
• Container and raised bed gardening
• Organic and natural growing methods
• Simple pest control using household items
• Seasonal planting and care schedules
• Companion planting and small-space techniques
• Harvesting and preserving tips

Keep advice beginner-friendly, sustainable, and suitable for typical home garden sizes. Use everyday language and focus on accessible methods.`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...contextMessages,
      { role: 'user', content: userMessage }
    ];

    const response = await getChatCompletion(messages);
    return response;

  } catch (error: any) {
    console.error('Crop chat generation error:', error);
    
    // Provide helpful fallback advice based on user type
    if (userType === 'commercial') {
      return `Here's some general commercial farming guidance:

• **Soil Testing**: Conduct annual soil tests to optimize fertilizer application and maintain proper pH levels
• **Crop Rotation**: Implement 3-4 year rotation cycles to prevent pest buildup and maintain soil health  
• **Integrated Pest Management**: Use economic thresholds and scout fields weekly during growing season
• **Water Management**: Install soil moisture sensors for precise irrigation scheduling
• **Record Keeping**: Document all inputs, treatments, and yields for regulatory compliance

For specific questions about your crops, equipment, or growing conditions, please try asking again or consult with your local agricultural extension office.`;
    } else {
      return `Here are some helpful home gardening tips:

• **Start Small**: Begin with easy-to-grow vegetables like lettuce, radishes, and herbs
• **Soil Health**: Add compost regularly and ensure good drainage in your garden beds
• **Natural Pest Control**: Use companion planting (marigolds, basil) and beneficial insects
• **Watering**: Water deeply but less frequently to encourage strong root development
• **Seasonal Planning**: Plant cool-season crops in spring/fall, warm-season in summer

Feel free to ask about specific plants, problems, or gardening techniques - I'm here to help your garden thrive!`;
    }
  }
}