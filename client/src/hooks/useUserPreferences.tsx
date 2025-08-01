import { useState, useEffect, useCallback } from 'react';

interface UserPreferences {
  farmType: string;
  experience: string;
  interests: string[];
  goals: string;
  learningProfile: {
    topicsViewed: string[];
    featuresUsed: string[];
    preferences: string[];
  };
  activityHistory: Array<{
    action: string;
    timestamp: string;
    data?: any;
  }>;
}

interface CurrentUser {
  id: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  email: string;
  location: string;
  address?: string;
  farmType?: string;
  profilePicture?: string;
  preferences: UserPreferences;
  learningProfile: UserPreferences['learningProfile'];
  activityHistory: UserPreferences['activityHistory'];
  subscription?: {
    isPremium: boolean;
    plan?: string;
    startDate?: string;
    expiryDate?: string;
  };
}

export function useUserPreferences() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCurrentUser = () => {
      try {
        const userData = localStorage.getItem('sproutos_current_user');
        if (userData) {
          const user = JSON.parse(userData);
          setCurrentUser(user);
        } else {
          // Demo user with sample data for testing
          const demoUser: CurrentUser = {
            id: 'demo-user',
            firstName: 'John',
            lastName: 'Smith',
            fullName: 'John Smith',
            email: 'john.smith@example.com',
            location: 'California, USA',
            address: '123 Farm Road, Fresno, CA 93727',
            farmType: localStorage.getItem('sproutos_farm_type') || 'vegetable-crop',
            preferences: {
              farmType: localStorage.getItem('sproutos_farm_type') || 'vegetable-crop',
              experience: 'intermediate',
              interests: ['organic farming', 'sustainable agriculture'],
              goals: 'increase crop yield',
              learningProfile: {
                topicsViewed: [],
                featuresUsed: [],
                preferences: []
              },
              activityHistory: []
            },
            learningProfile: {
              topicsViewed: [],
              featuresUsed: [],
              preferences: []
            },
            activityHistory: [],
            subscription: {
              isPremium: true,
              plan: 'premium',
              startDate: '2024-01-01',
              expiryDate: '2025-01-01'
            }
          };
          setCurrentUser(demoUser);
          localStorage.setItem('sproutos_current_user', JSON.stringify(demoUser));
        }
      } catch (error) {
        console.error('Error loading user preferences:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCurrentUser();
  }, []);

  const updateUserPreferences = useCallback((updates: any) => {
    if (!currentUser) return Promise.resolve();

    // Handle both preference updates and profile updates
    const updatedUser = {
      ...currentUser,
      // Update basic profile fields (allow empty strings)
      ...(updates.firstName !== undefined && { firstName: updates.firstName }),
      ...(updates.lastName !== undefined && { lastName: updates.lastName }),
      ...(updates.email !== undefined && { email: updates.email }),
      ...(updates.location !== undefined && { location: updates.location }),
      ...(updates.profilePicture !== undefined && { profilePicture: updates.profilePicture }),
      // Update preferences object
      preferences: {
        ...currentUser.preferences,
        ...(updates.farmType !== undefined && { farmType: updates.farmType }),
        ...(updates.experience !== undefined && { experience: updates.experience }),
        ...(updates.interests !== undefined && { interests: updates.interests }),
        ...updates
      }
    };

    setCurrentUser(updatedUser);
    localStorage.setItem('sproutos_current_user', JSON.stringify(updatedUser));
    
    // Also update the users array
    try {
      const savedUsers = JSON.parse(localStorage.getItem('sproutos_users') || '[]');
      const userIndex = savedUsers.findIndex((u: any) => u.id === currentUser.id);
      if (userIndex !== -1) {
        savedUsers[userIndex] = updatedUser;
        localStorage.setItem('sproutos_users', JSON.stringify(savedUsers));
      }
    } catch (error) {
      console.error('Error updating users array:', error);
    }
    
    return Promise.resolve();
  }, [currentUser]);

  const trackActivity = useCallback((action: string, data?: any) => {
    if (!currentUser) return;

    const activity = {
      action,
      timestamp: new Date().toISOString(),
      data
    };

    const updatedUser = {
      ...currentUser,
      activityHistory: [...(currentUser.activityHistory || []), activity].slice(-50) // Keep last 50 activities
    };

    setCurrentUser(updatedUser);
    localStorage.setItem('sproutos_current_user', JSON.stringify(updatedUser));

    // Update learning profile based on activity
    updateLearningProfile(action, data);
  }, [currentUser]);

  const updateLearningProfile = useCallback((action: string, data?: any) => {
    if (!currentUser) return;

    const learningUpdates: any = {};

    // Track topics viewed
    if (action === 'view_crop_advice' && data?.cropType) {
      const topicsViewed = [...(currentUser.learningProfile?.topicsViewed || [])];
      if (!topicsViewed.includes(data.cropType)) {
        topicsViewed.push(data.cropType);
        learningUpdates.topicsViewed = topicsViewed;
      }
    }

    // Track features used
    if (action.startsWith('use_')) {
      const feature = action.replace('use_', '');
      const featuresUsed = [...(currentUser.learningProfile?.featuresUsed || [])];
      if (!featuresUsed.includes(feature)) {
        featuresUsed.push(feature);
        learningUpdates.featuresUsed = featuresUsed;
      }
    }

    // Track preferences based on repeated actions
    if (data?.category) {
      const preferences = [...(currentUser.learningProfile?.preferences || [])];
      const existingPref = preferences.find(p => p.startsWith(data.category));
      if (!existingPref) {
        preferences.push(`${data.category}_interested`);
        learningUpdates.preferences = preferences;
      }
    }

    if (Object.keys(learningUpdates).length > 0) {
      const updatedUser = {
        ...currentUser,
        learningProfile: {
          ...currentUser.learningProfile,
          ...learningUpdates
        }
      };

      setCurrentUser(updatedUser);
      localStorage.setItem('sproutos_current_user', JSON.stringify(updatedUser));
    }
  }, [currentUser]);

  const createUser = useCallback((userData: any) => {
    const newUser: CurrentUser = {
      id: Date.now().toString(),
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      location: userData.location,
      preferences: {
        farmType: userData.farmType,
        experience: userData.experience,
        interests: userData.interests || [],
        goals: userData.goals || '',
        learningProfile: {
          topicsViewed: [],
          featuresUsed: [],
          preferences: []
        },
        activityHistory: []
      },
      learningProfile: {
        topicsViewed: [],
        featuresUsed: [],
        preferences: []
      },
      activityHistory: []
    };

    setCurrentUser(newUser);
    localStorage.setItem('sproutos_current_user', JSON.stringify(newUser));
    localStorage.setItem('sproutos_logged_in', 'true');
    
    return newUser;
  }, []);

  const authenticateUser = useCallback((email: string, password: string) => {
    // Simple authentication - in a real app, this would verify against a backend
    const userData = localStorage.getItem('sproutos_current_user');
    if (userData) {
      const user = JSON.parse(userData);
      if (user.email === email) {
        setCurrentUser(user);
        localStorage.setItem('sproutos_logged_in', 'true');
        return user;
      }
    }
    return null;
  }, []);

  const getPersonalizedRecommendations = useCallback(() => {
    if (!currentUser) return [];

    const recommendations = [];
    const { interests, farmType } = currentUser.preferences;
    const { topicsViewed, featuresUsed } = currentUser.learningProfile || {};

    // Recommend based on farm type
    if (farmType === 'grain-crops' && !featuresUsed?.includes('expense_tracker')) {
      recommendations.push({
        type: 'feature',
        title: 'Track Your Grain Expenses',
        description: 'Monitor seed, fertilizer, and equipment costs for better profitability',
        action: 'open_expense_tracker'
      });
    }

    if (farmType === 'home-garden' && !featuresUsed?.includes('pest_detection')) {
      recommendations.push({
        type: 'feature',
        title: 'Identify Garden Pests',
        description: 'Take photos of plant issues for instant AI diagnosis',
        action: 'open_pest_detection'
      });
    }

    // Recommend based on interests
    if (interests?.includes('organic farming') && !topicsViewed?.includes('organic_methods')) {
      recommendations.push({
        type: 'topic',
        title: 'Organic Farming Methods',
        description: 'Learn sustainable practices for your organic operation',
        action: 'view_organic_content'
      });
    }

    // Recommend based on activity patterns
    const recentActivity = currentUser.activityHistory?.slice(-10) || [];
    const pestQueries = recentActivity.filter(a => a.action === 'use_pest_detection').length;
    if (pestQueries >= 3 && !featuresUsed?.includes('financial_advisor')) {
      recommendations.push({
        type: 'feature',
        title: 'Pest Control Budgeting',
        description: 'Plan your pest management expenses with AI insights',
        action: 'open_financial_advisor'
      });
    }

    return recommendations.slice(0, 3); // Return top 3 recommendations
  }, [currentUser]);

  const subscribeToPremium = useCallback(() => {
    console.log('subscribeToPremium called, currentUser:', currentUser);
    
    // Set premium status immediately in localStorage regardless of currentUser state
    localStorage.setItem('sproutos_subscription_active', 'true');
    localStorage.setItem('sproutos_premium_plan', 'premium');
    localStorage.setItem('sproutos_subscription_date', new Date().toISOString());
    
    if (!currentUser) {
      console.log('No current user, but subscription status saved to localStorage');
      return;
    }
    
    const updatedUser = {
      ...currentUser,
      subscription: {
        isPremium: true,
        plan: 'premium',
        startDate: new Date().toISOString(),  
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() // 1 year
      }
    };
    
    console.log('Updated user with subscription:', updatedUser);
    
    setCurrentUser(updatedUser);
    localStorage.setItem('sproutos_current_user', JSON.stringify(updatedUser));
    
    console.log('Premium subscription saved to localStorage and user state');
  }, [currentUser]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    localStorage.removeItem('sproutos_current_user');
    localStorage.removeItem('sproutos_logged_in');
    localStorage.removeItem('sproutos_mode');
    localStorage.removeItem('sproutos_onboarding_complete');
    // Force page reload to restart onboarding flow
    window.location.reload();
  }, []);

  const isPremiumUser = useCallback(() => {
    // Check subscription status and also check localStorage for subscription info
    const hasSubscription = currentUser?.subscription?.isPremium || false;
    
    // Also check if there's a subscription stored separately in localStorage
    const storedSubscription = localStorage.getItem('sproutos_subscription_active');
    const hasStoredSubscription = storedSubscription === 'true';
    
    // Console log for debugging
    console.log('Premium check:', {
      hasSubscription,
      hasStoredSubscription,
      currentUserSub: currentUser?.subscription,
      result: hasSubscription || hasStoredSubscription
    });
    
    return hasSubscription || hasStoredSubscription;
  }, [currentUser]);

  return {
    currentUser,
    isLoading,
    updateUserPreferences,
    createUser,
    authenticateUser,
    trackActivity,
    getPersonalizedRecommendations,
    subscribeToPremium,
    isPremiumUser,
    logout,
    isAuthenticated: !!currentUser
  };
}