import { nanoid } from 'nanoid';

// Simple user authentication system for AgroIntel marketplace exclusivity
export interface AgroIntelUser {
  id: string;
  username: string;
  email: string;
  userType: 'commercial' | 'home';
  agrointelMemberId: string;
  isVerified: boolean;
  createdAt: Date;
}

// In-memory user store (in production, this would be in the database)
const registeredUsers = new Map<string, AgroIntelUser>();

// Demo users for marketplace testing
const initializeDemoUsers = () => {
  const demoUsers: AgroIntelUser[] = [
    {
      id: 'user1',
      username: 'farmer_john',
      email: 'john@farmerjohn.com',
      userType: 'commercial',
      agrointelMemberId: 'AGRO-' + nanoid(8),
      isVerified: true,
      createdAt: new Date(),
    },
    {
      id: 'user2', 
      username: 'garden_mary',
      email: 'mary@gardening.com',
      userType: 'home',
      agrointelMemberId: 'AGRO-' + nanoid(8),
      isVerified: true,
      createdAt: new Date(),
    },
    {
      id: 'demo-user',
      username: 'demo_user',
      email: 'demo@agrointel.com',
      userType: 'commercial',
      agrointelMemberId: 'AGRO-DEMO123',
      isVerified: true,
      createdAt: new Date(),
    }
  ];

  demoUsers.forEach(user => {
    registeredUsers.set(user.id, user);
  });
};

// Initialize demo users
initializeDemoUsers();

export const getUserById = (userId: string): AgroIntelUser | undefined => {
  return registeredUsers.get(userId);
};

export const isVerifiedAgroIntelUser = (userId: string): boolean => {
  const user = getUserById(userId);
  return user?.isVerified === true && user?.agrointelMemberId?.startsWith('AGRO-');
};

export const registerUser = (userData: Omit<AgroIntelUser, 'id' | 'agrointelMemberId' | 'createdAt'>): AgroIntelUser => {
  const user: AgroIntelUser = {
    ...userData,
    id: nanoid(12),
    agrointelMemberId: 'AGRO-' + nanoid(8),
    createdAt: new Date(),
  };
  
  registeredUsers.set(user.id, user);
  return user;
};

export const getAllVerifiedUsers = (): AgroIntelUser[] => {
  return Array.from(registeredUsers.values()).filter(user => user.isVerified);
};

// Middleware to check if user is a verified AgroIntel member
export const requireAgroIntelMembership = (req: any, res: any, next: any) => {
  const userId = req.body.userId || req.query.userId || 'demo-user';
  
  if (!isVerifiedAgroIntelUser(userId)) {
    return res.status(403).json({ 
      message: "Access denied. This marketplace is exclusive to verified AgroIntel app users only.",
      requiresRegistration: true 
    });
  }
  
  req.agroIntelUser = getUserById(userId);
  next();
};