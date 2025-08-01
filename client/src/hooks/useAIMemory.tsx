import { useState, useEffect } from 'react';
import { useUserPreferences } from './useUserPreferences';

export interface AIConversation {
  id: string;
  userId: string;
  timestamp: Date;
  userMessage: string;
  aiResponse: string;
  context: string; // 'crop-advisor', 'financial-advisor', 'pest-detection'
  farmType?: string;
  location?: string;
  topics: string[]; // extracted topics from conversation
  sentiment: 'positive' | 'neutral' | 'negative';
  satisfaction?: number; // 1-5 rating if user provides feedback
}

export interface UserPreferences {
  preferredLanguage: string;
  communicationStyle: 'casual' | 'formal' | 'technical';
  farmingExperience: 'beginner' | 'intermediate' | 'expert';
  interests: string[];
  commonQuestions: string[];
  problemAreas: string[];
  successStories: string[];
  learningPattern: {
    preferredTopics: string[];
    questionFrequency: Record<string, number>;
    responseQuality: Record<string, number>;
  };
}

export function useAIMemory() {
  const { currentUser } = useUserPreferences();
  const [conversations, setConversations] = useState<AIConversation[]>([]);
  const [userLearningProfile, setUserLearningProfile] = useState<UserPreferences | null>(null);

  useEffect(() => {
    if (currentUser?.id) {
      loadUserConversations();
      loadUserLearningProfile();
    }
  }, [currentUser?.id]);

  const loadUserConversations = () => {
    const stored = localStorage.getItem(`sproutos-ai-conversations-${currentUser?.id}`);
    if (stored) {
      const parsed = JSON.parse(stored).map((conv: any) => ({
        ...conv,
        timestamp: new Date(conv.timestamp)
      }));
      setConversations(parsed);
    }
  };

  const loadUserLearningProfile = () => {
    const stored = localStorage.getItem(`sproutos-ai-profile-${currentUser?.id}`);
    if (stored) {
      setUserLearningProfile(JSON.parse(stored));
    } else {
      // Initialize default profile
      const defaultProfile: UserPreferences = {
        preferredLanguage: 'en',
        communicationStyle: 'casual',
        farmingExperience: 'beginner',
        interests: [],
        commonQuestions: [],
        problemAreas: [],
        successStories: [],
        learningPattern: {
          preferredTopics: [],
          questionFrequency: {},
          responseQuality: {}
        }
      };
      setUserLearningProfile(defaultProfile);
      saveUserLearningProfile(defaultProfile);
    }
  };

  const saveConversation = (conversation: Omit<AIConversation, 'id' | 'timestamp'>) => {
    const newConversation: AIConversation = {
      ...conversation,
      id: Date.now().toString(),
      timestamp: new Date(),
      userId: currentUser?.id || 'anonymous'
    };

    const updatedConversations = [newConversation, ...conversations.slice(0, 999)]; // Keep last 1000
    setConversations(updatedConversations);
    
    localStorage.setItem(
      `sproutos-ai-conversations-${currentUser?.id}`, 
      JSON.stringify(updatedConversations)
    );

    // Update learning profile
    updateLearningProfile(newConversation);
  };

  const updateLearningProfile = (conversation: AIConversation) => {
    if (!userLearningProfile) return;

    const updated = { ...userLearningProfile };

    // Update interests based on topics
    conversation.topics.forEach(topic => {
      if (!updated.interests.includes(topic)) {
        updated.interests.push(topic);
      }
    });

    // Track question frequency
    const questionKey = extractQuestionType(conversation.userMessage);
    updated.learningPattern.questionFrequency[questionKey] = 
      (updated.learningPattern.questionFrequency[questionKey] || 0) + 1;

    // Update preferred topics based on frequency
    updated.learningPattern.preferredTopics = Object.entries(updated.learningPattern.questionFrequency)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([topic]) => topic);

    // Add to common questions if asked frequently
    if (updated.learningPattern.questionFrequency[questionKey] >= 3) {
      if (!updated.commonQuestions.includes(questionKey)) {
        updated.commonQuestions.push(questionKey);
      }
    }

    setUserLearningProfile(updated);
    saveUserLearningProfile(updated);
  };

  const saveUserLearningProfile = (profile: UserPreferences) => {
    localStorage.setItem(`sproutos-ai-profile-${currentUser?.id}`, JSON.stringify(profile));
  };

  const extractQuestionType = (message: string): string => {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('pest') || lowerMessage.includes('disease') || lowerMessage.includes('bug')) {
      return 'pest-management';
    }
    if (lowerMessage.includes('fertilizer') || lowerMessage.includes('nutrient')) {
      return 'fertilization';
    }
    if (lowerMessage.includes('water') || lowerMessage.includes('irrigation')) {
      return 'watering';
    }
    if (lowerMessage.includes('plant') || lowerMessage.includes('grow')) {
      return 'planting-growing';
    }
    if (lowerMessage.includes('harvest') || lowerMessage.includes('crop')) {
      return 'harvesting';
    }
    if (lowerMessage.includes('soil') || lowerMessage.includes('compost')) {
      return 'soil-management';
    }
    if (lowerMessage.includes('budget') || lowerMessage.includes('cost') || lowerMessage.includes('money')) {
      return 'financial-planning';
    }
    if (lowerMessage.includes('weather') || lowerMessage.includes('season')) {
      return 'weather-planning';
    }
    
    return 'general-farming';
  };

  const extractTopics = (message: string): string[] => {
    const topics: string[] = [];
    const lowerMessage = message.toLowerCase();
    
    // Common farming topics
    const topicKeywords = {
      'tomatoes': ['tomato', 'tomatoes'],
      'lettuce': ['lettuce'],
      'corn': ['corn', 'maize'],
      'wheat': ['wheat'],
      'potatoes': ['potato', 'potatoes'],
      'peppers': ['pepper', 'peppers'],
      'beans': ['bean', 'beans'],
      'carrots': ['carrot', 'carrots'],
      'organic-farming': ['organic', 'natural'],
      'greenhouse': ['greenhouse', 'indoor'],
      'composting': ['compost', 'composting'],
      'irrigation': ['water', 'irrigation', 'watering'],
      'pest-control': ['pest', 'bug', 'insect', 'disease'],
      'fertilizer': ['fertilizer', 'nutrient', 'feed'],
      'harvesting': ['harvest', 'pick', 'picking'],
      'planting': ['plant', 'seed', 'sow'],
      'soil': ['soil', 'dirt', 'ground']
    };

    Object.entries(topicKeywords).forEach(([topic, keywords]) => {
      if (keywords.some(keyword => lowerMessage.includes(keyword))) {
        topics.push(topic);
      }
    });

    return topics.length > 0 ? topics : ['general'];
  };

  const getPersonalizedPrompt = (userMessage: string, context: string): string => {
    if (!userLearningProfile) return userMessage;

    // Check for recent AI notifications (farm type changes, etc.)
    const aiNotifications = JSON.parse(localStorage.getItem('sproutos-ai-notifications') || '[]');
    const recentNotifications = aiNotifications.filter((notif: any) => 
      notif.userId === currentUser?.id && 
      new Date(notif.timestamp).getTime() > Date.now() - (24 * 60 * 60 * 1000) // Last 24 hours
    );

    // Get current farm type from localStorage (most up-to-date)
    const currentFarmType = localStorage.getItem('sproutos_farm_type') || currentUser?.preferences?.farmType || 'general';

    const learningContext = {
      farmType: currentFarmType,
      location: currentUser?.location || 'unknown',
      experience: userLearningProfile.farmingExperience,
      language: userLearningProfile.preferredLanguage,
      style: userLearningProfile.communicationStyle,
      interests: userLearningProfile.interests.slice(0, 5),
      commonQuestions: userLearningProfile.commonQuestions.slice(0, 3),
      preferredTopics: userLearningProfile.learningPattern.preferredTopics.slice(0, 5),
      recentChanges: recentNotifications.map((notif: any) => notif.message).join('; ')
    };

    const systemPrompt = `
You are an AI farming assistant for SproutOS. Based on the user's current profile:
- Current Farm Type: ${learningContext.farmType}
- Location: ${learningContext.location}
- Experience Level: ${learningContext.experience}
- Preferred Language: ${learningContext.language}
- Communication Style: ${learningContext.style}
- Main Interests: ${learningContext.interests.join(', ')}
- Common Questions: ${learningContext.commonQuestions.join(', ')}
- Preferred Topics: ${learningContext.preferredTopics.join(', ')}
${learningContext.recentChanges ? `- Recent Changes: ${learningContext.recentChanges}` : ''}

IMPORTANT: The user has selected "${learningContext.farmType}" as their farm type. All advice should be specifically tailored to this type of farming operation.

Please respond in ${learningContext.language} using a ${learningContext.style} tone. 
Tailor your advice to their ${learningContext.experience} level and ${learningContext.farmType} farming.
Reference their interests and previous questions when relevant.

User Question: ${userMessage}
    `;

    return systemPrompt;
  };

  const recordSatisfaction = (conversationId: string, rating: number) => {
    const updated = conversations.map(conv => 
      conv.id === conversationId ? { ...conv, satisfaction: rating } : conv
    );
    setConversations(updated);
    localStorage.setItem(
      `sproutos-ai-conversations-${currentUser?.id}`, 
      JSON.stringify(updated)
    );

    // Update learning profile response quality
    if (userLearningProfile) {
      const conversation = conversations.find(c => c.id === conversationId);
      if (conversation) {
        const questionType = extractQuestionType(conversation.userMessage);
        const currentQuality = userLearningProfile.learningPattern.responseQuality[questionType] || 0;
        const newQuality = (currentQuality + rating) / 2; // Average quality
        
        const updatedProfile = {
          ...userLearningProfile,
          learningPattern: {
            ...userLearningProfile.learningPattern,
            responseQuality: {
              ...userLearningProfile.learningPattern.responseQuality,
              [questionType]: newQuality
            }
          }
        };
        
        setUserLearningProfile(updatedProfile);
        saveUserLearningProfile(updatedProfile);
      }
    }
  };

  const updateLanguagePreference = (language: string) => {
    if (userLearningProfile) {
      const updated = { ...userLearningProfile, preferredLanguage: language };
      setUserLearningProfile(updated);
      saveUserLearningProfile(updated);
    }
  };

  const updateCommunicationStyle = (style: 'casual' | 'formal' | 'technical') => {
    if (userLearningProfile) {
      const updated = { ...userLearningProfile, communicationStyle: style };
      setUserLearningProfile(updated);
      saveUserLearningProfile(updated);
    }
  };

  const getConversationHistory = (context?: string, limit: number = 10) => {
    let filtered = conversations;
    if (context) {
      filtered = conversations.filter(conv => conv.context === context);
    }
    return filtered.slice(0, limit);
  };

  const getUserInsights = () => {
    if (!userLearningProfile || conversations.length === 0) return null;

    const totalConversations = conversations.length;
    const topTopics = userLearningProfile.learningPattern.preferredTopics.slice(0, 5);
    const averageSatisfaction = conversations
      .filter(c => c.satisfaction)
      .reduce((sum, c) => sum + (c.satisfaction || 0), 0) / 
      conversations.filter(c => c.satisfaction).length || 0;

    const recentTrends = conversations
      .slice(0, 20)
      .reduce((acc, conv) => {
        conv.topics.forEach(topic => {
          acc[topic] = (acc[topic] || 0) + 1;
        });
        return acc;
      }, {} as Record<string, number>);

    return {
      totalConversations,
      topTopics,
      averageSatisfaction: Math.round(averageSatisfaction * 10) / 10,
      recentTrends: Object.entries(recentTrends)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([topic, count]) => ({ topic, count })),
      farmingExperience: userLearningProfile.farmingExperience,
      interests: userLearningProfile.interests.length
    };
  };

  return {
    conversations,
    userLearningProfile,
    saveConversation,
    getPersonalizedPrompt,
    recordSatisfaction,
    updateLanguagePreference,
    updateCommunicationStyle,
    getConversationHistory,
    getUserInsights,
    extractTopics
  };
}