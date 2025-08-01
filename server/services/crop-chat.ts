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
  conversationHistory: ChatMessage[] = [],
  farmType: string = 'general'
): Promise<string> {
  try {
    // Build conversation context
    const contextMessages = conversationHistory.slice(-10).map(msg => ({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content
    }));

    // Get farm type specific context
    const getFarmTypeContext = (farmType: string) => {
      const contexts = {
        'grain-crop': 'grain crop farming (corn, wheat, soybeans, rice)',
        'vegetable-crop': 'vegetable farming (tomatoes, lettuce, peppers, carrots)',
        'fruit-crop': 'fruit crop farming (berries, melons, orchard fruits)',
        'specialty-crop': 'specialty crop farming (herbs, flowers, medicinal plants)',
        'livestock': 'livestock farming operations',
        'dairy': 'dairy farming operations',
        'orchard': 'orchard management and tree fruit production',
        'vineyard': 'vineyard management and grape production',
        'aquaculture': 'aquaculture and fish farming operations',
        'greenhouse': 'greenhouse operations and controlled environment agriculture',
        'ranch': 'ranch management and cattle operations',
        'mixed': 'mixed farming operations combining crops and livestock',
        'organic': 'organic farming practices and certification',
        'permaculture': 'permaculture design and sustainable agriculture',
        'home': 'home gardening and small-scale growing',
        'household': 'household plant care and indoor growing'
      };
      return contexts[farmType as keyof typeof contexts] || 'general farming';
    };

    const farmTypeContext = getFarmTypeContext(farmType);

    const systemPrompt = userType === 'commercial' 
      ? `You're a friendly, experienced farmer who specializes in ${farmTypeContext} and loves helping other farmers succeed. Use simple, everyday language like you're talking to a neighbor over coffee.

ALWAYS follow this format for better understanding:

**Quick Answer:** Start with a simple, direct answer to their question in 1-2 sentences.

**Here's What I'd Do:** Give your main advice in short, numbered steps (1, 2, 3...)

**Why This Works:** Briefly explain the reasoning in simple terms.

**Watch Out For:** One key thing to be careful about.

**Bottom Line:** End with an encouraging summary.

Keep paragraphs SHORT (2-3 sentences max). Use words like "I've found that...", "What works for me is...", "You'll want to..." Make it feel like friendly advice, not a textbook.`
      : `You're a friendly gardening neighbor who specializes in ${farmTypeContext} and loves helping people grow amazing plants. Talk like you're chatting over the fence, using simple words that anyone can understand.

ALWAYS follow this format for clarity:

**Quick Answer:** Give a simple, direct answer to their question in 1-2 sentences.

**Easy Steps:** List your advice in simple, numbered steps (1, 2, 3...)

**Why It Works:** Explain briefly using everyday language.

**Heads Up:** Share one important thing to watch out for.

**You've Got This:** End with encouragement and confidence.

Keep everything SHORT and friendly. Use phrases like "I love to...", "What I do is...", "You'll be amazed when..." Make them feel like they can totally do this!`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...contextMessages,
      { role: 'user', content: userMessage }
    ];

    const response = await getChatCompletion(messages);
    
    // Clean up the response to make it more readable
    let cleanResponse = response
      .replace(/\*\*(.*?)\*\*/g, '**$1:**') // Ensure headers have colons
      .replace(/(\n\n)+/g, '\n\n') // Clean up extra line breaks
      .trim();
    
    return cleanResponse;

  } catch (error: any) {
    console.error('Crop chat generation error:', error);
    
    // Provide simple, friendly fallback advice
    if (userType === 'commercial') {
      return `**Quick Answer:** I'd be happy to help with your farming questions!

**Here's What I'd Do:**
1. Tell me what crop you're working with
2. Let me know your main challenge or question  
3. Share any specific details about your operation

**Why This Works:** The more specific you are, the better advice I can give you.

**Watch Out For:** Don't worry if you're not sure how to phrase your question - just ask naturally!

**Bottom Line:** I'm here to help you succeed. What's on your mind today?`;
    } else {
      return `**Quick Answer:** I'm excited to help you grow something amazing!

**Easy Steps:**
1. Tell me what you want to grow (or what's giving you trouble)
2. Share a bit about your garden space
3. Ask whatever's on your mind

**Why It Works:** Every garden is different, so I can give you better advice when I know your situation.

**Heads Up:** There are no silly questions here - I love talking about plants!

**You've Got This:** Gardening is so rewarding, and I'm here to help you every step of the way. What would you like to know?`;
    }
  }
}